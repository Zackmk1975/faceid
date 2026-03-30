const {
    sql,
    getPool,
    StorageError,
    deriveEventStatus,
    ensurePermission,
    ensureMemberManager,
    ensureDepartmentScope,
    isAdmin,
    uniqueStrings,
    normalizeFacePayload,
    mapMemberRow,
    mapMemberFaceRow,
} = require('./common');

async function resolvePositionById(executor, positionId) {
    if (!positionId) {
        return null;
    }

    const result = await executor.request()
        .input('PositionId', sql.Int, Number(positionId))
        .query(`
            IF OBJECT_ID(N'Position', N'U') IS NULL
            BEGIN
                SELECT
                    CAST(NULL AS INT) AS IdPosition,
                    CAST(NULL AS NVARCHAR(120)) AS PositionName,
                    CAST(1 AS BIT) AS IsActive
                WHERE 1 = 0;
            END
            ELSE
            BEGIN
                SELECT TOP 1
                    IdPosition,
                    PositionName,
                    COALESCE(IsActive, 1) AS IsActive
                FROM Position
                WHERE IdPosition = @PositionId;
            END
        `);

    return result.recordset[0] || null;
}

async function resolvePositionByName(executor, positionName) {
    const normalizedName = String(positionName || '').trim();
    if (!normalizedName) {
        return null;
    }

    const result = await executor.request()
        .input('PositionName', sql.NVarChar(120), normalizedName)
        .query(`
            IF OBJECT_ID(N'Position', N'U') IS NULL
            BEGIN
                SELECT
                    CAST(NULL AS INT) AS IdPosition,
                    CAST(NULL AS NVARCHAR(120)) AS PositionName,
                    CAST(1 AS BIT) AS IsActive
                WHERE 1 = 0;
            END
            ELSE
            BEGIN
                SELECT TOP 1
                    IdPosition,
                    PositionName,
                    COALESCE(IsActive, 1) AS IsActive
                FROM Position
                WHERE UPPER(LTRIM(RTRIM(PositionName))) = UPPER(LTRIM(RTRIM(@PositionName)));
            END
        `);

    return result.recordset[0] || null;
}

async function listMembers(actor) {
    ensureMemberManager(actor);

    const pool = await getPool();
    const request = pool.request();

    let scopeClause = '';
    if (!isAdmin(actor)) {
        request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        scopeClause = 'WHERE m.IdDepartment = @DepartmentId';
    }

    const result = await request.query(`
        SELECT
            m.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            m.IdPosition,
            COALESCE(NULLIF(p.PositionName, N''), m.PositionName) AS PositionName,
            m.Email,
            m.Phone,
            m.Notes,
            m.OriginalImagePath,
            m.LatestCheckinImagePath,
            m.IsActive,
            m.CreatedDate,
            m.UpdatedDate,
            COUNT(fd.IdMemberFaceData) AS FaceCount
        FROM Member AS m
        LEFT JOIN Department AS d ON d.IdDepartment = m.IdDepartment
        LEFT JOIN Position AS p ON p.IdPosition = m.IdPosition
        LEFT JOIN MemberFaceData AS fd ON fd.IdMember = m.IdMember
        ${scopeClause}
        GROUP BY
            m.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            m.IdPosition,
            COALESCE(NULLIF(p.PositionName, N''), m.PositionName),
            m.Email,
            m.Phone,
            m.Notes,
            m.OriginalImagePath,
            m.LatestCheckinImagePath,
            m.IsActive,
            m.CreatedDate,
            m.UpdatedDate
        ORDER BY m.FullName, m.IdMember
    `);

    return result.recordset.map(mapMemberRow);
}

