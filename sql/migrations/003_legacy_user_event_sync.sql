IF COL_LENGTH(N'Department', N'LegacyOrganizationId') IS NULL
BEGIN
    ALTER TABLE Department ADD LegacyOrganizationId INT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_Department_LegacyOrganizationId'
      AND object_id = OBJECT_ID(N'Department')
)
BEGIN
    CREATE UNIQUE INDEX UX_Department_LegacyOrganizationId
    ON Department(LegacyOrganizationId)
    WHERE LegacyOrganizationId IS NOT NULL;
END
GO

IF OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND COL_LENGTH(N'Department', N'LegacyOrganizationId') IS NOT NULL
BEGIN
    UPDATE d
    SET
        LegacyOrganizationId = o.IdOrganization,
        Description = COALESCE(NULLIF(d.Description, N''), NULLIF(o.Address, N'')),
        IsActive = COALESCE(o.IsActive, d.IsActive),
        UpdatedDate = COALESCE(d.UpdatedDate, SYSDATETIME())
    FROM Department AS d
    INNER JOIN Organization AS o ON o.OrgName = d.DepartmentName
    WHERE (d.LegacyOrganizationId IS NULL OR d.LegacyOrganizationId = o.IdOrganization)
      AND NOT EXISTS (
            SELECT 1
            FROM Department AS otherDepartment
            WHERE otherDepartment.IdDepartment <> d.IdDepartment
              AND otherDepartment.LegacyOrganizationId = o.IdOrganization
      );
END
GO

IF COL_LENGTH(N'AppUser', N'LegacyUserId') IS NULL
BEGIN
    ALTER TABLE AppUser ADD LegacyUserId INT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_AppUser_LegacyUserId'
      AND object_id = OBJECT_ID(N'AppUser')
)
BEGIN
    CREATE UNIQUE INDEX UX_AppUser_LegacyUserId
    ON AppUser(LegacyUserId)
    WHERE LegacyUserId IS NOT NULL;
END
GO

IF COL_LENGTH(N'ConferenceEvent', N'LegacyEventId') IS NULL
BEGIN
    ALTER TABLE ConferenceEvent ADD LegacyEventId INT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_ConferenceEvent_LegacyEventId'
      AND object_id = OBJECT_ID(N'ConferenceEvent')
)
BEGIN
    CREATE UNIQUE INDEX UX_ConferenceEvent_LegacyEventId
    ON ConferenceEvent(LegacyEventId)
    WHERE LegacyEventId IS NOT NULL;
END
GO

IF COL_LENGTH(N'ConferenceCheckin', N'LegacyCheckinId') IS NULL
BEGIN
    ALTER TABLE ConferenceCheckin ADD LegacyCheckinId INT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_ConferenceCheckin_LegacyCheckinId'
      AND object_id = OBJECT_ID(N'ConferenceCheckin')
)
BEGIN
    CREATE UNIQUE INDEX UX_ConferenceCheckin_LegacyCheckinId
    ON ConferenceCheckin(LegacyCheckinId)
    WHERE LegacyCheckinId IS NOT NULL;
END
GO

IF COL_LENGTH(N'ConferenceFeedback', N'LegacyFeedbackId') IS NULL
BEGIN
    ALTER TABLE ConferenceFeedback ADD LegacyFeedbackId INT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_ConferenceFeedback_LegacyFeedbackId'
      AND object_id = OBJECT_ID(N'ConferenceFeedback')
)
BEGIN
    CREATE UNIQUE INDEX UX_ConferenceFeedback_LegacyFeedbackId
    ON ConferenceFeedback(LegacyFeedbackId)
    WHERE LegacyFeedbackId IS NOT NULL;
END
GO

IF OBJECT_ID(N'[User]', N'U') IS NOT NULL
   AND OBJECT_ID(N'[Role]', N'U') IS NOT NULL
