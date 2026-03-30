const { verifyPassword } = require('../security');
const {
    sql,
    getPool,
    StorageError,
    MATCH_DISTANCE_THRESHOLD,
    MATCH_AMBIGUITY_GAP,
    normalizeDescriptor,
    euclideanDistance,
    confidenceFromDistance,
    mapMemberRow,
    mapDepartmentRow,
    mapDocumentRow,
    mapCheckinRow,
    eventRequiresPassword,
} = require('./common');
const { readEventsForActor, getRawEventRow, readEventSeatAssignments } = require('./events');

async function listPublicEvents() {
    return readEventsForActor(null, false);
}

async function verifyPublicEventAccess(eventId, accessPassword = '') {
    const rawEvent = await getRawEventRow(eventId);
    if (!rawEvent || !rawEvent.IsActive) {
        throw new StorageError(404, 'Su kien khong ton tai hoac da ngung hoat dong.');
    }

    if (eventRequiresPassword(rawEvent, new Date())) {
        if (!rawEvent.AccessPasswordHash) {
            throw new StorageError(403, 'Su kien yeu cau mat khau nhung chua duoc cau hinh.');
        }

        if (!verifyPassword(accessPassword, rawEvent.AccessPasswordHash)) {
            throw new StorageError(403, 'Mat khau su kien khong dung.');
        }
    }

    return rawEvent;
}

async function buildPublicEventDetail(eventId, executor = null) {
    const events = await readEventsForActor(null, false);
    const event = events.find((item) => Number(item.id) === Number(eventId));
    if (!event || !event.isActive) {
        return null;
    }

    const source = executor || (await getPool());
    const documentResult = await source.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT IdDocument, IdEvent, OriginalName, FilePath, CreatedDate
            FROM ConferenceEventDocument
            WHERE IdEvent = @EventId
            ORDER BY CreatedDate, IdDocument
        `);
    const departmentResult = await source.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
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
            FROM ConferenceEventDepartment AS eventDepartment
            INNER JOIN Department AS department ON department.IdDepartment = eventDepartment.IdDepartment
            LEFT JOIN Department AS parentDepartment ON parentDepartment.IdDepartment = department.ParentDepartmentId
            WHERE eventDepartment.IdEvent = @EventId
            ORDER BY
                COALESCE(department.DepartmentTypeName, N''),
                department.DepartmentName,
                department.IdDepartment
        `);
    const manualMemberResult = await source.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT
                member.IdMember,
                member.FullName,
                member.MemberCode,
                member.IdDepartment,
                department.DepartmentName,
                department.DepartmentTypeName,
                department.ParentDepartmentId,
                parentDepartment.DepartmentName AS ParentDepartmentName
            FROM ConferenceEventDepartment AS eventDepartment
            INNER JOIN Member AS member
                ON member.IdDepartment = eventDepartment.IdDepartment
            INNER JOIN Department AS department
                ON department.IdDepartment = member.IdDepartment
            LEFT JOIN Department AS parentDepartment
                ON parentDepartment.IdDepartment = department.ParentDepartmentId
            WHERE eventDepartment.IdEvent = @EventId
              AND member.IsActive = 1
            ORDER BY
                COALESCE(parentDepartment.DepartmentName, department.DepartmentName),
                department.DepartmentName,
                member.FullName,
                member.IdMember
        `);

    return {
        ...event,
        documents: documentResult.recordset.map(mapDocumentRow),
        participatingDepartments: departmentResult.recordset.map(mapDepartmentRow),
        manualMembers: manualMemberResult.recordset.map((row) => ({
            id: Number(row.IdMember),
            fullName: row.FullName,
            memberCode: row.MemberCode || '',
            departmentId: Number(row.IdDepartment),
            departmentName: row.DepartmentName || '',
            departmentTypeName: row.DepartmentTypeName || '',
            parentDepartmentId: row.ParentDepartmentId ? Number(row.ParentDepartmentId) : null,
            parentDepartmentName: row.ParentDepartmentName || '',
        })),
        seatAssignments: [],
    };
}

async function getPublicEvent(eventId) {
    return buildPublicEventDetail(eventId);
}

async function accessPublicEvent(eventId, accessPassword = '') {
    await verifyPublicEventAccess(eventId, accessPassword);
    return buildPublicEventDetail(eventId);
}

async function listPublicFeed(eventId) {
    const pool = await getPool();
    const result = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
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
            WHERE c.IdEvent = @EventId
            ORDER BY c.CheckinTime DESC, c.IdCheckin DESC
        `);

    return result.recordset.map(mapCheckinRow);
}

