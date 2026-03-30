const {
    sql,
    getPool,
    StorageError,
    ensureAnyPermission,
    ensurePermission,
    hasPermission,
    isAdmin,
    EVENT_PERMISSION_CODES,
    CHECKIN_PERMISSION_CODES,
    FEEDBACK_PERMISSION_CODES,
    uniqueStrings,
    normalizeIdList,
    mapEventSummary,
    mapDocumentRow,
    mapCheckinRow,
    mapFeedbackRow,
    canClearEventLogs,
    readSystemSettings,
} = require('./common');
const { hashPassword } = require('../security');
const EVENT_ACCESS_PERMISSION_CODES = [
    ...EVENT_PERMISSION_CODES,
    ...CHECKIN_PERMISSION_CODES,
    ...FEEDBACK_PERMISSION_CODES,
];

function normalizeSeatAssignments(value) {
    let rawValue = value;

    if (typeof rawValue === 'string') {
        try {
            rawValue = JSON.parse(rawValue);
        } catch (error) {
            rawValue = [];
        }
    }

    if (!Array.isArray(rawValue)) {
        return [];
    }

    const assignments = new Map();
    rawValue.forEach((item) => {
        const memberId = Number(item?.memberId || item?.id || 0);
        const seatLabel = String(item?.seatLabel || item?.seat || '').trim();
        if (!memberId) {
            return;
        }

        assignments.set(memberId, {
            memberId,
            seatLabel: seatLabel.slice(0, 120),
        });
    });

    return Array.from(assignments.values());
}

function parseBooleanInput(value, fallback = false) {
    if (value === undefined || value === null || value === '') {
        return fallback;
    }

    if (typeof value === 'boolean') {
        return value;
    }

    const normalized = String(value).trim().toLowerCase();
    if (['1', 'true', 'yes', 'y', 'on'].includes(normalized)) {
        return true;
    }
    if (['0', 'false', 'no', 'n', 'off'].includes(normalized)) {
        return false;
    }
    return fallback;
}

function ensureEventViewer(actor) {
    ensureAnyPermission(actor, EVENT_ACCESS_PERMISSION_CODES, 'Ban khong co quyen xem su kien.');
}

function ensureEventManager(actor) {
    ensurePermission(actor, 'EVENT_MANAGE', 'Ban khong co quyen quan ly su kien.');
}

function ensureCheckinViewer(actor) {
    ensureAnyPermission(actor, CHECKIN_PERMISSION_CODES, 'Ban khong co quyen xem log diem danh.');
}

function ensureFeedbackViewer(actor) {
    ensurePermission(actor, 'FEEDBACK_VIEW', 'Ban khong co quyen xem gop y hoi nghi.');
}

function eventRequestFrom(executor) {
    return typeof executor?.request === 'function'
        ? executor.request()
        : new sql.Request(executor);
}

async function readEventDepartmentIds(eventId, executor = null) {
    const source = executor || (await getPool());
    const result = await eventRequestFrom(source)
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT IdDepartment
            FROM ConferenceEventDepartment
            WHERE IdEvent = @EventId
            ORDER BY IdDepartment
        `);

    return result.recordset.map((row) => Number(row.IdDepartment)).filter((value) => Number.isInteger(value) && value > 0);
}

function ensureEventDepartmentScope(actor, departmentIds, message = 'Ban chi duoc thao tac su kien trong khoa/phong duoc giao.') {
    if (isAdmin(actor)) {
        return;
    }

    const normalizedDepartmentIds = normalizeIdList(departmentIds);
    if (normalizedDepartmentIds.length === 0) {
        throw new StorageError(400, 'Can chon it nhat 1 khoa/phong duoc tham gia.');
    }

    if (!actor.departmentId || normalizedDepartmentIds.some((departmentId) => Number(departmentId) !== Number(actor.departmentId))) {
        throw new StorageError(403, message);
    }
}

async function readEventSeatAssignments(eventId, executor = null) {
    const source = executor || (await getPool());
    const request = typeof source.request === 'function'
        ? source.request()
        : new sql.Request(source);

    const result = await request
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT
                seatAssignment.IdEvent,
                seatAssignment.IdMember,
                seatAssignment.SeatLabel,
                member.FullName,
                member.MemberCode,
                member.PositionName,
                member.IdDepartment,
                department.DepartmentName
            FROM ConferenceEventSeatAssignment AS seatAssignment
            INNER JOIN Member AS member ON member.IdMember = seatAssignment.IdMember
            LEFT JOIN Department AS department ON department.IdDepartment = member.IdDepartment
            WHERE seatAssignment.IdEvent = @EventId
            ORDER BY
                department.DepartmentName,
                member.FullName,
                seatAssignment.IdMember
        `);

    return result.recordset.map((row) => ({
        eventId: row.IdEvent,
        memberId: row.IdMember,
        seatLabel: row.SeatLabel,
        memberName: row.FullName,
        memberCode: row.MemberCode || '',
        positionName: row.PositionName || '',
        departmentId: row.IdDepartment || null,
        departmentName: row.DepartmentName || '',
    }));
}