BEGIN
    ;WITH LegacyUserMap AS (
        SELECT
            u.IdUser,
            u.UserName,
            COALESCE(NULLIF(u.Password, N''), u.UserName, N'123456') AS LegacyPassword,
            u.FullName,
            u.IsActive,
            CAST(u.CreatedDate AS DATETIME2) AS CreatedDate,
            CAST(u.LastUpdate AS DATETIME2) AS UpdatedDate,
            CASE WHEN UPPER(COALESCE(r.RoleName, N'')) = N'ADMIN' THEN N'ADMIN' ELSE N'MEMBER' END AS TargetRoleCode,
            CASE WHEN UPPER(COALESCE(r.RoleName, N'')) = N'ADMIN' THEN NULL ELSE d.IdDepartment END AS TargetDepartmentId
        FROM [User] AS u
        LEFT JOIN [Role] AS r ON r.IdRole = u.IdRole
        LEFT JOIN Department AS d ON d.LegacyOrganizationId = u.IdOrganization
    )
    UPDATE appUser
    SET
        appUser.LegacyUserId = legacyUser.IdUser,
        appUser.FullName = COALESCE(NULLIF(legacyUser.FullName, N''), appUser.FullName),
        appUser.IdRole = COALESCE(appRole.IdRole, appUser.IdRole),
        appUser.IdDepartment = CASE
            WHEN legacyUser.TargetRoleCode = N'ADMIN' THEN NULL
            ELSE COALESCE(legacyUser.TargetDepartmentId, appUser.IdDepartment)
        END,
        appUser.IsActive = COALESCE(legacyUser.IsActive, appUser.IsActive),
        appUser.UpdatedDate = COALESCE(appUser.UpdatedDate, legacyUser.UpdatedDate, SYSDATETIME())
    FROM AppUser AS appUser
    INNER JOIN LegacyUserMap AS legacyUser ON legacyUser.UserName = appUser.UserName
    LEFT JOIN AppRole AS appRole ON appRole.RoleCode = legacyUser.TargetRoleCode
    WHERE appUser.LegacyUserId IS NULL OR appUser.LegacyUserId = legacyUser.IdUser;
END
GO

IF OBJECT_ID(N'[User]', N'U') IS NOT NULL
   AND OBJECT_ID(N'[Role]', N'U') IS NOT NULL
BEGIN
    ;WITH LegacyUserMap AS (
        SELECT
            u.IdUser,
            u.UserName,
            COALESCE(NULLIF(u.Password, N''), u.UserName, N'123456') AS LegacyPassword,
            u.FullName,
            u.IsActive,
            CAST(u.CreatedDate AS DATETIME2) AS CreatedDate,
            CAST(u.LastUpdate AS DATETIME2) AS UpdatedDate,
            CASE WHEN UPPER(COALESCE(r.RoleName, N'')) = N'ADMIN' THEN N'ADMIN' ELSE N'MEMBER' END AS TargetRoleCode,
            CASE WHEN UPPER(COALESCE(r.RoleName, N'')) = N'ADMIN' THEN NULL ELSE d.IdDepartment END AS TargetDepartmentId
        FROM [User] AS u
        LEFT JOIN [Role] AS r ON r.IdRole = u.IdRole
        LEFT JOIN Department AS d ON d.LegacyOrganizationId = u.IdOrganization
    )
    INSERT INTO AppUser (
        UserName,
        PasswordHash,
        FullName,
        IdRole,
        IdDepartment,
        IsActive,
        CreatedDate,
        UpdatedDate,
        LegacyUserId
    )
    SELECT
        legacyUser.UserName,
        legacyUser.LegacyPassword,
        COALESCE(NULLIF(legacyUser.FullName, N''), legacyUser.UserName),
        appRole.IdRole,
        legacyUser.TargetDepartmentId,
        COALESCE(legacyUser.IsActive, 1),
        COALESCE(legacyUser.CreatedDate, SYSDATETIME()),
        legacyUser.UpdatedDate,
        legacyUser.IdUser
    FROM LegacyUserMap AS legacyUser
    INNER JOIN AppRole AS appRole ON appRole.RoleCode = legacyUser.TargetRoleCode
    WHERE NOT EXISTS (
        SELECT 1
        FROM AppUser AS appUser
        WHERE appUser.LegacyUserId = legacyUser.IdUser
           OR appUser.UserName = legacyUser.UserName
    );
END
GO

IF OBJECT_ID(N'[Event]', N'U') IS NOT NULL
BEGIN
    UPDATE conferenceEvent
    SET conferenceEvent.LegacyEventId = legacyEvent.IdEvent
    FROM ConferenceEvent AS conferenceEvent
    INNER JOIN [Event] AS legacyEvent
        ON conferenceEvent.EventName = legacyEvent.EventName
       AND conferenceEvent.StartTime = CAST(legacyEvent.StartTime AS DATETIME2)
       AND conferenceEvent.EndTime = CAST(legacyEvent.EndTime AS DATETIME2)
    WHERE conferenceEvent.LegacyEventId IS NULL
      AND NOT EXISTS (
            SELECT 1
            FROM ConferenceEvent AS otherConferenceEvent
            WHERE otherConferenceEvent.LegacyEventId = legacyEvent.IdEvent
      );
