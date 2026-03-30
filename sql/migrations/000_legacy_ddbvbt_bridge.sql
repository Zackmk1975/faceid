IF OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NULL
BEGIN
    CREATE TABLE Department (
        IdDepartment INT IDENTITY(1,1) PRIMARY KEY,
        DepartmentName NVARCHAR(200) NOT NULL UNIQUE
    );
END
GO

IF OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NOT NULL
BEGIN
    INSERT INTO Department (DepartmentName)
    SELECT DISTINCT o.OrgName
    FROM Organization AS o
    WHERE LTRIM(RTRIM(COALESCE(o.OrgName, N''))) <> N''
      AND NOT EXISTS (
        SELECT 1
        FROM Department AS d
        WHERE d.DepartmentName = o.OrgName
      );
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdOrganization') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdDepartment') IS NULL
BEGIN
    ALTER TABLE Member ADD IdDepartment INT NULL;
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
   AND COL_LENGTH(N'Member', N'PositionName') IS NULL
BEGIN
    ALTER TABLE Member ADD PositionName NVARCHAR(120) NULL;
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdDepartment') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdOrganization') IS NOT NULL
   AND OBJECT_ID(N'Organization', N'U') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NOT NULL
BEGIN
    UPDATE m
    SET IdDepartment = d.IdDepartment
    FROM Member AS m
    INNER JOIN Organization AS o ON o.IdOrganization = m.IdOrganization
    INNER JOIN Department AS d ON d.DepartmentName = o.OrgName
    WHERE m.IdDepartment IS NULL;
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'PositionName') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdPosition') IS NOT NULL
   AND OBJECT_ID(N'Position', N'U') IS NOT NULL
BEGIN
    UPDATE m
    SET PositionName = COALESCE(NULLIF(m.PositionName, N''), p.PositionName)
    FROM Member AS m
    INNER JOIN Position AS p ON p.IdPosition = m.IdPosition
    WHERE m.IdPosition IS NOT NULL
      AND (m.PositionName IS NULL OR m.PositionName = N'');
END
GO

IF OBJECT_ID(N'Member', N'U') IS NOT NULL
   AND COL_LENGTH(N'Member', N'IdDepartment') IS NOT NULL
   AND OBJECT_ID(N'Department', N'U') IS NOT NULL
   AND OBJECT_ID(N'FK_Member_Department', N'F') IS NULL
   AND NOT EXISTS (
        SELECT 1
        FROM Member AS m
        WHERE m.IdDepartment IS NOT NULL
          AND NOT EXISTS (
                SELECT 1
                FROM Department AS d
                WHERE d.IdDepartment = m.IdDepartment
          )
   )
BEGIN
    ALTER TABLE Member WITH CHECK
    ADD CONSTRAINT FK_Member_Department
    FOREIGN KEY (IdDepartment) REFERENCES Department(IdDepartment);
END
GO
