IF OBJECT_ID(N'OrganizationType', N'U') IS NULL
BEGIN
    CREATE TABLE OrganizationType (
        IdType INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        TypeName NVARCHAR(100) NOT NULL UNIQUE,
        Description NVARCHAR(255) NULL,
        IsActive BIT NOT NULL CONSTRAINT DF_OrganizationType_IsActive DEFAULT (1),
        CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_OrganizationType_CreatedDate DEFAULT (SYSDATETIME()),
        UpdatedDate DATETIME2 NULL
    );
END
GO

IF COL_LENGTH(N'OrganizationType', N'Description') IS NULL
BEGIN
    ALTER TABLE OrganizationType ADD Description NVARCHAR(255) NULL;
END
GO

IF COL_LENGTH(N'OrganizationType', N'IsActive') IS NULL
BEGIN
    ALTER TABLE OrganizationType
    ADD IsActive BIT NOT NULL CONSTRAINT DF_OrganizationType_IsActive DEFAULT (1) WITH VALUES;
END
GO

IF COL_LENGTH(N'OrganizationType', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE OrganizationType
    ADD CreatedDate DATETIME2 NOT NULL CONSTRAINT DF_OrganizationType_CreatedDate DEFAULT (SYSDATETIME()) WITH VALUES;
END
GO

IF COL_LENGTH(N'OrganizationType', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE OrganizationType ADD UpdatedDate DATETIME2 NULL;
END
GO

IF OBJECT_ID(N'Department', N'U') IS NOT NULL
BEGIN
    INSERT INTO OrganizationType (TypeName, Description, IsActive, CreatedDate)
    SELECT
        source.DepartmentTypeName,
        NULL,
        1,
        SYSDATETIME()
    FROM (
        SELECT DISTINCT LTRIM(RTRIM(DepartmentTypeName)) AS DepartmentTypeName
        FROM Department
        WHERE LTRIM(RTRIM(COALESCE(DepartmentTypeName, N''))) <> N''
    ) AS source
    WHERE NOT EXISTS (
        SELECT 1
        FROM OrganizationType AS organizationType
        WHERE UPPER(LTRIM(RTRIM(organizationType.TypeName))) = UPPER(source.DepartmentTypeName)
    );
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_OrganizationType_IsActive'
      AND object_id = OBJECT_ID(N'OrganizationType')
)
BEGIN
    CREATE INDEX IX_OrganizationType_IsActive
    ON OrganizationType(IsActive, TypeName);
END
GO
