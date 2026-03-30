SET NOCOUNT ON;
DECLARE @DepartmentId INT = 2;

SELECT 'Department' AS Bucket,
       CONCAT('Id=', IdDepartment, '; Name=', DepartmentName, '; LegacyOrganizationId=', COALESCE(CAST(LegacyOrganizationId AS NVARCHAR(20)), 'NULL')) AS SampleName
FROM Department
WHERE IdDepartment = @DepartmentId;

SELECT 'ChildDepartments' AS Bucket, DepartmentName AS SampleName
FROM (SELECT TOP 10 DepartmentName FROM Department WHERE ParentDepartmentId = @DepartmentId ORDER BY DepartmentName) x;

SELECT 'Members' AS Bucket, FullName AS SampleName
FROM (SELECT TOP 10 FullName FROM Member WHERE IdDepartment = @DepartmentId ORDER BY FullName) x;

SELECT 'AppUsers' AS Bucket, COALESCE(NULLIF(FullName, N''), UserName) AS SampleName
FROM (SELECT TOP 10 FullName, UserName FROM AppUser WHERE IdDepartment = @DepartmentId ORDER BY UserName) x;

SELECT 'ConferenceEvents' AS Bucket, e.EventName AS SampleName
FROM (
    SELECT TOP 10 e.EventName, e.StartTime
    FROM ConferenceEventDepartment ed
    INNER JOIN ConferenceEvent e ON e.IdEvent = ed.IdEvent
    WHERE ed.IdDepartment = @DepartmentId
    ORDER BY e.StartTime DESC, e.EventName
) e;

IF OBJECT_ID(N'EventDepartment', N'U') IS NOT NULL AND OBJECT_ID(N'Event', N'U') IS NOT NULL
BEGIN
    EXEC sp_executesql N'
        SELECT ''LegacyEventDepartment'' AS Bucket, e.EventName AS SampleName
        FROM (
            SELECT TOP 10 e.EventName, e.StartTime
            FROM EventDepartment ed
            INNER JOIN Event e ON e.IdEvent = ed.IdEvent
            WHERE ed.IdDepartment = @DepartmentId
            ORDER BY e.StartTime DESC, e.EventName
        ) e;',
        N'@DepartmentId INT',
        @DepartmentId = @DepartmentId;
END

IF OBJECT_ID(N'[User]', N'U') IS NOT NULL AND COL_LENGTH(N'[User]', N'IdDepartment') IS NOT NULL
BEGIN
    EXEC sp_executesql N'
        SELECT ''LegacyUserByDepartment'' AS Bucket, COALESCE(NULLIF(FullName, N''''), UserName) AS SampleName
        FROM (
            SELECT TOP 10 FullName, UserName, IdUser
            FROM [User]
            WHERE IdDepartment = @DepartmentId
            ORDER BY IdUser
        ) x;',
        N'@DepartmentId INT',
        @DepartmentId = @DepartmentId;
END

IF OBJECT_ID(N'EventOrganization', N'U') IS NOT NULL AND OBJECT_ID(N'Organization', N'U') IS NOT NULL AND OBJECT_ID(N'Event', N'U') IS NOT NULL
BEGIN
    EXEC sp_executesql N'
        SELECT ''LegacyEventOrganization'' AS Bucket, e.EventName AS SampleName
        FROM (
            SELECT TOP 10 e.EventName, e.StartTime
            FROM EventOrganization eo
            INNER JOIN Organization o ON o.IdOrganization = eo.IdOrganization
            INNER JOIN Department d ON d.DepartmentName = o.OrgName
            INNER JOIN Event e ON e.IdEvent = eo.IdEvent
            WHERE d.IdDepartment = @DepartmentId
            ORDER BY e.StartTime DESC, e.EventName
        ) e;',
        N'@DepartmentId INT',
        @DepartmentId = @DepartmentId;
END

IF OBJECT_ID(N'[User]', N'U') IS NOT NULL AND COL_LENGTH(N'[User]', N'IdOrganization') IS NOT NULL AND OBJECT_ID(N'Organization', N'U') IS NOT NULL
BEGIN
    EXEC sp_executesql N'
        SELECT ''LegacyUserByOrganization'' AS Bucket, COALESCE(NULLIF(u.FullName, N''''), u.UserName) AS SampleName
        FROM (
            SELECT TOP 10 u.FullName, u.UserName, u.IdUser
            FROM [User] u
            INNER JOIN Organization o ON o.IdOrganization = u.IdOrganization
            INNER JOIN Department d ON d.DepartmentName = o.OrgName
            WHERE d.IdDepartment = @DepartmentId
            ORDER BY u.IdUser
        ) u;',
        N'@DepartmentId INT',
        @DepartmentId = @DepartmentId;
END