END
GO

IF OBJECT_ID(N'[Event]', N'U') IS NOT NULL
BEGIN
    ;WITH LegacyEventMap AS (
        SELECT
            e.IdEvent,
            e.EventName,
            CAST(e.StartTime AS DATETIME2) AS StartTime,
            CAST(e.EndTime AS DATETIME2) AS EndTime,
            e.IsPrivate,
            COALESCE(NULLIF(e.Passphrase, N''), NULL) AS LegacyPassphrase,
            COALESCE(NULLIF(e.VenueInfo, N''), NULL) AS VenueInfo,
            COALESCE(NULLIF(e.VenueImage, N''), NULL) AS VenueImage,
            COALESCE(NULLIF(e.SeatingInfo, N''), NULL) AS SeatingInfo,
            COALESCE(NULLIF(e.ProgramContent, N''), NULL) AS ProgramContent,
            COALESCE(NULLIF(e.Rules, N''), NULL) AS RulesContent,
            COALESCE(NULLIF(e.FrameImage, N''), NULL) AS WelcomeFramePath,
            COALESCE(e.ShowWelcomeFrame, 1) AS ShowWelcomeFrame,
            CAST(e.CreatedDate AS DATETIME2) AS CreatedDate,
            createdByUser.IdUser AS CreatedByAppUserId
        FROM [Event] AS e
        LEFT JOIN AppUser AS createdByUser ON createdByUser.LegacyUserId = e.CreatedBy
    )
    UPDATE conferenceEvent
    SET
        conferenceEvent.EventName = legacyEvent.EventName,
        conferenceEvent.StartTime = legacyEvent.StartTime,
        conferenceEvent.EndTime = legacyEvent.EndTime,
        conferenceEvent.IsPrivate = COALESCE(legacyEvent.IsPrivate, conferenceEvent.IsPrivate),
        conferenceEvent.RequirePasswordOutsideWindow = CASE WHEN legacyEvent.LegacyPassphrase IS NULL THEN 0 ELSE 1 END,
        conferenceEvent.AccessPasswordHash = COALESCE(legacyEvent.LegacyPassphrase, conferenceEvent.AccessPasswordHash),
        conferenceEvent.VenueName = COALESCE(conferenceEvent.VenueName, LEFT(COALESCE(legacyEvent.VenueInfo, N''), 200)),
        conferenceEvent.VenueInfo = COALESCE(legacyEvent.VenueInfo, conferenceEvent.VenueInfo),
        conferenceEvent.VenueImagePath = COALESCE(legacyEvent.VenueImage, conferenceEvent.VenueImagePath),
        conferenceEvent.SeatingInfo = COALESCE(legacyEvent.SeatingInfo, conferenceEvent.SeatingInfo),
        conferenceEvent.ProgramContent = COALESCE(legacyEvent.ProgramContent, conferenceEvent.ProgramContent),
        conferenceEvent.RulesContent = COALESCE(legacyEvent.RulesContent, conferenceEvent.RulesContent),
        conferenceEvent.WelcomeFramePath = COALESCE(legacyEvent.WelcomeFramePath, conferenceEvent.WelcomeFramePath),
        conferenceEvent.ShowWelcomeFrame = COALESCE(legacyEvent.ShowWelcomeFrame, conferenceEvent.ShowWelcomeFrame),
        conferenceEvent.IsActive = COALESCE(conferenceEvent.IsActive, 1),
        conferenceEvent.CreatedBy = COALESCE(conferenceEvent.CreatedBy, legacyEvent.CreatedByAppUserId),
        conferenceEvent.LegacyEventId = legacyEvent.IdEvent
    FROM ConferenceEvent AS conferenceEvent
    INNER JOIN LegacyEventMap AS legacyEvent ON legacyEvent.IdEvent = conferenceEvent.LegacyEventId;
END
GO