async function resolveCheckinCandidate(eventId, descriptor, accessPassword) {
    const liveDescriptor = normalizeDescriptor(descriptor);
    if (!liveDescriptor) {
        throw new StorageError(400, 'Descriptor checkin khong hop le.');
    }

    const pool = await getPool();
    const rawEvent = await verifyPublicEventAccess(eventId, accessPassword);

    const memberResult = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .query(`
            SELECT
                m.IdMember,
                m.MemberCode,
                m.FullName,
                m.IdDepartment,
                d.DepartmentName,
                m.PositionName,
                m.Email,
                m.Phone,
                m.Notes,
                m.OriginalImagePath,
                m.LatestCheckinImagePath,
                m.IsActive,
                m.CreatedDate,
                m.UpdatedDate,
                fd.IdMemberFaceData,
                fd.SortOrder,
                fd.ImagePath,
                fd.DescriptorJson
            FROM ConferenceEventDepartment AS ed
            INNER JOIN Member AS m ON m.IdDepartment = ed.IdDepartment
            LEFT JOIN Department AS d ON d.IdDepartment = m.IdDepartment
            LEFT JOIN MemberFaceData AS fd ON fd.IdMember = m.IdMember
            WHERE ed.IdEvent = @EventId
              AND m.IsActive = 1
            ORDER BY m.IdMember, fd.SortOrder, fd.IdMemberFaceData
        `);

    const candidateMap = new Map();
    for (const row of memberResult.recordset) {
        if (!candidateMap.has(row.IdMember)) {
            candidateMap.set(row.IdMember, {
                member: mapMemberRow({
                    ...row,
                    FaceCount: 0,
                }),
                descriptors: [],
            });
        }

        const descriptorValue = normalizeDescriptor(row.DescriptorJson);
        if (descriptorValue) {
            const entry = candidateMap.get(row.IdMember);
            entry.descriptors.push(descriptorValue);
            entry.member.faceCount += 1;
        }
    }

    const matches = Array.from(candidateMap.values())
        .map((entry) => {
            const bestDistance = entry.descriptors.reduce((currentBest, candidateDescriptor) => {
                return Math.min(currentBest, euclideanDistance(liveDescriptor, candidateDescriptor));
            }, Number.POSITIVE_INFINITY);

            return {
                member: entry.member,
                bestDistance,
            };
        })
        .filter((entry) => Number.isFinite(entry.bestDistance))
        .sort((left, right) => left.bestDistance - right.bestDistance);

    if (matches.length === 0) {
        throw new StorageError(404, 'Khong tim thay thanh vien phu hop trong danh sach su kien.');
    }

    const top = matches[0];
    const second = matches[1];
    if (top.bestDistance > MATCH_DISTANCE_THRESHOLD) {
        throw new StorageError(404, 'Khong tim thay khuon mat khop voi du lieu dang ky.');
    }

    if (second && second.bestDistance - top.bestDistance < MATCH_AMBIGUITY_GAP) {
        throw new StorageError(409, 'Ket qua nhan dang chua du ro rang. Vui long quet lai.');
    }

    const duplicateCheck = await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .input('MemberId', sql.Int, Number(top.member.id))
        .query(`
            SELECT TOP 1 1 AS HasCheckin
            FROM ConferenceCheckin
            WHERE IdEvent = @EventId
              AND IdMember = @MemberId
        `);

    if (duplicateCheck.recordset[0]) {
        throw new StorageError(409, 'Thanh vien nay da diem danh trong su kien nay.');
    }

    const seatAssignments = await readEventSeatAssignments(eventId, pool);
    top.member.seatLabel = seatAssignments.find((item) => Number(item.memberId) === Number(top.member.id))?.seatLabel || '';

    return {
        event: {
            id: rawEvent.IdEvent,
            name: rawEvent.EventName,
            startTime: rawEvent.StartTime,
            endTime: rawEvent.EndTime,
            venueName: rawEvent.VenueName || '',
            venueInfo: rawEvent.VenueInfo || '',
            welcomeFramePath: rawEvent.WelcomeFramePath || '',
            showWelcomeFrame: rawEvent.ShowWelcomeFrame === undefined ? true : Boolean(rawEvent.ShowWelcomeFrame),
        },
        member: top.member,
        matchDistance: Number(top.bestDistance),
        confidence: confidenceFromDistance(top.bestDistance),
    };
}

