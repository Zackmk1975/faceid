const { sql, getPool, initializeDatabase } = require('../db');
const { hashPassword } = require('../security');

class StorageError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = 'StorageError';
        this.statusCode = statusCode;
    }
}

const MATCH_DISTANCE_THRESHOLD = 0.47;
const MATCH_AMBIGUITY_GAP = 0.04;
const DEFAULT_CLEANUP_AFTER_HOURS = 96;
const USER_PERMISSION_CODES = ['USER_VIEW', 'USER_CREATE', 'USER_EDIT', 'USER_DELETE'];
const MEMBER_PERMISSION_CODES = ['MEMBER_VIEW', 'MEMBER_CREATE', 'MEMBER_EDIT', 'MEMBER_DELETE', 'MEMBER_ACTIVATE'];
const EVENT_PERMISSION_CODES = ['EVENT_MANAGE'];
const CHECKIN_PERMISSION_CODES = ['CHECKIN_VIEW', 'CHECKIN_DELETE'];
const FEEDBACK_PERMISSION_CODES = ['FEEDBACK_VIEW'];

function toIsoString(value) {
    if (!value) {
        return null;
    }

    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return parsed.toISOString();
}

function parseJsonArray(value, fallback = []) {
    if (!value) {
        return fallback;
    }

    if (Array.isArray(value)) {
        return value;
    }

    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : fallback;
    } catch (error) {
        return fallback;
    }
}

function uniqueStrings(values) {
    return Array.from(
        new Set(
            (values || [])
                .map((value) => String(value || '').trim())
                .filter(Boolean)
        )
    );
}

function normalizeIdList(value) {
    const values = Array.isArray(value) ? value : parseJsonArray(value, []);
    return values
        .map((item) => Number(item))
        .filter((item) => Number.isInteger(item) && item > 0);
}

function normalizeDescriptor(descriptor) {
    const values = Array.isArray(descriptor) ? descriptor : parseJsonArray(descriptor, []);
    if (values.length !== 128) {
        return null;
    }

    const normalized = values.map((value) => Number(value));
    return normalized.every((value) => Number.isFinite(value)) ? normalized : null;
}

function normalizeFacePayload(records) {
    return (Array.isArray(records) ? records : [])
        .map((record, index) => {
            const descriptor = normalizeDescriptor(record.descriptor);
            if (!descriptor || !record.imagePath) {
                return null;
            }

            return {
                sortOrder: Number.isInteger(record.sortOrder) ? record.sortOrder : index,
                imagePath: String(record.imagePath),
                descriptor,
                signature: Array.isArray(record.signature) ? record.signature : [],
            };
        })
        .filter(Boolean)
        .sort((left, right) => left.sortOrder - right.sortOrder);
}

function euclideanDistance(left, right) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== 128 || right.length !== 128) {
        return Number.POSITIVE_INFINITY;
    }

    let total = 0;
    for (let index = 0; index < left.length; index += 1) {
        const diff = Number(left[index]) - Number(right[index]);
        total += diff * diff;
    }

    return Math.sqrt(total);
}

function confidenceFromDistance(distance) {
    const ceiling = MATCH_DISTANCE_THRESHOLD * 1.25;
    return Math.max(0, Math.min(1, 1 - distance / ceiling));
}

function deriveEventStatus(row, now = new Date()) {
    const start = new Date(row.StartTime);
    const end = new Date(row.EndTime);

    if (now < start) {
        return 'upcoming';
    }

    if (now > end) {
        return 'closed';
    }

    return 'live';
}

function eventRequiresPassword(row, now = new Date()) {
    const status = deriveEventStatus(row, now);
    return Boolean(row.IsPrivate) || (Boolean(row.RequirePasswordOutsideWindow) && status === 'closed');
}

function normalizeCleanupAfterHours(value) {
    const normalized = Number(value);
    if (!Number.isInteger(normalized) || normalized < 1 || normalized > 720) {
        return DEFAULT_CLEANUP_AFTER_HOURS;
    }

    return normalized;
}

function canClearEventLogs(row, now = new Date(), cleanupAfterHours = DEFAULT_CLEANUP_AFTER_HOURS) {
    const end = new Date(row.EndTime);
    return now.getTime() - end.getTime() >= normalizeCleanupAfterHours(cleanupAfterHours) * 60 * 60 * 1000;
}

function requestFrom(executor) {
    return typeof executor?.request === 'function'
        ? executor.request()
        : new sql.Request(executor);
}

async function objectExists(executor, objectName, objectType = 'U') {
    const source = executor || (await getPool());
    const result = await requestFrom(source)
        .input('ObjectName', sql.NVarChar(256), String(objectName || ''))
        .input('ObjectType', sql.NVarChar(10), String(objectType || 'U'))
        .query(`
            SELECT CASE WHEN OBJECT_ID(@ObjectName, @ObjectType) IS NULL THEN 0 ELSE 1 END AS ExistsFlag
        `);

    return Boolean(result.recordset[0]?.ExistsFlag);
}

async function columnExists(executor, tableName, columnName) {
    const source = executor || (await getPool());
    const result = await requestFrom(source)
        .input('TableName', sql.NVarChar(256), String(tableName || ''))
        .input('ColumnName', sql.NVarChar(256), String(columnName || ''))
        .query(`
            SELECT CASE WHEN COL_LENGTH(@TableName, @ColumnName) IS NULL THEN 0 ELSE 1 END AS ExistsFlag
        `);

    return Boolean(result.recordset[0]?.ExistsFlag);
}

