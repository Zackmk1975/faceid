const {
    sql,
    getPool,
    StorageError,
    ensureAdmin,
    ensureAnyPermission,
    ensurePermission,
    isAdmin,
    normalizePermissionCodes,
    USER_PERMISSION_CODES,
    objectExists,
    columnExists,
    readDepartments,
    readOrganizations,
    readOrganizationTypes,
    readPositions,
    readRoles,
    readPermissions,
    readSystemSettings,
    attachPermissionsToUsers,
    mapUserRow,
} = require('./common');
const { hashPassword } = require('../security');

function normalizeSampleText(value) {
    return String(value || '').trim();
}

function buildSampleList(values, limit = 5) {
    const samples = [];
    const seen = new Set();

    (Array.isArray(values) ? values : []).forEach((value) => {
        const normalized = normalizeSampleText(value);
        if (!normalized) {
            return;
        }
        const key = normalized.toUpperCase();
        if (seen.has(key)) {
            return;
        }
        seen.add(key);
        if (samples.length < limit) {
            samples.push(normalized);
        }
    });

    return samples;
}

function appendConflictSection(lines, label, count, samples = []) {
    if (!count) {
        return;
    }

    const normalizedSamples = buildSampleList(samples);
    const suffix = normalizedSamples.length > 0
        ? `: ${normalizedSamples.join(', ')}${count > normalizedSamples.length ? `, +${count - normalizedSamples.length} khac` : ''}`
        : '';
    lines.push(`- ${label} (${count})${suffix}`);
}

function buildConflictMessage(title, sections = [], footer = '') {
    const lines = [title];
    sections.forEach((section) => {
        appendConflictSection(lines, section.label, Number(section.count || 0), section.samples || []);
    });

    if (footer) {
        lines.push('', footer);
    }

    return lines.join('\n');
}

function quoteSqlIdentifier(name) {
    return `[${String(name || '').replace(/]/g, ']]')}]`;
}