async function getMemberDetail(actor, memberId, executor = null) {
    const source = executor || (await getPool());
    const request = source.request();
    request.input('MemberId', sql.Int, Number(memberId));

    let scopeClause = '';
    if (actor && !isAdmin(actor)) {
        request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        scopeClause = 'AND m.IdDepartment = @DepartmentId';
    }

    const memberResult = await request.query(`
        SELECT TOP 1
            m.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            m.IdPosition,
            COALESCE(NULLIF(p.PositionName, N''), m.PositionName) AS PositionName,
            m.Email,
            m.Phone,
            m.Notes,
            m.OriginalImagePath,
            m.LatestCheckinImagePath,
            m.IsActive,
            m.CreatedDate,
            m.UpdatedDate,
            (
                SELECT COUNT(*)
                FROM MemberFaceData AS fd
                WHERE fd.IdMember = m.IdMember
            ) AS FaceCount
        FROM Member AS m
        LEFT JOIN Department AS d ON d.IdDepartment = m.IdDepartment
        LEFT JOIN Position AS p ON p.IdPosition = m.IdPosition
        WHERE m.IdMember = @MemberId
        ${scopeClause}
    `);

    const memberRow = memberResult.recordset[0];
    if (!memberRow) {
        return null;
    }

    const faceResult = await source.request()
        .input('MemberId', sql.Int, Number(memberId))
        .query(`
            SELECT
                IdMemberFaceData,
                IdMember,
                SortOrder,
                ImagePath,
                SignatureJson,
                DescriptorJson
            FROM MemberFaceData
            WHERE IdMember = @MemberId
            ORDER BY SortOrder, IdMemberFaceData
        `);

    const member = mapMemberRow(memberRow);
    member.faceSamples = faceResult.recordset.map(mapMemberFaceRow);
    return member;
}