function normalizePermissionCode(value) {
    return String(value || '').trim().toUpperCase();
}

function normalizePermissionCodes(value) {
    const values = Array.isArray(value) ? value : parseJsonArray(value, []);
    return uniqueStrings(values.map(normalizePermissionCode).filter(Boolean));
}

function isAdmin(actor) {
    return normalizePermissionCode(actor?.roleCode) === 'ADMIN';
}

function actorPermissionSet(actor) {
    return new Set(normalizePermissionCodes(actor?.permissionCodes || actor?.effectivePermissionCodes || []));
}

function mapDepartmentRow(row) {
    return {
        id: row.IdDepartment,
        name: row.DepartmentName,
        description: row.Description || '',
        typeName: row.DepartmentTypeName || '',
        parentDepartmentId: row.ParentDepartmentId || null,
        parentDepartmentName: row.ParentDepartmentName || '',
        address: row.Address || '',
        phone: row.Phone || '',
        email: row.Email || '',
        legacyOrganizationId: row.LegacyOrganizationId || null,
        isActive: Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
    };
}

function mapRoleRow(row) {
    return {
        id: row.IdRole,
        code: row.RoleCode,
        name: row.RoleName,
        description: row.Description || '',
        permissionCodes: normalizePermissionCodes(row.PermissionCodesJson),
        permissions: parseJsonArray(row.PermissionsJson, []),
        permissionCount: Number(row.PermissionCount || 0),
        userCount: Number(row.UserCount || 0),
        isSystem: Boolean(row.IsSystem),
        isFullAccess: normalizePermissionCode(row.RoleCode) === 'ADMIN',
    };
}

function mapPermissionRow(row) {
    return {
        id: row.IdPermission,
        code: normalizePermissionCode(row.PermissionCode),
        name: row.PermissionName,
        category: row.Category || 'Khac',
        description: row.Description || '',
        roleCount: Number(row.RoleCount || 0),
    };
}

function mapPositionRow(row) {
    return {
        id: row.IdPosition,
        name: row.PositionName,
        description: row.Description || '',
        memberCount: Number(row.MemberCount || 0),
        isActive: Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
    };
}

function mapOrganizationTypeRow(row) {
    return {
        id: row.IdType,
        name: row.TypeName,
        description: row.Description || '',
        isActive: row.IsActive === undefined ? true : Boolean(row.IsActive),
        departmentCount: Number(row.DepartmentCount || 0),
        organizationCount: Number(row.OrganizationCount || 0),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
    };
}

function mapOrganizationRow(row) {
    return {
        id: row.IdOrganization,
        name: row.OrgName,
        typeId: row.IdType || null,
        typeName: row.TypeName || '',
        parentOrganizationId: row.ParentOrgId || null,
        parentOrganizationName: row.ParentOrgName || '',
        address: row.Address || '',
        phone: row.Phone || '',
        email: row.Email || '',
        childCount: Number(row.ChildCount || 0),
        userCount: Number(row.UserCount || 0),
        eventCount: Number(row.EventCount || 0),
        linkedDepartmentCount: Number(row.LinkedDepartmentCount || 0),
        isActive: row.IsActive === undefined ? true : Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
    };
}

function mapUserRow(row) {
    return {
        id: row.IdUser,
        username: row.UserName,
        fullName: row.FullName,
        roleId: row.IdRole,
        roleCode: row.RoleCode,
        roleName: row.RoleName,
        departmentId: row.IdDepartment || null,
        departmentName: row.DepartmentName || '',
        isActive: Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
        lastLoginAt: toIsoString(row.LastLoginDate),
        permissionCodes: normalizePermissionCodes(row.PermissionCodesJson),
        permissions: parseJsonArray(row.PermissionsJson, []),
        isFullAccess: Boolean(row.IsFullAccess),
    };
}

function mapMemberRow(row) {
    return {
        id: row.IdMember,
        code: row.MemberCode,
        fullName: row.FullName,
        departmentId: row.IdDepartment,
        departmentName: row.DepartmentName || '',
        positionId: row.IdPosition || null,
        positionName: row.PositionName || '',
        email: row.Email || '',
        phone: row.Phone || '',
        notes: row.Notes || '',
        originalImagePath: row.OriginalImagePath || '',
        latestCheckinImagePath: row.LatestCheckinImagePath || '',
        faceCount: Number(row.FaceCount || 0),
        isActive: Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
    };
}

function mapMemberFaceRow(row) {
    return {
        id: row.IdMemberFaceData,
        imagePath: row.ImagePath,
        sortOrder: row.SortOrder,
        descriptor: parseJsonArray(row.DescriptorJson, []),
        signature: parseJsonArray(row.SignatureJson, []),
    };
}

function mapSystemSettingsRow(row) {
    return {
        cleanupAfterHours: normalizeCleanupAfterHours(row?.CleanupAfterHours),
    };
}

