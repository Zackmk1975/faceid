IF COL_LENGTH(N'ConferenceEvent', N'ShowWelcomeFrame') IS NULL
BEGIN
    ALTER TABLE ConferenceEvent
    ADD ShowWelcomeFrame BIT NOT NULL
        CONSTRAINT DF_ConferenceEvent_ShowWelcomeFrame DEFAULT 1;
END
GO

UPDATE ConferenceEvent
SET ShowWelcomeFrame = 1
WHERE ShowWelcomeFrame IS NULL;
GO

IF OBJECT_ID(N'SystemConfig', N'U') IS NULL
BEGIN
    CREATE TABLE SystemConfig (
        ConfigKey NVARCHAR(100) NOT NULL PRIMARY KEY,
        ConfigValue NVARCHAR(500) NOT NULL,
        Description NVARCHAR(255) NULL,
        UpdatedDate DATETIME2 NOT NULL
            CONSTRAINT DF_SystemConfig_UpdatedDate DEFAULT SYSDATETIME()
    );
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM SystemConfig
    WHERE ConfigKey = N'CleanupAfterHours'
)
BEGIN
    INSERT INTO SystemConfig (ConfigKey, ConfigValue, Description, UpdatedDate)
    VALUES (
        N'CleanupAfterHours',
        N'96',
        N'So gio sau khi su kien ket thuc thi co the clear log diem danh',
        SYSDATETIME()
    );
END
GO
