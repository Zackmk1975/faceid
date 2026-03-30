IF OBJECT_ID(N'Permission', N'U') IS NULL
BEGIN
    CREATE TABLE Permission (
        IdPermission INT IDENTITY(1,1) PRIMARY KEY,
        PermissionCode NVARCHAR(100) NOT NULL,
        PermissionName NVARCHAR(200) NOT NULL,
        Category NVARCHAR(100) NULL,
        Description NVARCHAR(255) NULL,
        CreatedDate DATETIME2 NOT NULL
            CONSTRAINT DF_Permission_CreatedDate DEFAULT SYSDATETIME()
    );
END
GO

IF COL_LENGTH(N'Permission', N'PermissionCode') IS NULL
BEGIN
    ALTER TABLE Permission ADD PermissionCode NVARCHAR(100) NULL;
END
GO

IF COL_LENGTH(N'Permission', N'PermissionName') IS NULL
BEGIN
    ALTER TABLE Permission ADD PermissionName NVARCHAR(200) NULL;
END
GO

IF COL_LENGTH(N'Permission', N'Category') IS NULL
BEGIN
    ALTER TABLE Permission ADD Category NVARCHAR(100) NULL;
END
GO

IF COL_LENGTH(N'Permission', N'Description') IS NULL
BEGIN
    ALTER TABLE Permission ADD Description NVARCHAR(255) NULL;
END
GO

IF COL_LENGTH(N'Permission', N'CreatedDate') IS NULL
BEGIN
    ALTER TABLE Permission
    ADD CreatedDate DATETIME2 NOT NULL
        CONSTRAINT DF_Permission_CreatedDate_Compat DEFAULT SYSDATETIME();
END
GO

UPDATE Permission
SET
    PermissionCode = UPPER(LTRIM(RTRIM(COALESCE(PermissionCode, N'')))),
    PermissionName = COALESCE(NULLIF(PermissionName, N''), UPPER(LTRIM(RTRIM(COALESCE(PermissionCode, N''))))),
    Category = NULLIF(LTRIM(RTRIM(COALESCE(Category, N''))), N''),
    Description = NULLIF(LTRIM(RTRIM(COALESCE(Description, N''))), N'')
WHERE PermissionCode IS NOT NULL;
GO

IF EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_Permission_PermissionCode'
      AND object_id = OBJECT_ID(N'Permission')
)
BEGIN
    DROP INDEX UX_Permission_PermissionCode ON Permission;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_Permission_PermissionCode'
      AND object_id = OBJECT_ID(N'Permission')
)
BEGIN
    CREATE UNIQUE INDEX UX_Permission_PermissionCode
    ON Permission(PermissionCode);
END
GO

MERGE Permission AS target
USING (
    VALUES
        (N'USER_VIEW', N'Xem tai khoan', N'Tai khoan', N'Cho phep xem danh sach tai khoan he thong'),
        (N'USER_CREATE', N'Tao tai khoan', N'Tai khoan', N'Cho phep tao tai khoan moi trong pham vi duoc giao'),
        (N'USER_EDIT', N'Sua tai khoan', N'Tai khoan', N'Cho phep sua thong tin, role va phan quyen tai khoan'),
        (N'USER_DELETE', N'Xoa tai khoan', N'Tai khoan', N'Cho phep xoa tai khoan trong pham vi duoc giao'),
        (N'MEMBER_VIEW', N'Xem thanh vien', N'Thanh vien', N'Cho phep xem danh sach thanh vien'),
        (N'MEMBER_CREATE', N'Tao thanh vien', N'Thanh vien', N'Cho phep them thanh vien moi'),
        (N'MEMBER_EDIT', N'Sua thanh vien', N'Thanh vien', N'Cho phep cap nhat thong tin thanh vien'),
        (N'MEMBER_DELETE', N'Xoa thanh vien', N'Thanh vien', N'Cho phep xoa thanh vien'),
        (N'MEMBER_ACTIVATE', N'Kich hoat thanh vien', N'Thanh vien', N'Cho phep khoa / mo khoa thanh vien'),
        (N'EVENT_MANAGE', N'Quan ly su kien', N'Su kien', N'Cho phep tao, sua, xoa su kien va tai lieu'),
        (N'CHECKIN_VIEW', N'Xem diem danh', N'Diem danh', N'Cho phep xem log diem danh'),
        (N'CHECKIN_DELETE', N'Clear log diem danh', N'Diem danh', N'Cho phep clear log diem danh sau thoi han'),
        (N'FEEDBACK_VIEW', N'Xem gop y', N'Gop y', N'Cho phep xem gop y hoi nghi')
) AS source(PermissionCode, PermissionName, Category, Description)
    ON UPPER(target.PermissionCode) = source.PermissionCode
WHEN MATCHED THEN
    UPDATE SET
        target.PermissionCode = source.PermissionCode,
        target.PermissionName = source.PermissionName,
        target.Category = source.Category,
        target.Description = source.Description
WHEN NOT MATCHED THEN
    INSERT (PermissionCode, PermissionName, Category, Description, CreatedDate)
    VALUES (source.PermissionCode, source.PermissionName, source.Category, source.Description, SYSDATETIME());
GO