function mapEventSummary(
    row,
    departmentsByEvent,
    documentCounts,
    checkinCounts,
    feedbackCounts,
    seatAssignmentCounts,
    cleanupAfterHours = DEFAULT_CLEANUP_AFTER_HOURS
) {
    const departmentRows = departmentsByEvent.get(row.IdEvent) || [];
    const now = new Date();

    return {
        id: row.IdEvent,
        name: row.EventName,
        startTime: toIsoString(row.StartTime),
        endTime: toIsoString(row.EndTime),
        isPrivate: Boolean(row.IsPrivate),
        requirePasswordOutsideWindow: Boolean(row.RequirePasswordOutsideWindow),
        hasAccessPassword: Boolean(row.AccessPasswordHash),
        venueName: row.VenueName || '',
        venueInfo: row.VenueInfo || '',
        venueImagePath: row.VenueImagePath || '',
        seatingInfo: row.SeatingInfo || '',
        programContent: row.ProgramContent || '',
        rulesContent: row.RulesContent || '',
        welcomeFramePath: row.WelcomeFramePath || '',
        showWelcomeFrame: row.ShowWelcomeFrame === undefined ? true : Boolean(row.ShowWelcomeFrame),
        allowFeedback: Boolean(row.AllowFeedback),
        isActive: Boolean(row.IsActive),
        createdAt: toIsoString(row.CreatedDate),
        updatedAt: toIsoString(row.UpdatedDate),
        departmentIds: departmentRows.map((item) => item.IdDepartment),
        departmentNames: departmentRows.map((item) => item.DepartmentName),
        documentCount: Number(documentCounts.get(row.IdEvent) || 0),
        checkinCount: Number(checkinCounts.get(row.IdEvent) || 0),
        feedbackCount: Number(feedbackCounts.get(row.IdEvent) || 0),
        seatAssignmentCount: Number(seatAssignmentCounts.get(row.IdEvent) || 0),
        status: deriveEventStatus(row, now),
        accessRequiredNow: eventRequiresPassword(row, now),
        canClearLogs: canClearEventLogs(row, now, cleanupAfterHours),
    };
}

function mapDocumentRow(row) {
    return {
        id: row.IdDocument,
        eventId: row.IdEvent,
        originalName: row.OriginalName,
        filePath: row.FilePath,
        createdAt: toIsoString(row.CreatedDate),
    };
}

function mapCheckinRow(row) {
    return {
        id: row.IdCheckin,
        eventId: row.IdEvent,
        eventName: row.EventName,
        memberId: row.IdMember,
        memberCode: row.MemberCode,
        memberName: row.FullName,
        departmentId: row.IdDepartment,
        departmentName: row.DepartmentName || '',
        checkinTime: toIsoString(row.CheckinTime),
        ipAddress: row.IPAddress || '',
        rawImagePath: row.RawImagePath || '',
        welcomeImagePath: row.WelcomeImagePath || '',
        matchDistance: row.MatchDistance === null || row.MatchDistance === undefined ? null : Number(row.MatchDistance),
        confidence: row.Confidence === null || row.Confidence === undefined ? null : Number(row.Confidence),
    };
}

function mapFeedbackRow(row) {
    return {
        id: row.IdFeedback,
        eventId: row.IdEvent,
        eventName: row.EventName,
        memberId: row.IdMember || null,
        memberCode: row.MemberCode || '',
        memberName: row.FullName || '',
        departmentId: row.IdDepartment || null,
        departmentName: row.DepartmentName || '',
        feedbackText: row.FeedbackText,
        ipAddress: row.IPAddress || '',
        createdAt: toIsoString(row.CreatedDate),
    };
}

async function readPermissions(executor = null) {
    const source = executor || (await getPool());
    const result = await requestFrom(source).query(`
        IF OBJECT_ID(N'Permission', N'U') IS NULL
        BEGIN
            SELECT
                CAST(NULL AS INT) AS IdPermission,
                CAST(NULL AS NVARCHAR(100)) AS PermissionCode,
                CAST(NULL AS NVARCHAR(200)) AS PermissionName,
                CAST(NULL AS NVARCHAR(100)) AS Category,
                CAST(NULL AS NVARCHAR(255)) AS Description,
                CAST(0 AS INT) AS RoleCount
            WHERE 1 = 0;
        END
        ELSE
        BEGIN
            SELECT
                permission.IdPermission,
                permission.PermissionCode,
                permission.PermissionName,
                permission.Category,
                permission.Description,
                CASE
                    WHEN OBJECT_ID(N'AppRolePermission', N'U') IS NULL THEN 0
                    ELSE (
                        SELECT COUNT(DISTINCT appRolePermission.IdRole)
                        FROM AppRolePermission AS appRolePermission
                        WHERE appRolePermission.IdPermission = permission.IdPermission
                          AND COALESCE(appRolePermission.IsEnabled, 1) = 1
                    )
                END AS RoleCount
            FROM Permission AS permission
            ORDER BY COALESCE(Category, N''), PermissionName, IdPermission;
        END
    `);

    return result.recordset
        .filter((row) => row.IdPermission)
        .map(mapPermissionRow);
}