IF OBJECT_ID(N'[Event]', N'U') IS NOT NULL
BEGIN
    ;WITH LegacyEventMap AS (
        SELECT
            e.IdEvent,
            e.EventName,
            CAST(e.StartTime AS DATETIME2) AS StartTime,
            CAST(e.EndTime AS DATETIME2) AS EndTime,
            e.IsPrivate,
            COALESCE(NULLIF(e.Passphrase, N''), NULL) AS LegacyPassphrase,
            COALESCE(NULLIF(e.VenueInfo, N''), NULL) AS VenueInfo,
            COALESCE(NULLIF(e.VenueImage, N''), NULL) AS VenueImage,
            COALESCE(NULLIF(e.SeatingInfo, N''), NULL) AS SeatingInfo,
            COALESCE(NULLIF(e.ProgramContent, N''), NULL) AS ProgramContent,
            COALESCE(NULLIF(e.Rules, N''), NULL) AS RulesContent,
            COALESCE(NULLIF(e.FrameImage, N''), NULL) AS WelcomeFramePath,
            COALESCE(e.ShowWelcomeFrame, 1) AS ShowWelcomeFrame,
            CAST(e.CreatedDate AS DATETIME2) AS CreatedDate,
            createdByUser.IdUser AS CreatedByAppUserId
        FROM [Event] AS e
        LEFT JOIN AppUser AS createdByUser ON createdByUser.LegacyUserId = e.CreatedBy
    )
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
        CreatedDate,
        LegacyEventId
    )
    SELECT
        legacyEvent.EventName,
        legacyEvent.StartTime,
        legacyEvent.EndTime,
        COALESCE(legacyEvent.IsPrivate, 0),
        CASE WHEN legacyEvent.LegacyPassphrase IS NULL THEN 0 ELSE 1 END,
        legacyEvent.LegacyPassphrase,
        LEFT(COALESCE(legacyEvent.VenueInfo, N''), 200),
        legacyEvent.VenueInfo,
        legacyEvent.VenueImage,
        legacyEvent.SeatingInfo,
        legacyEvent.ProgramContent,
        legacyEvent.RulesContent,
        legacyEvent.WelcomeFramePath,
        COALESCE(legacyEvent.ShowWelcomeFrame, 1),
        1,
        1,
        legacyEvent.CreatedByAppUserId,
        COALESCE(legacyEvent.CreatedDate, SYSDATETIME()),
        legacyEvent.IdEvent
    FROM LegacyEventMap AS legacyEvent
    WHERE NOT EXISTS (
        SELECT 1
        FROM ConferenceEvent AS conferenceEvent
        WHERE conferenceEvent.LegacyEventId = legacyEvent.IdEvent
    );
END
GO

IF OBJECT_ID(N'EventOrganization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Organization', N'U') IS NOT NULL
BEGIN
    INSERT INTO ConferenceEventDepartment (IdEvent, IdDepartment)
    SELECT DISTINCT
        conferenceEvent.IdEvent,
        department.IdDepartment
    FROM EventOrganization AS eventOrganization
    INNER JOIN Organization AS organization ON organization.IdOrganization = eventOrganization.IdOrganization
    INNER JOIN ConferenceEvent AS conferenceEvent ON conferenceEvent.LegacyEventId = eventOrganization.IdEvent
    INNER JOIN Department AS department
        ON department.LegacyOrganizationId = organization.IdOrganization
        OR (department.LegacyOrganizationId IS NULL AND department.DepartmentName = organization.OrgName)
    WHERE NOT EXISTS (
        SELECT 1
        FROM ConferenceEventDepartment AS conferenceEventDepartment
        WHERE conferenceEventDepartment.IdEvent = conferenceEvent.IdEvent
          AND conferenceEventDepartment.IdDepartment = department.IdDepartment
    );
END
GO

