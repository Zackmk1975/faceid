IF OBJECT_ID(N'Department', N'U') IS NULL
BEGIN
    CREATE TABLE Department (
        IdDepartment INT IDENTITY(1,1) PRIMARY KEY,
        DepartmentName NVARCHAR(200) NOT NULL UNIQUE
    );
END
GO

IF COL_LENGTH(N'Department', N'Description') IS NULL
BEGIN
    ALTER TABLE Department ADD Description NVARCHAR(500) NULL;
END
GO

IF COL_LENGTH(N'Department', N'IsActive') IS NULL
BEGIN
    ALTER TABLE Department
    ADD IsActive BIT NOT NULL CONSTRAINT DF_Department_IsActive DEFAULT 1;
END
GO

IF COL_LENGTH(N'Department', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE Department
    ADD CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_Department_CreatedDate DEFAULT SYSDATETIME();
END
GO

IF COL_LENGTH(N'Department', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE Department ADD UpdatedDate DATETIME2 NULL;
END
GO

IF OBJECT_ID(N'AppRole', N'U') IS NULL
BEGIN
    CREATE TABLE AppRole (
        IdRole INT IDENTITY(1,1) PRIMARY KEY,
        RoleCode NVARCHAR(50) NOT NULL UNIQUE,
        RoleName NVARCHAR(100) NOT NULL,
        Description NVARCHAR(255) NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_AppRole_CreatedDate DEFAULT SYSDATETIME()
    );
END
GO

IF OBJECT_ID(N'AppUser', N'U') IS NULL
BEGIN
    CREATE TABLE AppUser (
        IdUser INT IDENTITY(1,1) PRIMARY KEY,
        UserName NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        FullName NVARCHAR(200) NOT NULL,
        IdRole INT NOT NULL,
        IdDepartment INT NULL,
        IsActive BIT NOT NULL CONSTRAINT DF_AppUser_IsActive DEFAULT 1,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_AppUser_CreatedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL,
        LastLoginDate DATETIME2 NULL,
        CONSTRAINT FK_AppUser_Role FOREIGN KEY (IdRole) REFERENCES AppRole(IdRole),
        CONSTRAINT FK_AppUser_Department FOREIGN KEY (IdDepartment) REFERENCES Department(IdDepartment)
    );
END
GO

IF OBJECT_ID(N'Member', N'U') IS NULL
BEGIN
    CREATE TABLE Member (
        IdMember INT IDENTITY(1,1) PRIMARY KEY,
        MemberCode NVARCHAR(100) NULL,
        FullName NVARCHAR(200) NOT NULL,
        IdDepartment INT NULL,
        PositionName NVARCHAR(120) NULL,
        Email NVARCHAR(200) NULL,
        Phone NVARCHAR(50) NULL,
        Notes NVARCHAR(MAX) NULL,
        OriginalImagePath NVARCHAR(400) NULL,
        LatestCheckinImagePath NVARCHAR(400) NULL,
        IsActive BIT NOT NULL CONSTRAINT DF_Member_IsActive DEFAULT 1,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_Member_CreatedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL,
        CreatedBy INT NULL,
        UpdatedBy INT NULL,
        CONSTRAINT FK_Member_Department FOREIGN KEY (IdDepartment) REFERENCES Department(IdDepartment)
    );
END
GO

IF COL_LENGTH(N'Member', N'MemberCode') IS NULL
BEGIN
    ALTER TABLE Member ADD MemberCode NVARCHAR(100) NULL;
END
GO

IF COL_LENGTH(N'Member', N'PositionName') IS NULL
BEGIN
    ALTER TABLE Member ADD PositionName NVARCHAR(120) NULL;
END
GO

IF COL_LENGTH(N'Member', N'Email') IS NULL
BEGIN
    ALTER TABLE Member ADD Email NVARCHAR(200) NULL;
END
GO

IF COL_LENGTH(N'Member', N'Phone') IS NULL
BEGIN
    ALTER TABLE Member ADD Phone NVARCHAR(50) NULL;
END
GO

IF COL_LENGTH(N'Member', N'Notes') IS NULL
BEGIN
    ALTER TABLE Member ADD Notes NVARCHAR(MAX) NULL;
END
GO

IF COL_LENGTH(N'Member', N'OriginalImagePath') IS NULL
BEGIN
    ALTER TABLE Member ADD OriginalImagePath NVARCHAR(400) NULL;
END
GO

IF COL_LENGTH(N'Member', N'LatestCheckinImagePath') IS NULL
BEGIN
    ALTER TABLE Member ADD LatestCheckinImagePath NVARCHAR(400) NULL;
END
GO

IF COL_LENGTH(N'Member', N'CreatedBy') IS NULL
BEGIN
    ALTER TABLE Member ADD CreatedBy INT NULL;
END
GO

IF COL_LENGTH(N'Member', N'UpdatedBy') IS NULL
BEGIN
    ALTER TABLE Member ADD UpdatedBy INT NULL;
END
GO

IF COL_LENGTH(N'Member', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE Member ADD UpdatedDate DATETIME2 NULL;
END
GO

IF COL_LENGTH(N'Member', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE Member
    ADD CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_Member_CreatedDate_Compat DEFAULT SYSDATETIME();
END
GO

IF COL_LENGTH(N'Member', N'OriginalImage') IS NOT NULL
BEGIN
    UPDATE Member
    SET OriginalImagePath = COALESCE(NULLIF(OriginalImagePath, N''), OriginalImage)
    WHERE (OriginalImagePath IS NULL OR OriginalImagePath = N'')
      AND OriginalImage IS NOT NULL;
END
GO

IF COL_LENGTH(N'Member', N'SecondaryImage') IS NOT NULL
BEGIN
    UPDATE Member
    SET LatestCheckinImagePath = COALESCE(NULLIF(LatestCheckinImagePath, N''), SecondaryImage)
    WHERE (LatestCheckinImagePath IS NULL OR LatestCheckinImagePath = N'')
      AND SecondaryImage IS NOT NULL;
END
GO

UPDATE Member
SET MemberCode = NULL
WHERE LTRIM(RTRIM(COALESCE(MemberCode, N''))) = N'';
GO

IF EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_Member_MemberCode'
      AND object_id = OBJECT_ID(N'Member')
      AND has_filter = 0
)
BEGIN
    DROP INDEX UX_Member_MemberCode ON Member;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_Member_MemberCode'
      AND object_id = OBJECT_ID(N'Member')
      AND has_filter = 1
)
BEGIN
    CREATE UNIQUE INDEX UX_Member_MemberCode
    ON Member(MemberCode)
    WHERE MemberCode IS NOT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_Member_Department'
      AND object_id = OBJECT_ID(N'Member')
)
BEGIN
    CREATE INDEX IX_Member_Department ON Member(IdDepartment, IsActive);
END
GO

IF OBJECT_ID(N'MemberFaceData', N'U') IS NULL
BEGIN
    CREATE TABLE MemberFaceData (
        IdMemberFaceData INT IDENTITY(1,1) PRIMARY KEY,
        IdMember INT NOT NULL,
        SortOrder INT NOT NULL,
        ImagePath NVARCHAR(400) NOT NULL,
        SignatureJson NVARCHAR(MAX) NULL,
        DescriptorJson NVARCHAR(MAX) NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_MemberFaceData_CreatedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL,
        CONSTRAINT FK_MemberFaceData_Member FOREIGN KEY (IdMember) REFERENCES Member(IdMember) ON DELETE CASCADE
    );
END
GO

IF COL_LENGTH(N'MemberFaceData', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE MemberFaceData ADD UpdatedDate DATETIME2 NULL;
END
GO

IF COL_LENGTH(N'MemberFaceData', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE MemberFaceData
    ADD CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_MemberFaceData_CreatedDate_Compat DEFAULT SYSDATETIME();
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_MemberFaceData_Member_SortOrder'
      AND object_id = OBJECT_ID(N'MemberFaceData')
)
BEGIN
    CREATE UNIQUE INDEX UX_MemberFaceData_Member_SortOrder
    ON MemberFaceData(IdMember, SortOrder);
END
GO

IF OBJECT_ID(N'ConferenceEvent', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceEvent (
        IdEvent INT IDENTITY(1,1) PRIMARY KEY,
        EventName NVARCHAR(200) NOT NULL,
        StartTime DATETIME2 NOT NULL,
        EndTime DATETIME2 NOT NULL,
        IsPrivate BIT NOT NULL CONSTRAINT DF_ConferenceEvent_IsPrivate DEFAULT 0,
        RequirePasswordOutsideWindow BIT NOT NULL CONSTRAINT DF_ConferenceEvent_RequirePasswordOutsideWindow DEFAULT 1,
        AccessPasswordHash NVARCHAR(255) NULL,
        VenueName NVARCHAR(200) NULL,
        VenueInfo NVARCHAR(MAX) NULL,
        VenueImagePath NVARCHAR(400) NULL,
        SeatingInfo NVARCHAR(MAX) NULL,
        ProgramContent NVARCHAR(MAX) NULL,
        RulesContent NVARCHAR(MAX) NULL,
        WelcomeFramePath NVARCHAR(400) NULL,
        AllowFeedback BIT NOT NULL CONSTRAINT DF_ConferenceEvent_AllowFeedback DEFAULT 1,
        IsActive BIT NOT NULL CONSTRAINT DF_ConferenceEvent_IsActive DEFAULT 1,
        CreatedBy INT NULL,
        UpdatedBy INT NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_ConferenceEvent_CreatedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL
    );
END
GO

IF OBJECT_ID(N'ConferenceEventDepartment', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceEventDepartment (
        IdEvent INT NOT NULL,
        IdDepartment INT NOT NULL,
        CONSTRAINT PK_ConferenceEventDepartment PRIMARY KEY (IdEvent, IdDepartment),
        CONSTRAINT FK_ConferenceEventDepartment_Event FOREIGN KEY (IdEvent) REFERENCES ConferenceEvent(IdEvent) ON DELETE CASCADE,
        CONSTRAINT FK_ConferenceEventDepartment_Department FOREIGN KEY (IdDepartment) REFERENCES Department(IdDepartment)
    );
END
GO

IF OBJECT_ID(N'ConferenceEventDocument', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceEventDocument (
        IdDocument INT IDENTITY(1,1) PRIMARY KEY,
        IdEvent INT NOT NULL,
        OriginalName NVARCHAR(255) NOT NULL,
        FilePath NVARCHAR(400) NOT NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_ConferenceEventDocument_CreatedDate DEFAULT SYSDATETIME(),
        CONSTRAINT FK_ConferenceEventDocument_Event FOREIGN KEY (IdEvent) REFERENCES ConferenceEvent(IdEvent) ON DELETE CASCADE
    );
END
GO

IF OBJECT_ID(N'ConferenceCheckin', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceCheckin (
        IdCheckin INT IDENTITY(1,1) PRIMARY KEY,
        IdEvent INT NOT NULL,
        IdMember INT NOT NULL,
        CheckinTime DATETIME2 NOT NULL CONSTRAINT DF_ConferenceCheckin_CheckinTime DEFAULT SYSDATETIME(),
        IPAddress NVARCHAR(80) NULL,
        RawImagePath NVARCHAR(400) NULL,
        WelcomeImagePath NVARCHAR(400) NULL,
        MatchDistance FLOAT NULL,
        Confidence FLOAT NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_ConferenceCheckin_CreatedDate DEFAULT SYSDATETIME(),
        CONSTRAINT FK_ConferenceCheckin_Event FOREIGN KEY (IdEvent) REFERENCES ConferenceEvent(IdEvent) ON DELETE CASCADE,
        CONSTRAINT FK_ConferenceCheckin_Member FOREIGN KEY (IdMember) REFERENCES Member(IdMember),
        CONSTRAINT UQ_ConferenceCheckin_EventMember UNIQUE (IdEvent, IdMember)
    );
END
GO

IF OBJECT_ID(N'ConferenceFeedback', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceFeedback (
        IdFeedback INT IDENTITY(1,1) PRIMARY KEY,
        IdEvent INT NOT NULL,
        IdMember INT NULL,
        FeedbackText NVARCHAR(MAX) NOT NULL,
        IPAddress NVARCHAR(80) NULL,
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_ConferenceFeedback_CreatedDate DEFAULT SYSDATETIME(),
        CONSTRAINT FK_ConferenceFeedback_Event FOREIGN KEY (IdEvent) REFERENCES ConferenceEvent(IdEvent) ON DELETE CASCADE,
        CONSTRAINT FK_ConferenceFeedback_Member FOREIGN KEY (IdMember) REFERENCES Member(IdMember)
    );
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_AppUser_Department'
      AND object_id = OBJECT_ID(N'AppUser')
)
BEGIN
    CREATE INDEX IX_AppUser_Department ON AppUser(IdDepartment, IsActive);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_ConferenceEvent_ActiveWindow'
      AND object_id = OBJECT_ID(N'ConferenceEvent')
)
BEGIN
    CREATE INDEX IX_ConferenceEvent_ActiveWindow ON ConferenceEvent(IsActive, StartTime, EndTime);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_ConferenceCheckin_EventTime'
      AND object_id = OBJECT_ID(N'ConferenceCheckin')
)
BEGIN
    CREATE INDEX IX_ConferenceCheckin_EventTime ON ConferenceCheckin(IdEvent, CheckinTime DESC);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_ConferenceCheckin_Member'
      AND object_id = OBJECT_ID(N'ConferenceCheckin')
)
BEGIN
    CREATE INDEX IX_ConferenceCheckin_Member ON ConferenceCheckin(IdMember, CheckinTime DESC);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_ConferenceFeedback_Event'
      AND object_id = OBJECT_ID(N'ConferenceFeedback')
)
BEGIN
    CREATE INDEX IX_ConferenceFeedback_Event ON ConferenceFeedback(IdEvent, CreatedDate DESC);
END
GO