async function readPositions(executor = null) {
    const source = executor || (await getPool());
    const result = await requestFrom(source).query(`
        IF OBJECT_ID(N'Position', N'U') IS NULL
        BEGIN
            SELECT
                CAST(NULL AS INT) AS IdPosition,
                CAST(NULL AS NVARCHAR(120)) AS PositionName,
                CAST(NULL AS NVARCHAR(255)) AS Description,
                CAST(1 AS BIT) AS IsActive,
                CAST(0 AS INT) AS MemberCount,
                CAST(NULL AS DATETIME2) AS CreatedDate,
                CAST(NULL AS DATETIME2) AS UpdatedDate
            WHERE 1 = 0;
        END
        ELSE
        BEGIN
            SELECT
                position.IdPosition,
                position.PositionName,
                position.Description,
                COALESCE(position.IsActive, 1) AS IsActive,
                (
                    SELECT COUNT(*)
                    FROM Member AS memberRecord
                    WHERE memberRecord.IdPosition = position.IdPosition
                       OR (
                            memberRecord.IdPosition IS NULL
                            AND UPPER(LTRIM(RTRIM(COALESCE(memberRecord.PositionName, N'')))) = UPPER(LTRIM(RTRIM(position.PositionName)))
                       )
                ) AS MemberCount,
                position.CreatedDate,
                position.UpdatedDate
            FROM Position AS position
            WHERE LTRIM(RTRIM(COALESCE(position.PositionName, N''))) <> N''
            ORDER BY
                CASE WHEN COALESCE(position.IsActive, 1) = 1 THEN 0 ELSE 1 END,
                position.PositionName,
                position.IdPosition;
        END
    `);

    return result.recordset
        .filter((row) => row.IdPosition && String(row.PositionName || '').trim())
        .map(mapPositionRow);
}

async function readOrganizationTypes(executor = null) {
    const source = executor || (await getPool());
    const hasOrganizationType = await objectExists(source, 'OrganizationType');
    if (!hasOrganizationType) {
        return [];
    }

    const hasOrganization = await objectExists(source, 'Organization');
    const result = await requestFrom(source).query(`
        SELECT
            organizationType.IdType,
            organizationType.TypeName,
            organizationType.Description,
            COALESCE(organizationType.IsActive, 1) AS IsActive,
            (
                SELECT COUNT(*)
                FROM Department AS department
                WHERE UPPER(LTRIM(RTRIM(COALESCE(department.DepartmentTypeName, N'')))) = UPPER(LTRIM(RTRIM(organizationType.TypeName)))
            ) AS DepartmentCount,
            ${hasOrganization ? `
            (
                SELECT COUNT(*)
                FROM Organization AS organizationRecord
                WHERE organizationRecord.IdType = organizationType.IdType
            )` : 'CAST(0 AS INT)'} AS OrganizationCount,
            organizationType.CreatedDate,
            organizationType.UpdatedDate
        FROM OrganizationType AS organizationType
        WHERE LTRIM(RTRIM(COALESCE(organizationType.TypeName, N''))) <> N''
        ORDER BY
            CASE WHEN COALESCE(organizationType.IsActive, 1) = 1 THEN 0 ELSE 1 END,
            organizationType.TypeName,
            organizationType.IdType;
    `);

    return result.recordset
        .filter((row) => row.IdType && String(row.TypeName || '').trim())
        .map(mapOrganizationTypeRow);
}

async function readOrganizations(executor = null) {
    const source = executor || (await getPool());
    const hasOrganization = await objectExists(source, 'Organization');
    if (!hasOrganization) {
        return [];
    }

    const hasOrganizationType = await objectExists(source, 'OrganizationType');
    const hasLegacyUser = await objectExists(source, 'User');
    const hasLegacyUserOrganization = hasLegacyUser
        ? await columnExists(source, 'User', 'IdOrganization')
        : false;
    const hasEventOrganization = await objectExists(source, 'EventOrganization');
    const hasDepartmentLegacyOrganization = await columnExists(source, 'Department', 'LegacyOrganizationId');
    const hasUpdatedDate = await columnExists(source, 'Organization', 'UpdatedDate');

    const result = await requestFrom(source).query(`
        SELECT
            organizationRecord.IdOrganization,
            organizationRecord.OrgName,
            organizationRecord.IdType,
            ${hasOrganizationType ? 'organizationType.TypeName' : 'CAST(NULL AS NVARCHAR(100))'} AS TypeName,
            organizationRecord.ParentOrgId,
            parentOrganization.OrgName AS ParentOrgName,
            organizationRecord.Address,
            organizationRecord.Phone,
            organizationRecord.Email,
            COALESCE(organizationRecord.IsActive, 1) AS IsActive,
            (
                SELECT COUNT(*)
                FROM Organization AS childOrganization
                WHERE childOrganization.ParentOrgId = organizationRecord.IdOrganization
            ) AS ChildCount,
            ${hasLegacyUserOrganization ? `
            (
                SELECT COUNT(*)
                FROM [User] AS legacyUser
                WHERE legacyUser.IdOrganization = organizationRecord.IdOrganization
            )` : 'CAST(0 AS INT)'} AS UserCount,
            ${hasEventOrganization ? `
            (
                SELECT COUNT(*)
                FROM EventOrganization AS eventOrganization
                WHERE eventOrganization.IdOrganization = organizationRecord.IdOrganization
            )` : 'CAST(0 AS INT)'} AS EventCount,
            ${hasDepartmentLegacyOrganization ? `
            (
                SELECT COUNT(*)
                FROM Department AS department
                WHERE department.LegacyOrganizationId = organizationRecord.IdOrganization
            )` : 'CAST(0 AS INT)'} AS LinkedDepartmentCount,
            organizationRecord.CreatedDate,
            ${hasUpdatedDate ? 'organizationRecord.UpdatedDate' : 'CAST(NULL AS DATETIME2)'} AS UpdatedDate
        FROM Organization AS organizationRecord
        LEFT JOIN Organization AS parentOrganization
            ON parentOrganization.IdOrganization = organizationRecord.ParentOrgId
        ${hasOrganizationType ? `
        LEFT JOIN OrganizationType AS organizationType
            ON organizationType.IdType = organizationRecord.IdType
        ` : ''}
        WHERE LTRIM(RTRIM(COALESCE(organizationRecord.OrgName, N''))) <> N''
        ORDER BY
            CASE WHEN COALESCE(organizationRecord.IsActive, 1) = 1 THEN 0 ELSE 1 END,
            organizationRecord.OrgName,
            organizationRecord.IdOrganization;
    `);

    return result.recordset
        .filter((row) => row.IdOrganization && String(row.OrgName || '').trim())
        .map(mapOrganizationRow);
}