async function readEventsForActor(actor, includeInactive = true) {
    const pool = await getPool();
    const request = pool.request();
    request.input('SortNow', sql.DateTime2, new Date());
    const whereClauses = [];

    if (actor && !isAdmin(actor)) {
        request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        whereClauses.push(`
            EXISTS (
                SELECT 1
                FROM ConferenceEventDepartment AS actorDepartment
                WHERE actorDepartment.IdEvent = e.IdEvent
                  AND actorDepartment.IdDepartment = @DepartmentId
            )
        `);
    }

    if (!includeInactive) {
        whereClauses.push('e.IsActive = 1');
    }

    const whereClause = whereClauses.length > 0
        ? `WHERE ${whereClauses.join('\n          AND ')}`
        : '';

    const eventResult = await request.query(`
        SELECT
            e.IdEvent,
            e.EventName,
            e.StartTime,
            e.EndTime,
            e.IsPrivate,
            e.RequirePasswordOutsideWindow,
            e.AccessPasswordHash,
            e.VenueName,
            e.VenueInfo,
            e.VenueImagePath,
            e.SeatingInfo,
            e.ProgramContent,
            e.RulesContent,
            e.WelcomeFramePath,
            e.ShowWelcomeFrame,
            e.AllowFeedback,
            e.IsActive,
            e.CreatedBy,
            e.UpdatedBy,
            e.CreatedDate,
            e.UpdatedDate
        FROM ConferenceEvent AS e
        ${whereClause}
        ORDER BY
            CASE
                WHEN @SortNow BETWEEN e.StartTime AND e.EndTime THEN 0
                WHEN e.StartTime > @SortNow THEN 1
                ELSE 2
            END,
            CASE
                WHEN @SortNow BETWEEN e.StartTime AND e.EndTime THEN e.StartTime
                WHEN e.StartTime > @SortNow THEN e.StartTime
                ELSE NULL
            END ASC,
            CASE
                WHEN e.EndTime < @SortNow THEN e.StartTime
                ELSE NULL
            END DESC,
            e.IdEvent DESC
    `);

    const eventIds = eventResult.recordset.map((row) => row.IdEvent);
    const departmentsByEvent = new Map();
    const documentCounts = new Map();
    const checkinCounts = new Map();
    const feedbackCounts = new Map();
    const seatAssignmentCounts = new Map();

    if (eventIds.length > 0) {
        const idList = eventIds.join(',');

        const [departmentResult, documentResult, checkinResult, feedbackResult, seatAssignmentResult] = await Promise.all([
            pool.request().query(`
                SELECT ed.IdEvent, ed.IdDepartment, d.DepartmentName
                FROM ConferenceEventDepartment AS ed
                INNER JOIN Department AS d ON d.IdDepartment = ed.IdDepartment
                WHERE ed.IdEvent IN (${idList})
                ORDER BY d.DepartmentName
            `),
            pool.request().query(`
                SELECT IdEvent, COUNT(*) AS TotalDocuments
                FROM ConferenceEventDocument
                WHERE IdEvent IN (${idList})
                GROUP BY IdEvent
            `),
            pool.request().query(`
                SELECT IdEvent, COUNT(*) AS TotalCheckins
                FROM ConferenceCheckin
                WHERE IdEvent IN (${idList})
                GROUP BY IdEvent
            `),
            pool.request().query(`
                SELECT IdEvent, COUNT(*) AS TotalFeedback
                FROM ConferenceFeedback
                WHERE IdEvent IN (${idList})
                GROUP BY IdEvent
            `),
            pool.request().query(`
                SELECT IdEvent, COUNT(*) AS TotalSeatAssignments
                FROM ConferenceEventSeatAssignment
                WHERE IdEvent IN (${idList})
                GROUP BY IdEvent
            `),
        ]);

        for (const row of departmentResult.recordset) {
            if (!departmentsByEvent.has(row.IdEvent)) {
                departmentsByEvent.set(row.IdEvent, []);
            }
            departmentsByEvent.get(row.IdEvent).push(row);
        }

        for (const row of documentResult.recordset) {
            documentCounts.set(row.IdEvent, Number(row.TotalDocuments || 0));
        }
        for (const row of checkinResult.recordset) {
            checkinCounts.set(row.IdEvent, Number(row.TotalCheckins || 0));
        }
        for (const row of feedbackResult.recordset) {
            feedbackCounts.set(row.IdEvent, Number(row.TotalFeedback || 0));
        }
        for (const row of seatAssignmentResult.recordset) {
            seatAssignmentCounts.set(row.IdEvent, Number(row.TotalSeatAssignments || 0));
        }
    }

    const settings = await readSystemSettings(pool);

    return eventResult.recordset.map((row) =>
        mapEventSummary(
            row,
            departmentsByEvent,
            documentCounts,
            checkinCounts,
            feedbackCounts,
            seatAssignmentCounts,
            settings.cleanupAfterHours
        )
    );
}

