IF OBJECT_ID(N'AppRolePermission', N'U') IS NULL
BEGIN
    CREATE TABLE AppRolePermission (
        IdRolePermission INT IDENTITY(1,1) PRIMARY KEY,
        IdRole INT NOT NULL,
        IdPermission INT NOT NULL,
        IsEnabled BIT NOT NULL
            CONSTRAINT DF_AppRolePermission_IsEnabled DEFAULT 1,
        GrantedBy INT NULL,
        GrantedDate DATETIME2 NOT NULL
            CONSTRAINT DF_AppRolePermission_GrantedDate DEFAULT SYSDATETIME(),
        UpdatedDate DATETIME2 NULL,
        CONSTRAINT FK_AppRolePermission_Role
            FOREIGN KEY (IdRole) REFERENCES AppRole(IdRole) ON DELETE CASCADE,
        CONSTRAINT FK_AppRolePermission_Permission
            FOREIGN KEY (IdPermission) REFERENCES Permission(IdPermission),
        CONSTRAINT FK_AppRolePermission_GrantedBy
            FOREIGN KEY (GrantedBy) REFERENCES AppUser(IdUser)
    );
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'UX_AppRolePermission_Role_Permission'
      AND object_id = OBJECT_ID(N'AppRolePermission')
)
BEGIN
    CREATE UNIQUE INDEX UX_AppRolePermission_Role_Permission
    ON AppRolePermission(IdRole, IdPermission);
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_AppRolePermission_Permission'
      AND object_id = OBJECT_ID(N'AppRolePermission')
)
BEGIN
    CREATE INDEX IX_AppRolePermission_Permission
    ON AppRolePermission(IdPermission, IdRole);
END
GO

DECLARE @AdminRoleId INT = (
    SELECT TOP 1 IdRole
    FROM AppRole
    WHERE RoleCode = N'ADMIN'
);

IF @AdminRoleId IS NOT NULL
BEGIN
    INSERT INTO AppRolePermission (
        IdRole,
        IdPermission,
        IsEnabled,
        GrantedBy,
        GrantedDate,
        UpdatedDate
    )
    SELECT
        @AdminRoleId,
        permission.IdPermission,
        1,
        NULL,
        SYSDATETIME(),
        NULL
    FROM Permission AS permission
    WHERE NOT EXISTS (
        SELECT 1
        FROM AppRolePermission AS appRolePermission
        WHERE appRolePermission.IdRole = @AdminRoleId
          AND appRolePermission.IdPermission = permission.IdPermission
    );
END
GO

;WITH SourcePermissions AS (
    SELECT DISTINCT
        userRole.IdRole,
        appUserPermission.IdPermission
    FROM AppUserPermission AS appUserPermission
    INNER JOIN AppUser AS appUser ON appUser.IdUser = appUserPermission.IdUser
    INNER JOIN AppRole AS userRole ON userRole.IdRole = appUser.IdRole
    WHERE COALESCE(appUserPermission.IsEnabled, 1) = 1
      AND userRole.RoleCode <> N'ADMIN'
)
INSERT INTO AppRolePermission (
    IdRole,
    IdPermission,
    IsEnabled,
    GrantedBy,
    GrantedDate,
    UpdatedDate
)
SELECT
    sourcePermission.IdRole,
    sourcePermission.IdPermission,
    1,
    NULL,
    SYSDATETIME(),
    NULL
FROM SourcePermissions AS sourcePermission
WHERE NOT EXISTS (
    SELECT 1
    FROM AppRolePermission AS appRolePermission
    WHERE appRolePermission.IdRole = sourcePermission.IdRole
      AND appRolePermission.IdPermission = sourcePermission.IdPermission
);
GO

DECLARE @MemberRoleId INT = (
    SELECT TOP 1 IdRole
    FROM AppRole
    WHERE RoleCode = N'MEMBER'
);

IF @MemberRoleId IS NOT NULL
   AND NOT EXISTS (
        SELECT 1
        FROM AppRolePermission
        WHERE IdRole = @MemberRoleId
   )
BEGIN
    INSERT INTO AppRolePermission (
        IdRole,
        IdPermission,
        IsEnabled,
        GrantedBy,
        GrantedDate,
        UpdatedDate
    )
    SELECT
        @MemberRoleId,
        permission.IdPermission,
        1,
        NULL,
        SYSDATETIME(),
        NULL
    FROM Permission AS permission
    WHERE permission.PermissionCode IN (
        N'MEMBER_VIEW',
        N'MEMBER_CREATE',
        N'MEMBER_EDIT',
        N'MEMBER_DELETE',
        N'MEMBER_ACTIVATE',
        N'CHECKIN_VIEW',
        N'FEEDBACK_VIEW'
    );
END
GO