async function resolveManualCheckinCandidate(eventId, selection, departmentIdOrAccessPassword, accessPasswordMaybe) {
    const normalizedEventId = Number(eventId);
    const isSelectionObject = Boolean(selection) && typeof selection === 'object' && !Array.isArray(selection);
    const normalizedDepartmentId = Number(
        isSelectionObject ? selection.departmentId : departmentIdOrAccessPassword
    );
    const normalizedFullName = String(
        isSelectionObject ? selection.fullName : selection
    ).trim();
    const normalizedMemberId = Number(isSelectionObject ? selection.memberId : 0);
    const accessPassword = String(isSelectionObject ? departmentIdOrAccessPassword : accessPasswordMaybe || '');

    if (normalizedMemberId <= 0 && !normalizedFullName) {
        throw new StorageError(400, 'Can chon ho va ten de diem danh thu cong.');
    }
    if (!Number.isInteger(normalizedDepartmentId) || normalizedDepartmentId <= 0) {
        throw new StorageError(400, 'Can chon don vi cong tac.');
    }

    const pool = await getPool();
    const rawEvent = await verifyPublicEventAccess(normalizedEventId, accessPassword);

    const departmentScopeResult = await pool.request()
        .input('EventId', sql.Int, normalizedEventId)
        .input('DepartmentId', sql.Int, normalizedDepartmentId)
        .query(`
            SELECT TOP 1 1 AS IsAllowed
            FROM ConferenceEventDepartment
            WHERE IdEvent = @EventId
              AND IdDepartment = @DepartmentId
        `);

    if (!departmentScopeResult.recordset[0]) {
        throw new StorageError(403, 'Khoa/don vi nay khong nam trong danh sach tham gia su kien.');
    }

    const memberRequest = pool.request()
        .input('EventId', sql.Int, normalizedEventId)
        .input('DepartmentId', sql.Int, normalizedDepartmentId);

    let memberLookupClause = 'AND LTRIM(RTRIM(m.FullName)) = @FullName';
    if (normalizedMemberId > 0) {
        memberRequest.input('MemberId', sql.Int, normalizedMemberId);
        memberLookupClause = 'AND m.IdMember = @MemberId';
    } else {
        memberRequest.input('FullName', sql.NVarChar(200), normalizedFullName);
    }

    const memberResult = await memberRequest.query(`
        SELECT
            m.IdMember,
            m.MemberCode,
            m.FullName,
            m.IdDepartment,
            d.DepartmentName,
            m.PositionName,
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
                FROM MemberFaceData AS faceData
                WHERE faceData.IdMember = m.IdMember
            ) AS FaceCount
        FROM ConferenceEventDepartment AS eventDepartment
        INNER JOIN Member AS m
            ON m.IdDepartment = eventDepartment.IdDepartment
        LEFT JOIN Department AS d
            ON d.IdDepartment = m.IdDepartment
        WHERE eventDepartment.IdEvent = @EventId
          AND eventDepartment.IdDepartment = @DepartmentId
          AND m.IsActive = 1
          ${memberLookupClause}
        ORDER BY m.IdMember
    `);

    if (memberResult.recordset.length === 0) {
        throw new StorageError(404, normalizedMemberId > 0
            ? 'Khong tim thay thanh vien phu hop voi lua chon hien tai.'
            : 'Khong tim thay thanh vien phu hop voi ho ten va don vi da nhap.');
    }

    if (memberResult.recordset.length > 1) {
        throw new StorageError(409, 'Co nhieu thanh vien trung ho ten trong don vi nay. Hay kiem tra lai du lieu.');
    }

    const memberRow = memberResult.recordset[0];
    const duplicateCheck = await pool.request()
        .input('EventId', sql.Int, normalizedEventId)
        .input('MemberId', sql.Int, Number(memberRow.IdMember))
        .query(`
            SELECT TOP 1 1 AS HasCheckin
            FROM ConferenceCheckin
            WHERE IdEvent = @EventId
              AND IdMember = @MemberId
        `);

    if (duplicateCheck.recordset[0]) {
        throw new StorageError(409, 'Thanh vien nay da diem danh trong su kien nay.');
    }

    const seatAssignments = await readEventSeatAssignments(normalizedEventId, pool);
    const member = mapMemberRow(memberRow);
    member.seatLabel = seatAssignments.find((item) => Number(item.memberId) === Number(member.id))?.seatLabel || '';

    return {
        event: {
            id: rawEvent.IdEvent,
            name: rawEvent.EventName,
            startTime: rawEvent.StartTime,
            endTime: rawEvent.EndTime,
            venueName: rawEvent.VenueName || '',
            venueInfo: rawEvent.VenueInfo || '',
            welcomeFramePath: rawEvent.WelcomeFramePath || '',
            showWelcomeFrame: rawEvent.ShowWelcomeFrame === undefined ? true : Boolean(rawEvent.ShowWelcomeFrame),
        },
        member,
        matchDistance: null,
        confidence: null,
    };
}