async function readRolePermissionMap(roleIds, executor = null) {
    const normalizedRoleIds = uniqueStrings((Array.isArray(roleIds) ? roleIds : [roleIds])
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0));
    const permissionMap = new Map();

    normalizedRoleIds.forEach((roleId) => {
        permissionMap.set(Number(roleId), []);
    });

    if (normalizedRoleIds.length === 0) {
        return permissionMap;
    }

    const source = executor || (await getPool());
    const result = await requestFrom(source).query(`
        IF OBJECT_ID(N'AppRolePermission', N'U') IS NULL
           OR OBJECT_ID(N'Permission', N'U') IS NULL
        BEGIN
            SELECT
                CAST(NULL AS INT) AS IdRole,
                CAST(NULL AS INT) AS IdPermission,
                CAST(NULL AS NVARCHAR(100)) AS PermissionCode,
                CAST(NULL AS NVARCHAR(200)) AS PermissionName,
                CAST(NULL AS NVARCHAR(100)) AS Category,
                CAST(NULL AS NVARCHAR(255)) AS Description
            WHERE 1 = 0;
        END
        ELSE
        BEGIN
            SELECT
                appRolePermission.IdRole,
                permission.IdPermission,
                permission.PermissionCode,
                permission.PermissionName,
                permission.Category,
                permission.Description
            FROM AppRolePermission AS appRolePermission
            INNER JOIN Permission AS permission ON permission.IdPermission = appRolePermission.IdPermission
            WHERE appRolePermission.IdRole IN (${normalizedRoleIds.join(',')})
              AND COALESCE(appRolePermission.IsEnabled, 1) = 1
            ORDER BY
                appRolePermission.IdRole,
                COALESCE(permission.Category, N''),
                permission.PermissionName,
                permission.IdPermission;
        END
    `);

    result.recordset.forEach((row) => {
        const roleId = Number(row.IdRole);
        if (!permissionMap.has(roleId)) {
            permissionMap.set(roleId, []);
        }

        permissionMap.get(roleId).push(mapPermissionRow(row));
    });

    return permissionMap;
}

async function readUserPermissionMap(userIds, executor = null) {
    const normalizedUserIds = uniqueStrings((Array.isArray(userIds) ? userIds : [userIds])
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0));
    const permissionMap = new Map();

    normalizedUserIds.forEach((userId) => {
        permissionMap.set(Number(userId), []);
    });

    if (normalizedUserIds.length === 0) {
        return permissionMap;
    }

    const source = executor || (await getPool());
    const result = await requestFrom(source).query(`
        IF OBJECT_ID(N'AppUserPermission', N'U') IS NULL
           OR OBJECT_ID(N'Permission', N'U') IS NULL
        BEGIN
            SELECT
                CAST(NULL AS INT) AS IdUser,
                CAST(NULL AS INT) AS IdPermission,
                CAST(NULL AS NVARCHAR(100)) AS PermissionCode,
                CAST(NULL AS NVARCHAR(200)) AS PermissionName,
                CAST(NULL AS NVARCHAR(100)) AS Category,
                CAST(NULL AS NVARCHAR(255)) AS Description
            WHERE 1 = 0;
        END
        ELSE
        BEGIN
            SELECT
                appUserPermission.IdUser,
                permission.IdPermission,
                permission.PermissionCode,
                permission.PermissionName,
                permission.Category,
                permission.Description
            FROM AppUserPermission AS appUserPermission
            INNER JOIN Permission AS permission ON permission.IdPermission = appUserPermission.IdPermission
            WHERE appUserPermission.IdUser IN (${normalizedUserIds.join(',')})
              AND COALESCE(appUserPermission.IsEnabled, 1) = 1
            ORDER BY
                appUserPermission.IdUser,
                COALESCE(permission.Category, N''),
                permission.PermissionName,
                permission.IdPermission;
        END
    `);

    result.recordset.forEach((row) => {
        const userId = Number(row.IdUser);
        if (!permissionMap.has(userId)) {
            permissionMap.set(userId, []);
        }

        permissionMap.get(userId).push(mapPermissionRow(row));
    });

    return permissionMap;
}