async function describeForeignKeyReferences(executor, targetTableName, targetColumnName, targetId) {
    const referencesResult = await requestFrom(executor)
        .input('TargetObjectName', sql.NVarChar(256), `dbo.${String(targetTableName || '').trim()}`)
        .input('TargetColumnName', sql.NVarChar(128), String(targetColumnName || '').trim())
        .query(`
            SELECT
                fk.name AS ForeignKeyName,
                OBJECT_SCHEMA_NAME(fkc.parent_object_id) AS ParentSchemaName,
                OBJECT_NAME(fkc.parent_object_id) AS ParentTableName,
                parentColumn.name AS ParentColumnName
            FROM sys.foreign_key_columns AS fkc
            INNER JOIN sys.foreign_keys AS fk
                ON fk.object_id = fkc.constraint_object_id
            INNER JOIN sys.columns AS parentColumn
                ON parentColumn.object_id = fkc.parent_object_id
               AND parentColumn.column_id = fkc.parent_column_id
            INNER JOIN sys.columns AS referencedColumn
                ON referencedColumn.object_id = fkc.referenced_object_id
               AND referencedColumn.column_id = fkc.referenced_column_id
            WHERE fkc.referenced_object_id = OBJECT_ID(@TargetObjectName, N'U')
              AND referencedColumn.name = @TargetColumnName
            ORDER BY
                OBJECT_SCHEMA_NAME(fkc.parent_object_id),
                OBJECT_NAME(fkc.parent_object_id),
                parentColumn.name;
        `);

    const references = [];

    for (const row of referencesResult.recordset || []) {
        const schemaName = normalizeSampleText(row.ParentSchemaName) || 'dbo';
        const tableName = normalizeSampleText(row.ParentTableName);
        const columnName = normalizeSampleText(row.ParentColumnName);
        if (!tableName || !columnName) {
            continue;
        }

        const countResult = await requestFrom(executor)
            .input('TargetId', sql.Int, Number(targetId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM ${quoteSqlIdentifier(schemaName)}.${quoteSqlIdentifier(tableName)}
                WHERE ${quoteSqlIdentifier(columnName)} = @TargetId
            `);

        const count = Number(countResult.recordset[0]?.TotalCount || 0);
        if (!count) {
            continue;
        }

        references.push({
            foreignKeyName: row.ForeignKeyName,
            schemaName,
            tableName,
            columnName,
            count,
            samples: await getReferenceSamples(executor, schemaName, tableName, columnName, targetId),
        });
    }

    return references;
}

async function getReferenceSamples(executor, schemaName, tableName, columnName, targetId, limit = 5) {
    const normalizedTable = String(tableName || '').trim().toUpperCase();
    const normalizedColumn = String(columnName || '').trim().toUpperCase();
    const safeSchema = quoteSqlIdentifier(schemaName || 'dbo');
    const safeTable = quoteSqlIdentifier(tableName);
    const safeColumn = quoteSqlIdentifier(columnName);

    if (normalizedTable === 'DEPARTMENT' && normalizedColumn === 'PARENTDEPARTMENTID') {
        const result = await requestFrom(executor)
            .input('TargetId', sql.Int, Number(targetId))
            .input('LimitRows', sql.Int, limit)
            .query(`
                SELECT TOP (@LimitRows) DepartmentName AS SampleName
                FROM ${safeSchema}.${safeTable}
                WHERE ${safeColumn} = @TargetId
                ORDER BY DepartmentName, IdDepartment;
            `);
        return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
    }

    if (normalizedTable === 'CONFERENCEEVENTDEPARTMENT') {
        const hasConferenceEvent = await objectExists(executor, 'ConferenceEvent');
        if (hasConferenceEvent) {
            const result = await requestFrom(executor)
                .input('TargetId', sql.Int, Number(targetId))
                .input('LimitRows', sql.Int, limit)
                .query(`
                    SELECT TOP (@LimitRows) eventRecord.EventName AS SampleName
                    FROM ${safeSchema}.${safeTable} AS eventDepartment
                    INNER JOIN ConferenceEvent AS eventRecord ON eventRecord.IdEvent = eventDepartment.IdEvent
                    WHERE eventDepartment.${safeColumn} = @TargetId
                    ORDER BY eventRecord.StartTime DESC, eventRecord.EventName, eventRecord.IdEvent;
                `);
            return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
        }
    }

    if (normalizedTable === 'EVENTDEPARTMENT') {
        const hasEvent = await objectExists(executor, 'Event');
        if (hasEvent) {
            const result = await requestFrom(executor)
                .input('TargetId', sql.Int, Number(targetId))
                .input('LimitRows', sql.Int, limit)
                .query(`
                    SELECT TOP (@LimitRows) legacyEvent.EventName AS SampleName
                    FROM ${safeSchema}.${safeTable} AS eventDepartment
                    INNER JOIN Event AS legacyEvent ON legacyEvent.IdEvent = eventDepartment.IdEvent
                    WHERE eventDepartment.${safeColumn} = @TargetId
                    ORDER BY legacyEvent.StartTime DESC, legacyEvent.EventName, legacyEvent.IdEvent;
                `);
            return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
        }
    }

    if (normalizedTable === 'MEMBER') {
        const result = await requestFrom(executor)
            .input('TargetId', sql.Int, Number(targetId))
            .input('LimitRows', sql.Int, limit)
            .query(`
                SELECT TOP (@LimitRows) FullName AS SampleName
                FROM ${safeSchema}.${safeTable}
                WHERE ${safeColumn} = @TargetId
                ORDER BY FullName, IdMember;
            `);
        return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
    }

    if (normalizedTable === 'APPUSER') {
        const result = await requestFrom(executor)
            .input('TargetId', sql.Int, Number(targetId))
            .input('LimitRows', sql.Int, limit)
            .query(`
                SELECT TOP (@LimitRows)
                    COALESCE(NULLIF(LTRIM(RTRIM(FullName)), N''), NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20)))) AS SampleName
                FROM ${safeSchema}.${safeTable}
                WHERE ${safeColumn} = @TargetId
                ORDER BY UserName, IdUser;
            `);
        return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
    }

    if (normalizedTable === 'USER') {
        const hasFullName = await columnExists(executor, `${schemaName}.${tableName}`, 'FullName');
        const hasUserName = await columnExists(executor, `${schemaName}.${tableName}`, 'UserName');
        const sampleExpression = hasFullName && hasUserName
            ? `COALESCE(NULLIF(LTRIM(RTRIM(FullName)), N''), NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20))))`
            : hasUserName
                ? `COALESCE(NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20))))`
                : `CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20)))`;
        const result = await requestFrom(executor)
            .input('TargetId', sql.Int, Number(targetId))
            .input('LimitRows', sql.Int, limit)
            .query(`
                SELECT TOP (@LimitRows) ${sampleExpression} AS SampleName
                FROM ${safeSchema}.${safeTable}
                WHERE ${safeColumn} = @TargetId
                ORDER BY IdUser;
            `);
        return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
    }

    if (normalizedTable === 'ORGANIZATION') {
        const hasOrgName = await columnExists(executor, `${schemaName}.${tableName}`, 'OrgName');
        if (hasOrgName) {
            const result = await requestFrom(executor)
                .input('TargetId', sql.Int, Number(targetId))
                .input('LimitRows', sql.Int, limit)
                .query(`
                    SELECT TOP (@LimitRows) OrgName AS SampleName
                    FROM ${safeSchema}.${safeTable}
                    WHERE ${safeColumn} = @TargetId
                    ORDER BY OrgName, IdOrganization;
                `);
            return buildSampleList(result.recordset.map((row) => row.SampleName), limit);
        }
    }

    return [];
}

async function getDepartmentDependencySummary(executor, departmentId) {
    const hasConferenceEventDepartment = await objectExists(executor, 'ConferenceEventDepartment');
    const hasEventDepartment = await objectExists(executor, 'EventDepartment');
    const hasEventOrganization = await objectExists(executor, 'EventOrganization');
    const hasOrganization = await objectExists(executor, 'Organization');
    const hasLegacyUser = await objectExists(executor, 'User');
    const legacyUserHasDepartment = hasLegacyUser ? await columnExists(executor, 'User', 'IdDepartment') : false;
    const legacyUserHasOrganization = hasLegacyUser ? await columnExists(executor, 'User', 'IdOrganization') : false;

    const baseResult = await executor.request()
        .input('DepartmentId', sql.Int, Number(departmentId))
        .query(`
            SELECT
                (SELECT COUNT(*) FROM Member WHERE IdDepartment = @DepartmentId) AS MemberCount,
                (SELECT COUNT(*) FROM AppUser WHERE IdDepartment = @DepartmentId) AS UserCount,
                (SELECT COUNT(*) FROM Department WHERE ParentDepartmentId = @DepartmentId) AS ChildDepartmentCount
        `);

    const memberSamplesResult = await requestFrom(executor)
        .input('DepartmentId', sql.Int, Number(departmentId))
        .query(`
            SELECT TOP (5) FullName AS SampleName
            FROM Member
            WHERE IdDepartment = @DepartmentId
            ORDER BY FullName, IdMember
        `);

    const userSamplesResult = await requestFrom(executor)
        .input('DepartmentId', sql.Int, Number(departmentId))
        .query(`
            SELECT TOP (5)
                COALESCE(NULLIF(LTRIM(RTRIM(FullName)), N''), NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20)))) AS SampleName
            FROM AppUser
            WHERE IdDepartment = @DepartmentId
            ORDER BY UserName, IdUser
        `);

    const childDepartmentSamplesResult = await requestFrom(executor)
        .input('DepartmentId', sql.Int, Number(departmentId))
        .query(`
            SELECT TOP (5) DepartmentName AS SampleName
            FROM Department
            WHERE ParentDepartmentId = @DepartmentId
            ORDER BY DepartmentName, IdDepartment
        `);

    let eventCount = 0;
    let eventSamples = [];
    if (hasConferenceEventDepartment) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM ConferenceEventDepartment
                WHERE IdDepartment = @DepartmentId
            `);
        eventCount = Number(result.recordset[0]?.TotalCount || 0);

        const sampleResult = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT TOP (5) eventRecord.EventName AS SampleName
                FROM ConferenceEventDepartment AS eventDepartment
                INNER JOIN ConferenceEvent AS eventRecord ON eventRecord.IdEvent = eventDepartment.IdEvent
                WHERE eventDepartment.IdDepartment = @DepartmentId
                ORDER BY eventRecord.StartTime DESC, eventRecord.EventName, eventRecord.IdEvent
            `);
        eventSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
    } else if (hasEventOrganization && hasOrganization) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM EventOrganization AS eo
                INNER JOIN Organization AS o ON o.IdOrganization = eo.IdOrganization
                INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
                WHERE d.IdDepartment = @DepartmentId
            `);
        eventCount = Number(result.recordset[0]?.TotalCount || 0);

        if (await objectExists(executor, 'Event')) {
            const sampleResult = await requestFrom(executor)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    SELECT TOP (5) legacyEvent.EventName AS SampleName
                    FROM EventOrganization AS eventOrganization
                    INNER JOIN Organization AS organizationRecord ON organizationRecord.IdOrganization = eventOrganization.IdOrganization
                    INNER JOIN Department AS department ON department.DepartmentName = organizationRecord.OrgName
                    INNER JOIN Event AS legacyEvent ON legacyEvent.IdEvent = eventOrganization.IdEvent
                    WHERE department.IdDepartment = @DepartmentId
                    ORDER BY legacyEvent.StartTime DESC, legacyEvent.EventName, legacyEvent.IdEvent
                `);
            eventSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
        }
    }

    let legacyEventCount = 0;
    let legacyEventSamples = [];
    if (hasEventDepartment) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM EventDepartment
                WHERE IdDepartment = @DepartmentId
            `);
        legacyEventCount = Number(result.recordset[0]?.TotalCount || 0);

        if (await objectExists(executor, 'Event')) {
            const sampleResult = await requestFrom(executor)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    SELECT TOP (5) legacyEvent.EventName AS SampleName
                    FROM EventDepartment AS eventDepartment
                    INNER JOIN Event AS legacyEvent ON legacyEvent.IdEvent = eventDepartment.IdEvent
                    WHERE eventDepartment.IdDepartment = @DepartmentId
                    ORDER BY legacyEvent.StartTime DESC, legacyEvent.EventName, legacyEvent.IdEvent
                `);
            legacyEventSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
        }
    }

    let legacyOrganizationEventCount = 0;
    let legacyOrganizationEventSamples = [];
    if (hasEventOrganization && hasOrganization) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM EventOrganization AS eventOrganization
                INNER JOIN Organization AS organizationRecord ON organizationRecord.IdOrganization = eventOrganization.IdOrganization
                INNER JOIN Department AS department ON department.DepartmentName = organizationRecord.OrgName
                WHERE department.IdDepartment = @DepartmentId
            `);
        legacyOrganizationEventCount = Number(result.recordset[0]?.TotalCount || 0);

        if (await objectExists(executor, 'Event')) {
            const sampleResult = await requestFrom(executor)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    SELECT TOP (5) legacyEvent.EventName AS SampleName
                    FROM EventOrganization AS eventOrganization
                    INNER JOIN Organization AS organizationRecord ON organizationRecord.IdOrganization = eventOrganization.IdOrganization
                    INNER JOIN Department AS department ON department.DepartmentName = organizationRecord.OrgName
                    INNER JOIN Event AS legacyEvent ON legacyEvent.IdEvent = eventOrganization.IdEvent
                    WHERE department.IdDepartment = @DepartmentId
                    ORDER BY legacyEvent.StartTime DESC, legacyEvent.EventName, legacyEvent.IdEvent
                `);
            legacyOrganizationEventSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
        }
    }

    let legacyUserCount = 0;
    let legacyUserSamples = [];
    if (legacyUserHasDepartment) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM [User]
                WHERE IdDepartment = @DepartmentId
            `);
        legacyUserCount = Number(result.recordset[0]?.TotalCount || 0);

        const sampleResult = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT TOP (5)
                    COALESCE(NULLIF(LTRIM(RTRIM(FullName)), N''), NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20)))) AS SampleName
                FROM [User]
                WHERE IdDepartment = @DepartmentId
                ORDER BY IdUser
            `);
        legacyUserSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
    } else if (legacyUserHasOrganization && hasOrganization) {
        const result = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM [User] AS u
                INNER JOIN Organization AS o ON o.IdOrganization = u.IdOrganization
                INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
                WHERE d.IdDepartment = @DepartmentId
            `);
        legacyUserCount = Number(result.recordset[0]?.TotalCount || 0);

        const sampleResult = await requestFrom(executor)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                SELECT TOP (5)
                    COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), N''), NULLIF(LTRIM(RTRIM(u.UserName)), N''), CONCAT(N'User #', CAST(u.IdUser AS NVARCHAR(20)))) AS SampleName
                FROM [User] AS u
                INNER JOIN Organization AS o ON o.IdOrganization = u.IdOrganization
                INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
                WHERE d.IdDepartment = @DepartmentId
                ORDER BY u.IdUser
            `);
        legacyUserSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
    }

    const dependency = baseResult.recordset[0] || {};
    return {
        memberCount: Number(dependency.MemberCount || 0),
        memberSamples: buildSampleList(memberSamplesResult.recordset.map((row) => row.SampleName)),
        userCount: Number(dependency.UserCount || 0),
        userSamples: buildSampleList(userSamplesResult.recordset.map((row) => row.SampleName)),
        eventCount,
        eventSamples,
        legacyEventCount,
        legacyEventSamples,
        legacyOrganizationEventCount,
        legacyOrganizationEventSamples,
        legacyUserCount,
        legacyUserSamples,
        childDepartmentCount: Number(dependency.ChildDepartmentCount || 0),
        childDepartmentSamples: buildSampleList(childDepartmentSamplesResult.recordset.map((row) => row.SampleName)),
    };
}

function buildDepartmentDependencyMessage(summary) {
    return buildConflictMessage(
        'Khong the xoa khoa/phong nay vi van con du lieu lien quan:',
        [
            { label: 'Don vi con', count: summary.childDepartmentCount, samples: summary.childDepartmentSamples },
            { label: 'Thanh vien', count: summary.memberCount, samples: summary.memberSamples },
            { label: 'Tai khoan he thong', count: summary.userCount, samples: summary.userSamples },
            { label: 'Su kien he thong', count: summary.eventCount, samples: summary.eventSamples },
            { label: 'Lien ket su kien cu', count: summary.legacyEventCount, samples: summary.legacyEventSamples },
            { label: 'Su kien legacy theo organization', count: summary.legacyOrganizationEventCount, samples: summary.legacyOrganizationEventSamples },
            { label: 'Tai khoan cu', count: summary.legacyUserCount, samples: summary.legacyUserSamples },
        ],
        'Hay go cac lien ket tren truoc khi xoa khoa/phong nay.'
    );
}

async function getOrganizationDependencySummary(executor, organizationId) {
    const hasLegacyUser = await objectExists(executor, 'User');
    const legacyUserHasOrganization = hasLegacyUser ? await columnExists(executor, 'User', 'IdOrganization') : false;
    const hasEventOrganization = await objectExists(executor, 'EventOrganization');
    const hasDepartmentLegacyOrganization = await columnExists(executor, 'Department', 'LegacyOrganizationId');

    const baseResult = await requestFrom(executor)
        .input('OrganizationId', sql.Int, Number(organizationId))
        .query(`
            SELECT
                (SELECT COUNT(*) FROM Organization WHERE ParentOrgId = @OrganizationId) AS ChildOrganizationCount,
                ${hasDepartmentLegacyOrganization
                    ? '(SELECT COUNT(*) FROM Department WHERE LegacyOrganizationId = @OrganizationId)'
                    : 'CAST(0 AS INT)'} AS LinkedDepartmentCount
        `);

    const childOrganizationSamplesResult = await requestFrom(executor)
        .input('OrganizationId', sql.Int, Number(organizationId))
        .query(`
            SELECT TOP (5) OrgName AS SampleName
            FROM Organization
            WHERE ParentOrgId = @OrganizationId
            ORDER BY OrgName, IdOrganization
        `);

    let linkedDepartmentSamples = [];
    if (hasDepartmentLegacyOrganization) {
        const linkedDepartmentSamplesResult = await requestFrom(executor)
            .input('OrganizationId', sql.Int, Number(organizationId))
            .query(`
                SELECT TOP (5) DepartmentName AS SampleName
                FROM Department
                WHERE LegacyOrganizationId = @OrganizationId
                ORDER BY DepartmentName, IdDepartment
            `);
        linkedDepartmentSamples = buildSampleList(linkedDepartmentSamplesResult.recordset.map((row) => row.SampleName));
    }

    let userCount = 0;
    let userSamples = [];
    if (legacyUserHasOrganization) {
        const result = await requestFrom(executor)
            .input('OrganizationId', sql.Int, Number(organizationId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM [User]
                WHERE IdOrganization = @OrganizationId
            `);
        userCount = Number(result.recordset[0]?.TotalCount || 0);

        const sampleResult = await requestFrom(executor)
            .input('OrganizationId', sql.Int, Number(organizationId))
            .query(`
                SELECT TOP (5)
                    COALESCE(NULLIF(LTRIM(RTRIM(FullName)), N''), NULLIF(LTRIM(RTRIM(UserName)), N''), CONCAT(N'User #', CAST(IdUser AS NVARCHAR(20)))) AS SampleName
                FROM [User]
                WHERE IdOrganization = @OrganizationId
                ORDER BY IdUser
            `);
        userSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
    }

    let eventCount = 0;
    let eventSamples = [];
    if (hasEventOrganization) {
        const result = await requestFrom(executor)
            .input('OrganizationId', sql.Int, Number(organizationId))
            .query(`
                SELECT COUNT(*) AS TotalCount
                FROM EventOrganization
                WHERE IdOrganization = @OrganizationId
            `);
        eventCount = Number(result.recordset[0]?.TotalCount || 0);

        if (await objectExists(executor, 'Event')) {
            const sampleResult = await requestFrom(executor)
                .input('OrganizationId', sql.Int, Number(organizationId))
                .query(`
                    SELECT TOP (5) legacyEvent.EventName AS SampleName
                    FROM EventOrganization AS eventOrganization
                    INNER JOIN Event AS legacyEvent ON legacyEvent.IdEvent = eventOrganization.IdEvent
                    WHERE eventOrganization.IdOrganization = @OrganizationId
                    ORDER BY legacyEvent.StartTime DESC, legacyEvent.EventName, legacyEvent.IdEvent
                `);
            eventSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
        }
    }

    const dependency = baseResult.recordset[0] || {};
    return {
        childOrganizationCount: Number(dependency.ChildOrganizationCount || 0),
        childOrganizationSamples: buildSampleList(childOrganizationSamplesResult.recordset.map((row) => row.SampleName)),
        linkedDepartmentCount: Number(dependency.LinkedDepartmentCount || 0),
        linkedDepartmentSamples,
        userCount,
        userSamples,
        eventCount,
        eventSamples,
    };
}

