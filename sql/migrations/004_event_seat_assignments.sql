IF OBJECT_ID(N'ConferenceEventSeatAssignment', N'U') IS NULL
BEGIN
    CREATE TABLE ConferenceEventSeatAssignment (
        IdEvent INT NOT NULL,
        IdMember INT NOT NULL,
        SeatLabel NVARCHAR(120) NOT NULL,
        UpdatedBy INT NULL,
        UpdatedDate DATETIME2 NOT NULL
            CONSTRAINT DF_ConferenceEventSeatAssignment_UpdatedDate DEFAULT SYSDATETIME(),
        CONSTRAINT PK_ConferenceEventSeatAssignment PRIMARY KEY (IdEvent, IdMember),
        CONSTRAINT FK_ConferenceEventSeatAssignment_Event
            FOREIGN KEY (IdEvent) REFERENCES ConferenceEvent(IdEvent) ON DELETE CASCADE,
        CONSTRAINT FK_ConferenceEventSeatAssignment_Member
            FOREIGN KEY (IdMember) REFERENCES Member(IdMember),
        CONSTRAINT FK_ConferenceEventSeatAssignment_User
            FOREIGN KEY (UpdatedBy) REFERENCES AppUser(IdUser)
    );
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_ConferenceEventSeatAssignment_EventSeat'
      AND object_id = OBJECT_ID(N'ConferenceEventSeatAssignment')
)
BEGIN
    CREATE INDEX IX_ConferenceEventSeatAssignment_EventSeat
    ON ConferenceEventSeatAssignment(IdEvent, SeatLabel);
END
GO