function mergeUserPermissions(user, assignedPermissions = [], availablePermissions = []) {
    const mappedPermissions = Array.isArray(assignedPermissions) ? assignedPermissions : [];
    const permissionCodes = normalizePermissionCodes(mappedPermissions.map((item) => item.code));
    const permissionByCode = new Map(mappedPermissions.map((item) => [normalizePermissionCode(item.code), item]));
    const fallbackDefinitions = new Map((availablePermissions || []).map((item) => [normalizePermissionCode(item.code), item]));
    const permissions = permissionCodes.map((code) => permissionByCode.get(code) || fallbackDefinitions.get(code) || {
        code,
        name: code,
        category: 'Khac',
        description: '',
    });
    const effectivePermissionCodes = isAdmin(user)
        ? normalizePermissionCodes((availablePermissions || []).map((item) => item.code))
        : permissionCodes;

    return {
        ...user,
        permissionCodes,
        permissions,
        permissionNames: permissions.map((item) => item.name),
        permissionCount: permissions.length,
        isFullAccess: isAdmin(user),
        effectivePermissionCodes,
        effectivePermissionCount: effectivePermissionCodes.length,
    };
}

async function attachPermissionsToUsers(users, executor = null) {
    const source = executor || (await getPool());
    const normalizedUsers = Array.isArray(users) ? users : [];
    if (normalizedUsers.length === 0) {
        return [];
    }

    const availablePermissions = await readPermissions(source);
    const rolePermissionMap = await readRolePermissionMap(normalizedUsers.map((user) => user.roleId), source);

    return normalizedUsers.map((user) =>
        mergeUserPermissions(user, rolePermissionMap.get(Number(user.roleId)) || [], availablePermissions)
    );
}

function ensureAdmin(actor) {
    if (!isAdmin(actor)) {
        throw new StorageError(403, 'Ban khong co quyen thuc hien thao tac nay.');
    }
}

function hasPermission(actor, permissionCode) {
    return isAdmin(actor) || actorPermissionSet(actor).has(normalizePermissionCode(permissionCode));
}

function hasAnyPermission(actor, permissionCodes) {
    if (isAdmin(actor)) {
        return true;
    }

    const requestedCodes = normalizePermissionCodes(permissionCodes);
    if (requestedCodes.length === 0) {
        return false;
    }

    const permissions = actorPermissionSet(actor);
    return requestedCodes.some((code) => permissions.has(code));
}

function ensurePermission(actor, permissionCode, message = 'Ban khong co quyen thuc hien thao tac nay.') {
    if (!hasPermission(actor, permissionCode)) {
        throw new StorageError(403, message);
    }
}

function ensureAnyPermission(actor, permissionCodes, message = 'Ban khong co quyen thuc hien thao tac nay.') {
    if (!hasAnyPermission(actor, permissionCodes)) {
        throw new StorageError(403, message);
    }
}

function ensureMemberManager(actor) {
    if (!hasAnyPermission(actor, MEMBER_PERMISSION_CODES)) {
        throw new StorageError(403, 'Ban khong co quyen quan ly thanh vien.');
    }
}

function ensureDepartmentScope(actor, departmentId) {
    if (isAdmin(actor)) {
        return;
    }

    if (!departmentId || Number(departmentId) !== Number(actor.departmentId)) {
        throw new StorageError(403, 'Tai khoan nay chi duoc quan ly thanh vien trong khoa/phong duoc giao.');
    }
}

async function ensureSeedData(executor) {
    await executor.request().query(`
        MERGE AppRole AS target
        USING (
            VALUES
                (N'ADMIN', N'Admin', N'Toan quyen he thong'),
                (N'MEMBER', N'Member', N'Quan ly thanh vien theo khoa/phong')
        ) AS source(RoleCode, RoleName, Description)
            ON target.RoleCode = source.RoleCode
        WHEN MATCHED THEN
            UPDATE SET
                RoleName = source.RoleName,
                Description = source.Description
        WHEN NOT MATCHED THEN
            INSERT (RoleCode, RoleName, Description)
            VALUES (source.RoleCode, source.RoleName, source.Description);
    `);

    const adminHash = hashPassword('admin123');
    await executor.request()
        .input('AdminUserName', sql.NVarChar(100), 'admin')
        .input('AdminPasswordHash', sql.NVarChar(255), adminHash)
        .query(`
            DECLARE @RoleId INT = (
                SELECT TOP 1 IdRole
                FROM AppRole
                WHERE RoleCode = N'ADMIN'
            );

            IF @RoleId IS NOT NULL
               AND NOT EXISTS (SELECT 1 FROM AppUser WHERE UserName = @AdminUserName)
            BEGIN
                INSERT INTO AppUser (UserName, PasswordHash, FullName, IdRole, IsActive)
                VALUES (@AdminUserName, @AdminPasswordHash, N'Quan tri he thong', @RoleId, 1);
            END
        `);
}

async function initializeStorage() {
    await initializeDatabase();
    const pool = await getPool();
    await ensureSeedData(pool);
}