async function saveMember(actor, payload, faceRecords) {
    ensureMemberManager(actor);
    ensurePermission(
        actor,
        payload?.id ? 'MEMBER_EDIT' : 'MEMBER_CREATE',
        payload?.id ? 'Ban khong co quyen cap nhat thanh vien.' : 'Ban khong co quyen them thanh vien.'
    );

    const memberId = payload?.id ? Number(payload.id) : null;
    const fullName = String(payload?.fullName || '').trim();
    const memberCodeRaw = String(payload?.code || '').trim();
    const memberCode = memberCodeRaw ? memberCodeRaw.toUpperCase() : null;
    const departmentId = Number(payload?.departmentId || 0);
    const positionId = payload?.positionId ? Number(payload.positionId) : null;
    const fallbackPositionName = String(payload?.positionName || '').trim();
    const email = String(payload?.email || '').trim();
    const phone = String(payload?.phone || '').trim();
    const notes = String(payload?.notes || '').trim();
    const normalizedFaces = normalizeFacePayload(faceRecords);

    if (!fullName || !departmentId) {
        throw new StorageError(400, 'Ho ten va khoa/phong la bat buoc.');
    }

    ensureDepartmentScope(actor, departmentId);

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    let cleanupPaths = [];
    let resolvedPosition = null;

    await transaction.begin();

    try {
        if (positionId) {
            resolvedPosition = await resolvePositionById(transaction, positionId);
            if (!resolvedPosition) {
                throw new StorageError(400, 'Chuc vu duoc chon khong ton tai.');
            }
        } else if (fallbackPositionName) {
            resolvedPosition = await resolvePositionByName(transaction, fallbackPositionName);
        }

        const persistedPositionId = resolvedPosition?.IdPosition ? Number(resolvedPosition.IdPosition) : null;
        const persistedPositionName = String(resolvedPosition?.PositionName || fallbackPositionName || '').trim();

        if (memberId) {
            const existing = await getMemberDetail(actor, memberId, transaction);
            if (!existing) {
                throw new StorageError(404, 'Khong tim thay thanh vien.');
            }

            if (!isAdmin(actor) && Number(existing.departmentId) !== Number(actor.departmentId)) {
                throw new StorageError(403, 'Ban khong co quyen sua thanh vien nay.');
            }

            if (!isAdmin(actor) && Number(existing.departmentId) !== Number(departmentId)) {
                throw new StorageError(403, 'Tai khoan member khong duoc chuyen thanh vien sang khoa/phong khac.');
            }

            cleanupPaths = normalizedFaces.length > 0
                ? uniqueStrings([
                    existing.originalImagePath,
                    ...(existing.faceSamples || []).map((item) => item.imagePath),
                ])
                : [];
        }

        const request = new sql.Request(transaction);
        request.input('MemberId', sql.Int, memberId || null);
        request.input('MemberCode', sql.NVarChar(100), memberCode);
        request.input('FullName', sql.NVarChar(200), fullName);
        request.input('DepartmentId', sql.Int, departmentId);
        request.input('PositionId', sql.Int, persistedPositionId);
        request.input('PositionName', sql.NVarChar(120), persistedPositionName || null);
        request.input('Email', sql.NVarChar(200), email || null);
        request.input('Phone', sql.NVarChar(50), phone || null);
        request.input('Notes', sql.NVarChar(sql.MAX), notes || null);
        request.input('UpdatedBy', sql.Int, Number(actor.id));
        request.input('OriginalImagePath', sql.NVarChar(400), normalizedFaces[0]?.imagePath || null);

        let persistedMemberId = memberId;
        if (!memberId) {
            request.input('CreatedBy', sql.Int, Number(actor.id));
            const insertResult = await request.query(`
                INSERT INTO Member (
                    MemberCode,
                    FullName,
                    IdDepartment,
                    IdPosition,
                    PositionName,
                    Email,
                    Phone,
                    Notes,
                    OriginalImagePath,
                    IsActive,
                    CreatedBy,
                    CreatedDate
                )
                OUTPUT INSERTED.IdMember
                VALUES (
                    @MemberCode,
                    @FullName,
                    @DepartmentId,
                    @PositionId,
                    @PositionName,
                    @Email,
                    @Phone,
                    @Notes,
                    @OriginalImagePath,
                    1,
                    @CreatedBy,
                    SYSDATETIME()
                )
            `);
            persistedMemberId = insertResult.recordset[0]?.IdMember;
        } else {
            let updateQuery = `
                UPDATE Member
                SET
                    MemberCode = @MemberCode,
                    FullName = @FullName,
                    IdDepartment = @DepartmentId,
                    IdPosition = @PositionId,
                    PositionName = @PositionName,
                    Email = @Email,
                    Phone = @Phone,
                    Notes = @Notes,
                    UpdatedBy = @UpdatedBy,
                    UpdatedDate = SYSDATETIME()
            `;

            if (normalizedFaces.length > 0) {
                updateQuery += `,
                    OriginalImagePath = @OriginalImagePath
                `;
            }

            updateQuery += `
                WHERE IdMember = @MemberId
            `;

            const updateResult = await request.query(updateQuery);
            if (updateResult.rowsAffected[0] === 0) {
                throw new StorageError(404, 'Khong tim thay thanh vien.');
            }
        }

        if (normalizedFaces.length > 0) {
            await new sql.Request(transaction)
                .input('MemberId', sql.Int, persistedMemberId)
                .query(`
                    DELETE FROM MemberFaceData
                    WHERE IdMember = @MemberId
                `);

            for (const record of normalizedFaces) {
                await new sql.Request(transaction)
                    .input('MemberId', sql.Int, persistedMemberId)
                    .input('SortOrder', sql.Int, record.sortOrder)
                    .input('ImagePath', sql.NVarChar(400), record.imagePath)
                    .input('SignatureJson', sql.NVarChar(sql.MAX), JSON.stringify(record.signature))
                    .input('DescriptorJson', sql.NVarChar(sql.MAX), JSON.stringify(record.descriptor))
                    .query(`
                        INSERT INTO MemberFaceData (
                            IdMember,
                            SortOrder,
                            ImagePath,
                            SignatureJson,
                            DescriptorJson,
                            CreatedDate
                        )
                        VALUES (
                            @MemberId,
                            @SortOrder,
                            @ImagePath,
                            @SignatureJson,
                            @DescriptorJson,
                            SYSDATETIME()
                        )
                    `);
            }
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Ma thanh vien da ton tai.');
        }
        throw error;
    }

    return {
        cleanupPaths,
        members: await listMembers(actor),
    };
}