async function createCheckinRecord(payload) {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        const insertResult = await new sql.Request(transaction)
            .input('EventId', sql.Int, Number(payload.eventId))
            .input('MemberId', sql.Int, Number(payload.memberId))
            .input('IPAddress', sql.NVarChar(80), payload.ipAddress || null)
            .input('RawImagePath', sql.NVarChar(400), payload.rawImagePath || null)
            .input('WelcomeImagePath', sql.NVarChar(400), payload.welcomeImagePath || null)
            .input('MatchDistance', sql.Float, payload.matchDistance)
            .input('Confidence', sql.Float, payload.confidence)
            .query(`
                INSERT INTO ConferenceCheckin (
                    IdEvent,
                    IdMember,
                    CheckinTime,
                    IPAddress,
                    RawImagePath,
                    WelcomeImagePath,
                    MatchDistance,
                    Confidence,
                    CreatedDate
                )
                OUTPUT INSERTED.IdCheckin
                VALUES (
                    @EventId,
                    @MemberId,
                    SYSDATETIME(),
                    @IPAddress,
                    @RawImagePath,
                    @WelcomeImagePath,
                    @MatchDistance,
                    @Confidence,
                    SYSDATETIME()
                )
            `);

        await new sql.Request(transaction)
            .input('MemberId', sql.Int, Number(payload.memberId))
            .input('LatestCheckinImagePath', sql.NVarChar(400), payload.rawImagePath || null)
            .query(`
                UPDATE Member
                SET
                    LatestCheckinImagePath = COALESCE(@LatestCheckinImagePath, LatestCheckinImagePath),
                    UpdatedDate = SYSDATETIME()
                WHERE IdMember = @MemberId
            `);

        await transaction.commit();
        return insertResult.recordset[0]?.IdCheckin;
    } catch (error) {
        await transaction.rollback();
        if (error.number === 2627 || error.number === 2601) {
            throw new StorageError(409, 'Thanh vien nay da diem danh trong su kien nay.');
        }
        throw error;
    }
}

async function getCheckinById(checkinId) {
    const pool = await getPool();
    const result = await pool.request()
        .input('CheckinId', sql.Int, Number(checkinId))
        .query(`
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
            WHERE c.IdCheckin = @CheckinId
        `);

    const row = result.recordset[0];
    return row ? mapCheckinRow(row) : null;
}

async function submitFeedback(eventId, memberId, feedbackText, ipAddress) {
    const text = String(feedbackText || '').trim();
    if (!text) {
        throw new StorageError(400, 'Noi dung gop y khong duoc de trong.');
    }

    const event = await getRawEventRow(eventId);
    if (!event || !event.IsActive) {
        throw new StorageError(404, 'Khong tim thay su kien.');
    }

    if (!event.AllowFeedback) {
        throw new StorageError(403, 'Su kien nay da tat tinh nang gop y.');
    }

    let normalizedMemberId = memberId ? Number(memberId) : null;
    if (normalizedMemberId) {
        const pool = await getPool();
        const validation = await pool.request()
            .input('EventId', sql.Int, Number(eventId))
            .input('MemberId', sql.Int, normalizedMemberId)
            .query(`
                SELECT TOP 1 1 AS HasCheckin
                FROM ConferenceCheckin
                WHERE IdEvent = @EventId
                  AND IdMember = @MemberId
            `);

        if (!validation.recordset[0]) {
            normalizedMemberId = null;
        }
    }

    const pool = await getPool();
    await pool.request()
        .input('EventId', sql.Int, Number(eventId))
        .input('MemberId', sql.Int, normalizedMemberId)
        .input('FeedbackText', sql.NVarChar(sql.MAX), text)
        .input('IPAddress', sql.NVarChar(80), ipAddress || null)
        .query(`
            INSERT INTO ConferenceFeedback (
                IdEvent,
                IdMember,
                FeedbackText,
                IPAddress,
                CreatedDate
            )
            VALUES (
                @EventId,
                @MemberId,
                @FeedbackText,
                @IPAddress,
                SYSDATETIME()
            )
        `);
}

module.exports = {
    listPublicEvents,
    getPublicEvent,
    accessPublicEvent,
    listPublicFeed,
    resolveCheckinCandidate,
    resolveManualCheckinCandidate,
    createCheckinRecord,
    getCheckinById,
    submitFeedback,
};