async function readRoles(executor = null) {
    const source = executor || (await getPool());
    const result = await requestFrom(source).query(`
        SELECT
            role.IdRole,
            role.RoleCode,
            role.RoleName,
            role.Description,
            CASE WHEN role.RoleCode IN (N'ADMIN', N'MEMBER') THEN 1 ELSE 0 END AS IsSystem,
            (
                SELECT COUNT(*)
                FROM AppUser AS appUser
                WHERE appUser.IdRole = role.IdRole
            ) AS UserCount,
            (
                SELECT COUNT(*)
                FROM AppRolePermission AS appRolePermission
                WHERE appRolePermission.IdRole = role.IdRole
                  AND COALESCE(appRolePermission.IsEnabled, 1) = 1
            ) AS PermissionCount
        FROM AppRole
        AS role
        ORDER BY IdRole
    `);

    const permissionsByRole = await readRolePermissionMap(result.recordset.map((row) => row.IdRole), source);
    return result.recordset.map((row) =>
        mapRoleRow({
            ...row,
            PermissionCodesJson: JSON.stringify((permissionsByRole.get(Number(row.IdRole)) || []).map((item) => item.code)),
            PermissionsJson: JSON.stringify(permissionsByRole.get(Number(row.IdRole)) || []),
        })
    );
}

async function readDepartments(executor = null) {
    const source = executor || (await getPool());
    const result = await source.request().query(`
        SELECT
            department.IdDepartment,
            department.DepartmentName,
            department.Description,
            department.DepartmentTypeName,
            department.ParentDepartmentId,
            parentDepartment.DepartmentName AS ParentDepartmentName,
            department.Address,
            department.Phone,
            department.Email,
            department.LegacyOrganizationId,
            department.IsActive,
            department.CreatedDate,
            department.UpdatedDate
        FROM Department AS department
        LEFT JOIN Department AS parentDepartment
            ON parentDepartment.IdDepartment = department.ParentDepartmentId
        ORDER BY
            COALESCE(department.DepartmentTypeName, N''),
            department.DepartmentName,
            department.IdDepartment
    `);

    return result.recordset.map(mapDepartmentRow);
}

async function readDepartmentTypes(executor = null) {
    const source = executor || (await getPool());
    const organizationTypes = await readOrganizationTypes(source);
    if (organizationTypes.length > 0) {
        return uniqueStrings(organizationTypes.map((item) => item.name));
    }

    const result = await requestFrom(source).query(`
        SELECT DISTINCT DepartmentTypeName
        FROM Department
        WHERE LTRIM(RTRIM(COALESCE(DepartmentTypeName, N''))) <> N'';
    `);

    return uniqueStrings(result.recordset.map((row) => row.DepartmentTypeName));
}

async function getUserById(userId, executor = null) {
    const source = executor || (await getPool());
    const result = await requestFrom(source)
        .input('UserId', sql.Int, Number(userId))
        .query(`
            SELECT
                u.IdUser,
                u.UserName,
                u.FullName,
                u.IdRole,
                r.RoleCode,
                r.RoleName,
                u.IdDepartment,
                d.DepartmentName,
                u.IsActive,
                u.CreatedDate,
                u.UpdatedDate,
                u.LastLoginDate
            FROM AppUser AS u
            INNER JOIN AppRole AS r ON r.IdRole = u.IdRole
            LEFT JOIN Department AS d ON d.IdDepartment = u.IdDepartment
            WHERE u.IdUser = @UserId
        `);

    const row = result.recordset[0];
    if (!row) {
        return null;
    }

    const [user] = await attachPermissionsToUsers([mapUserRow(row)], source);
    return user || null;
}

async function readSystemSettings(executor = null) {
    const source = executor || (await getPool());
    const result = await source.request().query(`
        IF OBJECT_ID(N'SystemConfig', N'U') IS NULL
        BEGIN
            SELECT CAST(NULL AS NVARCHAR(500)) AS CleanupAfterHours;
        END
        ELSE
        BEGIN
            SELECT MAX(CASE WHEN ConfigKey = N'CleanupAfterHours' THEN ConfigValue END) AS CleanupAfterHours
            FROM SystemConfig;
        END
    `);

    return mapSystemSettingsRow(result.recordset[0] || {});
}

async function getReferenceData(actor = null) {
    const shouldIncludeOrganizations = !actor || isAdmin(actor);
    const [departments, roles, permissions, organizationTypes, positions, organizations] = await Promise.all([
        readDepartments(),
        readRoles(),
        readPermissions(),
        readOrganizationTypes(),
        readPositions(),
        shouldIncludeOrganizations ? readOrganizations() : Promise.resolve([]),
    ]);
    const scopedDepartments = !actor || isAdmin(actor)
        ? departments
        : departments.filter((department) => Number(department.id) === Number(actor.departmentId));

    return {
        departments: scopedDepartments,
        departmentTypes: uniqueStrings(organizationTypes.map((item) => item.name)),
        organizations,
        organizationTypes,
        roles,
        permissions,
        positions,
    };
}

