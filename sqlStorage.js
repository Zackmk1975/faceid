const common = require('./storage/common');
const auth = require('./storage/auth');
const admin = require('./storage/admin');
const members = require('./storage/members');
const events = require('./storage/events');
const publicStorage = require('./storage/public');

async function getBootstrapData(actor) {
    const canViewUsers = common.hasAnyPermission(actor, common.USER_PERMISSION_CODES);
    const canViewMembers = common.hasAnyPermission(actor, common.MEMBER_PERMISSION_CODES);
    const canViewEvents = common.hasAnyPermission(
        actor,
        [...common.EVENT_PERMISSION_CODES, ...common.CHECKIN_PERMISSION_CODES, ...common.FEEDBACK_PERMISSION_CODES]
    );
    const canViewCheckins = common.hasAnyPermission(actor, common.CHECKIN_PERMISSION_CODES);
    const canViewFeedback = common.hasAnyPermission(actor, common.FEEDBACK_PERMISSION_CODES);

    const [referenceData, settings, dashboard, membersData, eventsData, checkins, feedback, users] = await Promise.all([
        common.getReferenceData(actor),
        common.isAdmin(actor) ? common.readSystemSettings() : Promise.resolve({ cleanupAfterHours: common.DEFAULT_CLEANUP_AFTER_HOURS }),
        common.getDashboard(actor),
        canViewMembers ? members.listMembers(actor) : Promise.resolve([]),
        canViewEvents ? events.listEvents(actor) : Promise.resolve([]),
        canViewCheckins ? events.listCheckins(actor) : Promise.resolve([]),
        canViewFeedback ? events.listFeedback(actor) : Promise.resolve([]),
        canViewUsers ? admin.listUsers(actor) : Promise.resolve([]),
    ]);

    return {
        currentUser: actor,
        referenceData,
        settings,
        dashboard,
        users,
        members: membersData,
        events: eventsData,
        checkins,
        feedback,
    };
}

module.exports = {
    StorageError: common.StorageError,
    initializeStorage: common.initializeStorage,
    getUserById: common.getUserById,
    getReferenceData: common.getReferenceData,
    getDashboard: common.getDashboard,
    getBootstrapData,
    readDepartments: common.readDepartments,
    readRoles: common.readRoles,
    authenticateUser: auth.authenticateUser,
    createDepartment: admin.createDepartment,
    updateDepartment: admin.updateDepartment,
    deleteDepartment: admin.deleteDepartment,
    listOrganizations: admin.listOrganizations,
    saveOrganization: admin.saveOrganization,
    setOrganizationStatus: admin.setOrganizationStatus,
    deleteOrganization: admin.deleteOrganization,
    listOrganizationTypes: admin.listOrganizationTypes,
    saveOrganizationType: admin.saveOrganizationType,
    setOrganizationTypeStatus: admin.setOrganizationTypeStatus,
    deleteOrganizationType: admin.deleteOrganizationType,
    getSystemSettings: admin.getSystemSettings,
    updateSystemSettings: admin.updateSystemSettings,
    listUsers: admin.listUsers,
    saveUser: admin.saveUser,
    setUserStatus: admin.setUserStatus,
    deleteUser: admin.deleteUser,
    listRoles: admin.listRoles,
    saveRole: admin.saveRole,
    deleteRole: admin.deleteRole,
    listPermissionDefinitions: admin.listPermissionDefinitions,
    savePermissionDefinition: admin.savePermissionDefinition,
    deletePermissionDefinition: admin.deletePermissionDefinition,
    listPositions: admin.listPositions,
    savePosition: admin.savePosition,
    setPositionStatus: admin.setPositionStatus,
    deletePosition: admin.deletePosition,
    listMembers: members.listMembers,
    getMemberDetail: members.getMemberDetail,
    getMemberDeleteImpact: members.getMemberDeleteImpact,
    saveMember: members.saveMember,
    setMemberStatus: members.setMemberStatus,
    deleteMember: members.deleteMember,
    listEvents: events.listEvents,
    getEventDetail: events.getEventDetail,
    saveEvent: events.saveEvent,
    deleteEvent: events.deleteEvent,
    deleteEventDocument: events.deleteEventDocument,
    listCheckins: events.listCheckins,
    listFeedback: events.listFeedback,
    clearEventCheckins: events.clearEventCheckins,
    listPublicEvents: publicStorage.listPublicEvents,
    getPublicEvent: publicStorage.getPublicEvent,
    accessPublicEvent: publicStorage.accessPublicEvent,
    listPublicFeed: publicStorage.listPublicFeed,
    resolveCheckinCandidate: publicStorage.resolveCheckinCandidate,
    resolveManualCheckinCandidate: publicStorage.resolveManualCheckinCandidate,
    createCheckinRecord: publicStorage.createCheckinRecord,
    getCheckinById: publicStorage.getCheckinById,
    submitFeedback: publicStorage.submitFeedback,
};