function buildOrganizationDependencyMessage(summary) {
    return buildConflictMessage(
        'Khong the xoa to chuc nay vi van con du lieu lien quan:',
        [
            { label: 'To chuc con', count: summary.childOrganizationCount, samples: summary.childOrganizationSamples },
            { label: 'Don vi he thong lien ket', count: summary.linkedDepartmentCount, samples: summary.linkedDepartmentSamples },
            { label: 'Tai khoan cu', count: summary.userCount, samples: summary.userSamples },
            { label: 'Lien ket su kien cu', count: summary.eventCount, samples: summary.eventSamples },
        ],
        'Hay go cac lien ket tren truoc khi xoa to chuc nay.'
    );
}

function requestFrom(executor) {
    return typeof executor?.request === 'function'
        ? executor.request()
        : new sql.Request(executor);
}

async function getDepartmentRow(executor, departmentId) {
    if (!departmentId) {
        return null;
    }

    const result = await requestFrom(executor)
        .input('DepartmentId', sql.Int, Number(departmentId))
        .query(`
            SELECT TOP 1
                IdDepartment,
                DepartmentName,
                Description,
                DepartmentTypeName,
                ParentDepartmentId,
                Address,
                Phone,
                Email,
                LegacyOrganizationId,
                IsActive
            FROM Department
            WHERE IdDepartment = @DepartmentId
        `);

    return result.recordset[0] || null;
}

async function assertValidParentDepartment(executor, currentDepartmentId, parentDepartmentId) {
    if (!parentDepartmentId) {
        return null;
    }

    const normalizedParentId = Number(parentDepartmentId);
    const normalizedCurrentId = currentDepartmentId ? Number(currentDepartmentId) : null;

    if (normalizedCurrentId && normalizedParentId === normalizedCurrentId) {
        throw new StorageError(400, 'Khong the chon chinh don vi nay lam don vi cha.');
    }

    const parentDepartment = await getDepartmentRow(executor, normalizedParentId);
    if (!parentDepartment) {
        throw new StorageError(400, 'Don vi cha duoc chon khong ton tai.');
    }

    if (normalizedCurrentId) {
        const cycleResult = await requestFrom(executor)
            .input('DepartmentId', sql.Int, normalizedCurrentId)
            .input('ParentDepartmentId', sql.Int, normalizedParentId)
            .query(`
                WITH DepartmentChain AS (
                    SELECT IdDepartment, ParentDepartmentId
                    FROM Department
                    WHERE IdDepartment = @ParentDepartmentId

                    UNION ALL

                    SELECT department.IdDepartment, department.ParentDepartmentId
                    FROM Department AS department
                    INNER JOIN DepartmentChain AS departmentChain
                        ON department.IdDepartment = departmentChain.ParentDepartmentId
                )
                SELECT COUNT(*) AS CycleCount
                FROM DepartmentChain
                WHERE IdDepartment = @DepartmentId
            `);

        if (Number(cycleResult.recordset[0]?.CycleCount || 0) > 0) {
            throw new StorageError(400, 'Khong the chon don vi con lam don vi cha, vi se tao vong lap.');
        }
    }

    return parentDepartment;
}

async function assertAssignableDepartment(executor, departmentId) {
    const department = await getDepartmentRow(executor, departmentId);
    if (!department) {
        throw new StorageError(400, 'Khoa/phong duoc chon khong ton tai.');
    }
    if (!department.IsActive) {
        throw new StorageError(400, 'Khong the gan tai khoan vao khoa/phong da khoa.');
    }
}

async function countOtherActiveAdmins(executor, excludedUserId = null) {
    const result = await requestFrom(executor)
        .input('ExcludedUserId', sql.Int, excludedUserId ? Number(excludedUserId) : null)
        .query(`
            SELECT COUNT(*) AS TotalActiveAdmins
            FROM AppUser AS u
            INNER JOIN AppRole AS r ON r.IdRole = u.IdRole
            WHERE r.RoleCode = N'ADMIN'
              AND u.IsActive = 1
              AND (@ExcludedUserId IS NULL OR u.IdUser <> @ExcludedUserId)
        `);

    return Number(result.recordset[0]?.TotalActiveAdmins || 0);
}

function ensureUserViewer(actor) {
    ensureAnyPermission(actor, USER_PERMISSION_CODES, 'Ban khong co quyen xem tai khoan va phan quyen.');
}

async function getRolePermissionCount(roleId, executor) {
    const result = await requestFrom(executor)
        .input('RoleId', sql.Int, Number(roleId))
        .query(`
            IF OBJECT_ID(N'AppRolePermission', N'U') IS NULL
            BEGIN
                SELECT CAST(0 AS INT) AS TotalPermissions;
            END
            ELSE
            BEGIN
                SELECT COUNT(*) AS TotalPermissions
                FROM AppRolePermission
                WHERE IdRole = @RoleId
                  AND COALESCE(IsEnabled, 1) = 1;
            END
        `);

    return Number(result.recordset[0]?.TotalPermissions || 0);
}