async function getMemberDeleteImpact(actor, memberId, executor = null) {
    ensurePermission(actor, 'MEMBER_DELETE', 'Ban khong co quyen xoa thanh vien.');

    const source = executor || (await getPool());
    const member = await getMemberDetail(actor, memberId, source);
    if (!member) {
        throw new StorageError(404, 'Khong tim thay thanh vien.');
    }

    const result = await source.request()
        .input('MemberId', sql.Int, Number(memberId))
        .query(`
            IF OBJECT_ID(N'ConferenceEventSeatAssignment', N'U') IS NULL
            BEGIN
                SELECT
                    CAST(NULL AS INT) AS IdEvent,
                    CAST(NULL AS NVARCHAR(255)) AS EventName,
                    CAST(NULL AS DATETIME2) AS StartTime,
                    CAST(NULL AS DATETIME2) AS EndTime
                WHERE 1 = 0;
            END
            ELSE
            BEGIN
                SELECT
                    eventRecord.IdEvent,
                    eventRecord.EventName,
                    eventRecord.StartTime,
                    eventRecord.EndTime
                FROM ConferenceEventSeatAssignment AS seatAssignment
                INNER JOIN ConferenceEvent AS eventRecord
                    ON eventRecord.IdEvent = seatAssignment.IdEvent
                WHERE seatAssignment.IdMember = @MemberId
                  AND eventRecord.EndTime >= SYSDATETIME()
                ORDER BY eventRecord.StartTime, eventRecord.EndTime, eventRecord.IdEvent;
            END
        `);

    return {
        memberId: member.id,
        memberName: member.fullName,
        blockingEvents: result.recordset
            .filter((row) => row.IdEvent)
            .map((row) => ({
                eventId: Number(row.IdEvent),
                eventName: row.EventName,
                startTime: row.StartTime ? new Date(row.StartTime).toISOString() : null,
                endTime: row.EndTime ? new Date(row.EndTime).toISOString() : null,
                status: deriveEventStatus(row),
            })),
    };
}

async function setMemberStatus(actor, memberId, isActive) {
    ensurePermission(actor, 'MEMBER_ACTIVATE', 'Ban khong co quyen khoa/mo khoa thanh vien.');
    const member = await getMemberDetail(actor, memberId);
    if (!member) {
        throw new StorageError(404, 'Khong tim thay thanh vien.');
    }

    ensureDepartmentScope(actor, member.departmentId);

    const pool = await getPool();
    const result = await pool.request()
        .input('MemberId', sql.Int, Number(memberId))
        .input('IsActive', sql.Bit, Boolean(isActive))
        .query(`
            UPDATE Member
            SET
                IsActive = @IsActive,
                UpdatedDate = SYSDATETIME()
            WHERE IdMember = @MemberId
        `);

    if (result.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay thanh vien.');
    }
}

async function deleteMember(actor, memberId, options = {}) {
    const deleteImpact = await getMemberDeleteImpact(actor, memberId);
    const member = await getMemberDetail(actor, memberId);
    const forceDelete = Boolean(options?.force);

    if (deleteImpact.blockingEvents.length > 0 && !forceDelete) {
        const eventSummary = deleteImpact.blockingEvents
            .map((event) => `${event.eventName} (${event.startTime || '---'} - ${event.endTime || '---'})`)
            .join('; ');
        throw new StorageError(
            409,
            `Thanh vien nay dang duoc sap ghe trong su kien sap dien ra hoac dang dien ra. Hay xac nhan xoa neu muon go luon cho ngoi: ${eventSummary}`
        );
    }

    const pool = await getPool();
    const checkinResult = await pool.request()
        .input('MemberId', sql.Int, Number(memberId))
        .query(`
            SELECT RawImagePath, WelcomeImagePath
            FROM ConferenceCheckin
            WHERE IdMember = @MemberId
        `);
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(memberId))
            .query(`
                IF OBJECT_ID(N'ConferenceEventSeatAssignment', N'U') IS NOT NULL
                BEGIN
                    DELETE FROM ConferenceEventSeatAssignment
                    WHERE IdMember = @MemberId;
                END
            `);

        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(memberId))
            .query(`
                DELETE FROM ConferenceFeedback
                WHERE IdMember = @MemberId
            `);

        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(memberId))
            .query(`
                DELETE FROM ConferenceCheckin
                WHERE IdMember = @MemberId
            `);

        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(memberId))
            .query(`
                DELETE FROM MemberFaceData
                WHERE IdMember = @MemberId
            `);

        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(memberId))
            .query(`
                DELETE FROM Member
                WHERE IdMember = @MemberId
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }

    return uniqueStrings([
        member.originalImagePath,
        member.latestCheckinImagePath,
        ...(member.faceSamples || []).map((item) => item.imagePath),
        ...checkinResult.recordset.map((item) => item.RawImagePath),
        ...checkinResult.recordset.map((item) => item.WelcomeImagePath),
    ]);
}

module.exports = {
    listMembers,
    getMemberDetail,
    getMemberDeleteImpact,
    saveMember,
    setMemberStatus,
    deleteMember,
};