IF OBJECT_ID(N'AppUserPermission', N'U') IS NULL
BEGIN
    CREATE TABLE AppUserPermission (
        IdUserPermission INT IDENTITY(1,1) PRIMARY KEY,
        IdUser INT NOT NULL,
        IdPermission INT NOT NULL,
        IsEnabled BIT NOT NULL
            CONSTRAINT DF_AppUserPermission_IsEnabled DEFAULT 1,
        GrantedBy INT NULL,
        GrantedDate DATETIME2 NOT NULL
            CONSTRAINT DF_AppUserPermission_GrantedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL,
        CONSTRAINT FK_AppUserPermission_User
            FOREIGN KEY (IdUser) REFERENCES AppUser(IdUser) ON DELETE CASCADE,
        CONSTRAINT FK_AppUserPermission_Permission
            FOREIGN KEY (IdPermission) REFERENCES Permission(IdPermission),
        CONSTRAINT FK_AppUserPermission_GrantedBy
            FOREIGN KEY (GrantedBy) REFERENCES AppUser(IdUser)
    );
END
GO

IF COL_LENGTH(N'AppUserPermission', N'IsEnabled') IS NULL
BEGIN
    ALTER TABLE AppUserPermission
    ADD IsEnabled BIT NOT NULL
        CONSTRAINT DF_AppUserPermission_IsEnabled_Compat DEFAULT 1;
END
GO

IF COL_LENGTH(N'AppUserPermission', N'GrantedBy') IS NULL
BEGIN
    ALTER TABLE AppUserPermission ADD GrantedBy INT NULL;
END
GO

IF COL_LENGTH(N'AppUserPermission', N'GrantedDate') IS NULL
BEGIN
    ALTER TABLE AppUserPermission
    ADD GrantedDate DATETIME2 NOT NULL
        CONSTRAINT DF_AppUserPermission_GrantedDate_Compat DEFAULT SYSDATETIME();
END
GO

IF COL_LENGTH(N'AppUserPermission', N'UpdatedDate') IS NULL
BEGIN
    ALTER TABLE AppUserPermission ADD UpdatedDate DATETIME2 NULL;
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_AppUserPermission_User_Permission'
      AND object_id = OBJECT_ID(N'AppUserPermission')
)
BEGIN
    CREATE UNIQUE INDEX UX_AppUserPermission_User_Permission
    ON AppUserPermission(IdUser, IdPermission);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_AppUserPermission_Permission'
      AND object_id = OBJECT_ID(N'AppUserPermission')
)
BEGIN
    CREATE INDEX IX_AppUserPermission_Permission
    ON AppUserPermission(IdPermission, IdUser);
END
GO

IF OBJECT_ID(N'RolePermission', N'U') IS NOT NULL
   AND OBJECT_ID(N'[User]', N'U') IS NOT NULL
   AND COL_LENGTH(N'AppUser', N'LegacyUserId') IS NOT NULL
BEGIN
    INSERT INTO AppUserPermission (
        IdUser,
        IdPermission,
        IsEnabled,
        GrantedBy,
        GrantedDate,
        UpdatedDate
    )
    SELECT DISTINCT
        appUser.IdUser,
        appPermission.IdPermission,
        1,
        grantedByAppUser.IdUser,
        COALESCE(TRY_CAST(rolePermission.GrantedDate AS DATETIME2), SYSDATETIME()),
        NULL
    FROM AppUser AS appUser
    INNER JOIN [User] AS legacyUser ON legacyUser.IdUser = appUser.LegacyUserId
    INNER JOIN RolePermission AS rolePermission
        ON rolePermission.IdRole = legacyUser.IdRole
       AND COALESCE(rolePermission.IsEnabled, 1) = 1
    INNER JOIN Permission AS legacyPermission
        ON legacyPermission.IdPermission = rolePermission.IdPermission
    INNER JOIN Permission AS appPermission
        ON appPermission.PermissionCode = UPPER(COALESCE(legacyPermission.PermissionCode, N''))
    LEFT JOIN AppUser AS grantedByAppUser
        ON grantedByAppUser.LegacyUserId = rolePermission.GrantedBy
    WHERE NOT EXISTS (
        SELECT 1
        FROM AppUserPermission AS existingPermission
        WHERE existingPermission.IdUser = appUser.IdUser
          AND existingPermission.IdPermission = appPermission.IdPermission
    );
END
GO

;WITH DefaultPermissionCodes AS (
    SELECT PermissionCode
    FROM Permission
    WHERE PermissionCode IN (
        N'MEMBER_VIEW',
        N'MEMBER_CREATE',
        N'MEMBER_EDIT',
        N'MEMBER_DELETE',
        N'MEMBER_ACTIVATE',
        N'CHECKIN_VIEW',
        N'FEEDBACK_VIEW'
    )
),
DefaultPermissions AS (
    SELECT permission.IdPermission
    FROM Permission AS permission
    INNER JOIN DefaultPermissionCodes AS defaultCodes
        ON defaultCodes.PermissionCode = permission.PermissionCode
),
TargetUsers AS (
    SELECT appUser.IdUser
    FROM AppUser AS appUser
    INNER JOIN AppRole AS appRole ON appRole.IdRole = appUser.IdRole
    WHERE appRole.RoleCode = N'MEMBER'
      AND NOT EXISTS (
            SELECT 1
            FROM AppUserPermission AS appUserPermission
            WHERE appUserPermission.IdUser = appUser.IdUser
      )
)
INSERT INTO AppUserPermission (
    IdUser,
    IdPermission,
    IsEnabled,
    GrantedBy,
    GrantedDate,
    UpdatedDate
)
SELECT
    targetUser.IdUser,
    defaultPermission.IdPermission,
    1,
    NULL,
    SYSDATETIME(),
    NULL
FROM TargetUsers AS targetUser
CROSS JOIN DefaultPermissions AS defaultPermission;
GO