async function getUserManagementRow(executor, userId) {
    const result = await requestFrom(executor)
        .input('UserId', sql.Int, Number(userId))
        .query(`
            SELECT TOP 1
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

    return result.recordset[0] || null;
}

function ensureUserScope(actor, targetUser, actionMessage = 'Ban khong co quyen thao tac voi tai khoan nay.') {
    if (!targetUser) {
        throw new StorageError(404, 'Khong tim thay tai khoan.');
    }

    if (isAdmin(actor)) {
        return;
    }

    if (String(targetUser.RoleCode || '').toUpperCase() === 'ADMIN') {
        throw new StorageError(403, actionMessage);
    }

    if (!actor.departmentId || Number(targetUser.IdDepartment) !== Number(actor.departmentId)) {
        throw new StorageError(403, actionMessage);
    }
}

async function resolvePermissionSelection(permissionCodes, executor) {
    const normalizedCodes = normalizePermissionCodes(permissionCodes);
    if (normalizedCodes.length === 0) {
        return [];
    }

    const permissions = await readPermissions(executor);
    const permissionMap = new Map(permissions.map((permission) => [permission.code, permission]));
    const resolvedPermissions = normalizedCodes.map((code) => permissionMap.get(code)).filter(Boolean);

    if (resolvedPermissions.length !== normalizedCodes.length) {
        throw new StorageError(400, 'Co quyen duoc chon khong hop le.');
    }

    return resolvedPermissions;
}

async function getPositionRow(executor, positionId) {
    if (!positionId) {
        return null;
    }

    const result = await requestFrom(executor)
        .input('PositionId', sql.Int, Number(positionId))
        .query(`
            IF OBJECT_ID(N'Position', N'U') IS NULL
            BEGIN
                SELECT
                    CAST(NULL AS INT) AS IdPosition,
                    CAST(NULL AS NVARCHAR(120)) AS PositionName,
                    CAST(NULL AS NVARCHAR(255)) AS Description,
                    CAST(1 AS BIT) AS IsActive,
                    CAST(NULL AS DATETIME2) AS CreatedDate,
                    CAST(NULL AS DATETIME2) AS UpdatedDate
                WHERE 1 = 0;
            END
            ELSE
            BEGIN
                SELECT TOP 1
                    IdPosition,
                    PositionName,
                    Description,
                    COALESCE(IsActive, 1) AS IsActive,
                    CreatedDate,
                    UpdatedDate
                FROM Position
                WHERE IdPosition = @PositionId;
            END
        `);

    return result.recordset[0] || null;
}

async function getOrganizationRow(executor, organizationId) {
    if (!organizationId) {
        return null;
    }

    const hasOrganization = await objectExists(executor, 'Organization');
    if (!hasOrganization) {
        return null;
    }

    const hasUpdatedDate = await columnExists(executor, 'Organization', 'UpdatedDate');
    const result = await requestFrom(executor)
        .input('OrganizationId', sql.Int, Number(organizationId))
        .query(`
            SELECT TOP 1
                IdOrganization,
                OrgName,
                IdType,
                ParentOrgId,
                Address,
                Phone,
                Email,
                COALESCE(IsActive, 1) AS IsActive,
                CreatedDate,
                ${hasUpdatedDate ? 'UpdatedDate' : 'CAST(NULL AS DATETIME2) AS UpdatedDate'}
            FROM Organization
            WHERE IdOrganization = @OrganizationId;
        `);

    return result.recordset[0] || null;
}

async function getOrganizationTypeRow(executor, organizationTypeId) {
    if (!organizationTypeId) {
        return null;
    }

    const hasOrganizationType = await objectExists(executor, 'OrganizationType');
    if (!hasOrganizationType) {
        return null;
    }

    const result = await requestFrom(executor)
        .input('OrganizationTypeId', sql.Int, Number(organizationTypeId))
        .query(`
            SELECT TOP 1
                IdType,
                TypeName,
                Description,
                COALESCE(IsActive, 1) AS IsActive,
                CreatedDate,
                UpdatedDate
            FROM OrganizationType
            WHERE IdType = @OrganizationTypeId;
        `);

    return result.recordset[0] || null;
}

async function ensureUniqueOrganizationName(executor, organizationName, excludedOrganizationId = null) {
    const normalizedName = String(organizationName || '').trim();
    const hasOrganization = await objectExists(executor, 'Organization');
    if (!hasOrganization) {
        return;
    }

    const result = await requestFrom(executor)
        .input('OrganizationName', sql.NVarChar(200), normalizedName)
        .input('ExcludedOrganizationId', sql.Int, excludedOrganizationId ? Number(excludedOrganizationId) : null)
        .query(`
            SELECT COUNT(*) AS DuplicateCount
            FROM Organization
            WHERE UPPER(LTRIM(RTRIM(OrgName))) = UPPER(LTRIM(RTRIM(@OrganizationName)))
              AND (@ExcludedOrganizationId IS NULL OR IdOrganization <> @ExcludedOrganizationId);
        `);

    if (Number(result.recordset[0]?.DuplicateCount || 0) > 0) {
        throw new StorageError(409, 'To chuc da ton tai.');
    }
}

async function assertValidOrganizationTypeId(executor, organizationTypeId) {
    if (!organizationTypeId) {
        return null;
    }

    const organizationType = await getOrganizationTypeRow(executor, organizationTypeId);
    if (!organizationType) {
        throw new StorageError(400, 'Loai to chuc duoc chon khong ton tai.');
    }

    return organizationType;
}

async function assertValidParentOrganization(executor, currentOrganizationId, parentOrganizationId) {
    if (!parentOrganizationId) {
        return null;
    }

    const normalizedParentId = Number(parentOrganizationId);
    const normalizedCurrentId = currentOrganizationId ? Number(currentOrganizationId) : null;

    if (normalizedCurrentId && normalizedParentId === normalizedCurrentId) {
        throw new StorageError(400, 'Khong the chon chinh to chuc nay lam to chuc cha.');
    }

    const parentOrganization = await getOrganizationRow(executor, normalizedParentId);
    if (!parentOrganization) {
        throw new StorageError(400, 'To chuc cha duoc chon khong ton tai.');
    }

    if (normalizedCurrentId) {
        const cycleResult = await requestFrom(executor)
            .input('CurrentOrganizationId', sql.Int, normalizedCurrentId)
            .input('ParentOrganizationId', sql.Int, normalizedParentId)
            .query(`
                WITH OrganizationTree AS (
                    SELECT IdOrganization, ParentOrgId
                    FROM Organization
                    WHERE IdOrganization = @ParentOrganizationId

                    UNION ALL

                    SELECT organizationRecord.IdOrganization, organizationRecord.ParentOrgId
                    FROM Organization AS organizationRecord
                    INNER JOIN OrganizationTree AS tree
                        ON organizationRecord.IdOrganization = tree.ParentOrgId
                )
                SELECT COUNT(*) AS CycleCount
                FROM OrganizationTree
                WHERE IdOrganization = @CurrentOrganizationId;
            `);

        if (Number(cycleResult.recordset[0]?.CycleCount || 0) > 0) {
            throw new StorageError(400, 'Khong the tao vong lap to chuc cha-con.');
        }
    }

    return parentOrganization;
}

async function ensureUniqueOrganizationTypeName(executor, typeName, excludedTypeId = null) {
    const normalizedName = String(typeName || '').trim();
    const hasOrganizationType = await objectExists(executor, 'OrganizationType');
    if (!hasOrganizationType) {
        return;
    }

    const result = await requestFrom(executor)
        .input('TypeName', sql.NVarChar(100), normalizedName)
        .input('ExcludedTypeId', sql.Int, excludedTypeId ? Number(excludedTypeId) : null)
        .query(`
            SELECT COUNT(*) AS DuplicateCount
            FROM OrganizationType
            WHERE UPPER(LTRIM(RTRIM(TypeName))) = UPPER(LTRIM(RTRIM(@TypeName)))
              AND (@ExcludedTypeId IS NULL OR IdType <> @ExcludedTypeId);
        `);

    if (Number(result.recordset[0]?.DuplicateCount || 0) > 0) {
        throw new StorageError(409, 'Loai to chuc da ton tai.');
    }
}

async function ensureUniquePositionName(executor, positionName, excludedPositionId = null) {
    const normalizedName = String(positionName || '').trim();
    const result = await requestFrom(executor)
        .input('PositionName', sql.NVarChar(120), normalizedName)
        .input('ExcludedPositionId', sql.Int, excludedPositionId ? Number(excludedPositionId) : null)
        .query(`
            IF OBJECT_ID(N'Position', N'U') IS NULL
            BEGIN
                SELECT CAST(0 AS INT) AS DuplicateCount;
            END
            ELSE
            BEGIN
                SELECT COUNT(*) AS DuplicateCount
                FROM Position
                WHERE UPPER(LTRIM(RTRIM(PositionName))) = UPPER(LTRIM(RTRIM(@PositionName)))
                  AND (@ExcludedPositionId IS NULL OR IdPosition <> @ExcludedPositionId);
            END
        `);

    if (Number(result.recordset[0]?.DuplicateCount || 0) > 0) {
        throw new StorageError(409, 'Chuc vu da ton tai.');
    }
}

async function listOrganizations(actor) {
    ensureAdmin(actor);
    return readOrganizations();
}

async function saveOrganization(actor, payload) {
    ensureAdmin(actor);

    const organizationId = payload?.id ? Number(payload.id) : null;
    const name = String(payload?.name || '').trim();
    const typeId = payload?.typeId ? Number(payload.typeId) : null;
    const parentOrganizationId = payload?.parentOrganizationId ? Number(payload.parentOrganizationId) : null;
    const address = String(payload?.address || '').trim();
    const phone = String(payload?.phone || '').trim();
    const email = String(payload?.email || '').trim();
    const isActive = payload?.isActive === undefined ? true : Boolean(payload.isActive);

    if (!name) {
        throw new StorageError(400, 'Ten to chuc khong duoc de trong.');
    }

    const pool = await getPool();
    const existing = organizationId ? await getOrganizationRow(pool, organizationId) : null;
    if (organizationId && !existing) {
        throw new StorageError(404, 'Khong tim thay to chuc.');
    }

    await ensureUniqueOrganizationName(pool, name, organizationId);
    await assertValidOrganizationTypeId(pool, typeId);
    await assertValidParentOrganization(pool, organizationId, parentOrganizationId);

    const hasUpdatedDate = await columnExists(pool, 'Organization', 'UpdatedDate');

    try {
        if (!organizationId) {
            await requestFrom(pool)
                .input('OrgName', sql.NVarChar(200), name)
                .input('IdType', sql.Int, typeId)
                .input('ParentOrgId', sql.Int, parentOrganizationId)
                .input('Address', sql.NVarChar(500), address || null)
                .input('Phone', sql.NVarChar(50), phone || null)
                .input('Email', sql.NVarChar(200), email || null)
                .input('IsActive', sql.Bit, isActive)
                .query(`
                    INSERT INTO Organization (
                        OrgName,
                        IdType,
                        ParentOrgId,
                        Address,
                        Phone,
                        Email,
                        IsActive,
                        CreatedDate
                    )
                    VALUES (
                        @OrgName,
                        @IdType,
                        @ParentOrgId,
                        @Address,
                        @Phone,
                        @Email,
                        @IsActive,
                        SYSDATETIME()
                    )
                `);
        } else {
            const result = await requestFrom(pool)
                .input('OrganizationId', sql.Int, organizationId)
                .input('OrgName', sql.NVarChar(200), name)
                .input('IdType', sql.Int, typeId)
                .input('ParentOrgId', sql.Int, parentOrganizationId)
                .input('Address', sql.NVarChar(500), address || null)
                .input('Phone', sql.NVarChar(50), phone || null)
                .input('Email', sql.NVarChar(200), email || null)
                .input('IsActive', sql.Bit, isActive)
                .query(`
                    UPDATE Organization
                    SET
                        OrgName = @OrgName,
                        IdType = @IdType,
                        ParentOrgId = @ParentOrgId,
                        Address = @Address,
                        Phone = @Phone,
                        Email = @Email,
                        IsActive = @IsActive
                        ${hasUpdatedDate ? ', UpdatedDate = SYSDATETIME()' : ''}
                    WHERE IdOrganization = @OrganizationId
                `);

            if (result.rowsAffected[0] === 0) {
                throw new StorageError(404, 'Khong tim thay to chuc.');
            }
        }
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'To chuc da ton tai.');
        }
        throw error;
    }

    return readOrganizations();
}

async function setOrganizationStatus(actor, organizationId, isActive) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getOrganizationRow(pool, organizationId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay to chuc.');
    }

    const hasUpdatedDate = await columnExists(pool, 'Organization', 'UpdatedDate');
    await requestFrom(pool)
        .input('OrganizationId', sql.Int, Number(organizationId))
        .input('IsActive', sql.Bit, Boolean(isActive))
        .query(`
            UPDATE Organization
            SET
                IsActive = @IsActive
                ${hasUpdatedDate ? ', UpdatedDate = SYSDATETIME()' : ''}
            WHERE IdOrganization = @OrganizationId
        `);

    return readOrganizations();
}

async function deleteOrganization(actor, organizationId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getOrganizationRow(pool, organizationId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay to chuc.');
    }

    const dependency = await getOrganizationDependencySummary(pool, organizationId);
    if (dependency.childOrganizationCount > 0 || dependency.linkedDepartmentCount > 0) {
        throw new StorageError(409, buildOrganizationDependencyMessage(dependency));
    }

    const transaction = new sql.Transaction(pool);
    let result = null;

    await transaction.begin();

    try {
        const hasEventOrganization = await objectExists(transaction, 'EventOrganization');
        const hasLegacyUser = await objectExists(transaction, 'User');
        const legacyUserHasOrganization = hasLegacyUser ? await columnExists(transaction, 'User', 'IdOrganization') : false;

        if (dependency.eventCount > 0 && hasEventOrganization) {
            await new sql.Request(transaction)
                .input('OrganizationId', sql.Int, Number(organizationId))
                .query(`
                    DELETE FROM EventOrganization
                    WHERE IdOrganization = @OrganizationId
                `);
        }

        if (dependency.userCount > 0 && legacyUserHasOrganization) {
            await new sql.Request(transaction)
                .input('OrganizationId', sql.Int, Number(organizationId))
                .query(`
                    DELETE FROM [User]
                    WHERE IdOrganization = @OrganizationId
                `);
        }

        result = await new sql.Request(transaction)
            .input('OrganizationId', sql.Int, Number(organizationId))
            .query(`
                DELETE FROM Organization
                WHERE IdOrganization = @OrganizationId
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        if (error.number === 547) {
            const directReferences = await describeForeignKeyReferences(pool, 'Organization', 'IdOrganization', organizationId);
            if (directReferences.length > 0) {
                throw new StorageError(409, buildConflictMessage(
                    'Khong the xoa to chuc nay vi van con rang buoc truc tiep trong database:',
                    directReferences.map((reference) => ({
                        label: `${reference.tableName}.${reference.columnName}`,
                        count: reference.count,
                        samples: reference.samples,
                    })),
                    'Hay go cac rang buoc tren truoc khi xoa to chuc nay.'
                ));
            }
            throw new StorageError(409, 'Khong the xoa to chuc vi van con rang buoc trong database.');
        }
        throw error;
    }

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay to chuc.');
    }
}

