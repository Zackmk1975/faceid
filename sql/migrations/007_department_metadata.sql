IF COL_LENGTH(N'Department', N'LegacyOrganizationId') IS NULL
BEGIN
    ALTER TABLE Department ADD LegacyOrganizationId INT NULL;
END
GO

IF COL_LENGTH(N'Department', N'DepartmentTypeName') IS NULL
BEGIN
    ALTER TABLE Department ADD DepartmentTypeName NVARCHAR(100) NULL;
END
GO

IF COL_LENGTH(N'Department', N'ParentDepartmentId') IS NULL
BEGIN
    ALTER TABLE Department ADD ParentDepartmentId INT NULL;
END
GO

IF COL_LENGTH(N'Department', N'Address') IS NULL
BEGIN
    ALTER TABLE Department ADD Address NVARCHAR(500) NULL;
END
GO

IF COL_LENGTH(N'Department', N'Phone') IS NULL
BEGIN
    ALTER TABLE Department ADD Phone NVARCHAR(50) NULL;
END
GO

IF COL_LENGTH(N'Department', N'Email') IS NULL
BEGIN
    ALTER TABLE Department ADD Email NVARCHAR(200) NULL;
END
GO

IF OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NOT NULL
BEGIN
    UPDATE d
    SET
        LegacyOrganizationId = COALESCE(d.LegacyOrganizationId, o.IdOrganization),
        DepartmentTypeName = COALESCE(NULLIF(d.DepartmentTypeName, N''), ot.TypeName),
        Address = COALESCE(NULLIF(d.Address, N''), o.Address),
        Phone = COALESCE(NULLIF(d.Phone, N''), o.Phone),
        Email = COALESCE(NULLIF(d.Email, N''), o.Email)
    FROM Department AS d
    INNER JOIN Organization AS o ON o.OrgName = d.DepartmentName
    LEFT JOIN OrganizationType AS ot ON ot.IdType = o.IdType;
END
GO

IF OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NOT NULL
BEGIN
    UPDATE d
    SET ParentDepartmentId = parentDepartment.IdDepartment
    FROM Department AS d
    INNER JOIN Organization AS childOrganization
        ON childOrganization.OrgName = d.DepartmentName
    INNER JOIN Organization AS parentOrganization
        ON parentOrganization.IdOrganization = childOrganization.ParentOrgId
    INNER JOIN Department AS parentDepartment
        ON parentDepartment.DepartmentName = parentOrganization.OrgName
    WHERE d.ParentDepartmentId IS NULL
      AND parentDepartment.IdDepartment <> d.IdDepartment;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_Department_ParentDepartment'
      AND object_id = OBJECT_ID(N'Department')
)
BEGIN
    CREATE INDEX IX_Department_ParentDepartment
    ON Department(ParentDepartmentId);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_Department_TypeName'
      AND object_id = OBJECT_ID(N'Department')
)
BEGIN
    CREATE INDEX IX_Department_TypeName
    ON Department(DepartmentTypeName);
END
GO

IF OBJECT_ID(N'FK_Department_ParentDepartment', N'F') IS NULL
   AND NOT EXISTS (
        SELECT 1
        FROM Department AS department
        WHERE department.ParentDepartmentId IS NOT NULL
          AND NOT EXISTS (
                SELECT 1
                FROM Department AS parentDepartment
                WHERE parentDepartment.IdDepartment = department.ParentDepartmentId
          )
   )
BEGIN
    ALTER TABLE Department WITH CHECK
    ADD CONSTRAINT FK_Department_ParentDepartment
    FOREIGN KEY (ParentDepartmentId) REFERENCES Department(IdDepartment);
END
GO