async function listEvents(actor) {
    ensureEventViewer(actor);
    return readEventsForActor(actor, true);
}

async function getRawEventRow(eventId, executor = null) {
    const source = executor || (await getPool());
    const result = await source.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT TOP 1 *
            FROM ConferenceEvent
            WHERE IdEvent = @EventId
        `);

    return result.recordset[0] || null;
}

async function getEventDetail(actor, eventId) {
    ensureEventViewer(actor);
    const events = await readEventsForActor(actor, true);
    const event = events.find((item) => Number(item.id) === Number(eventId));
    if (!event) {
        return null;
    }

    const pool = await getPool();
    const documentResult = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT IdDocument, IdEvent, OriginalName, FilePath, CreatedDate
            FROM ConferenceEventDocument
            WHERE IdEvent = @EventId
            ORDER BY CreatedDate, IdDocument
        `);

    return {
        ...event,
        documents: documentResult.recordset.map(mapDocumentRow),
        seatAssignments: actor && (isAdmin(actor) || hasPermission(actor, 'EVENT_MANAGE'))
            ? await readEventSeatAssignments(eventId, pool)
            : [],
    };
}

async function saveEvent(actor, payload, assets = {}) {
    ensureEventManager(actor);

    const eventId = payload?.id ? Number(payload.id) : null;
    const eventName = String(payload?.name || '').trim();
    const startTime = new Date(payload?.startTime || '');
    const endTime = new Date(payload?.endTime || '');
    const departmentIds = normalizeIdList(payload?.departmentIds);
    const seatAssignments = normalizeSeatAssignments(payload?.seatAssignments)
        .filter((assignment) => assignment.seatLabel);

    if (!eventName || Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
        throw new StorageError(400, 'Ten su kien va thoi gian bat dau/ket thuc la bat buoc.');
    }

    if (endTime <= startTime) {
        throw new StorageError(400, 'Thoi gian ket thuc phai lon hon thoi gian bat dau.');
    }

    if (departmentIds.length === 0) {
        throw new StorageError(400, 'Can chon it nhat 1 khoa/phong duoc tham gia.');
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    let cleanupPaths = [];

    await transaction.begin();

    try {
        const existing = eventId ? await getRawEventRow(eventId, transaction) : null;
        if (eventId && !existing) {
            throw new StorageError(404, 'Khong tim thay su kien.');
        }

        if (eventId) {
            ensureEventDepartmentScope(
                actor,
                await readEventDepartmentIds(eventId, transaction),
                'Ban khong co quyen cap nhat su kien ngoai khoa/phong duoc giao.'
            );
        }

        ensureEventDepartmentScope(actor, departmentIds);

        if (seatAssignments.length > 0) {
            const memberIdList = seatAssignments.map((assignment) => assignment.memberId).join(',');
            const eligibleMembersResult = await new sql.Request(transaction).query(`
                SELECT IdMember, IdDepartment
                FROM Member
                WHERE IdMember IN (${memberIdList})
            `);
            const eligibleMemberIds = new Set(
                eligibleMembersResult.recordset
                    .filter((row) => departmentIds.includes(Number(row.IdDepartment)))
                    .map((row) => Number(row.IdMember))
            );

            if (eligibleMemberIds.size !== seatAssignments.length) {
                throw new StorageError(400, 'Co chongoi duoc gan cho thanh vien khong thuoc danh sach tham gia su kien.');
            }
        }

        const isPrivate = parseBooleanInput(
            payload?.isPrivate,
            existing ? Boolean(existing.IsPrivate) : false
        );
        const requirePasswordOutsideWindow = parseBooleanInput(
            payload?.requirePasswordOutsideWindow,
            existing ? Boolean(existing.RequirePasswordOutsideWindow) : true
        );
        const password = String(payload?.accessPassword || '');
        const clearPassword = parseBooleanInput(payload?.clearPassword, false);
        const effectivePasswordHash = password
            ? hashPassword(password)
            : clearPassword
                ? null
                : existing?.AccessPasswordHash || null;

        const venueImagePath = assets.venueImagePath !== undefined
            ? assets.venueImagePath
            : existing?.VenueImagePath || null;
        const welcomeFramePath = assets.welcomeFramePath !== undefined
            ? assets.welcomeFramePath
            : existing?.WelcomeFramePath || null;
        const clearVenueImage = payload?.clearVenueImage === true || payload?.clearVenueImage === 'true';
        const clearWelcomeFrame = payload?.clearWelcomeFrame === true || payload?.clearWelcomeFrame === 'true';

        if (existing) {
            cleanupPaths = uniqueStrings([
                clearVenueImage ? existing.VenueImagePath : null,
                clearWelcomeFrame ? existing.WelcomeFramePath : null,
                assets.venueImagePath ? existing.VenueImagePath : null,
                assets.welcomeFramePath ? existing.WelcomeFramePath : null,
            ]);
        }

        if ((isPrivate || requirePasswordOutsideWindow) && !effectivePasswordHash) {
            throw new StorageError(
                400,
                'Can cau hinh mat khau khi bat su kien rieng tu hoac bat che do yeu cau pass sau khi su kien ket thuc.'
            );
        }

        const request = new sql.Request(transaction);
        request.input('EventId', sql.Int, eventId || null);
        request.input('EventName', sql.NVarChar(200), eventName);
        request.input('StartTime', sql.DateTime2, startTime);
        request.input('EndTime', sql.DateTime2, endTime);
        request.input('IsPrivate', sql.Bit, isPrivate);
        request.input(
            'RequirePasswordOutsideWindow',
            sql.Bit,
            requirePasswordOutsideWindow
        );
        request.input('AccessPasswordHash', sql.NVarChar(255), effectivePasswordHash);
        request.input('VenueName', sql.NVarChar(200), String(payload?.venueName || '').trim() || null);
        request.input('VenueInfo', sql.NVarChar(sql.MAX), String(payload?.venueInfo || '').trim() || null);
        request.input('VenueImagePath', sql.NVarChar(400), clearVenueImage ? null : venueImagePath);
        request.input('SeatingInfo', sql.NVarChar(sql.MAX), String(payload?.seatingInfo || '').trim() || null);
        request.input('ProgramContent', sql.NVarChar(sql.MAX), String(payload?.programContent || '').trim() || null);
        request.input('RulesContent', sql.NVarChar(sql.MAX), String(payload?.rulesContent || '').trim() || null);
        request.input('WelcomeFramePath', sql.NVarChar(400), clearWelcomeFrame ? null : welcomeFramePath);
        request.input('ShowWelcomeFrame', sql.Bit, parseBooleanInput(payload?.showWelcomeFrame, true));
        request.input('AllowFeedback', sql.Bit, parseBooleanInput(payload?.allowFeedback, true));
        request.input('IsActive', sql.Bit, parseBooleanInput(payload?.isActive, true));
        request.input('ActorId', sql.Int, Number(actor.id));

        let persistedEventId = eventId;
        if (!eventId) {
            const insertResult = await request.query(`
                INSERT INTO ConferenceEvent (
                    EventName,
                    StartTime,
                    EndTime,
                    IsPrivate,
                    RequirePasswordOutsideWindow,
                    AccessPasswordHash,
                    VenueName,
                    VenueInfo,
                    VenueImagePath,
                    SeatingInfo,
                    ProgramContent,
                    RulesContent,
                    WelcomeFramePath,
                    ShowWelcomeFrame,
                    AllowFeedback,
                    IsActive,
                    CreatedBy,
                    CreatedDate
                )
                OUTPUT INSERTED.IdEvent
                VALUES (
                    @EventName,
                    @StartTime,
                    @EndTime,
                    @IsPrivate,
                    @RequirePasswordOutsideWindow,
                    @AccessPasswordHash,
                    @VenueName,
                    @VenueInfo,
                    @VenueImagePath,
                    @SeatingInfo,
                    @ProgramContent,
                    @RulesContent,
                    @WelcomeFramePath,
                    @ShowWelcomeFrame,
                    @AllowFeedback,
                    @IsActive,
                    @ActorId,
                    SYSDATETIME()
                )
            `);
            persistedEventId = insertResult.recordset[0]?.IdEvent;
        } else {
            await request.query(`
                UPDATE ConferenceEvent
                SET
                    EventName = @EventName,
                    StartTime = @StartTime,
                    EndTime = @EndTime,
                    IsPrivate = @IsPrivate,
                    RequirePasswordOutsideWindow = @RequirePasswordOutsideWindow,
                    AccessPasswordHash = @AccessPasswordHash,
                    VenueName = @VenueName,
                    VenueInfo = @VenueInfo,
                    VenueImagePath = @VenueImagePath,
                    SeatingInfo = @SeatingInfo,
                    ProgramContent = @ProgramContent,
                    RulesContent = @RulesContent,
                    WelcomeFramePath = @WelcomeFramePath,
                    ShowWelcomeFrame = @ShowWelcomeFrame,
                    AllowFeedback = @AllowFeedback,
                    IsActive = @IsActive,
                    UpdatedBy = @ActorId,
                    UpdatedDate = SYSDATETIME()
                WHERE IdEvent = @EventId
            `);
        }

        await new sql.Request(transaction)
            .input('EventId', sql.Int, persistedEventId)
            .query(`
                DELETE FROM ConferenceEventDepartment
                WHERE IdEvent = @EventId
            `);

        for (const departmentId of departmentIds) {
            await new sql.Request(transaction)
                .input('EventId', sql.Int, persistedEventId)
                .input('DepartmentId', sql.Int, departmentId)
                .query(`
                    INSERT INTO ConferenceEventDepartment (IdEvent, IdDepartment)
                    VALUES (@EventId, @DepartmentId)
                `);
        }

        await new sql.Request(transaction)
            .input('EventId', sql.Int, persistedEventId)
            .query(`
                DELETE FROM ConferenceEventSeatAssignment
                WHERE IdEvent = @EventId
            `);

        for (const seatAssignment of seatAssignments) {
            await new sql.Request(transaction)
                .input('EventId', sql.Int, persistedEventId)
                .input('MemberId', sql.Int, seatAssignment.memberId)
                .input('SeatLabel', sql.NVarChar(120), seatAssignment.seatLabel)
                .input('UpdatedBy', sql.Int, Number(actor.id))
                .query(`
                    INSERT INTO ConferenceEventSeatAssignment (
                        IdEvent,
                        IdMember,
                        SeatLabel,
                        UpdatedBy,
                        UpdatedDate
                    )
                    VALUES (
                        @EventId,
                        @MemberId,
                        @SeatLabel,
                        @UpdatedBy,
                        SYSDATETIME()
                    )
                `);
        }

        for (const document of assets.documents || []) {
            await new sql.Request(transaction)
                .input('EventId', sql.Int, persistedEventId)
                .input('OriginalName', sql.NVarChar(255), document.originalName)
                .input('FilePath', sql.NVarChar(400), document.filePath)
                .query(`
                    INSERT INTO ConferenceEventDocument (IdEvent, OriginalName, FilePath, CreatedDate)
                    VALUES (@EventId, @OriginalName, @FilePath, SYSDATETIME())
                `);
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }

    return {
        cleanupPaths,
        events: await listEvents(actor),
    };
}

async function listCheckins(actor, filters = {}) {
    ensureCheckinViewer(actor);
    const pool = await getPool();
    const request = pool.request();
    const conditions = [];

    if (filters.eventId) {
        request.input('EventId', sql.Int, Number(filters.eventId));
        conditions.push('c.IdEvent = @EventId');
    }

    if (filters.departmentId) {
        request.input('FilterDepartmentId', sql.Int, Number(filters.departmentId));
        conditions.push('m.IdDepartment = @FilterDepartmentId');
    }

    if (actor && !isAdmin(actor)) {
        request.input('ActorDepartmentId', sql.Int, Number(actor.departmentId));
        conditions.push('m.IdDepartment = @ActorDepartmentId');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await request.query(`
        SELECT
            c.IdCheckin,
            c.IdEvent,
            e.EventName,
            c.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            c.CheckinTime,
            c.IPAddress,
            c.RawImagePath,
            c.WelcomeImagePath,
            c.MatchDistance,
            c.Confidence
        FROM ConferenceCheckin AS c
        INNER JOIN ConferenceEvent AS e ON e.IdEvent = c.IdEvent
        INNER JOIN Member AS m ON m.IdMember = c.IdMember
        LEFT JOIN Department AS d ON d.IdDepartment = m.IdDepartment
        ${whereClause}
        ORDER BY c.CheckinTime DESC, c.IdCheckin DESC
    `);

    return result.recordset.map(mapCheckinRow);
}

async function listFeedback(actor, eventId = null) {
    ensureFeedbackViewer(actor);
    const pool = await getPool();
    const request = pool.request();
    const conditions = [];

    if (eventId) {
        request.input('EventId', sql.Int, Number(eventId));
        conditions.push('f.IdEvent = @EventId');
    }

    if (actor && !isAdmin(actor)) {
        request.input('DepartmentId', sql.Int, Number(actor.departmentId));
        conditions.push('m.IdDepartment = @DepartmentId');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await request.query(`
        SELECT
            f.IdFeedback,
            f.IdEvent,
            e.EventName,
            f.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            f.FeedbackText,
            f.IPAddress,
            f.CreatedDate
        FROM ConferenceFeedback AS f
        INNER JOIN ConferenceEvent AS e ON e.IdEvent = f.IdEvent
        LEFT JOIN Member AS m ON m.IdMember = f.IdMember
        LEFT JOIN Department AS d ON d.IdDepartment = m.IdDepartment
        ${whereClause}
        ORDER BY f.CreatedDate DESC, f.IdFeedback DESC
    `);

    return result.recordset.map(mapFeedbackRow);
}

async function deleteEvent(actor, eventId) {
    ensureEventManager(actor);
    const event = await getEventDetail(actor, eventId);
    if (!event) {
        throw new StorageError(404, 'Khong tim thay su kien.');
    }

    ensureEventDepartmentScope(actor, event.departmentIds, 'Ban khong co quyen xoa su kien nay.');

    const pool = await getPool();
    const checkinResult = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT RawImagePath, WelcomeImagePath
            FROM ConferenceCheckin
            WHERE IdEvent = @EventId
        `);
    const cleanupPaths = uniqueStrings([
        event.venueImagePath,
        event.welcomeFramePath,
        ...(event.documents || []).map((item) => item.filePath),
        ...checkinResult.recordset.map((item) => item.RawImagePath),
        ...checkinResult.recordset.map((item) => item.WelcomeImagePath),
    ]);

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        await new sql.Request(transaction)
            .input('EventId', sql.Int, Number(eventId))
            .query(`
                DELETE FROM ConferenceFeedback WHERE IdEvent = @EventId;
                DELETE FROM ConferenceCheckin WHERE IdEvent = @EventId;
                DELETE FROM ConferenceEventDocument WHERE IdEvent = @EventId;
                DELETE FROM ConferenceEventDepartment WHERE IdEvent = @EventId;
                DELETE FROM ConferenceEvent WHERE IdEvent = @EventId;
            `);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }

    return cleanupPaths;
}

async function deleteEventDocument(actor, eventId, documentId) {
    ensureEventManager(actor);
    const rawEvent = await getRawEventRow(eventId);
    if (!rawEvent) {
        throw new StorageError(404, 'Khong tim thay su kien.');
    }

    ensureEventDepartmentScope(
        actor,
        await readEventDepartmentIds(eventId),
        'Ban khong co quyen xoa tai lieu cua su kien nay.'
    );
    const pool = await getPool();
    const existing = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .input('DocumentId', sql.Int, Number(documentId))
        .query(`
            SELECT TOP 1 FilePath
            FROM ConferenceEventDocument
            WHERE IdEvent = @EventId
              AND IdDocument = @DocumentId
        `);

    const filePath = existing.recordset[0]?.FilePath || null;
    const deleteResult = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .input('DocumentId', sql.Int, Number(documentId))
        .query(`
            DELETE FROM ConferenceEventDocument
            WHERE IdEvent = @EventId
              AND IdDocument = @DocumentId
        `);

    if (deleteResult.rowsAffected[0] === 0) {
        throw new StorageError(404, 'Khong tim thay tai lieu.');
    }

    return filePath;
}

async function clearEventCheckins(actor, eventId) {
    ensurePermission(actor, 'CHECKIN_DELETE', 'Ban khong co quyen clear log diem danh.');
    const rawEvent = await getRawEventRow(eventId);
    if (!rawEvent) {
        throw new StorageError(404, 'Khong tim thay su kien.');
    }

    ensureEventDepartmentScope(
        actor,
        await readEventDepartmentIds(eventId),
        'Ban khong co quyen clear log diem danh cua su kien nay.'
    );

    const settings = await readSystemSettings();
    if (!canClearEventLogs(rawEvent, new Date(), settings.cleanupAfterHours)) {
        throw new StorageError(
            400,
            `Chi duoc clear log sau khi su kien ket thuc it nhat ${settings.cleanupAfterHours} tieng.`
        );
    }

    const pool = await getPool();
    const checkins = await listCheckins(actor, { eventId });
    const affectedMemberIds = uniqueStrings(checkins.map((item) => item.memberId));
    const cleanupPaths = uniqueStrings([
        ...checkins.map((item) => item.rawImagePath),
        ...checkins.map((item) => item.welcomeImagePath),
    ]);

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        await new sql.Request(transaction)
            .input('EventId', sql.Int, Number(eventId))
            .query(`
                DELETE FROM ConferenceCheckin
                WHERE IdEvent = @EventId
            `);

        for (const memberId of affectedMemberIds) {
            const latestResult = await new sql.Request(transaction)
                .input('MemberId', sql.Int, Number(memberId))
                .query(`
                    SELECT TOP 1 RawImagePath
                    FROM ConferenceCheckin
                    WHERE IdMember = @MemberId
                    ORDER BY CheckinTime DESC, IdCheckin DESC
                `);

            await new sql.Request(transaction)
                .input('MemberId', sql.Int, Number(memberId))
                .input('LatestCheckinImagePath', sql.NVarChar(400), latestResult.recordset[0]?.RawImagePath || null)
                .query(`
                    UPDATE Member
                    SET
                        LatestCheckinImagePath = @LatestCheckinImagePath,
                        UpdatedDate = SYSDATETIME()
                    WHERE IdMember = @MemberId
                `);
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }

    return cleanupPaths;
}

module.exports = {
    readEventsForActor,
    readEventSeatAssignments,
    listEvents,
    getRawEventRow,
    getEventDetail,
    saveEvent,
    listCheckins,
    listFeedback,
    deleteEvent,
    deleteEventDocument,
    clearEventCheckins,
};