async function listOrganizationTypes(actor) {
    ensureAdmin(actor);
    return readOrganizationTypes();
}

async function saveOrganizationType(actor, payload) {
    ensureAdmin(actor);

    const organizationTypeId = payload?.id ? Number(payload.id) : null;
    const name = String(payload?.name || '').trim();
    const description = String(payload?.description || '').trim();
    const isActive = payload?.isActive === undefined ? true : Boolean(payload.isActive);

    if (!name) {
        throw new StorageError(400, 'Ten loai to chuc khong duoc de trong.');
    }

    const pool = await getPool();
    const existing = organizationTypeId ? await getOrganizationTypeRow(pool, organizationTypeId) : null;
    if (organizationTypeId && !existing) {
        throw new StorageError(404, 'Khong tim thay loai to chuc.');
    }

    await ensureUniqueOrganizationTypeName(pool, name, organizationTypeId);

    if (!organizationTypeId) {
        await requestFrom(pool)
            .input('TypeName', sql.NVarChar(100), name)
            .input('Description', sql.NVarChar(255), description || null)
            .input('IsActive', sql.Bit, isActive)
            .query(`
                INSERT INTO OrganizationType (TypeName, Description, IsActive, CreatedDate)
                VALUES (@TypeName, @Description, @IsActive, SYSDATETIME())
            `);
    } else {
        await requestFrom(pool)
            .input('OrganizationTypeId', sql.Int, organizationTypeId)
            .input('OldTypeName', sql.NVarChar(100), String(existing.TypeName || '').trim() || null)
            .input('TypeName', sql.NVarChar(100), name)
            .input('Description', sql.NVarChar(255), description || null)
            .input('IsActive', sql.Bit, isActive)
            .query(`
                UPDATE OrganizationType
                SET
                    TypeName = @TypeName,
                    Description = @Description,
                    IsActive = @IsActive,
                    UpdatedDate = SYSDATETIME()
                WHERE IdType = @OrganizationTypeId;

                UPDATE Department
                SET
                    DepartmentTypeName = @TypeName,
                    UpdatedDate = SYSDATETIME()
                WHERE @OldTypeName IS NOT NULL
                  AND UPPER(LTRIM(RTRIM(COALESCE(DepartmentTypeName, N'')))) = UPPER(LTRIM(RTRIM(@OldTypeName)));
            `);
    }

    return readOrganizationTypes();
}

async function setOrganizationTypeStatus(actor, organizationTypeId, isActive) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getOrganizationTypeRow(pool, organizationTypeId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay loai to chuc.');
    }

    await requestFrom(pool)
        .input('OrganizationTypeId', sql.Int, Number(organizationTypeId))
        .input('IsActive', sql.Bit, Boolean(isActive))
        .query(`
            UPDATE OrganizationType
            SET
                IsActive = @IsActive,
                UpdatedDate = SYSDATETIME()
            WHERE IdType = @OrganizationTypeId
        `);

    return readOrganizationTypes();
}

async function deleteOrganizationType(actor, organizationTypeId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getOrganizationTypeRow(pool, organizationTypeId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay loai to chuc.');
    }

    const typeName = String(existing.TypeName || '').trim() || null;
    const departmentUsageResult = await requestFrom(pool)
        .input('TypeName', sql.NVarChar(100), typeName)
        .query(`
            SELECT COUNT(*) AS DepartmentCount
            FROM Department
            WHERE @TypeName IS NOT NULL
              AND UPPER(LTRIM(RTRIM(COALESCE(DepartmentTypeName, N'')))) = UPPER(LTRIM(RTRIM(@TypeName)))
        `);
    const departmentSampleResult = await requestFrom(pool)
        .input('TypeName', sql.NVarChar(100), typeName)
        .query(`
            SELECT TOP (5) DepartmentName AS SampleName
            FROM Department
            WHERE @TypeName IS NOT NULL
              AND UPPER(LTRIM(RTRIM(COALESCE(DepartmentTypeName, N'')))) = UPPER(LTRIM(RTRIM(@TypeName)))
            ORDER BY DepartmentName, IdDepartment
        `);

    const hasOrganization = await objectExists(pool, 'Organization');
    let organizationCount = 0;
    let organizationSamples = [];
    if (hasOrganization) {
        const usageResult = await requestFrom(pool)
            .input('OrganizationTypeId', sql.Int, Number(organizationTypeId))
            .query(`
                SELECT COUNT(*) AS OrganizationCount
                FROM Organization
                WHERE IdType = @OrganizationTypeId
            `);
        organizationCount = Number(usageResult.recordset[0]?.OrganizationCount || 0);

        const sampleResult = await requestFrom(pool)
            .input('OrganizationTypeId', sql.Int, Number(organizationTypeId))
            .query(`
                SELECT TOP (5) OrgName AS SampleName
                FROM Organization
                WHERE IdType = @OrganizationTypeId
                ORDER BY OrgName, IdOrganization
            `);
        organizationSamples = buildSampleList(sampleResult.recordset.map((row) => row.SampleName));
    }

    const departmentCount = Number(departmentUsageResult.recordset[0]?.DepartmentCount || 0);
    const departmentSamples = buildSampleList(departmentSampleResult.recordset.map((row) => row.SampleName));

    if (departmentCount > 0 || organizationCount > 0) {
        throw new StorageError(409, buildConflictMessage(
            'Khong the xoa loai to chuc nay vi van dang duoc su dung:',
            [
                { label: 'Don vi he thong', count: departmentCount, samples: departmentSamples },
                { label: 'To chuc', count: organizationCount, samples: organizationSamples },
            ],
            'Hay chuyen cac don vi/to chuc tren sang loai khac truoc khi xoa.'
        ));
    }

    let result = null;
    try {
        result = await requestFrom(pool)
            .input('OrganizationTypeId', sql.Int, Number(organizationTypeId))
            .query(`
                DELETE FROM OrganizationType
                WHERE IdType = @OrganizationTypeId
            `);
    } catch (error) {
        if (error.number === 547) {
            const directReferences = await describeForeignKeyReferences(pool, 'OrganizationType', 'IdType', organizationTypeId);
            if (directReferences.length > 0) {
                throw new StorageError(409, buildConflictMessage(
                    'Khong the xoa loai to chuc nay vi van con rang buoc truc tiep trong database:',
                    directReferences.map((reference) => ({
                        label: `${reference.tableName}.${reference.columnName}`,
                        count: reference.count,
                        samples: reference.samples,
                    })),
                    'Hay go cac rang buoc tren truoc khi xoa loai to chuc.'
                ));
            }
            throw new StorageError(409, 'Khong the xoa loai to chuc vi van con rang buoc trong database.');
        }
        throw error;
    }

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay loai to chuc.');
    }
}

async function createDepartment(actor, payload) {
    ensureAdmin(actor);

    const name = String(payload?.name || '').trim();
    const description = String(payload?.description || '').trim();
    const typeName = String(payload?.typeName || '').trim();
    const address = String(payload?.address || '').trim();
    const phone = String(payload?.phone || '').trim();
    const email = String(payload?.email || '').trim();
    const parentDepartmentId = payload?.parentDepartmentId ? Number(payload.parentDepartmentId) : null;
    const isActive = payload?.isActive === undefined ? true : Boolean(payload.isActive);

    if (!name) {
        throw new StorageError(400, 'Ten khoa/phong khong duoc de trong.');
    }

    const pool = await getPool();
    await assertValidParentDepartment(pool, null, parentDepartmentId);

    try {
        await pool.request()
            .input('DepartmentName', sql.NVarChar(200), name)
            .input('Description', sql.NVarChar(500), description || null)
            .input('DepartmentTypeName', sql.NVarChar(100), typeName || null)
            .input('ParentDepartmentId', sql.Int, parentDepartmentId)
            .input('Address', sql.NVarChar(500), address || null)
            .input('Phone', sql.NVarChar(50), phone || null)
            .input('Email', sql.NVarChar(200), email || null)
            .input('IsActive', sql.Bit, isActive)
            .query(`
                INSERT INTO Department (
                    DepartmentName,
                    Description,
                    DepartmentTypeName,
                    ParentDepartmentId,
                    Address,
                    Phone,
                    Email,
                    IsActive,
                    CreatedDate
                )
                VALUES (
                    @DepartmentName,
                    @Description,
                    @DepartmentTypeName,
                    @ParentDepartmentId,
                    @Address,
                    @Phone,
                    @Email,
                    @IsActive,
                    SYSDATETIME()
                )
            `);
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Khoa/phong da ton tai.');
        }
        throw error;
    }

    return readDepartments();
}

