IF OBJECT_ID(N'Position', N'U') IS NULL
BEGIN
    CREATE TABLE Position (
        IdPosition INT IDENTITY(1,1) PRIMARY KEY,
        PositionName NVARCHAR(120) NOT NULL,
        Description NVARCHAR(255) NULL,
        IsActive BIT NOT NULL CONSTRAINT DF_Position_IsActive DEFAULT (1),
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_Position_CreatedDate DEFAULT (SYSDATETIME()),
        UpdatedDate DATETIME2 NULL
    );
END
GO

IF COL_LENGTH(N'Position', N'Description') IS NULL
BEGIN
    ALTER TABLE Position ADD Description NVARCHAR(255) NULL;
END
GO

IF COL_LENGTH(N'Position', N'IsActive') IS NULL
BEGIN
    ALTER TABLE Position ADD IsActive BIT NULL;
END
GO

IF COL_LENGTH(N'Position', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE Position ADD CreatedDate DATETIME2 NULL;
END
GO

IF COL_LENGTH(N'Position', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE Position ADD UpdatedDate DATETIME2 NULL;
END
GO

IF COL_LENGTH(N'Position', N'IsActive') IS NOT NULL
BEGIN
    UPDATE Position
    SET IsActive = 1
    WHERE IsActive IS NULL;

    IF NOT EXISTS (
        SELECT 1
        FROM sys.default_constraints
        WHERE parent_object_id = OBJECT_ID(N'Position')
          AND parent_column_id = COLUMNPROPERTY(OBJECT_ID(N'Position'), N'IsActive', 'ColumnId')
    )
    BEGIN
        ALTER TABLE Position
        ADD CONSTRAINT DF_Position_IsActive_Auto DEFAULT (1) FOR IsActive;
    END
END
GO

IF COL_LENGTH(N'Position', N'CreatedDate') IS NOT NULL
BEGIN
    UPDATE Position
    SET CreatedDate = SYSDATETIME()
    WHERE CreatedDate IS NULL;

    IF NOT EXISTS (
        SELECT 1
        FROM sys.default_constraints
        WHERE parent_object_id = OBJECT_ID(N'Position')
          AND parent_column_id = COLUMNPROPERTY(OBJECT_ID(N'Position'), N'CreatedDate', 'ColumnId')
    )
    BEGIN
        ALTER TABLE Position
        ADD CONSTRAINT DF_Position_CreatedDate_Auto DEFAULT (SYSDATETIME()) FOR CreatedDate;
    END
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NULL
BEGIN
    ALTER TABLE Member ADD IdPosition INT NULL;
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND OBJECT_ID(N'Position', N'U') IS NOT NULL
BEGIN
    INSERT INTO Position (PositionName, IsActive, CreatedDate)
    SELECT DISTINCT
        LTRIM(RTRIM(m.PositionName)) AS PositionName,
        1,
        SYSDATETIME()
    FROM Member AS m
    WHERE LTRIM(RTRIM(COALESCE(m.PositionName, N''))) <> N''
      AND NOT EXISTS (
            SELECT 1
            FROM Position AS p
            WHERE UPPER(LTRIM(RTRIM(p.PositionName))) = UPPER(LTRIM(RTRIM(m.PositionName)))
      );
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND OBJECT_ID(N'Position', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
BEGIN
    UPDATE m
    SET IdPosition = p.IdPosition
    FROM Member AS m
    INNER JOIN Position AS p
        ON UPPER(LTRIM(RTRIM(p.PositionName))) = UPPER(LTRIM(RTRIM(m.PositionName)))
    WHERE m.IdPosition IS NULL
      AND LTRIM(RTRIM(COALESCE(m.PositionName, N''))) <> N'';
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND OBJECT_ID(N'Position', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
BEGIN
    UPDATE m
    SET PositionName = p.PositionName
    FROM Member AS m
    INNER JOIN Position AS p ON p.IdPosition = m.IdPosition
    WHERE LTRIM(RTRIM(COALESCE(m.PositionName, N''))) = N''
       OR m.PositionName IS NULL;
END
GO

IF OBJECT_ID(N'FK_Member_Position', N'F') IS NULL
   AND OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND OBJECT_ID(N'Position', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
   AND NOT EXISTS (
        SELECT 1
        FROM Member AS m
        WHERE m.IdPosition IS NOT NULL
          AND NOT EXISTS (
                SELECT 1
                FROM Position AS p
                WHERE p.IdPosition = m.IdPosition
          )
   )
BEGIN
    ALTER TABLE Member WITH CHECK
    ADD CONSTRAINT FK_Member_Position
    FOREIGN KEY (IdPosition) REFERENCES Position(IdPosition);
END
GO

IF OBJECT_ID(N'Position', N'U') IS NOT NULL
   AND NOT EXISTS (
        SELECT 1
        FROM sys.indexes
        WHERE name = N'IX_Position_IsActive'
          AND object_id = OBJECT_ID(N'Position')
   )
BEGIN
    CREATE INDEX IX_Position_IsActive
    ON Position(IsActive, PositionName);
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
   AND NOT EXISTS (
        SELECT 1
        FROM sys.indexes
        WHERE name = N'IX_Member_IdPosition'
          AND object_id = OBJECT_ID(N'Member')
   )
BEGIN
    CREATE INDEX IX_Member_IdPosition
    ON Member(IdPosition);
END
GO