async function getDashboard(actor) {
    const pool = await getPool();
    const canViewUsers = hasAnyPermission(actor, USER_PERMISSION_CODES);
    const canViewMembers = hasAnyPermission(actor, MEMBER_PERMISSION_CODES);
    const canViewEvents = hasAnyPermission(actor, [...EVENT_PERMISSION_CODES, ...CHECKIN_PERMISSION_CODES, ...FEEDBACK_PERMISSION_CODES]);
    const canViewCheckins = hasAnyPermission(actor, CHECKIN_PERMISSION_CODES);
    const canViewFeedback = hasAnyPermission(actor, FEEDBACK_PERMISSION_CODES);
    const departmentScopeClause = isAdmin(actor)
        ? ''
        : 'WHERE m.IdDepartment = @DepartmentId';
    const eventScopeClause = isAdmin(actor)
        ? ''
        : 'INNER JOIN ConferenceEventDepartment AS ed ON ed.IdEvent = e.IdEvent AND ed.IdDepartment = @DepartmentId';
    const checkinScopeClause = isAdmin(actor)
        ? ''
        : 'INNER JOIN Member AS m ON m.IdMember = c.IdMember AND m.IdDepartment = @DepartmentId';
    const feedbackScopeClause = isAdmin(actor)
        ? ''
        : `
            INNER JOIN Member AS m
                ON m.IdMember = f.IdMember
               AND m.IdDepartment = @DepartmentId
        `;

    const requestFactory = () => {
        const request = pool.request();
        if (!isAdmin(actor)) {
            request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        }
        return request;
    };

    const [departmentResult, userResult, memberResult, eventResult, checkinResult, feedbackResult] = await Promise.all([
        pool.request().query(`
            SELECT COUNT(*) AS TotalDepartments
            FROM Department
            WHERE IsActive = 1
        `),
        canViewUsers
            ? pool.request().query(`
                SELECT COUNT(*) AS TotalUsers
                FROM AppUser
            `)
            : Promise.resolve({ recordset: [{ TotalUsers: 0 }] }),
        canViewMembers
            ? requestFactory().query(`
            SELECT
                COUNT(*) AS TotalMembers,
                SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END) AS ActiveMembers
            FROM Member AS m
            ${departmentScopeClause}
        `)
            : Promise.resolve({ recordset: [{ TotalMembers: 0, ActiveMembers: 0 }] }),
        canViewEvents
            ? requestFactory().query(`
            SELECT
                COUNT(DISTINCT e.IdEvent) AS TotalEvents,
                SUM(CASE WHEN SYSDATETIME() BETWEEN e.StartTime AND e.EndTime AND e.IsActive = 1 THEN 1 ELSE 0 END) AS LiveEvents
            FROM ConferenceEvent AS e
            ${eventScopeClause}
            WHERE e.IsActive = 1
        `)
            : Promise.resolve({ recordset: [{ TotalEvents: 0, LiveEvents: 0 }] }),
        canViewCheckins
            ? requestFactory().query(`
            SELECT COUNT(*) AS TotalCheckins
            FROM ConferenceCheckin AS c
            ${checkinScopeClause}
        `)
            : Promise.resolve({ recordset: [{ TotalCheckins: 0 }] }),
        canViewFeedback
            ? requestFactory().query(`
            SELECT COUNT(*) AS TotalFeedback
            FROM ConferenceFeedback AS f
            ${feedbackScopeClause}
        `)
            : Promise.resolve({ recordset: [{ TotalFeedback: 0 }] }),
    ]);

    return {
        totalDepartments: Number(departmentResult.recordset[0]?.TotalDepartments || 0),
        totalUsers: Number(userResult.recordset[0]?.TotalUsers || 0),
        totalMembers: Number(memberResult.recordset[0]?.TotalMembers || 0),
        activeMembers: Number(memberResult.recordset[0]?.ActiveMembers || 0),
        totalEvents: Number(eventResult.recordset[0]?.TotalEvents || 0),
        liveEvents: Number(eventResult.recordset[0]?.LiveEvents || 0),
        totalCheckins: Number(checkinResult.recordset[0]?.TotalCheckins || 0),
        totalFeedback: Number(feedbackResult.recordset[0]?.TotalFeedback || 0),
    };
}

module.exports = {
    sql,
    getPool,
    StorageError,
    MATCH_DISTANCE_THRESHOLD,
    MATCH_AMBIGUITY_GAP,
    DEFAULT_CLEANUP_AFTER_HOURS,
    USER_PERMISSION_CODES,
    MEMBER_PERMISSION_CODES,
    EVENT_PERMISSION_CODES,
    CHECKIN_PERMISSION_CODES,
    FEEDBACK_PERMISSION_CODES,
    toIsoString,
    parseJsonArray,
    uniqueStrings,
    normalizeIdList,
    normalizeDescriptor,
    normalizeFacePayload,
    euclideanDistance,
    confidenceFromDistance,
    deriveEventStatus,
    eventRequiresPassword,
    normalizeCleanupAfterHours,
    canClearEventLogs,
    objectExists,
    columnExists,
    mapDepartmentRow,
    mapRoleRow,
    mapPermissionRow,
    mapPositionRow,
    mapOrganizationRow,
    mapOrganizationTypeRow,
    mapUserRow,
    mapMemberRow,
    mapMemberFaceRow,
    mapSystemSettingsRow,
    mapEventSummary,
    mapDocumentRow,
    mapCheckinRow,
    mapFeedbackRow,
    normalizePermissionCode,
    normalizePermissionCodes,
    isAdmin,
    hasPermission,
    hasAnyPermission,
    ensureAdmin,
    ensurePermission,
    ensureAnyPermission,
    ensureMemberManager,
    ensureDepartmentScope,
    initializeStorage,
    readRoles,
    readPermissions,
    readPositions,
    readOrganizations,
    readOrganizationTypes,
    readDepartments,
    readDepartmentTypes,
    attachPermissionsToUsers,
    getUserById,
    readSystemSettings,
    getReferenceData,
    getDashboard,
};