async function updateDepartment(actor, departmentId, payload) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getDepartmentRow(pool, departmentId);

    if (!existing) {
        throw new StorageError(404, 'Khong tim thay khoa/phong.');
    }

    const name = Object.prototype.hasOwnProperty.call(payload || {}, 'name')
        ? String(payload?.name || '').trim()
        : String(existing.DepartmentName || '').trim();
    const description = Object.prototype.hasOwnProperty.call(payload || {}, 'description')
        ? String(payload?.description || '').trim()
        : String(existing.Description || '').trim();
    const typeName = Object.prototype.hasOwnProperty.call(payload || {}, 'typeName')
        ? String(payload?.typeName || '').trim()
        : String(existing.DepartmentTypeName || '').trim();
    const address = Object.prototype.hasOwnProperty.call(payload || {}, 'address')
        ? String(payload?.address || '').trim()
        : String(existing.Address || '').trim();
    const phone = Object.prototype.hasOwnProperty.call(payload || {}, 'phone')
        ? String(payload?.phone || '').trim()
        : String(existing.Phone || '').trim();
    const email = Object.prototype.hasOwnProperty.call(payload || {}, 'email')
        ? String(payload?.email || '').trim()
        : String(existing.Email || '').trim();
    const parentDepartmentId = Object.prototype.hasOwnProperty.call(payload || {}, 'parentDepartmentId')
        ? (payload?.parentDepartmentId ? Number(payload.parentDepartmentId) : null)
        : (existing.ParentDepartmentId ? Number(existing.ParentDepartmentId) : null);

    if (!name) {
        throw new StorageError(400, 'Ten khoa/phong khong duoc de trong.');
    }

    await assertValidParentDepartment(pool, departmentId, parentDepartmentId);

    const isActive = payload?.isActive === undefined
        ? Boolean(existing.IsActive)
        : Boolean(payload.isActive);

    const result = await pool.request()
        .input('DepartmentId', sql.Int, Number(departmentId))
        .input('DepartmentName', sql.NVarChar(200), name)
        .input('Description', sql.NVarChar(500), description || null)
        .input('DepartmentTypeName', sql.NVarChar(100), typeName || null)
        .input('ParentDepartmentId', sql.Int, parentDepartmentId)
        .input('Address', sql.NVarChar(500), address || null)
        .input('Phone', sql.NVarChar(50), phone || null)
        .input('Email', sql.NVarChar(200), email || null)
        .input('IsActive', sql.Bit, isActive)
        .query(`
            UPDATE Department
            SET
                DepartmentName = @DepartmentName,
                Description = @Description,
                DepartmentTypeName = @DepartmentTypeName,
                ParentDepartmentId = @ParentDepartmentId,
                Address = @Address,
                Phone = @Phone,
                Email = @Email,
                IsActive = @IsActive,
                UpdatedDate = SYSDATETIME()
            WHERE IdDepartment = @DepartmentId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay khoa/phong.');
    }

    return readDepartments();
}

async function deleteDepartment(actor, departmentId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const dependency = await getDepartmentDependencySummary(pool, departmentId);
    if (
        dependency.childDepartmentCount > 0
        || dependency.memberCount > 0
        || dependency.userCount > 0
        || dependency.eventCount > 0
    ) {
        throw new StorageError(409, buildDepartmentDependencyMessage(dependency));
    }

    const transaction = new sql.Transaction(pool);
    let result = null;

    await transaction.begin();

    try {
        const hasEventDepartment = await objectExists(transaction, 'EventDepartment');
        const hasEventOrganization = await objectExists(transaction, 'EventOrganization');
        const hasOrganization = await objectExists(transaction, 'Organization');
        const hasLegacyUser = await objectExists(transaction, 'User');
        const legacyUserHasDepartment = hasLegacyUser ? await columnExists(transaction, 'User', 'IdDepartment') : false;
        const legacyUserHasOrganization = hasLegacyUser ? await columnExists(transaction, 'User', 'IdOrganization') : false;

        if (dependency.legacyEventCount > 0 && hasEventDepartment) {
            await new sql.Request(transaction)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    DELETE FROM EventDepartment
                    WHERE IdDepartment = @DepartmentId
                `);
        }

        if (dependency.legacyOrganizationEventCount > 0 && hasEventOrganization && hasOrganization) {
            await new sql.Request(transaction)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    DELETE eo
                    FROM EventOrganization AS eo
                    INNER JOIN Organization AS o ON o.IdOrganization = eo.IdOrganization
                    INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
                    WHERE d.IdDepartment = @DepartmentId
                `);
        }

        if (dependency.legacyUserCount > 0 && legacyUserHasDepartment) {
            await new sql.Request(transaction)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    DELETE FROM [User]
                    WHERE IdDepartment = @DepartmentId
                `);
        }

        if (dependency.legacyUserCount > 0 && legacyUserHasOrganization && hasOrganization) {
            await new sql.Request(transaction)
                .input('DepartmentId', sql.Int, Number(departmentId))
                .query(`
                    DELETE u
                    FROM [User] AS u
                    INNER JOIN Organization AS o ON o.IdOrganization = u.IdOrganization
                    INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
                    WHERE d.IdDepartment = @DepartmentId
                `);
        }

        result = await new sql.Request(transaction)
            .input('DepartmentId', sql.Int, Number(departmentId))
            .query(`
                DELETE FROM Department
                WHERE IdDepartment = @DepartmentId
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        if (error.number === 547) {
            const directReferences = await describeForeignKeyReferences(pool, 'Department', 'IdDepartment', departmentId);
            if (directReferences.length > 0) {
                throw new StorageError(409, buildConflictMessage(
                    'Khong the xoa khoa/phong nay vi van con rang buoc truc tiep trong database:',
                    directReferences.map((reference) => ({
                        label: `${reference.tableName}.${reference.columnName}`,
                        count: reference.count,
                        samples: reference.samples,
                    })),
                    'Hay go cac rang buoc tren truoc khi xoa khoa/phong nay.'
                ));
            }
            throw new StorageError(409, 'Khong the xoa khoa/phong vi van con du lieu lien quan trong database.');
        }
        throw error;
    }

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay khoa/phong.');
    }
}

async function getSystemSettings(actor) {
    ensureAdmin(actor);
    return readSystemSettings();
}

async function updateSystemSettings(actor, payload) {
    ensureAdmin(actor);

    const cleanupAfterHours = Number(payload?.cleanupAfterHours);
    if (!Number.isInteger(cleanupAfterHours) || cleanupAfterHours < 1 || cleanupAfterHours > 720) {
        throw new StorageError(400, 'CleanupAfterHours chi hop le trong khoang 1-720 gio.');
    }

    const pool = await getPool();
    await pool.request()
        .input('ConfigKey', sql.NVarChar(100), 'CleanupAfterHours')
        .input('ConfigValue', sql.NVarChar(500), String(cleanupAfterHours))
        .input(
            'Description',
            sql.NVarChar(255),
            'So gio sau khi su kien ket thuc thi co the clear log diem danh'
        )
        .query(`
            MERGE SystemConfig AS target
            USING (
                SELECT @ConfigKey AS ConfigKey, @ConfigValue AS ConfigValue, @Description AS Description
            ) AS source
                ON target.ConfigKey = source.ConfigKey
            WHEN MATCHED THEN
                UPDATE SET
                    ConfigValue = source.ConfigValue,
                    Description = source.Description,
                    UpdatedDate = SYSDATETIME()
            WHEN NOT MATCHED THEN
                INSERT (ConfigKey, ConfigValue, Description, UpdatedDate)
                VALUES (source.ConfigKey, source.ConfigValue, source.Description, SYSDATETIME());
        `);

    return readSystemSettings(pool);
}

async function listUsers(actor) {
    ensureUserViewer(actor);
    const pool = await getPool();
    const request = pool.request();
    let scopeClause = '';

    if (!isAdmin(actor)) {
        request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        scopeClause = `
            WHERE u.IdDepartment = @DepartmentId
              AND r.RoleCode <> N'ADMIN'
        `;
    }

    const result = await request.query(`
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
        ${scopeClause}
        ORDER BY
            CASE WHEN r.RoleCode = N'ADMIN' THEN 0 ELSE 1 END,
            u.FullName,
            u.IdUser
    `);

    return attachPermissionsToUsers(result.recordset.map(mapUserRow), pool);
}

async function resolveRole(roleCodeOrId, executor) {
    const request = executor.request();

    if (Number.isInteger(Number(roleCodeOrId))) {
        request.input('RoleId', sql.Int, Number(roleCodeOrId));
        const byId = await request.query(`
            SELECT TOP 1 IdRole, RoleCode, RoleName
            FROM AppRole
            WHERE IdRole = @RoleId
        `);
        return byId.recordset[0] || null;
    }

    request.input('RoleCode', sql.NVarChar(50), String(roleCodeOrId || '').trim().toUpperCase());
    const byCode = await request.query(`
        SELECT TOP 1 IdRole, RoleCode, RoleName
        FROM AppRole
        WHERE RoleCode = @RoleCode
    `);
    return byCode.recordset[0] || null;
}

async function saveUser(actor, payload) {
    const userId = payload?.id ? Number(payload.id) : null;
    const isCreate = !userId;
    ensurePermission(
        actor,
        isCreate ? 'USER_CREATE' : 'USER_EDIT',
        isCreate ? 'Ban khong co quyen tao tai khoan.' : 'Ban khong co quyen cap nhat tai khoan.'
    );

    const userName = String(payload?.username || '').trim();
    const fullName = String(payload?.fullName || '').trim();
    const password = String(payload?.password || '');
    const departmentId = payload?.departmentId ? Number(payload.departmentId) : null;

    if (!userName || !fullName) {
        throw new StorageError(400, 'Ten dang nhap va ho ten khong duoc de trong.');
    }

    const pool = await getPool();
    const role = await resolveRole(payload?.roleCode || payload?.roleId, pool);
    if (!role) {
        throw new StorageError(400, 'Vai tro khong hop le.');
    }

    if (role.RoleCode === 'ADMIN') {
        if (!isAdmin(actor)) {
            throw new StorageError(403, 'Ban khong duoc tao hoac gan vai tro admin.');
        }
    } else if (!departmentId) {
        throw new StorageError(400, 'Tai khoan khong phai admin phai duoc gan vao mot khoa/phong.');
    }

    if (isCreate && password.length < 6) {
        throw new StorageError(400, 'Mat khau phai co it nhat 6 ky tu.');
    }

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        if (role.RoleCode !== 'ADMIN') {
            const rolePermissionCount = await getRolePermissionCount(role.IdRole, transaction);
            if (rolePermissionCount < 1) {
                throw new StorageError(400, 'Role duoc chon chua co permission nao. Hay cau hinh role trong tab Phan quyen truoc khi gan cho tai khoan.');
            }
        }

        const request = new sql.Request(transaction);
        request.input('UserId', sql.Int, userId || null);
        request.input('UserName', sql.NVarChar(100), userName);
        request.input('FullName', sql.NVarChar(200), fullName);
        request.input('RoleId', sql.Int, role.IdRole);
        request.input('DepartmentId', sql.Int, role.RoleCode === 'ADMIN' ? null : departmentId);

        if (isCreate) {
            if (role.RoleCode !== 'ADMIN') {
                if (!isAdmin(actor) && Number(departmentId) !== Number(actor.departmentId)) {
                    throw new StorageError(403, 'Ban chi duoc tao tai khoan trong khoa/phong duoc giao.');
                }
                await assertAssignableDepartment(transaction, departmentId);
            }

            request.input('IsActive', sql.Bit, payload?.isActive === undefined ? true : Boolean(payload.isActive));
            request.input('PasswordHash', sql.NVarChar(255), hashPassword(password));
            const insertResult = await request.query(`
                INSERT INTO AppUser (
                    UserName,
                    PasswordHash,
                    FullName,
                    IdRole,
                    IdDepartment,
                    IsActive,
                    CreatedDate
                )
                OUTPUT INSERTED.IdUser
                VALUES (
                    @UserName,
                    @PasswordHash,
                    @FullName,
                    @RoleId,
                    @DepartmentId,
                    @IsActive,
                    SYSDATETIME()
                )
            `);
        } else {
            const existingUser = await getUserManagementRow(transaction, userId);
            ensureUserScope(actor, existingUser, 'Ban khong co quyen cap nhat tai khoan nay.');

            const existingStatus = Boolean(existingUser.IsActive);
            const existingRoleCode = existingUser.RoleCode;
            const nextIsActive = payload?.isActive === undefined
                ? existingStatus
                : Boolean(payload.isActive);

            if (role.RoleCode !== 'ADMIN') {
                if (!isAdmin(actor) && Number(departmentId) !== Number(actor.departmentId)) {
                    throw new StorageError(403, 'Ban chi duoc chuyen tai khoan vao khoa/phong duoc giao.');
                }
                await assertAssignableDepartment(transaction, departmentId);
            }

            if (Number(actor.id) === Number(userId)) {
                const roleChanged = String(existingRoleCode || '').toUpperCase() !== String(role.RoleCode || '').toUpperCase();
                const departmentChanged = Number(existingUser.IdDepartment || 0) !== Number((role.RoleCode === 'ADMIN' ? null : departmentId) || 0);

                if (!nextIsActive || roleChanged || departmentChanged) {
                    throw new StorageError(400, 'Khong the tu doi vai tro, khoa tai khoan hoac doi khoa/phong cua chinh minh.');
                }
            }

            if (existingRoleCode === 'ADMIN' && existingStatus && (!nextIsActive || role.RoleCode !== 'ADMIN')) {
                const otherActiveAdmins = await countOtherActiveAdmins(transaction, userId);
                if (otherActiveAdmins < 1) {
                    throw new StorageError(400, 'He thong phai luon con it nhat 1 admin dang hoat dong.');
                }
            }

            request.input('IsActive', sql.Bit, nextIsActive);

            let query = `
                UPDATE AppUser
                SET
                    UserName = @UserName,
                    FullName = @FullName,
                    IdRole = @RoleId,
                    IdDepartment = @DepartmentId,
                    IsActive = @IsActive,
                    UpdatedDate = SYSDATETIME()
            `;

            if (password) {
                request.input('PasswordHash', sql.NVarChar(255), hashPassword(password));
                query += `,
                    PasswordHash = @PasswordHash
                `;
            }

            query += `
                WHERE IdUser = @UserId
            `;

            const updateResult = await request.query(query);
            if (updateResult.rowsAffected[0] === 0) {
                throw new StorageError(404, 'Khong tim thay tai khoan.');
            }
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Ten dang nhap da ton tai.');
        }
        throw error;
    }

    return listUsers(actor);
}

async function setUserStatus(actor, currentUserId, userId, isActive) {
    ensurePermission(actor, 'USER_EDIT', 'Ban khong co quyen cap nhat trang thai tai khoan.');

    if (Number(currentUserId) === Number(userId)) {
        throw new StorageError(400, 'Khong the khoa chinh tai khoan dang dang nhap.');
    }

    const pool = await getPool();
    const targetUser = await getUserManagementRow(pool, userId);
    ensureUserScope(actor, targetUser, 'Ban khong co quyen cap nhat tai khoan nay.');

    if (targetUser.RoleCode === 'ADMIN' && Boolean(targetUser.IsActive) && !Boolean(isActive)) {
        const otherActiveAdmins = await countOtherActiveAdmins(pool, userId);
        if (otherActiveAdmins < 1) {
            throw new StorageError(400, 'He thong phai luon con it nhat 1 admin dang hoat dong.');
        }
    }

    const result = await pool.request()
        .input('UserId', sql.Int, Number(userId))
        .input('IsActive', sql.Bit, Boolean(isActive))
        .query(`
            UPDATE AppUser
            SET
                IsActive = @IsActive,
                UpdatedDate = SYSDATETIME()
            WHERE IdUser = @UserId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay tai khoan.');
    }
}