IF OBJECT_ID(N'Checkin', N'U') IS NOT NULL
BEGIN
    UPDATE conferenceCheckin
    SET
        conferenceCheckin.LegacyCheckinId = legacyCheckin.IdCheckin,
        conferenceCheckin.CheckinTime = COALESCE(conferenceCheckin.CheckinTime, CAST(legacyCheckin.CheckinTime AS DATETIME2)),
        conferenceCheckin.IPAddress = COALESCE(NULLIF(conferenceCheckin.IPAddress, N''), legacyCheckin.IPAddress),
        conferenceCheckin.RawImagePath = COALESCE(NULLIF(conferenceCheckin.RawImagePath, N''), legacyCheckin.CheckinImage),
        conferenceCheckin.MatchDistance = COALESCE(conferenceCheckin.MatchDistance, 0),
        conferenceCheckin.Confidence = COALESCE(conferenceCheckin.Confidence, CASE WHEN legacyCheckin.IsSuccess = 1 THEN 1 ELSE NULL END)
    FROM ConferenceCheckin AS conferenceCheckin
    INNER JOIN ConferenceEvent AS conferenceEvent
        ON conferenceEvent.IdEvent = conferenceCheckin.IdEvent
    INNER JOIN Checkin AS legacyCheckin
        ON legacyCheckin.IdEvent = conferenceEvent.LegacyEventId
       AND legacyCheckin.IdMember = conferenceCheckin.IdMember
    WHERE conferenceCheckin.LegacyCheckinId IS NULL;
END
GO

IF OBJECT_ID(N'Checkin', N'U') IS NOT NULL
BEGIN
    INSERT INTO ConferenceCheckin (
        IdEvent,
        IdMember,
        CheckinTime,
        IPAddress,
        RawImagePath,
        WelcomeImagePath,
        MatchDistance,
        Confidence,
        CreatedDate,
        LegacyCheckinId
    )
    SELECT
        conferenceEvent.IdEvent,
        legacyCheckin.IdMember,
        COALESCE(CAST(legacyCheckin.CheckinTime AS DATETIME2), SYSDATETIME()),
        legacyCheckin.IPAddress,
        legacyCheckin.CheckinImage,
        NULL,
        0,
        CASE WHEN legacyCheckin.IsSuccess = 1 THEN 1 ELSE NULL END,
        COALESCE(CAST(legacyCheckin.CheckinTime AS DATETIME2), SYSDATETIME()),
        legacyCheckin.IdCheckin
    FROM Checkin AS legacyCheckin
    INNER JOIN ConferenceEvent AS conferenceEvent ON conferenceEvent.LegacyEventId = legacyCheckin.IdEvent
    INNER JOIN Member AS member ON member.IdMember = legacyCheckin.IdMember
    WHERE NOT EXISTS (
        SELECT 1
        FROM ConferenceCheckin AS conferenceCheckin
        WHERE conferenceCheckin.LegacyCheckinId = legacyCheckin.IdCheckin
           OR (conferenceCheckin.IdEvent = conferenceEvent.IdEvent AND conferenceCheckin.IdMember = legacyCheckin.IdMember)
    );
END
GO

;WITH LatestCheckin AS (
    SELECT
        IdMember,
        RawImagePath,
        ROW_NUMBER() OVER (PARTITION BY IdMember ORDER BY CheckinTime DESC, IdCheckin DESC) AS RowNumber
    FROM ConferenceCheckin
    WHERE NULLIF(RawImagePath, N'') IS NOT NULL
)
UPDATE member
SET
    member.LatestCheckinImagePath = latestCheckin.RawImagePath,
    member.UpdatedDate = COALESCE(member.UpdatedDate, SYSDATETIME())
FROM Member AS member
INNER JOIN LatestCheckin AS latestCheckin
    ON latestCheckin.IdMember = member.IdMember
   AND latestCheckin.RowNumber = 1
WHERE COALESCE(member.LatestCheckinImagePath, N'') <> COALESCE(latestCheckin.RawImagePath, N'');
GO

IF OBJECT_ID(N'Feedback', N'U') IS NOT NULL
BEGIN
    INSERT INTO ConferenceFeedback (
        IdEvent,
        IdMember,
        FeedbackText,
        IPAddress,
        CreatedDate,
        LegacyFeedbackId
    )
    SELECT
        conferenceEvent.IdEvent,
        legacyFeedback.IdMember,
        legacyFeedback.FeedbackText,
        NULL,
        COALESCE(CAST(legacyFeedback.CreatedDate AS DATETIME2), SYSDATETIME()),
        legacyFeedback.IdFeedback
    FROM Feedback AS legacyFeedback
    INNER JOIN ConferenceEvent AS conferenceEvent ON conferenceEvent.LegacyEventId = legacyFeedback.IdEvent
    LEFT JOIN Member AS member ON member.IdMember = legacyFeedback.IdMember
    WHERE NOT EXISTS (
        SELECT 1
        FROM ConferenceFeedback AS conferenceFeedback
        WHERE conferenceFeedback.LegacyFeedbackId = legacyFeedback.IdFeedback
    );
END
GO