async function deleteUser(actor, currentUserId, userId) {
    ensurePermission(actor, 'USER_DELETE', 'Ban khong co quyen xoa tai khoan.');

    if (Number(currentUserId) === Number(userId)) {
        throw new StorageError(400, 'Khong the xoa chinh tai khoan dang dang nhap.');
    }

    const pool = await getPool();
    const targetUser = await getUserManagementRow(pool, userId);
    ensureUserScope(actor, targetUser, 'Ban khong co quyen xoa tai khoan nay.');

    if (targetUser.RoleCode === 'ADMIN' && Boolean(targetUser.IsActive)) {
        const otherActiveAdmins = await countOtherActiveAdmins(pool, userId);
        if (otherActiveAdmins < 1) {
            throw new StorageError(400, 'Khong the xoa admin dang hoat dong cuoi cung cua he thong.');
        }
    }

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    let result;
    try {
        await new sql.Request(transaction)
            .input('UserId', sql.Int, Number(userId))
            .query(`
                IF OBJECT_ID(N'AppUserPermission', N'U') IS NOT NULL
                BEGIN
                    UPDATE AppUserPermission
                    SET
                        GrantedBy = NULL,
                        UpdatedDate = SYSDATETIME()
                    WHERE GrantedBy = @UserId;
                END
            `);

        result = await new sql.Request(transaction)
            .input('UserId', sql.Int, Number(userId))
            .query(`
                DELETE FROM AppUser
                WHERE IdUser = @UserId
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay tai khoan.');
    }
}

async function listRoles(actor) {
    ensureAdmin(actor);
    return readRoles();
}

async function saveRole(actor, payload) {
    ensureAdmin(actor);

    const roleId = payload?.id ? Number(payload.id) : null;
    const roleCode = String(payload?.code || '').trim().toUpperCase();
    const roleName = String(payload?.name || '').trim();
    const description = String(payload?.description || '').trim();
    const permissionCodes = normalizePermissionCodes(payload?.permissionCodes);

    if (!roleCode || !roleName) {
        throw new StorageError(400, 'Ma role va ten role la bat buoc.');
    }

    const transaction = new sql.Transaction(await getPool());
    await transaction.begin();

    try {
        const existingRole = roleId ? await resolveRole(roleId, transaction) : null;
        if (roleId && !existingRole) {
            throw new StorageError(404, 'Khong tim thay role.');
        }

        const isAdminRole = roleCode === 'ADMIN' || existingRole?.RoleCode === 'ADMIN';
        const permissions = isAdminRole
            ? await readPermissions(transaction)
            : await resolvePermissionSelection(permissionCodes, transaction);

        if (!isAdminRole && permissions.length === 0) {
            throw new StorageError(400, 'Role khong phai admin phai duoc set it nhat 1 permission.');
        }

        let persistedRoleId = roleId;
        if (!roleId) {
            const insertResult = await requestFrom(transaction)
                .input('RoleCode', sql.NVarChar(50), roleCode)
                .input('RoleName', sql.NVarChar(100), roleName)
                .input('Description', sql.NVarChar(255), description || null)
                .query(`
                    INSERT INTO AppRole (RoleCode, RoleName, Description)
                    OUTPUT INSERTED.IdRole
                    VALUES (@RoleCode, @RoleName, @Description)
                `);

            persistedRoleId = insertResult.recordset[0]?.IdRole;
        } else {
            if (existingRole.RoleCode === 'ADMIN' && roleCode !== 'ADMIN') {
                throw new StorageError(400, 'Khong the doi ma role ADMIN.');
            }

            await requestFrom(transaction)
                .input('RoleId', sql.Int, Number(roleId))
                .input('RoleCode', sql.NVarChar(50), existingRole.RoleCode === 'ADMIN' ? 'ADMIN' : roleCode)
                .input('RoleName', sql.NVarChar(100), roleName)
                .input('Description', sql.NVarChar(255), description || null)
                .query(`
                    UPDATE AppRole
                    SET
                        RoleCode = @RoleCode,
                        RoleName = @RoleName,
                        Description = @Description
                    WHERE IdRole = @RoleId
                `);
        }

        await requestFrom(transaction)
            .input('RoleId', sql.Int, Number(persistedRoleId))
            .query(`
                IF OBJECT_ID(N'AppRolePermission', N'U') IS NOT NULL
                BEGIN
                    DELETE FROM AppRolePermission
                    WHERE IdRole = @RoleId;
                END
            `);

        for (const permission of permissions) {
            await requestFrom(transaction)
                .input('RoleId', sql.Int, Number(persistedRoleId))
                .input('PermissionId', sql.Int, Number(permission.id))
                .input('GrantedBy', sql.Int, Number(actor.id))
                .query(`
                    INSERT INTO AppRolePermission (
                        IdRole,
                        IdPermission,
                        IsEnabled,
                        GrantedBy,
                        GrantedDate,
                        UpdatedDate
                    )
                    VALUES (
                        @RoleId,
                        @PermissionId,
                        1,
                        @GrantedBy,
                        SYSDATETIME(),
                        SYSDATETIME()
                    )
                `);
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Ma role da ton tai.');
        }
        throw error;
    }

    return readRoles();
}

async function deleteRole(actor, roleId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const role = await resolveRole(roleId, pool);
    if (!role) {
        throw new StorageError(404, 'Khong tim thay role.');
    }
    if (role.RoleCode === 'ADMIN') {
        throw new StorageError(400, 'Khong the xoa role ADMIN.');
    }

    const usageResult = await requestFrom(pool)
        .input('RoleId', sql.Int, Number(roleId))
        .query(`
            SELECT COUNT(*) AS UserCount
            FROM AppUser
            WHERE IdRole = @RoleId
        `);

    if (Number(usageResult.recordset[0]?.UserCount || 0) > 0) {
        throw new StorageError(409, 'Khong the xoa role dang duoc gan cho tai khoan.');
    }

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        await requestFrom(transaction)
            .input('RoleId', sql.Int, Number(roleId))
            .query(`
                IF OBJECT_ID(N'AppRolePermission', N'U') IS NOT NULL
                BEGIN
                    DELETE FROM AppRolePermission
                    WHERE IdRole = @RoleId;
                END

                DELETE FROM AppRole
                WHERE IdRole = @RoleId;
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function listPermissionDefinitions(actor) {
    ensureAdmin(actor);
    const permissions = await readPermissions();
    const pool = await getPool();
    const usageResult = await requestFrom(pool).query(`
        IF OBJECT_ID(N'AppRolePermission', N'U') IS NULL
        BEGIN
            SELECT
                CAST(NULL AS INT) AS IdPermission,
                CAST(0 AS INT) AS RoleCount
            WHERE 1 = 0;
        END
        ELSE
        BEGIN
            SELECT
                IdPermission,
                COUNT(DISTINCT IdRole) AS RoleCount
            FROM AppRolePermission
            WHERE COALESCE(IsEnabled, 1) = 1
            GROUP BY IdPermission;
        END
    `);

    const usageMap = new Map(usageResult.recordset.map((row) => [Number(row.IdPermission), Number(row.RoleCount || 0)]));
    return permissions.map((permission) => ({
        ...permission,
        roleCount: usageMap.get(Number(permission.id)) || 0,
    }));
}

async function savePermissionDefinition(actor, payload) {
    ensureAdmin(actor);

    const permissionId = payload?.id ? Number(payload.id) : null;
    const permissionCode = String(payload?.code || '').trim().toUpperCase();
    const permissionName = String(payload?.name || '').trim();
    const category = String(payload?.category || '').trim();
    const description = String(payload?.description || '').trim();

    if (!permissionCode || !permissionName) {
        throw new StorageError(400, 'Ma permission va ten permission la bat buoc.');
    }

    const pool = await getPool();

    try {
        if (!permissionId) {
            await requestFrom(pool)
                .input('PermissionCode', sql.NVarChar(100), permissionCode)
                .input('PermissionName', sql.NVarChar(200), permissionName)
                .input('Category', sql.NVarChar(100), category || null)
                .input('Description', sql.NVarChar(255), description || null)
                .query(`
                    INSERT INTO Permission (PermissionCode, PermissionName, Category, Description, CreatedDate)
                    VALUES (@PermissionCode, @PermissionName, @Category, @Description, SYSDATETIME())
                `);
        } else {
            const result = await requestFrom(pool)
                .input('PermissionId', sql.Int, Number(permissionId))
                .input('PermissionCode', sql.NVarChar(100), permissionCode)
                .input('PermissionName', sql.NVarChar(200), permissionName)
                .input('Category', sql.NVarChar(100), category || null)
                .input('Description', sql.NVarChar(255), description || null)
                .query(`
                    UPDATE Permission
                    SET
                        PermissionCode = @PermissionCode,
                        PermissionName = @PermissionName,
                        Category = @Category,
                        Description = @Description
                    WHERE IdPermission = @PermissionId
                `);

            if (result.rowsAffected[0] === 0) {
                throw new StorageError(404, 'Khong tim thay permission.');
            }
        }
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Ma permission da ton tai.');
        }
        throw error;
    }

    return listPermissionDefinitions(actor);
}

async function deletePermissionDefinition(actor, permissionId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const usageResult = await requestFrom(pool)
        .input('PermissionId', sql.Int, Number(permissionId))
        .query(`
            IF OBJECT_ID(N'AppRolePermission', N'U') IS NULL
            BEGIN
                SELECT CAST(0 AS INT) AS RoleCount;
            END
            ELSE
            BEGIN
                SELECT COUNT(*) AS RoleCount
                FROM AppRolePermission
                WHERE IdPermission = @PermissionId;
            END
        `);

    if (Number(usageResult.recordset[0]?.RoleCount || 0) > 0) {
        throw new StorageError(409, 'Khong the xoa permission dang duoc gan cho role.');
    }

    const result = await requestFrom(pool)
        .input('PermissionId', sql.Int, Number(permissionId))
        .query(`
            DELETE FROM Permission
            WHERE IdPermission = @PermissionId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay permission.');
    }
}

async function listPositions(actor) {
    ensureAdmin(actor);
    return readPositions();
}

async function savePosition(actor, payload) {
    ensureAdmin(actor);

    const positionId = payload?.id ? Number(payload.id) : null;
    const name = String(payload?.name || '').trim();
    const description = String(payload?.description || '').trim();
    const isActive = payload?.isActive === undefined ? true : Boolean(payload.isActive);

    if (!name) {
        throw new StorageError(400, 'Ten chuc vu khong duoc de trong.');
    }

    const pool = await getPool();
    const existing = positionId ? await getPositionRow(pool, positionId) : null;
    if (positionId && !existing) {
        throw new StorageError(404, 'Khong tim thay chuc vu.');
    }

    await ensureUniquePositionName(pool, name, positionId);

    if (!positionId) {
        await requestFrom(pool)
            .input('PositionName', sql.NVarChar(120), name)
            .input('Description', sql.NVarChar(255), description || null)
            .input('IsActive', sql.Bit, isActive)
            .query(`
                INSERT INTO Position (PositionName, Description, IsActive, CreatedDate)
                VALUES (@PositionName, @Description, @IsActive, SYSDATETIME())
            `);
    } else {
        await requestFrom(pool)
            .input('PositionId', sql.Int, positionId)
            .input('OldPositionName', sql.NVarChar(120), String(existing.PositionName || '').trim() || null)
            .input('PositionName', sql.NVarChar(120), name)
            .input('Description', sql.NVarChar(255), description || null)
            .input('IsActive', sql.Bit, isActive)
            .query(`
                UPDATE Position
                SET
                    PositionName = @PositionName,
                    Description = @Description,
                    IsActive = @IsActive,
                    UpdatedDate = SYSDATETIME()
                WHERE IdPosition = @PositionId;

                UPDATE Member
                SET
                    IdPosition = COALESCE(IdPosition, @PositionId),
                    PositionName = @PositionName,
                    UpdatedDate = SYSDATETIME()
                WHERE IdPosition = @PositionId
                   OR (
                        IdPosition IS NULL
                        AND @OldPositionName IS NOT NULL
                        AND UPPER(LTRIM(RTRIM(COALESCE(PositionName, N'')))) = UPPER(LTRIM(RTRIM(@OldPositionName)))
                   );
            `);
    }

    return readPositions();
}

async function setPositionStatus(actor, positionId, isActive) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getPositionRow(pool, positionId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay chuc vu.');
    }

    await requestFrom(pool)
        .input('PositionId', sql.Int, Number(positionId))
        .input('IsActive', sql.Bit, Boolean(isActive))
        .query(`
            UPDATE Position
            SET
                IsActive = @IsActive,
                UpdatedDate = SYSDATETIME()
            WHERE IdPosition = @PositionId
        `);

    return readPositions();
}

async function deletePosition(actor, positionId) {
    ensureAdmin(actor);

    const pool = await getPool();
    const existing = await getPositionRow(pool, positionId);
    if (!existing) {
        throw new StorageError(404, 'Khong tim thay chuc vu.');
    }

    const usageResult = await requestFrom(pool)
        .input('PositionId', sql.Int, Number(positionId))
        .input('PositionName', sql.NVarChar(120), String(existing.PositionName || '').trim() || null)
        .query(`
            SELECT COUNT(*) AS MemberCount
            FROM Member
            WHERE IdPosition = @PositionId
               OR (
                    IdPosition IS NULL
                    AND @PositionName IS NOT NULL
                    AND UPPER(LTRIM(RTRIM(COALESCE(PositionName, N'')))) = UPPER(LTRIM(RTRIM(@PositionName)))
               )
        `);

    if (Number(usageResult.recordset[0]?.MemberCount || 0) > 0) {
        throw new StorageError(409, 'Khong the xoa chuc vu dang duoc gan cho thanh vien.');
    }

    const result = await requestFrom(pool)
        .input('PositionId', sql.Int, Number(positionId))
        .query(`
            DELETE FROM Position
            WHERE IdPosition = @PositionId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay chuc vu.');
    }
}

module.exports = {
    createDepartment,
    updateDepartment,
    deleteDepartment,
    listOrganizations,
    saveOrganization,
    setOrganizationStatus,
    deleteOrganization,
    listOrganizationTypes,
    saveOrganizationType,
    setOrganizationTypeStatus,
    deleteOrganizationType,
    getSystemSettings,
    updateSystemSettings,
    listUsers,
    saveUser,
    setUserStatus,
    deleteUser,
    listRoles,
    saveRole,
    deleteRole,
    listPermissionDefinitions,
    savePermissionDefinition,
    deletePermissionDefinition,
    listPositions,
    savePosition,
    setPositionStatus,
    deletePosition,
};
