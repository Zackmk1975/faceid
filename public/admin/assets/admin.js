const elements = {
    authView: document.getElementById('authView'),
    adminView: document.getElementById('adminView'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    refreshBtn: document.getElementById('refreshBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    serverStatus: document.getElementById('serverStatus'),
    userSummary: document.getElementById('userSummary'),
    metricDepartments: document.getElementById('metricDepartments'),
    metricUsers: document.getElementById('metricUsers'),
    metricMembers: document.getElementById('metricMembers'),
    metricEvents: document.getElementById('metricEvents'),
    metricCheckins: document.getElementById('metricCheckins'),
    metricFeedback: document.getElementById('metricFeedback'),
    permissionSummaryCard: document.getElementById('permissionSummaryCard'),
    permissionSummary: document.getElementById('permissionSummary'),
    permissionSummaryMeta: document.getElementById('permissionSummaryMeta'),
    systemSettingsCard: document.getElementById('systemSettingsCard'),
    cleanupAfterHours: document.getElementById('cleanupAfterHours'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    catalogTabBtn: document.getElementById('catalogTabBtn'),
    catalogViewTitle: document.getElementById('catalogViewTitle'),
    catalogViewDescription: document.getElementById('catalogViewDescription'),
    catalogViewMeta: document.getElementById('catalogViewMeta'),
    permissionsTabBtn: document.getElementById('permissionsTabBtn'),
    usersTabBtn: document.getElementById('usersTabBtn'),
    catalogDepartmentViewBtn: document.getElementById('catalogDepartmentViewBtn'),
    catalogOrganizationViewBtn: document.getElementById('catalogOrganizationViewBtn'),
    catalogOrganizationTypeViewBtn: document.getElementById('catalogOrganizationTypeViewBtn'),
    catalogPositionViewBtn: document.getElementById('catalogPositionViewBtn'),
    catalogDepartmentView: document.getElementById('catalogDepartmentView'),
    catalogOrganizationView: document.getElementById('catalogOrganizationView'),
    catalogOrganizationTypeView: document.getElementById('catalogOrganizationTypeView'),
    catalogPositionView: document.getElementById('catalogPositionView'),
    deptList: document.getElementById('deptList'),
    departmentManageList: document.getElementById('departmentManageList'),
    organizationSearch: document.getElementById('organizationSearch'),
    organizationList: document.getElementById('organizationList'),
    organizationTypeSearch: document.getElementById('organizationTypeSearch'),
    organizationTypeList: document.getElementById('organizationTypeList'),
    positionSearch: document.getElementById('positionSearch'),
    positionList: document.getElementById('positionList'),
    memberList: document.getElementById('memberList'),
    memberSearch: document.getElementById('memberSearch'),
    memberTabTitle: document.getElementById('memberTabTitle'),
    memberHint: document.getElementById('memberHint'),
    addDeptBtn: document.getElementById('addDeptBtn'),
    addOrganizationBtn: document.getElementById('addOrganizationBtn'),
    addOrganizationTypeBtn: document.getElementById('addOrganizationTypeBtn'),
    addPositionBtn: document.getElementById('addPositionBtn'),
    addMemberBtn: document.getElementById('addMemberBtn'),
    permissionOpenUsersBtn: document.getElementById('permissionOpenUsersBtn'),
    addRoleBtn: document.getElementById('addRoleBtn'),
    addPermissionBtn: document.getElementById('addPermissionBtn'),
    permissionRoleViewBtn: document.getElementById('permissionRoleViewBtn'),
    permissionCatalogViewBtn: document.getElementById('permissionCatalogViewBtn'),
    roleSearch: document.getElementById('roleSearch'),
    permissionDefinitionSearch: document.getElementById('permissionDefinitionSearch'),
    permissionOverview: document.getElementById('permissionOverview'),
    permissionRoleView: document.getElementById('permissionRoleView'),
    permissionCatalogView: document.getElementById('permissionCatalogView'),
    roleList: document.getElementById('roleList'),
    permissionDefinitionList: document.getElementById('permissionDefinitionList'),
    userList: document.getElementById('userList'),
    addUserBtn: document.getElementById('addUserBtn'),
    eventList: document.getElementById('eventList'),
    addEventBtn: document.getElementById('addEventBtn'),
    checkinEventFilter: document.getElementById('checkinEventFilter'),
    checkinDeptFilter: document.getElementById('checkinDeptFilter'),
    checkinTable: document.getElementById('checkinTable'),
    feedbackTable: document.getElementById('feedbackTable'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
    tabViews: {
        catalog: document.getElementById('tabCatalog'),
        members: document.getElementById('tabMembers'),
        permissions: document.getElementById('tabPermissions'),
        users: document.getElementById('tabUsers'),
        events: document.getElementById('tabEvents'),
        checkins: document.getElementById('tabCheckins'),
    },
    deptModal: document.getElementById('deptModal'),
    deptModalTitle: document.getElementById('deptModalTitle'),
    deptId: document.getElementById('deptId'),
    deptName: document.getElementById('deptName'),
    deptType: document.getElementById('deptType'),
    deptParent: document.getElementById('deptParent'),
    deptPhone: document.getElementById('deptPhone'),
    deptEmail: document.getElementById('deptEmail'),
    deptAddress: document.getElementById('deptAddress'),
    deptDescription: document.getElementById('deptDescription'),
    deptIsActive: document.getElementById('deptIsActive'),
    saveDeptBtn: document.getElementById('saveDeptBtn'),
    organizationModal: document.getElementById('organizationModal'),
    organizationModalTitle: document.getElementById('organizationModalTitle'),
    organizationId: document.getElementById('organizationId'),
    organizationName: document.getElementById('organizationName'),
    organizationTypeId: document.getElementById('organizationTypeId'),
    organizationParent: document.getElementById('organizationParent'),
    organizationPhone: document.getElementById('organizationPhone'),
    organizationEmail: document.getElementById('organizationEmail'),
    organizationAddress: document.getElementById('organizationAddress'),
    organizationIsActive: document.getElementById('organizationIsActive'),
    saveOrganizationBtn: document.getElementById('saveOrganizationBtn'),
    organizationTypeModal: document.getElementById('organizationTypeModal'),
    organizationTypeModalTitle: document.getElementById('organizationTypeModalTitle'),
    organizationTypeId: document.getElementById('organizationTypeId'),
    organizationTypeName: document.getElementById('organizationTypeName'),
    organizationTypeDescription: document.getElementById('organizationTypeDescription'),
    organizationTypeIsActive: document.getElementById('organizationTypeIsActive'),
    saveOrganizationTypeBtn: document.getElementById('saveOrganizationTypeBtn'),
    positionModal: document.getElementById('positionModal'),
    positionModalTitle: document.getElementById('positionModalTitle'),
    positionId: document.getElementById('positionId'),
    positionName: document.getElementById('positionName'),
    positionDescription: document.getElementById('positionDescription'),
    positionIsActive: document.getElementById('positionIsActive'),
    savePositionBtn: document.getElementById('savePositionBtn'),
    userModal: document.getElementById('userModal'),
    userModalTitle: document.getElementById('userModalTitle'),
    userId: document.getElementById('userId'),
    userFullName: document.getElementById('userFullName'),
    userUsername: document.getElementById('userUsername'),
    userRole: document.getElementById('userRole'),
    userDepartment: document.getElementById('userDepartment'),
    userPassword: document.getElementById('userPassword'),
    userIsActive: document.getElementById('userIsActive'),
    saveUserBtn: document.getElementById('saveUserBtn'),
    roleModal: document.getElementById('roleModal'),
    roleModalTitle: document.getElementById('roleModalTitle'),
    roleId: document.getElementById('roleId'),
    roleName: document.getElementById('roleName'),
    roleCode: document.getElementById('roleCode'),
    roleDescription: document.getElementById('roleDescription'),
    rolePermissionHelp: document.getElementById('rolePermissionHelp'),
    rolePermissionCount: document.getElementById('rolePermissionCount'),
    rolePermissionGroups: document.getElementById('rolePermissionGroups'),
    saveRoleBtn: document.getElementById('saveRoleBtn'),
    permissionModal: document.getElementById('permissionModal'),
    permissionModalTitle: document.getElementById('permissionModalTitle'),
    permissionId: document.getElementById('permissionId'),
    permissionName: document.getElementById('permissionName'),
    permissionCode: document.getElementById('permissionCode'),
    permissionCategory: document.getElementById('permissionCategory'),
    permissionDescription: document.getElementById('permissionDescription'),
    savePermissionBtn: document.getElementById('savePermissionBtn'),
    memberModal: document.getElementById('memberModal'),
    memberModalTitle: document.getElementById('memberModalTitle'),
    memberId: document.getElementById('memberId'),
    memberFullName: document.getElementById('memberFullName'),
    memberCode: document.getElementById('memberCode'),
    memberDepartment: document.getElementById('memberDepartment'),
    memberPosition: document.getElementById('memberPosition'),
    memberEmail: document.getElementById('memberEmail'),
    memberPhone: document.getElementById('memberPhone'),
    memberNotes: document.getElementById('memberNotes'),
    memberImages: document.getElementById('memberImages'),
    startMemberCaptureBtn: document.getElementById('startMemberCaptureBtn'),
    captureMemberPhotoBtn: document.getElementById('captureMemberPhotoBtn'),
    stopMemberCaptureBtn: document.getElementById('stopMemberCaptureBtn'),
    memberCaptureVideo: document.getElementById('memberCaptureVideo'),
    memberCaptureCanvas: document.getElementById('memberCaptureCanvas'),
    memberCaptureHint: document.getElementById('memberCaptureHint'),
    memberImagePreview: document.getElementById('memberImagePreview'),
    memberCurrentImages: document.getElementById('memberCurrentImages'),
    saveMemberBtn: document.getElementById('saveMemberBtn'),
    eventModal: document.getElementById('eventModal'),
    eventModalTitle: document.getElementById('eventModalTitle'),
    eventId: document.getElementById('eventId'),
    eventName: document.getElementById('eventName'),
    eventVenueName: document.getElementById('eventVenueName'),
    eventStartTime: document.getElementById('eventStartTime'),
    eventEndTime: document.getElementById('eventEndTime'),
    eventIsPrivate: document.getElementById('eventIsPrivate'),
    eventRequirePasswordOutsideWindow: document.getElementById('eventRequirePasswordOutsideWindow'),
    eventShowWelcomeFrame: document.getElementById('eventShowWelcomeFrame'),
    eventAllowFeedback: document.getElementById('eventAllowFeedback'),
    eventIsActive: document.getElementById('eventIsActive'),
    eventAccessPassword: document.getElementById('eventAccessPassword'),
    eventClearPassword: document.getElementById('eventClearPassword'),
    eventDepartmentChecklist: document.getElementById('eventDepartmentChecklist'),
    eventSeatAssignments: document.getElementById('eventSeatAssignments'),
    eventVenueImage: document.getElementById('eventVenueImage'),
    eventWelcomeFrame: document.getElementById('eventWelcomeFrame'),
    eventVenueImageCurrent: document.getElementById('eventVenueImageCurrent'),
    eventWelcomeFrameCurrent: document.getElementById('eventWelcomeFrameCurrent'),
    eventClearVenueImage: document.getElementById('eventClearVenueImage'),
    eventClearWelcomeFrame: document.getElementById('eventClearWelcomeFrame'),
    eventDocuments: document.getElementById('eventDocuments'),
    eventDocumentsPending: document.getElementById('eventDocumentsPending'),
    eventDocumentsCurrent: document.getElementById('eventDocumentsCurrent'),
    eventVenueInfo: document.getElementById('eventVenueInfo'),
    eventSeatingInfo: document.getElementById('eventSeatingInfo'),
    eventProgramContent: document.getElementById('eventProgramContent'),
    eventRulesContent: document.getElementById('eventRulesContent'),
    saveEventBtn: document.getElementById('saveEventBtn'),
    confirmModal: document.getElementById('confirmModal'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmMessage: document.getElementById('confirmMessage'),
    confirmSubmitBtn: document.getElementById('confirmSubmitBtn'),
    toastStack: document.getElementById('toastStack'),
};

const PAGE_SIZE_OPTIONS = [20, 30, 50, 100, 200];
const PAGE_SIZE_OPTIONS_BY_LIST = {
    default: PAGE_SIZE_OPTIONS,
    departments: [5, 10, 20, 50, 100],
    eventSeats: [10, 20, 30, 50],
};

const state = {
    bootstrap: null,
    currentUser: null,
    activeTab: 'members',
    catalogView: 'departments',
    permissionAdminView: 'roles',
    currentDept: 'all',
    memberDraftFiles: [],
    memberPreviewUrls: [],
    memberCaptureStream: null,
    memberCaptureSequence: 0,
    currentMemberDetail: null,
    currentEventDetail: null,
    eventSeatDraft: {},
    filters: {
        checkinEventId: '',
        checkinDeptId: '',
    },
    pagination: {
        departments: { page: 1, pageSize: 5 },
        organizations: { page: 1, pageSize: 20 },
        organizationTypes: { page: 1, pageSize: 20 },
        positions: { page: 1, pageSize: 20 },
        members: { page: 1, pageSize: 20 },
        users: { page: 1, pageSize: 20 },
        roles: { page: 1, pageSize: 20 },
        permissionDefinitions: { page: 1, pageSize: 20 },
        events: { page: 1, pageSize: 20 },
        eventSeats: { page: 1, pageSize: 10 },
        checkins: { page: 1, pageSize: 20 },
        feedback: { page: 1, pageSize: 20 },
    },
};

const confirmDialog = {
    resolver: null,
};

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderBadge(label, variant = 'secondary') {
    return `<span class="badge rounded-pill text-bg-${variant}">${escapeHtml(label)}</span>`;
}

function renderStatusBadge(isActive, activeLabel = 'Dang hoat dong', inactiveLabel = 'Da khoa') {
    return renderBadge(isActive ? activeLabel : inactiveLabel, isActive ? 'success' : 'secondary');
}

function renderRoleBadge(roleCode, roleName) {
    return renderBadge(roleName, roleCode === 'ADMIN' ? 'primary' : 'info');
}

function normalizePermissionCode(value) {
    return String(value || '').trim().toUpperCase();
}

function normalizePermissionCodes(values) {
    const unique = new Set();
    (Array.isArray(values) ? values : []).forEach((value) => {
        const code = normalizePermissionCode(value);
        if (code) {
            unique.add(code);
        }
    });
    return Array.from(unique);
}

function isAdminUser(user = state.currentUser) {
    return normalizePermissionCode(user?.roleCode || user?.code) === 'ADMIN';
}

function effectivePermissionCodes(user = state.currentUser) {
    if (!user) {
        return [];
    }

    return normalizePermissionCodes(
        isAdminUser(user)
            ? (state.bootstrap?.referenceData?.permissions || []).map((permission) => permission.code)
            : (user.effectivePermissionCodes || user.permissionCodes || [])
    );
}

function permissionSet(user = state.currentUser) {
    return new Set(effectivePermissionCodes(user));
}

function hasPermission(code, user = state.currentUser) {
    return isAdminUser(user) || permissionSet(user).has(normalizePermissionCode(code));
}

function hasAnyPermission(codes, user = state.currentUser) {
    if (isAdminUser(user)) {
        return true;
    }

    const normalizedCodes = normalizePermissionCodes(codes);
    const permissions = permissionSet(user);
    return normalizedCodes.some((code) => permissions.has(code));
}

function permissionCatalog() {
    return state.bootstrap?.referenceData?.permissions || [];
}

function permissionMap() {
    return new Map(permissionCatalog().map((permission) => [normalizePermissionCode(permission.code), permission]));
}

function permissionsForUser(user = state.currentUser) {
    if (isAdminUser(user)) {
        return permissionCatalog();
    }

    const details = Array.isArray(user?.permissions) ? user.permissions : [];
    if (details.length > 0) {
        return details;
    }

    const definitions = permissionMap();
    return effectivePermissionCodes(user).map((code) => definitions.get(code)).filter(Boolean);
}

function capabilitiesFor(user = state.currentUser) {
    return {
        isAdmin: isAdminUser(user),
        canManageDepartments: isAdminUser(user),
        canManageOrganizations: isAdminUser(user),
        canManageOrganizationTypes: isAdminUser(user),
        canManagePositions: isAdminUser(user),
        canManagePermissions: isAdminUser(user),
        canManageSettings: isAdminUser(user),
        canViewUsers: hasAnyPermission(['USER_VIEW', 'USER_CREATE', 'USER_EDIT', 'USER_DELETE'], user),
        canCreateUsers: hasPermission('USER_CREATE', user),
        canEditUsers: hasPermission('USER_EDIT', user),
        canDeleteUsers: hasPermission('USER_DELETE', user),
        canViewMembers: hasAnyPermission(['MEMBER_VIEW', 'MEMBER_CREATE', 'MEMBER_EDIT', 'MEMBER_DELETE', 'MEMBER_ACTIVATE'], user),
        canCreateMembers: hasPermission('MEMBER_CREATE', user),
        canEditMembers: hasPermission('MEMBER_EDIT', user),
        canDeleteMembers: hasPermission('MEMBER_DELETE', user),
        canActivateMembers: hasPermission('MEMBER_ACTIVATE', user),
        canViewEvents: hasAnyPermission(['EVENT_MANAGE', 'CHECKIN_VIEW', 'CHECKIN_DELETE', 'FEEDBACK_VIEW'], user),
        canManageEvents: hasPermission('EVENT_MANAGE', user),
        canViewCheckins: hasAnyPermission(['CHECKIN_VIEW', 'CHECKIN_DELETE'], user),
        canDeleteCheckins: hasPermission('CHECKIN_DELETE', user),
        canViewFeedback: hasPermission('FEEDBACK_VIEW', user),
    };
}

function setTabVisibility(tabKey, visible) {
    const button = elements.tabButtons.find((item) => item.dataset.tab === tabKey);
    const view = elements.tabViews[tabKey];
    if (button) {
        button.hidden = !visible;
    }
    if (view) {
        view.hidden = !visible;
    }
}

function firstVisibleTab() {
    const visibleButton = elements.tabButtons.find((button) => !button.hidden);
    return visibleButton?.dataset.tab || 'members';
}

function renderActionButton(action, id, label, icon, variant = 'outline-secondary', extraData = '') {
    return `
        <button class="btn btn-sm btn-${variant}" type="button" data-action="${action}" data-id="${id}" ${extraData}>
            <i class="bi bi-${icon}"></i> ${escapeHtml(label)}
        </button>
    `;
}

function departmentNameById(departmentId) {
    return (state.bootstrap?.referenceData?.departments || [])
        .find((item) => Number(item.id) === Number(departmentId))
        ?.name || '';
}

function positionCatalog() {
    return state.bootstrap?.referenceData?.positions || [];
}

function organizationCatalog() {
    return state.bootstrap?.referenceData?.organizations || [];
}

function organizationTypeCatalog() {
    return state.bootstrap?.referenceData?.organizationTypes || [];
}

function roleByCode(roleCode) {
    return (state.bootstrap?.referenceData?.roles || [])
        .find((item) => normalizePermissionCode(item.code) === normalizePermissionCode(roleCode)) || null;
}

function departmentTypeOptions(selectedValue = '') {
    const catalog = new Set();
    organizationTypeCatalog().forEach((organizationType) => {
        const normalized = String(organizationType?.name || '').trim();
        if (normalized) {
            catalog.add(normalized);
        }
    });
    (state.bootstrap?.referenceData?.departments || []).forEach((department) => {
        const normalized = String(department.typeName || '').trim();
        if (normalized) {
            catalog.add(normalized);
        }
    });

    const selected = String(selectedValue || '').trim();
    if (selected) {
        catalog.add(selected);
    }

    return [
        '<option value="">Chon loai don vi</option>',
        ...Array.from(catalog)
            .sort((left, right) => left.localeCompare(right, 'vi'))
            .map((typeName) => `
                <option value="${escapeHtml(typeName)}" ${typeName === selected ? 'selected' : ''}>
                    ${escapeHtml(typeName)}
                </option>
            `),
    ].join('');
}

function departmentParentOptions(selectedId = '', excludedDepartmentId = '') {
    const excludedId = Number(excludedDepartmentId) || 0;
    const normalizedSelectedId = Number(selectedId) || 0;

    return [
        '<option value="">Khong co don vi cha</option>',
        ...(state.bootstrap?.referenceData?.departments || [])
            .filter((department) => Number(department.id) !== excludedId)
            .map((department) => `
                <option value="${department.id}" ${Number(department.id) === normalizedSelectedId ? 'selected' : ''}>
                    ${escapeHtml(department.name)}
                </option>
            `),
    ].join('');
}

function organizationTypeOptions(selectedId = '') {
    const normalizedSelectedId = Number(selectedId) || 0;
    return [
        '<option value="">Chon loai to chuc</option>',
        ...organizationTypeCatalog()
            .filter((organizationType) => organizationType.isActive || Number(organizationType.id) === normalizedSelectedId)
            .map((organizationType) => `
                <option value="${organizationType.id}" ${Number(organizationType.id) === normalizedSelectedId ? 'selected' : ''}>
                    ${escapeHtml(organizationType.name)}
                </option>
            `),
    ].join('');
}

function organizationParentOptions(selectedId = '', excludedOrganizationId = '') {
    const excludedId = Number(excludedOrganizationId) || 0;
    const normalizedSelectedId = Number(selectedId) || 0;

    return [
        '<option value="">Khong co to chuc cha</option>',
        ...organizationCatalog()
            .filter((organization) => Number(organization.id) !== excludedId)
            .map((organization) => `
                <option value="${organization.id}" ${Number(organization.id) === normalizedSelectedId ? 'selected' : ''}>
                    ${escapeHtml(organization.name)}
                </option>
            `),
    ].join('');
}

function positionOptions(selectedId = '', selectedName = '') {
    const normalizedSelectedId = Number(selectedId) || 0;
    const fallbackName = String(selectedName || '').trim();
    const positions = positionCatalog();
    const options = [
        '<option value="">Chon chuc vu</option>',
        ...positions
            .filter((position) => position.isActive || Number(position.id) === normalizedSelectedId)
            .map((position) => `
                <option value="${position.id}" ${Number(position.id) === normalizedSelectedId || (!normalizedSelectedId && fallbackName && position.name === fallbackName) ? 'selected' : ''}>
                    ${escapeHtml(position.name)}
                </option>
            `),
    ];

    if (fallbackName && !positions.some((position) => Number(position.id) === normalizedSelectedId || position.name === fallbackName)) {
        options.push(`<option value="" selected>${escapeHtml(`${fallbackName} (du lieu cu)`)}</option>`);
    }

    return options.join('');
}

function departmentInfoLines(department) {
    const lines = [
        department.typeName ? `Loai: ${department.typeName}` : '',
        department.parentDepartmentName ? `Cha: ${department.parentDepartmentName}` : '',
        department.address ? `Dia chi: ${department.address}` : '',
        department.phone ? `SDT: ${department.phone}` : '',
        department.email ? `Email: ${department.email}` : '',
    ].filter(Boolean);

    return lines.length > 0 ? lines : ['Chua bo sung thong tin don vi.'];
}

function organizationInfoLines(organization) {
    const lines = [
        organization.typeName ? `Loai to chuc: ${organization.typeName}` : '',
        organization.parentOrganizationName ? `Cha: ${organization.parentOrganizationName}` : '',
        organization.address ? `Dia chi: ${organization.address}` : '',
        organization.phone ? `SDT: ${organization.phone}` : '',
        organization.email ? `Email: ${organization.email}` : '',
    ].filter(Boolean);

    return lines.length > 0 ? lines : ['Chua bo sung thong tin to chuc.'];
}

function permissionCategoryGroups() {
    const groups = new Map();
    permissionCatalog().forEach((permission) => {
        const category = permission.category || 'Khac';
        if (!groups.has(category)) {
            groups.set(category, []);
        }
        groups.get(category).push(permission);
    });
    return Array.from(groups.entries()).map(([category, permissions]) => ({ category, permissions }));
}

function permissionBadgeSet(user, limit = 6) {
    const permissionList = permissionsForUser(user);
    if (isAdminUser(user)) {
        return [renderBadge('Toan quyen he thong', 'primary')];
    }

    if (permissionList.length === 0) {
        return [renderBadge('Chua set quyen', 'secondary')];
    }

    const badges = permissionList.slice(0, limit).map((permission) => renderBadge(permission.name, 'light'));
    if (permissionList.length > limit) {
        badges.push(renderBadge(`+${permissionList.length - limit} quyen`, 'secondary'));
    }
    return badges;
}

function effectivePermissionText(user) {
    if (isAdminUser(user)) {
        return 'Toan quyen he thong.';
    }

    const permissionList = permissionsForUser(user);
    if (permissionList.length === 0) {
        return 'Chua duoc set quyen thao tac.';
    }

    return permissionList.map((permission) => permission.name).join(', ');
}

function formatPercent(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return '---';
    }

    const numeric = Number(value);
    return `${Math.round(numeric <= 1 ? numeric * 100 : numeric)}%`;
}

function formatDistance(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return '---';
    }

    return Number(value).toFixed(3);
}

function setPasswordVisibility(inputId, visible) {
    const input = document.getElementById(inputId);
    const toggleButton = document.querySelector(`[data-password-toggle="${inputId}"]`);
    if (!input || !toggleButton) {
        return;
    }

    input.type = visible ? 'text' : 'password';
    const icon = toggleButton.querySelector('i');
    if (icon) {
        icon.className = `bi bi-${visible ? 'eye-slash' : 'eye'}`;
    } else {
        toggleButton.textContent = visible ? 'An' : 'Hien';
    }
}

function showToast(message, type = 'success', title = 'Thong bao') {
    const toast = document.createElement('div');
    const toneClass = type === 'error'
        ? 'text-bg-danger'
        : type === 'warning'
            ? 'text-bg-warning'
            : 'text-bg-success';
    toast.className = `toast align-items-center border-0 ${toneClass}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <div class="fw-semibold">${escapeHtml(title)}</div>
                <div class="toast-copy">${escapeHtml(message)}</div>
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    elements.toastStack.appendChild(toast);
    const instance = window.bootstrap?.Toast.getOrCreateInstance(toast, { delay: 4000 });
    toast.addEventListener('hidden.bs.toast', () => toast.remove(), { once: true });
    instance?.show();
}

function setServerStatus(message, type = 'warning') {
    if (!elements.serverStatus) {
        return;
    }
    elements.serverStatus.textContent = message;
    elements.serverStatus.className = `badge rounded-pill fs-6 px-3 py-2 ${
        type === 'success'
            ? 'text-bg-success'
            : type === 'error'
                ? 'text-bg-danger'
                : type === 'warning'
                    ? 'text-bg-info'
                    : 'text-bg-secondary'
    }`;
}

function showAdminView(loggedIn) {
    document.body.classList.toggle('admin-authenticated', loggedIn);
    if (elements.authView) {
        elements.authView.hidden = loggedIn;
    }
    if (elements.adminView) {
        elements.adminView.hidden = !loggedIn;
    }
}

function formatDateTime(value) {
    if (!value) {
        return '---';
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '---' : date.toLocaleString('vi-VN');
}

function formatShort(value) {
    if (!value) {
        return '---';
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '---' : date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function syncMemberDepartmentListHeight() {
    if (!elements.deptList || !elements.tabViews?.members) {
        return;
    }

    const memberTab = elements.tabViews.members;
    const isMemberTabActive = state.activeTab === 'members' && memberTab.classList.contains('is-active');
    if (!isMemberTabActive || window.innerWidth <= 980) {
        elements.deptList.style.maxHeight = '';
        return;
    }

    const sidebarPanel = memberTab.querySelector('.sidebar-panel');
    const sidebarHead = sidebarPanel?.querySelector('.sidebar-head');
    const contentPanel = memberTab.querySelector('.content-panel');
    if (!sidebarPanel || !contentPanel) {
        elements.deptList.style.maxHeight = '';
        return;
    }

    const contentHeight = contentPanel.getBoundingClientRect().height;
    const headHeight = sidebarHead?.getBoundingClientRect().height || 0;
    const panelStyle = window.getComputedStyle(sidebarPanel);
    const listStyle = window.getComputedStyle(elements.deptList);
    const paddingTop = Number.parseFloat(panelStyle.paddingTop || '0') || 0;
    const paddingBottom = Number.parseFloat(panelStyle.paddingBottom || '0') || 0;
    const marginBottom = Number.parseFloat(listStyle.marginBottom || '0') || 0;
    const availableHeight = Math.max(220, Math.floor(contentHeight - headHeight - paddingTop - paddingBottom - marginBottom - 16));

    elements.deptList.style.maxHeight = `${availableHeight}px`;
}

function eventStatusLabel(status) {
    if (status === 'live') {
        return 'Dang dien ra';
    }
    if (status === 'upcoming') {
        return 'Sap dien ra';
    }
    return 'Da ket thuc';
}

function toLocalDateTimeInput(value) {
    if (!value) {
        return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function pageSizeOptionsFor(listKey) {
    return PAGE_SIZE_OPTIONS_BY_LIST[listKey] || PAGE_SIZE_OPTIONS_BY_LIST.default;
}

function pagerState(listKey) {
    if (!state.pagination[listKey]) {
        state.pagination[listKey] = {
            page: 1,
            pageSize: pageSizeOptionsFor(listKey)[0],
        };
    }

    const pageState = state.pagination[listKey];
    const allowedSizes = pageSizeOptionsFor(listKey);
    if (!allowedSizes.includes(Number(pageState.pageSize))) {
        pageState.pageSize = allowedSizes[0];
    }

    return pageState;
}

function resetPagination(listKeys) {
    const keys = Array.isArray(listKeys) ? listKeys : [listKeys];
    keys.forEach((listKey) => {
        pagerState(listKey).page = 1;
    });
}

function setPageSize(listKey, value) {
    const nextSize = Number(value);
    const pageState = pagerState(listKey);
    const allowedSizes = pageSizeOptionsFor(listKey);
    pageState.pageSize = allowedSizes.includes(nextSize) ? nextSize : allowedSizes[0];
    pageState.page = 1;
}

function setPage(listKey, value) {
    pagerState(listKey).page = Math.max(1, Number(value) || 1);
}

function paginateItems(listKey, items) {
    const pageState = pagerState(listKey);
    const totalItems = items.length;
    const pageSize = Number(pageState.pageSize) || PAGE_SIZE_OPTIONS[0];
    const totalPages = Math.max(1, Math.ceil(Math.max(totalItems, 1) / pageSize));
    const page = Math.min(Math.max(1, Number(pageState.page) || 1), totalPages);

    pageState.page = page;
    pageState.pageSize = pageSize;

    const startIndex = totalItems === 0 ? 0 : (page - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);

    return {
        items: items.slice(startIndex, endIndex),
        meta: {
            listKey,
            totalItems,
            pageSize,
            page,
            totalPages,
            start: totalItems === 0 ? 0 : startIndex + 1,
            end: endIndex,
        },
    };
}

function renderPageSizeOptions(listKey, selectedSize) {
    return pageSizeOptionsFor(listKey).map((size) => `
        <option value="${size}" ${Number(size) === Number(selectedSize) ? 'selected' : ''}>${size}</option>
    `).join('');
}

function renderCollectionToolbar(listKey, meta, title, unitLabel) {
    const summary = meta.totalItems === 0
        ? `Khong co ${unitLabel} nao phu hop.`
        : `Dang hien thi ${meta.start}-${meta.end} / ${meta.totalItems} ${unitLabel}.`;

    return `
        <div class="list-meta-bar mb-3">
            <div class="d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-3">
                <div class="list-meta-copy">
                    <strong>${escapeHtml(title)}</strong>
                    <span>${escapeHtml(summary)}</span>
                </div>
                <div class="list-meta-actions">
                    <label class="page-size-box">
                        <span>Moi trang</span>
                        <select class="form-select form-select-sm compact-select" data-page-size-select="${listKey}">
                            ${renderPageSizeOptions(listKey, meta.pageSize)}
                        </select>
                    </label>
                    <div class="pager-actions">
                        <button
                            class="btn btn-outline-secondary btn-compact"
                            type="button"
                            data-action="change-page"
                            data-list-key="${listKey}"
                            data-page="${meta.page - 1}"
                            ${meta.page <= 1 ? 'disabled' : ''}
                        >
                            Truoc
                        </button>
                        <span class="pager-status">Trang ${meta.page}/${meta.totalPages}</span>
                        <button
                            class="btn btn-outline-secondary btn-compact"
                            type="button"
                            data-action="change-page"
                            data-list-key="${listKey}"
                            data-page="${meta.page + 1}"
                            ${meta.page >= meta.totalPages ? 'disabled' : ''}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function rerenderCollection(listKey) {
    if (listKey === 'departments') {
        renderDepartments();
    } else if (listKey === 'organizations') {
        renderOrganizations();
    } else if (listKey === 'organizationTypes') {
        renderOrganizationTypes();
    } else if (listKey === 'positions') {
        renderPositions();
    } else if (listKey === 'members') {
        renderMembers();
    } else if (listKey === 'users') {
        renderUsers();
    } else if (listKey === 'roles') {
        renderRoleManager();
    } else if (listKey === 'permissionDefinitions') {
        renderPermissionCatalog();
    } else if (listKey === 'events') {
        renderEvents();
    } else if (listKey === 'eventSeats') {
        snapshotEventSeatDraft();
        renderEventSeatAssignments();
    } else if (listKey === 'checkins') {
        renderCheckinTable();
    } else if (listKey === 'feedback') {
        renderFeedbackTable();
    }
}

function openModal(modal) {
    if (!modal) {
        return;
    }
    window.bootstrap?.Modal.getOrCreateInstance(modal).show();
}

function closeModal(modal) {
    if (!modal) {
        return;
    }
    window.bootstrap?.Modal.getOrCreateInstance(modal).hide();
}

function confirmAction({
    title = 'Xac nhan thao tac',
    message = 'Thao tac nay co the anh huong den du lieu hien tai.',
    confirmLabel = 'Xac nhan',
    confirmVariant = 'danger',
} = {}) {
    if (!elements.confirmModal || !elements.confirmSubmitBtn) {
        return Promise.resolve(window.confirm(message));
    }

    if (confirmDialog.resolver) {
        confirmDialog.resolver(false);
        confirmDialog.resolver = null;
    }

    elements.confirmTitle.textContent = title;
    elements.confirmMessage.textContent = message;
    elements.confirmSubmitBtn.textContent = confirmLabel;
    elements.confirmSubmitBtn.className = `btn btn-${confirmVariant}`;

    openModal(elements.confirmModal);

    return new Promise((resolve) => {
        confirmDialog.resolver = resolve;
    });
}

function resetMemberDraftFiles() {
    clearMemberPreviewUrls();
    state.memberDraftFiles = [];
    elements.memberImages.value = '';
    renderMemberPreview();
}

function clearMemberPreviewUrls() {
    state.memberPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    state.memberPreviewUrls = [];
}

function setMemberDraftFiles(files, options = {}) {
    clearMemberPreviewUrls();
    state.memberDraftFiles = Array.isArray(files) ? files : [];
    if (!options.preserveInputValue) {
        elements.memberImages.value = '';
    }
    renderMemberPreview();
}

function appendMemberDraftFiles(files) {
    const incomingFiles = (Array.isArray(files) ? files : []).filter(Boolean);
    if (incomingFiles.length === 0) {
        return;
    }

    const uniqueFiles = [];
    const seenKeys = new Set();
    [...state.memberDraftFiles, ...incomingFiles].forEach((file) => {
        const key = [file.name, file.size, file.lastModified].join('|');
        if (seenKeys.has(key)) {
            return;
        }
        seenKeys.add(key);
        uniqueFiles.push(file);
    });

    setMemberDraftFiles(uniqueFiles);
}

function renderMemberPreview() {
    clearMemberPreviewUrls();
    if (state.memberDraftFiles.length === 0) {
        elements.memberImagePreview.innerHTML = '<div class="preview-empty">Chua co anh moi.</div>';
        return;
    }

    elements.memberImagePreview.innerHTML = state.memberDraftFiles
        .map((file, index) => {
            const url = URL.createObjectURL(file);
            state.memberPreviewUrls.push(url);
            return `
                <div class="preview-item">
                    <button class="btn btn-sm btn-danger preview-remove" type="button" data-action="remove-member-draft-image" data-index="${index}" aria-label="Xoa anh ${index + 1}">x</button>
                    <img src="${url}" alt="${escapeHtml(file.name)}">
                    <span>${index + 1}. ${escapeHtml(file.name)}</span>
                </div>
            `;
        })
        .join('');
}

function updateMemberCaptureUi() {
    const isLive = Boolean(state.memberCaptureStream);
    elements.memberCaptureVideo?.classList.toggle('is-live', isLive);
    if (elements.startMemberCaptureBtn) {
        elements.startMemberCaptureBtn.disabled = isLive;
    }
    if (elements.captureMemberPhotoBtn) {
        elements.captureMemberPhotoBtn.disabled = !isLive;
    }
    if (elements.stopMemberCaptureBtn) {
        elements.stopMemberCaptureBtn.disabled = !isLive;
    }
    if (elements.memberCaptureHint && !isLive) {
        elements.memberCaptureHint.textContent = 'Nhan "Mo camera" de chup anh truc tiep.';
    }
}

function stopMemberCapture() {
    if (state.memberCaptureStream) {
        state.memberCaptureStream.getTracks().forEach((track) => track.stop());
        state.memberCaptureStream = null;
    }

    if (elements.memberCaptureVideo) {
        elements.memberCaptureVideo.pause();
        elements.memberCaptureVideo.srcObject = null;
    }

    updateMemberCaptureUi();
}

async function startMemberCapture() {
    if (state.memberCaptureStream) {
        updateMemberCaptureUi();
        return;
    }

    if (!window.isSecureContext && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
        throw new Error('Camera tren trinh duyet chi hoat dong khi chay HTTPS hoac localhost.');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
        },
        audio: false,
    });

    state.memberCaptureStream = stream;
    elements.memberCaptureVideo.srcObject = stream;
    await elements.memberCaptureVideo.play();
    if (elements.memberCaptureHint) {
        elements.memberCaptureHint.textContent = 'Canh ro mat trong khung, sau do nhan "Chup anh".';
    }
    updateMemberCaptureUi();
}

async function captureMemberPhoto() {
    if (!state.memberCaptureStream || !elements.memberCaptureVideo || !elements.memberCaptureCanvas) {
        throw new Error('Hay mo camera truoc khi chup anh.');
    }

    const width = elements.memberCaptureVideo.videoWidth || 0;
    const height = elements.memberCaptureVideo.videoHeight || 0;
    if (!width || !height) {
        throw new Error('Camera chua san sang. Vui long thu lai sau it giay.');
    }

    elements.memberCaptureCanvas.width = width;
    elements.memberCaptureCanvas.height = height;
    const context = elements.memberCaptureCanvas.getContext('2d');
    context.drawImage(elements.memberCaptureVideo, 0, 0, width, height);

    const blob = await new Promise((resolve, reject) => {
        elements.memberCaptureCanvas.toBlob((result) => {
            if (result) {
                resolve(result);
                return;
            }
            reject(new Error('Khong the tao anh chup tu camera.'));
        }, 'image/jpeg', 0.92);
    });

    state.memberCaptureSequence += 1;
    const timestamp = Date.now();
    const file = new File([blob], `member-capture-${timestamp}-${state.memberCaptureSequence}.jpg`, {
        type: 'image/jpeg',
        lastModified: timestamp,
    });
    appendMemberDraftFiles([file]);
    if (elements.memberCaptureHint) {
        elements.memberCaptureHint.textContent = 'Da them anh chup vao danh sach. Co the chup them neu can.';
    }
    showToast('Da them anh chup vao danh sach anh goc.', 'success');
}

function renderEventAssetList(target, items = [], emptyMessage = '') {
    if (!target) {
        return;
    }

    if (!Array.isArray(items) || items.length === 0) {
        target.innerHTML = emptyMessage ? `<div class="preview-empty">${escapeHtml(emptyMessage)}</div>` : '';
        return;
    }

    target.innerHTML = items.join('');
}

function renderPendingEventDocuments() {
    const files = Array.from(elements.eventDocuments?.files || []);
    renderEventAssetList(
        elements.eventDocumentsPending,
        files.map((file, index) => `
            <div class="doc-chip doc-chip-pending">
                <span>${index + 1}. ${escapeHtml(file.name)}</span>
                <span class="small text-secondary-emphasis">${escapeHtml((file.size / 1024 / 1024).toFixed(2))} MB</span>
            </div>
        `),
        ''
    );
}

function renderCurrentEventAssets(detail = null) {
    const eventDetail = detail || state.currentEventDetail || null;
    const venueItems = [];
    const welcomeItems = [];

    if (eventDetail?.venueImagePath) {
        venueItems.push(`<a class="doc-chip" href="${window.FaceAPI.assetUrl(eventDetail.venueImagePath)}" target="_blank">Xem anh hoi truong hien tai</a>`);
    }
    if (elements.eventVenueImage?.files?.[0]) {
        venueItems.push(`<div class="doc-chip doc-chip-pending"><span>Moi chon: ${escapeHtml(elements.eventVenueImage.files[0].name)}</span></div>`);
    }

    if (eventDetail?.welcomeFramePath) {
        welcomeItems.push(`<a class="doc-chip" href="${window.FaceAPI.assetUrl(eventDetail.welcomeFramePath)}" target="_blank">Xem khung chao mung hien tai</a>`);
    }
    if (elements.eventWelcomeFrame?.files?.[0]) {
        welcomeItems.push(`<div class="doc-chip doc-chip-pending"><span>Moi chon: ${escapeHtml(elements.eventWelcomeFrame.files[0].name)}</span></div>`);
    }

    renderEventAssetList(
        elements.eventVenueImageCurrent,
        venueItems,
        ''
    );
    renderEventAssetList(
        elements.eventWelcomeFrameCurrent,
        welcomeItems,
        ''
    );
}

function departmentOptions(selectedId = '') {
    const departments = state.bootstrap?.referenceData?.departments || [];
    return departments
        .filter((item) => item.isActive || Number(item.id) === Number(selectedId))
        .map((item) => `
            <option value="${item.id}" ${Number(item.id) === Number(selectedId) ? 'selected' : ''}>
                ${escapeHtml(item.typeName ? `${item.name} (${item.typeName})` : item.name)}
            </option>
        `)
        .join('');
}

function userRoleOptions(selectedCode = '') {
    const roles = state.bootstrap?.referenceData?.roles || [];
    return roles
        .map((item) => `
            <option value="${item.code}" ${item.code === selectedCode ? 'selected' : ''}>
                ${escapeHtml(item.name)}
            </option>
        `)
        .join('');
}

function syncUserRoleState() {
    if (!elements.userRole || !elements.userDepartment) {
        return;
    }

    const isSelf = Number(elements.userId?.value || 0) === Number(state.currentUser?.id || 0);
    const isAdminRole = normalizePermissionCode(elements.userRole.value) === 'ADMIN';

    elements.userDepartment.disabled = isSelf || isAdminRole;
    if (isAdminRole) {
        elements.userDepartment.value = '';
    }
}

function selectedRolePermissionCodes() {
    if (!elements.rolePermissionGroups) {
        return [];
    }

    return normalizePermissionCodes(
        Array.from(elements.rolePermissionGroups.querySelectorAll('input[type="checkbox"]:checked'))
            .map((input) => input.value)
    );
}

function updateRolePermissionEditorState() {
    if (!elements.rolePermissionGroups || !elements.rolePermissionCount || !elements.rolePermissionHelp) {
        return;
    }

    const totalPermissions = permissionCatalog().length;
    const isAdminRole = normalizePermissionCode(elements.roleCode?.value) === 'ADMIN';
    const checkboxes = Array.from(elements.rolePermissionGroups.querySelectorAll('input[type="checkbox"]'));

    if (isAdminRole) {
        const currentSelection = selectedRolePermissionCodes();
        if (currentSelection.length > 0) {
            elements.rolePermissionGroups.dataset.selection = JSON.stringify(currentSelection);
        }

        checkboxes.forEach((input) => {
            input.checked = true;
            input.disabled = true;
        });
    } else {
        const savedSelection = normalizePermissionCodes(JSON.parse(elements.rolePermissionGroups.dataset.selection || '[]'));
        checkboxes.forEach((input) => {
            input.checked = savedSelection.includes(normalizePermissionCode(input.value));
            input.disabled = false;
        });
    }

    const selectedCount = isAdminRole ? totalPermissions : selectedRolePermissionCodes().length;
    elements.rolePermissionCount.textContent = isAdminRole
        ? 'Toan quyen he thong'
        : `${selectedCount}/${totalPermissions} permission`;
    elements.rolePermissionHelp.textContent = isAdminRole
        ? 'Role ADMIN se tu dong co toan bo permission, khong can tick tay.'
        : 'Chon nhung permission role nay duoc phep thuc hien.';
    elements.rolePermissionGroups.classList.toggle('is-admin-mode', isAdminRole);
}

function renderRolePermissionGroups(selectedCodes = []) {
    if (!elements.rolePermissionGroups) {
        return;
    }

    const normalizedSelection = normalizePermissionCodes(selectedCodes);
    elements.rolePermissionGroups.dataset.selection = JSON.stringify(normalizedSelection);
    elements.rolePermissionGroups.innerHTML = permissionCategoryGroups().map((group) => `
        <section class="permission-group-card">
            <header>
                <strong>${escapeHtml(group.category)}</strong>
                <span>${group.permissions.length} permission</span>
            </header>
            <div class="permission-option-list">
                ${group.permissions.map((permission) => `
                    <label class="permission-option form-check">
                        <input
                            class="form-check-input"
                            type="checkbox"
                            value="${escapeHtml(permission.code)}"
                            ${normalizedSelection.includes(normalizePermissionCode(permission.code)) ? 'checked' : ''}
                        >
                        <span class="form-check-label">
                            <strong>${escapeHtml(permission.name)}</strong>
                            <small>${escapeHtml(permission.description || permission.code)}</small>
                        </span>
                    </label>
                `).join('')}
            </div>
        </section>
    `).join('') || '<div class="empty-state">Chua co permission nao.</div>';

    updateRolePermissionEditorState();
}

function setBootstrap(data) {
    state.bootstrap = data;
    state.currentUser = data.currentUser;
    const capabilities = capabilitiesFor(state.currentUser);
    const availableDepartments = data.referenceData?.departments || [];
    const availableDepartmentIds = new Set(availableDepartments.map((item) => Number(item.id)));

    if (state.activeTab === 'departments') {
        state.activeTab = 'catalog';
        state.catalogView = 'departments';
    } else if (state.activeTab === 'organizations') {
        state.activeTab = 'catalog';
        state.catalogView = 'organizations';
    } else if (state.activeTab === 'organizationTypes') {
        state.activeTab = 'catalog';
        state.catalogView = 'organizationTypes';
    } else if (state.activeTab === 'positions') {
        state.activeTab = 'catalog';
        state.catalogView = 'positions';
    }

    if (!capabilities.isAdmin) {
        state.currentDept = state.currentUser.departmentId || 'all';
        state.filters.checkinDeptId = capabilities.canViewCheckins ? String(state.currentUser.departmentId || '') : '';
        if (!capabilities.canViewMembers && state.activeTab === 'members') {
            state.activeTab = firstVisibleTab();
        }
    } else {
        if (state.currentDept !== 'all' && !availableDepartmentIds.has(Number(state.currentDept))) {
            state.currentDept = 'all';
        }
        if (state.filters.checkinDeptId && !availableDepartmentIds.has(Number(state.filters.checkinDeptId))) {
            state.filters.checkinDeptId = '';
        }
    }

    setTabVisibility('catalog', capabilities.canManageDepartments || capabilities.canManageOrganizations || capabilities.canManageOrganizationTypes || capabilities.canManagePositions);
    setTabVisibility('members', capabilities.canViewMembers);
    setTabVisibility('permissions', capabilities.canManagePermissions);
    setTabVisibility('users', capabilities.canViewUsers);
    setTabVisibility('events', capabilities.canViewEvents);
    setTabVisibility('checkins', capabilities.canViewCheckins || capabilities.canViewFeedback);

    if (!capabilities.canManageDepartments && state.catalogView === 'departments') {
        state.catalogView = capabilities.canManageOrganizations
            ? 'organizations'
            : capabilities.canManageOrganizationTypes
                ? 'organizationTypes'
                : 'positions';
    } else if (!capabilities.canManageOrganizations && state.catalogView === 'organizations') {
        state.catalogView = capabilities.canManageDepartments
            ? 'departments'
            : capabilities.canManageOrganizationTypes
                ? 'organizationTypes'
                : 'positions';
    } else if (!capabilities.canManageOrganizationTypes && state.catalogView === 'organizationTypes') {
        state.catalogView = capabilities.canManageDepartments
            ? 'departments'
            : capabilities.canManageOrganizations
                ? 'organizations'
                : 'positions';
    } else if (!capabilities.canManagePositions && state.catalogView === 'positions') {
        state.catalogView = capabilities.canManageDepartments
            ? 'departments'
            : capabilities.canManageOrganizations
                ? 'organizations'
                : 'organizationTypes';
    }

    if (elements.catalogDepartmentViewBtn) {
        elements.catalogDepartmentViewBtn.hidden = !capabilities.canManageDepartments;
    }
    if (elements.catalogOrganizationViewBtn) {
        elements.catalogOrganizationViewBtn.hidden = !capabilities.canManageOrganizations;
    }
    if (elements.catalogOrganizationTypeViewBtn) {
        elements.catalogOrganizationTypeViewBtn.hidden = !capabilities.canManageOrganizationTypes;
    }
    if (elements.catalogPositionViewBtn) {
        elements.catalogPositionViewBtn.hidden = !capabilities.canManagePositions;
    }
    elements.addDeptBtn.hidden = !capabilities.canManageDepartments;
    if (elements.addOrganizationBtn) {
        elements.addOrganizationBtn.hidden = !capabilities.canManageOrganizations;
    }
    if (elements.addOrganizationTypeBtn) {
        elements.addOrganizationTypeBtn.hidden = !capabilities.canManageOrganizationTypes;
    }
    if (elements.addPositionBtn) {
        elements.addPositionBtn.hidden = !capabilities.canManagePositions;
    }
    elements.addMemberBtn.hidden = !capabilities.canCreateMembers;
    elements.permissionOpenUsersBtn.hidden = !capabilities.canViewUsers;
    elements.addRoleBtn.hidden = !capabilities.canManagePermissions;
    elements.addPermissionBtn.hidden = !capabilities.canManagePermissions;
    elements.addUserBtn.hidden = !capabilities.canCreateUsers;
    elements.addEventBtn.hidden = !capabilities.canManageEvents;
    elements.systemSettingsCard.hidden = !capabilities.canManageSettings;
    elements.userSummary.textContent = `${state.currentUser.fullName} | ${state.currentUser.roleName}${state.currentUser.departmentName ? ` | ${state.currentUser.departmentName}` : ''}`;

    const activeButton = elements.tabButtons.find((button) => button.dataset.tab === state.activeTab && !button.hidden);
    if (!activeButton) {
        state.activeTab = firstVisibleTab();
    }

    renderAll();
}

function renderAll() {
    renderMetrics();
    renderPermissionSummary();
    renderSystemSettings();
    renderCatalogOverview();
    renderDepartments();
    renderOrganizations();
    renderOrganizationTypes();
    renderPositions();
    switchCatalogView(state.catalogView);
    renderMembers();
    renderPermissions();
    renderUsers();
    renderEvents();
    renderCheckinFilters();
    renderCheckinTable();
    renderFeedbackTable();
    switchTab(state.activeTab);
}

function renderMetrics() {
    const dashboard = state.bootstrap?.dashboard || {};
    elements.metricDepartments.textContent = `${dashboard.totalDepartments || 0}`;
    elements.metricUsers.textContent = `${dashboard.totalUsers || 0}`;
    elements.metricMembers.textContent = `${dashboard.totalMembers || 0}`;
    elements.metricEvents.textContent = `${dashboard.totalEvents || 0}`;
    elements.metricCheckins.textContent = `${dashboard.totalCheckins || 0}`;
    elements.metricFeedback.textContent = `${dashboard.totalFeedback || 0}`;
}

function renderSystemSettings() {
    const settings = state.bootstrap?.settings || {};
    if (elements.cleanupAfterHours) {
        elements.cleanupAfterHours.value = settings.cleanupAfterHours || 96;
    }
}

function renderPermissionSummary() {
    if (!elements.permissionSummary || !elements.permissionSummaryMeta) {
        return;
    }

    const capabilities = capabilitiesFor(state.currentUser);
    const isAdmin = capabilities.isAdmin;
    const departmentName = state.currentUser?.departmentName || 'Toan he thong';
    const summary = isAdmin
        ? 'Admin dang o che do toan quyen. Moi quyen thao tac duoc cap mac dinh tren toan he thong.'
        : permissionsForUser(state.currentUser).length > 0
            ? `Tai khoan hien tai duoc thao tac trong ${departmentName} voi cac quyen da duoc set ben duoi.`
            : `Tai khoan hien tai thuoc ${departmentName} nhung chua duoc set quyen thao tac nao.`;

    const chips = isAdmin
        ? [
            renderBadge('Toan bo khoa/phong', 'primary'),
            renderBadge('Toan bo quyen', 'info'),
            renderBadge('Khong can set rieng', 'secondary'),
        ]
        : [
            renderBadge(departmentName, 'info'),
            ...permissionBadgeSet(state.currentUser, 5),
        ];

    elements.permissionSummary.textContent = summary;
    elements.permissionSummaryMeta.innerHTML = chips.join('');
}

function departmentMemberCounts() {
    const departments = state.bootstrap?.referenceData?.departments || [];
    const members = state.bootstrap?.members || [];
    const counts = new Map();
    members.forEach((member) => {
        counts.set(member.departmentId, (counts.get(member.departmentId) || 0) + 1);
    });

    return {
        departments,
        members,
        counts,
    };
}

function renderDepartmentFilters() {
    const { departments, members, counts } = departmentMemberCounts();

    const cards = [
        `
            <article class="dept-card ${state.currentDept === 'all' ? 'is-active' : ''}" data-dept-filter-id="all">
                <div class="dept-card-top">
                    <div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <strong>Tat ca don vi</strong>
                            ${renderBadge('Tong hop', 'primary')}
                        </div>
                        <span>${members.length} thanh vien trong pham vi hien tai</span>
                    </div>
                </div>
            </article>
        `,
        ...departments.map((department) => `
            <article class="dept-card ${Number(state.currentDept) === Number(department.id) ? 'is-active' : ''}" data-dept-filter-id="${department.id}">
                <div class="dept-card-top">
                    <div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <strong>${escapeHtml(department.name)}</strong>
                            ${department.typeName ? renderBadge(department.typeName, 'light') : ''}
                            ${renderStatusBadge(department.isActive)}
                        </div>
                        <span>${counts.get(department.id) || 0} thanh vien</span>
                    </div>
                </div>
                <div class="dept-info-list">
                    ${departmentInfoLines(department).slice(0, 2).map((line) => `<span>${escapeHtml(line)}</span>`).join('')}
                </div>
                <span>${escapeHtml(department.description || 'Khong co mo ta')}</span>
            </article>
        `),
    ];

    elements.deptList.innerHTML = cards.join('');
}

function renderDepartmentManagement() {
    if (!elements.departmentManageList) {
        return;
    }

    if (!capabilitiesFor(state.currentUser).canManageDepartments) {
        elements.departmentManageList.innerHTML = '';
        return;
    }

    const { departments, counts } = departmentMemberCounts();
    const { items: pagedDepartments, meta } = paginateItems('departments', departments);
    if (departments.length === 0) {
        elements.departmentManageList.innerHTML = `
            ${renderCollectionToolbar('departments', meta, 'Danh muc don vi', 'don vi')}
            <div class="empty-state">Chua co don vi nao.</div>
        `;
        return;
    }

    elements.departmentManageList.innerHTML = `
        ${renderCollectionToolbar('departments', meta, 'Danh muc don vi', 'don vi')}
        ${pagedDepartments.map((department) => `
        <article class="dept-card dept-manage-card">
            <div class="dept-card-top">
                <div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <strong>${escapeHtml(department.name)}</strong>
                        ${department.typeName ? renderBadge(department.typeName, 'light') : ''}
                        ${renderStatusBadge(department.isActive)}
                    </div>
                    <span>${counts.get(department.id) || 0} thanh vien trong pham vi hien tai</span>
                </div>
                <div class="dept-actions">
                    ${renderActionButton('view-dept-members', department.id, 'Xem thanh vien', 'people', 'outline-primary')}
                    ${renderActionButton('toggle-dept', department.id, department.isActive ? 'Khoa' : 'Mo', department.isActive ? 'pause-circle' : 'play-circle', department.isActive ? 'outline-warning' : 'outline-success', `data-active="${department.isActive ? '1' : '0'}"`)}
                    ${renderActionButton('edit-dept', department.id, 'Sua', 'pencil-square')}
                    ${renderActionButton('delete-dept', department.id, 'Xoa', 'trash', 'outline-danger')}
                </div>
            </div>
            <div class="dept-manage-meta">
                ${renderBadge(`ID ${department.id}`, 'secondary')}
                ${renderBadge(`${counts.get(department.id) || 0} thanh vien`, 'info')}
                ${department.parentDepartmentName ? renderBadge(`Cha: ${department.parentDepartmentName}`, 'light') : ''}
            </div>
            <div class="dept-info-list">
                ${departmentInfoLines(department).map((line) => `<span>${escapeHtml(line)}</span>`).join('')}
            </div>
            <span>${escapeHtml(department.description || 'Khong co mo ta')}</span>
        </article>
    `).join('')}
    `;
}

function renderDepartments() {
    renderDepartmentFilters();
    renderDepartmentManagement();
    window.requestAnimationFrame(syncMemberDepartmentListHeight);
}

function renderCatalogOverview() {
    if (!elements.catalogViewTitle || !elements.catalogViewDescription || !elements.catalogViewMeta) {
        return;
    }

    const departments = state.bootstrap?.referenceData?.departments || [];
    const organizations = organizationCatalog();
    const organizationTypes = organizationTypeCatalog();
    const positions = positionCatalog();

    const catalogMap = {
        departments: {
            title: 'Quan ly don vi he thong',
            description: 'Theo doi danh muc khoa/phong, cau truc cha-con va thong tin lien he trong cung mot khu quan tri.',
            meta: [
                renderBadge(`${departments.length} don vi`, 'primary'),
                renderBadge(`${departments.filter((item) => item.isActive).length} dang hoat dong`, 'success'),
                renderBadge(`${organizations.filter((item) => item.linkedDepartmentCount > 0).length} to chuc da lien ket`, 'info'),
            ],
        },
        organizations: {
            title: 'Quan ly to chuc',
            description: 'Quan ly danh muc to chuc theo file SQL goc, gom to chuc cha-con, loai to chuc va lien ket su kien tai khoan cu.',
            meta: [
                renderBadge(`${organizations.length} to chuc`, 'primary'),
                renderBadge(`${organizations.filter((item) => item.isActive).length} dang hoat dong`, 'success'),
                renderBadge(`${organizations.reduce((total, item) => total + Number(item.eventCount || 0), 0)} lien ket su kien`, 'info'),
            ],
        },
        organizationTypes: {
            title: 'Quan ly loai to chuc',
            description: 'Quan ly danh muc loai to chuc dung chung cho bang Organization va bo loc loai trong form don vi he thong.',
            meta: [
                renderBadge(`${organizationTypes.length} loai to chuc`, 'primary'),
                renderBadge(`${organizationTypes.filter((item) => item.isActive).length} dang hoat dong`, 'success'),
                renderBadge(`${organizations.filter((item) => item.typeId).length} to chuc da gan loai`, 'info'),
            ],
        },
        positions: {
            title: 'Quan ly chuc vu',
            description: 'Danh muc chuc vu duoc dung khi them thanh vien, loc du lieu va dong bo thong tin hoi nghi.',
            meta: [
                renderBadge(`${positions.length} chuc vu`, 'primary'),
                renderBadge(`${positions.filter((item) => item.isActive).length} dang hoat dong`, 'success'),
                renderBadge(`${positions.reduce((total, item) => total + Number(item.memberCount || 0), 0)} luot gan`, 'info'),
            ],
        },
    };

    const config = catalogMap[state.catalogView] || catalogMap.departments;
    elements.catalogViewTitle.textContent = config.title;
    elements.catalogViewDescription.textContent = config.description;
    elements.catalogViewMeta.innerHTML = config.meta.join('');
}

function filteredOrganizations() {
    const keyword = String(elements.organizationSearch?.value || '').trim().toLowerCase();
    return organizationCatalog().filter((organization) => {
        if (!keyword) {
            return true;
        }

        return String(organization.name || '').toLowerCase().includes(keyword)
            || String(organization.typeName || '').toLowerCase().includes(keyword)
            || String(organization.parentOrganizationName || '').toLowerCase().includes(keyword)
            || String(organization.address || '').toLowerCase().includes(keyword)
            || String(organization.email || '').toLowerCase().includes(keyword)
            || String(organization.phone || '').toLowerCase().includes(keyword);
    });
}

function renderOrganizations() {
    if (!elements.organizationList) {
        return;
    }

    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canManageOrganizations) {
        elements.organizationList.innerHTML = '<div class="empty-state">Chi admin moi co quyen quan ly to chuc.</div>';
        return;
    }

    const allOrganizations = filteredOrganizations();
    const { items: organizations, meta } = paginateItems('organizations', allOrganizations);
    if (allOrganizations.length === 0) {
        elements.organizationList.innerHTML = `
            ${renderCollectionToolbar('organizations', meta, 'Danh muc to chuc', 'to chuc')}
            <div class="empty-state">Chua co to chuc nao phu hop bo loc.</div>
        `;
        return;
    }

    elements.organizationList.innerHTML = `
        ${renderCollectionToolbar('organizations', meta, 'Danh muc to chuc', 'to chuc')}
        ${organizations.map((organization) => `
            <article class="dept-card dept-manage-card">
                <div class="dept-card-top">
                    <div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <strong>${escapeHtml(organization.name)}</strong>
                            ${organization.typeName ? renderBadge(organization.typeName, 'light') : ''}
                            ${renderStatusBadge(organization.isActive)}
                        </div>
                        <span>${organization.eventCount || 0} lien ket su kien cu | ${organization.userCount || 0} tai khoan cu</span>
                    </div>
                    <div class="dept-actions">
                        ${renderActionButton('toggle-organization', organization.id, organization.isActive ? 'Khoa' : 'Mo', organization.isActive ? 'pause-circle' : 'play-circle', organization.isActive ? 'outline-warning' : 'outline-success', `data-active="${organization.isActive ? '1' : '0'}"`)}
                        ${renderActionButton('edit-organization', organization.id, 'Sua', 'pencil-square')}
                        ${renderActionButton('delete-organization', organization.id, 'Xoa', 'trash', 'outline-danger')}
                    </div>
                </div>
                <div class="dept-manage-meta">
                    ${renderBadge(`ID ${organization.id}`, 'secondary')}
                    ${renderBadge(`${organization.linkedDepartmentCount || 0} don vi lien ket`, 'info')}
                    ${organization.parentOrganizationName ? renderBadge(`Cha: ${organization.parentOrganizationName}`, 'light') : ''}
                    ${organization.childCount ? renderBadge(`${organization.childCount} to chuc con`, 'secondary') : ''}
                </div>
                <div class="dept-info-list">
                    ${organizationInfoLines(organization).map((line) => `<span>${escapeHtml(line)}</span>`).join('')}
                </div>
            </article>
        `).join('')}
    `;
}

function filteredOrganizationTypes() {
    const keyword = String(elements.organizationTypeSearch?.value || '').trim().toLowerCase();
    return organizationTypeCatalog().filter((organizationType) => {
        if (!keyword) {
            return true;
        }

        return String(organizationType.name || '').toLowerCase().includes(keyword)
            || String(organizationType.description || '').toLowerCase().includes(keyword);
    });
}

function renderOrganizationTypes() {
    if (!elements.organizationTypeList) {
        return;
    }

    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canManageOrganizationTypes) {
        elements.organizationTypeList.innerHTML = '<div class="empty-state">Chi admin moi co quyen quan ly loai to chuc.</div>';
        return;
    }

    const allOrganizationTypes = filteredOrganizationTypes();
    const { items: organizationTypes, meta } = paginateItems('organizationTypes', allOrganizationTypes);
    if (allOrganizationTypes.length === 0) {
        elements.organizationTypeList.innerHTML = `
            ${renderCollectionToolbar('organizationTypes', meta, 'Danh muc loai to chuc', 'loai to chuc')}
            <div class="empty-state">Chua co loai to chuc nao phu hop bo loc.</div>
        `;
        return;
    }

    elements.organizationTypeList.innerHTML = `
        ${renderCollectionToolbar('organizationTypes', meta, 'Danh muc loai to chuc', 'loai to chuc')}
        ${organizationTypes.map((organizationType) => `
            <article class="position-card panel">
                <div class="position-card-top">
                    <div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <strong>${escapeHtml(organizationType.name)}</strong>
                            ${renderStatusBadge(organizationType.isActive)}
                            ${renderBadge(`${organizationType.departmentCount || 0} don vi`, 'info')}
                            ${renderBadge(`${organizationType.organizationCount || 0} to chuc`, 'secondary')}
                        </div>
                        <span>${escapeHtml(organizationType.description || 'Dung cho bang Organization va dropdown loai trong he thong.')}</span>
                    </div>
                    <div class="dept-actions">
                        ${renderActionButton('toggle-organization-type', organizationType.id, organizationType.isActive ? 'Khoa' : 'Mo', organizationType.isActive ? 'pause-circle' : 'play-circle', organizationType.isActive ? 'outline-warning' : 'outline-success', `data-active="${organizationType.isActive ? '1' : '0'}"`)}
                        ${renderActionButton('edit-organization-type', organizationType.id, 'Sua', 'pencil-square')}
                        ${renderActionButton('delete-organization-type', organizationType.id, 'Xoa', 'trash', 'outline-danger')}
                    </div>
                </div>
                <div class="dept-manage-meta">
                    ${renderBadge(`ID ${organizationType.id}`, 'secondary')}
                    ${renderBadge(`Cap nhat ${formatShort(organizationType.updatedAt || organizationType.createdAt)}`, 'light')}
                </div>
            </article>
        `).join('')}
    `;
}

function filteredPositions() {
    const keyword = String(elements.positionSearch?.value || '').trim().toLowerCase();
    return positionCatalog().filter((position) => {
        if (!keyword) {
            return true;
        }

        return String(position.name || '').toLowerCase().includes(keyword)
            || String(position.description || '').toLowerCase().includes(keyword);
    });
}

function renderPositions() {
    if (!elements.positionList) {
        return;
    }

    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canManagePositions) {
        elements.positionList.innerHTML = '<div class="empty-state">Chi admin moi co quyen quan ly danh muc chuc vu.</div>';
        return;
    }

    const allPositions = filteredPositions();
    const { items: positions, meta } = paginateItems('positions', allPositions);
    if (allPositions.length === 0) {
        elements.positionList.innerHTML = `
            ${renderCollectionToolbar('positions', meta, 'Danh muc chuc vu', 'chuc vu')}
            <div class="empty-state">Chua co chuc vu nao phu hop bo loc.</div>
        `;
        return;
    }

    elements.positionList.innerHTML = `
        ${renderCollectionToolbar('positions', meta, 'Danh muc chuc vu', 'chuc vu')}
        ${positions.map((position) => `
            <article class="position-card panel">
                <div class="position-card-top">
                    <div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <strong>${escapeHtml(position.name)}</strong>
                            ${renderStatusBadge(position.isActive)}
                            ${renderBadge(`${position.memberCount || 0} thanh vien`, 'info')}
                        </div>
                        <span>${escapeHtml(position.description || 'Dung cho form thanh vien va thong tin hoi nghi.')}</span>
                    </div>
                    <div class="dept-actions">
                        ${renderActionButton('toggle-position', position.id, position.isActive ? 'Khoa' : 'Mo', position.isActive ? 'pause-circle' : 'play-circle', position.isActive ? 'outline-warning' : 'outline-success', `data-active="${position.isActive ? '1' : '0'}"`)}
                        ${renderActionButton('edit-position', position.id, 'Sua', 'pencil-square')}
                        ${renderActionButton('delete-position', position.id, 'Xoa', 'trash', 'outline-danger')}
                    </div>
                </div>
                <div class="dept-manage-meta">
                    ${renderBadge(`ID ${position.id}`, 'secondary')}
                    ${renderBadge(`Cap nhat ${formatShort(position.updatedAt || position.createdAt)}`, 'light')}
                </div>
            </article>
        `).join('')}
    `;
}

function switchCatalogView(viewKey) {
    const allowedViews = ['departments', 'organizations', 'organizationTypes', 'positions'];
    state.catalogView = allowedViews.includes(viewKey) ? viewKey : 'departments';
    const isDepartmentView = state.catalogView === 'departments';
    const isOrganizationView = state.catalogView === 'organizations';
    const isOrganizationTypeView = state.catalogView === 'organizationTypes';
    const isPositionView = state.catalogView === 'positions';

    elements.catalogDepartmentViewBtn?.classList.toggle('active', isDepartmentView);
    elements.catalogDepartmentViewBtn?.classList.toggle('is-active', isDepartmentView);
    elements.catalogOrganizationViewBtn?.classList.toggle('active', isOrganizationView);
    elements.catalogOrganizationViewBtn?.classList.toggle('is-active', isOrganizationView);
    elements.catalogOrganizationTypeViewBtn?.classList.toggle('active', isOrganizationTypeView);
    elements.catalogOrganizationTypeViewBtn?.classList.toggle('is-active', isOrganizationTypeView);
    elements.catalogPositionViewBtn?.classList.toggle('active', isPositionView);
    elements.catalogPositionViewBtn?.classList.toggle('is-active', isPositionView);
    elements.catalogDepartmentView?.classList.toggle('is-active', isDepartmentView);
    elements.catalogOrganizationView?.classList.toggle('is-active', isOrganizationView);
    elements.catalogOrganizationTypeView?.classList.toggle('is-active', isOrganizationTypeView);
    elements.catalogPositionView?.classList.toggle('is-active', isPositionView);
    renderCatalogOverview();
}

function filteredMembers() {
    const members = state.bootstrap?.members || [];
    const keyword = String(elements.memberSearch.value || '').trim().toLowerCase();
    return members.filter((member) => {
        const matchesDept = state.currentDept === 'all' || Number(member.departmentId) === Number(state.currentDept);
        const matchesKeyword =
            !keyword ||
            member.fullName.toLowerCase().includes(keyword) ||
            String(member.code || '').toLowerCase().includes(keyword);
        return matchesDept && matchesKeyword;
    });
}

function renderMembers() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canViewMembers) {
        elements.memberTabTitle.textContent = 'Danh sach thanh vien';
        elements.memberHint.textContent = 'Tai khoan nay chua duoc cap quyen xem thanh vien.';
        elements.memberList.innerHTML = '<div class="empty-state">Ban chua duoc cap quyen xem danh sach thanh vien.</div>';
        window.requestAnimationFrame(syncMemberDepartmentListHeight);
        return;
    }

    const allMembers = filteredMembers();
    const { items: members, meta } = paginateItems('members', allMembers);
    const deptName = state.currentDept === 'all'
        ? 'Tat ca thanh vien'
        : (state.bootstrap?.referenceData?.departments || []).find((item) => Number(item.id) === Number(state.currentDept))?.name || 'Danh sach thanh vien';
    elements.memberTabTitle.textContent = deptName;
    elements.memberHint.textContent = allMembers.length === 0
        ? 'Quan ly anh goc, hinh phu moi nhat va descriptor khuon mat cho tung thanh vien.'
        : `Dang hien thi ${meta.start}-${meta.end} / ${meta.totalItems} thanh vien trong danh sach hien tai.`;

    if (allMembers.length === 0) {
        elements.memberList.innerHTML = `
            ${renderCollectionToolbar('members', meta, deptName, 'thanh vien')}
            <div class="empty-state">Chua co thanh vien nao phu hop bo loc.</div>
        `;
        window.requestAnimationFrame(syncMemberDepartmentListHeight);
        return;
    }

    elements.memberList.innerHTML = `
        ${renderCollectionToolbar('members', meta, deptName, 'thanh vien')}
        ${members.map((member) => `
            <article class="employee-card card border-0 shadow-sm">
                <div class="employee-top">
                    <div>
                        <h3>${escapeHtml(member.fullName)}</h3>
                        <div class="employee-meta">
                            ${member.code ? renderBadge(member.code, 'dark') : ''}
                            ${renderBadge(member.departmentName || 'Khong ro phong', 'primary')}
                            ${renderStatusBadge(member.isActive)}
                            ${renderBadge(`${member.faceCount || 0} mau AI`, 'info')}
                        </div>
                    </div>
                    <div class="employee-actions">
                        ${capabilities.canEditMembers ? renderActionButton('edit-member', member.id, 'Sua', 'pencil-square') : ''}
                        ${capabilities.canActivateMembers
                            ? renderActionButton('toggle-member', member.id, member.isActive ? 'Khoa' : 'Mo khoa', member.isActive ? 'pause-circle' : 'play-circle', member.isActive ? 'outline-warning' : 'outline-success', `data-active="${member.isActive ? '1' : '0'}"`)
                            : ''}
                        ${capabilities.canDeleteMembers ? renderActionButton('delete-member', member.id, 'Xoa', 'trash', 'outline-danger') : ''}
                    </div>
                </div>
                <div class="member-card-grid">
                    <div class="thumb-card">
                        <strong>Anh goc</strong>
                        ${member.originalImagePath ? `<img src="${window.FaceAPI.assetUrl(member.originalImagePath)}" alt="Anh goc">` : '<div class="empty-thumb">Chua co</div>'}
                    </div>
                    <div class="thumb-card">
                        <strong>Hinh phu moi nhat</strong>
                        ${member.latestCheckinImagePath ? `<img src="${window.FaceAPI.assetUrl(member.latestCheckinImagePath)}" alt="Anh checkin">` : '<div class="empty-thumb">Chua co</div>'}
                    </div>
                    <div class="member-info">
                        <div><strong>Chuc vu:</strong> ${escapeHtml(member.positionName || '---')}</div>
                        <div><strong>Email:</strong> ${escapeHtml(member.email || '---')}</div>
                        <div><strong>Dien thoai:</strong> ${escapeHtml(member.phone || '---')}</div>
                        <div><strong>Cap nhat:</strong> ${formatShort(member.updatedAt || member.createdAt)}</div>
                    </div>
                </div>
            </article>
        `).join('')}
    `;
    window.requestAnimationFrame(syncMemberDepartmentListHeight);
}

function permissionSummaryCards() {
    const roles = state.bootstrap?.referenceData?.roles || [];
    const permissions = state.bootstrap?.referenceData?.permissions || [];
    const systemRoles = roles.filter((role) => role.isSystem).length;
    const customRoles = roles.filter((role) => !role.isSystem).length;
    const rolesWithPermissions = roles.filter((role) => isAdminUser(role) || (role.permissionCodes || []).length > 0).length;
    const orphanPermissions = permissions.filter((permission) => Number(permission.roleCount || 0) === 0).length;

    return [
        { label: 'Tong role', value: roles.length },
        { label: 'Role he thong', value: systemRoles },
        { label: 'Role tuy chinh', value: customRoles },
        { label: 'Role da set quyen', value: rolesWithPermissions },
        { label: 'Tong permission', value: permissions.length },
        { label: 'Permission chua duoc gan', value: orphanPermissions },
    ];
}

function filteredRoles() {
    const roles = state.bootstrap?.referenceData?.roles || [];
    const keyword = String(elements.roleSearch?.value || '').trim().toLowerCase();
    return roles.filter((role) => {
        if (!keyword) {
            return true;
        }

        return String(role.name || '').toLowerCase().includes(keyword)
            || String(role.code || '').toLowerCase().includes(keyword)
            || String(role.description || '').toLowerCase().includes(keyword);
    });
}

function filteredPermissionDefinitions() {
    const permissions = state.bootstrap?.referenceData?.permissions || [];
    const keyword = String(elements.permissionDefinitionSearch?.value || '').trim().toLowerCase();
    return permissions.filter((permission) => {
        if (!keyword) {
            return true;
        }

        return String(permission.name || '').toLowerCase().includes(keyword)
            || String(permission.code || '').toLowerCase().includes(keyword)
            || String(permission.category || '').toLowerCase().includes(keyword)
            || String(permission.description || '').toLowerCase().includes(keyword);
    });
}

function switchPermissionAdminView(viewKey) {
    state.permissionAdminView = viewKey === 'permissionCatalog' ? 'permissionCatalog' : 'roles';
    const isRoleView = state.permissionAdminView === 'roles';

    elements.permissionRoleViewBtn?.classList.toggle('active', isRoleView);
    elements.permissionRoleViewBtn?.classList.toggle('is-active', isRoleView);
    elements.permissionCatalogViewBtn?.classList.toggle('active', !isRoleView);
    elements.permissionCatalogViewBtn?.classList.toggle('is-active', !isRoleView);
    elements.permissionRoleView?.classList.toggle('is-active', isRoleView);
    elements.permissionCatalogView?.classList.toggle('is-active', !isRoleView);
}

function renderRoleManager() {
    if (!elements.roleList) {
        return;
    }

    const roles = filteredRoles();
    const { items, meta } = paginateItems('roles', roles);

    if (roles.length === 0) {
        elements.roleList.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                ${renderCollectionToolbar('roles', meta, 'Danh sach role', 'role')}
                <div class="empty-state">Khong co role nao phu hop bo loc.</div>
            </div>
        `;
        return;
    }

    elements.roleList.innerHTML = `
        ${renderCollectionToolbar('roles', meta, 'Danh sach role', 'role')}
        <div class="permission-role-grid">
            ${items.map((role) => `
                <article class="employee-card account-card card border-0 shadow-sm">
                    <div class="employee-top">
                        <div>
                            <h3>${escapeHtml(role.name)}</h3>
                            <div class="employee-meta">
                                <code>${escapeHtml(role.code)}</code>
                                ${role.isSystem ? renderBadge('He thong', 'secondary') : renderBadge('Tuy chinh', 'info')}
                                ${renderBadge(`${role.userCount || 0} tai khoan`, 'light')}
                                ${renderBadge(isAdminUser(role) ? 'Toan quyen' : `${role.permissionCount || 0} permission`, isAdminUser(role) ? 'primary' : 'success')}
                            </div>
                        </div>
                        <div class="employee-actions">
                            ${renderActionButton('edit-role', role.id, 'Sua role', 'shield-lock')}
                            ${!role.isSystem ? renderActionButton('delete-role', role.id, 'Xoa role', 'trash', 'outline-danger') : ''}
                        </div>
                    </div>
                    <div class="account-info-grid">
                        <section class="thumb-card account-info-card">
                            <strong>Mo ta</strong>
                            <div class="small text-secondary-emphasis">${escapeHtml(role.description || 'Khong co mo ta')}</div>
                        </section>
                        <section class="thumb-card account-info-card">
                            <strong>Permission dang gan</strong>
                            <div class="permission-chip-wrap">${permissionBadgeSet(role, 6).join('')}</div>
                        </section>
                    </div>
                </article>
            `).join('')}
        </div>
    `;
}

function renderPermissionCatalog() {
    if (!elements.permissionDefinitionList) {
        return;
    }

    const permissions = filteredPermissionDefinitions();
    const { items, meta } = paginateItems('permissionDefinitions', permissions);

    if (permissions.length === 0) {
        elements.permissionDefinitionList.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                ${renderCollectionToolbar('permissionDefinitions', meta, 'Danh sach permission', 'permission')}
                <div class="empty-state">Khong co permission nao phu hop bo loc.</div>
            </div>
        `;
        return;
    }

    elements.permissionDefinitionList.innerHTML = `
        <div class="table-shell card border-0 shadow-sm">
            ${renderCollectionToolbar('permissionDefinitions', meta, 'Danh sach permission', 'permission')}
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 admin-table permission-table">
                    <thead>
                        <tr>
                            <th>Permission</th>
                            <th>Category</th>
                            <th>Mo ta</th>
                            <th>Role dang dung</th>
                            <th class="text-end">Tac vu</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map((permission) => `
                            <tr>
                                <td>
                                    <div class="fw-semibold">${escapeHtml(permission.name)}</div>
                                    <div class="small text-secondary-emphasis"><code>${escapeHtml(permission.code)}</code></div>
                                </td>
                                <td>${renderBadge(permission.category || 'Khac', 'info')}</td>
                                <td class="permission-copy-cell">${escapeHtml(permission.description || 'Khong co mo ta')}</td>
                                <td>${renderBadge(`${permission.roleCount || 0} role`, Number(permission.roleCount || 0) > 0 ? 'secondary' : 'light')}</td>
                                <td>
                                    <div class="d-flex justify-content-end gap-2 flex-wrap">
                                        ${renderActionButton('edit-permission', permission.id, 'Sua', 'pencil-square')}
                                        ${renderActionButton('delete-permission', permission.id, 'Xoa', 'trash', 'outline-danger')}
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderPermissions() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!elements.permissionOverview) {
        return;
    }

    if (!capabilities.canManagePermissions) {
        elements.permissionOverview.innerHTML = '';
        if (elements.roleList) {
            elements.roleList.innerHTML = '<div class="empty-state">Chi admin moi co quyen quan ly role va permission.</div>';
        }
        if (elements.permissionDefinitionList) {
            elements.permissionDefinitionList.innerHTML = '';
        }
        return;
    }

    elements.permissionOverview.innerHTML = permissionSummaryCards()
        .map((item) => `
            <article class="metric-card panel permission-metric-card">
                <span>${escapeHtml(item.label)}</span>
                <strong>${escapeHtml(item.value)}</strong>
            </article>
        `)
        .join('');

    switchPermissionAdminView(state.permissionAdminView);
    renderRoleManager();
    renderPermissionCatalog();
}

function renderUsers() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canViewUsers) {
        elements.userList.innerHTML = '<div class="empty-state">Tai khoan nay chua duoc cap quyen xem tai khoan he thong.</div>';
        return;
    }

    const allUsers = state.bootstrap?.users || [];
    const { items: users, meta } = paginateItems('users', allUsers);
    if (allUsers.length === 0) {
        elements.userList.innerHTML = `
            ${renderCollectionToolbar('users', meta, 'Tai khoan he thong', 'tai khoan')}
            <div class="empty-state">Chua co tai khoan nao.</div>
        `;
        return;
    }

    elements.userList.innerHTML = `
        ${renderCollectionToolbar('users', meta, 'Tai khoan he thong', 'tai khoan')}
        <div class="account-card-grid">
            ${users.map((user) => {
                const role = roleByCode(user.roleCode);
                const roleAccessSummary = isAdminUser(user)
                    ? 'Toan quyen he thong'
                    : `${Number(role?.permissionCount || user.permissions?.length || 0)} permission duoc gan cho role`;

                return `
                <article class="employee-card account-card card border-0 shadow-sm">
                    <div class="employee-top">
                        <div>
                            <h3>${escapeHtml(user.fullName)}</h3>
                            <div class="employee-meta">
                                <code>${escapeHtml(user.username)}</code>
                                ${renderStatusBadge(user.isActive)}
                                ${renderRoleBadge(user.roleCode, user.roleName)}
                            </div>
                        </div>
                        <div class="employee-actions">
                            ${capabilities.canEditUsers ? renderActionButton('edit-user', user.id, 'Sua tai khoan', 'pencil-square') : ''}
                            ${capabilities.canEditUsers ? renderActionButton('toggle-user', user.id, user.isActive ? 'Khoa' : 'Mo khoa', user.isActive ? 'pause-circle' : 'play-circle', user.isActive ? 'outline-warning' : 'outline-success', `data-active="${user.isActive ? '1' : '0'}"`) : ''}
                            ${capabilities.canDeleteUsers && user.id !== state.currentUser.id
                                ? renderActionButton('delete-user', user.id, 'Xoa', 'trash', 'outline-danger')
                                : ''}
                        </div>
                    </div>
                    <div class="account-info-grid">
                        <section class="thumb-card account-info-card">
                            <strong>Thong tin dang nhap</strong>
                            <div class="account-info-line"><span>Ten dang nhap</span><code>${escapeHtml(user.username)}</code></div>
                            <div class="account-info-line"><span>Lan dang nhap cuoi</span><b>${escapeHtml(formatShort(user.lastLoginAt))}</b></div>
                            <div class="account-info-line"><span>Trang thai</span>${renderStatusBadge(user.isActive)}</div>
                        </section>
                        <section class="thumb-card account-info-card">
                            <strong>Vong doi tai khoan</strong>
                            <div class="account-info-line"><span>Ngay tao</span><b>${escapeHtml(formatShort(user.createdAt))}</b></div>
                            <div class="account-info-line"><span>Cap nhat</span><b>${escapeHtml(formatShort(user.updatedAt || user.createdAt))}</b></div>
                            <div class="account-info-line"><span>Pham vi hien tai</span><b>${escapeHtml(user.departmentName || 'Toan he thong')}</b></div>
                        </section>
                        <section class="thumb-card account-info-card">
                            <strong>Role duoc gan</strong>
                            <div class="d-flex gap-2 flex-wrap">
                                ${renderRoleBadge(user.roleCode, user.roleName)}
                                ${role?.isSystem ? renderBadge('Role he thong', 'secondary') : renderBadge('Role tuy chinh', 'info')}
                            </div>
                            <div class="small text-secondary-emphasis">${escapeHtml(role?.description || 'Permission cua role duoc quan ly tai tab Phan quyen.')}</div>
                            <div class="small text-secondary-emphasis">${escapeHtml(roleAccessSummary)}</div>
                        </section>
                    </div>
                </article>
            `;
            }).join('')}
        </div>
    `;
}

function renderEvents() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canViewEvents) {
        elements.eventList.innerHTML = '<div class="empty-state">Tai khoan nay chua duoc cap quyen xem su kien.</div>';
        return;
    }

    const allEvents = state.bootstrap?.events || [];
    const { items: events, meta } = paginateItems('events', allEvents);
    const cleanupAfterHours = state.bootstrap?.settings?.cleanupAfterHours || 96;
    if (allEvents.length === 0) {
        elements.eventList.innerHTML = `
            ${renderCollectionToolbar('events', meta, 'Su kien hoi nghi', 'su kien')}
            <div class="empty-state">Chua co su kien nao.</div>
        `;
        return;
    }

    elements.eventList.innerHTML = `
        ${renderCollectionToolbar('events', meta, 'Su kien hoi nghi', 'su kien')}
        ${events.map((event) => `
            <article class="event-card panel card border-0 shadow-sm">
                <div class="employee-top">
                    <div>
                        <h3>${escapeHtml(event.name)}</h3>
                        <div class="employee-meta">
                            ${renderBadge(event.status === 'live' ? 'Dang dien ra' : event.status === 'upcoming' ? 'Sap dien ra' : 'Da ket thuc', event.status === 'live' ? 'success' : event.status === 'upcoming' ? 'warning' : 'secondary')}
                            ${renderBadge(event.isPrivate ? 'Rieng tu' : 'Cong khai', event.isPrivate ? 'dark' : 'info')}
                            ${renderStatusBadge(event.isActive)}
                            ${renderBadge(event.showWelcomeFrame ? 'Co khung chao mung' : 'Khong ghep frame', event.showWelcomeFrame ? 'primary' : 'secondary')}
                            ${renderBadge(`${event.departmentNames.length} khoa/phong`, 'light')}
                            ${renderBadge(`${event.seatAssignmentCount || 0} cho ngoi da gan`, 'info')}
                        </div>
                    </div>
                    ${capabilities.canManageEvents || capabilities.canDeleteCheckins ? `
                        <div class="employee-actions">
                            ${capabilities.canManageEvents ? renderActionButton('edit-event', event.id, 'Sua', 'pencil-square') : ''}
                            ${capabilities.canDeleteCheckins && event.canClearLogs ? renderActionButton('clear-event-checkins', event.id, 'Clear log', 'eraser', 'outline-warning') : ''}
                            ${capabilities.canManageEvents ? renderActionButton('delete-event', event.id, 'Xoa', 'trash', 'outline-danger') : ''}
                        </div>
                    ` : ''}
                </div>
                <div class="event-card-grid">
                    <div><strong>Thoi gian:</strong> ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}</div>
                    <div><strong>Hoi truong:</strong> ${escapeHtml(event.venueName || '---')}</div>
                    <div><strong>Phong ban:</strong> ${escapeHtml(event.departmentNames.join(', ') || '---')}</div>
                    <div><strong>Thong ke:</strong> ${event.checkinCount} checkin, ${event.feedbackCount} gop y, ${event.documentCount} tai lieu</div>
                    <div><strong>Cho ngoi ca nhan:</strong> ${event.seatAssignmentCount || 0} thanh vien da duoc sap ghe</div>
                    <div><strong>Mat khau:</strong> ${event.accessRequiredNow ? 'Dang yeu cau truy cap' : 'Theo khung gio / tuy chon'}</div>
                    <div><strong>Clear log:</strong> sau ${cleanupAfterHours} gio tinh tu luc ket thuc</div>
                </div>
            </article>
        `).join('')}
    `;
}

function renderCheckinFilters() {
    const capabilities = capabilitiesFor(state.currentUser);
    const events = state.bootstrap?.events || [];
    const departments = state.bootstrap?.referenceData?.departments || [];
    const selectedEventId = String(state.filters.checkinEventId || '');
    const selectedDeptId = String(!capabilities.isAdmin
        ? state.currentUser.departmentId || ''
        : state.filters.checkinDeptId || '');
    elements.checkinEventFilter.innerHTML = `<option value="">Tat ca su kien</option>${events.map((event) => `<option value="${event.id}">${escapeHtml(event.name)}</option>`).join('')}`;
    elements.checkinDeptFilter.innerHTML = `<option value="">Tat ca khoa/phong</option>${departments.map((department) => `<option value="${department.id}">${escapeHtml(department.name)}</option>`).join('')}`;

    if (selectedEventId && events.some((event) => String(event.id) === selectedEventId)) {
        elements.checkinEventFilter.value = selectedEventId;
    } else {
        elements.checkinEventFilter.value = '';
        state.filters.checkinEventId = '';
    }

    if (!capabilities.isAdmin) {
        elements.checkinDeptFilter.value = String(state.currentUser.departmentId || '');
        elements.checkinDeptFilter.disabled = true;
        state.filters.checkinDeptId = String(state.currentUser.departmentId || '');
    } else if (selectedDeptId && departments.some((department) => String(department.id) === selectedDeptId)) {
        elements.checkinDeptFilter.value = selectedDeptId;
        state.filters.checkinDeptId = selectedDeptId;
        elements.checkinDeptFilter.disabled = false;
    } else {
        elements.checkinDeptFilter.value = '';
        state.filters.checkinDeptId = '';
        elements.checkinDeptFilter.disabled = false;
    }
}

function filteredCheckins() {
    const eventId = elements.checkinEventFilter.value;
    const departmentId = elements.checkinDeptFilter.value;
    return (state.bootstrap?.checkins || []).filter((item) => {
        const matchesEvent = !eventId || Number(item.eventId) === Number(eventId);
        const matchesDept = !departmentId || Number(item.departmentId) === Number(departmentId);
        return matchesEvent && matchesDept;
    });
}

function renderCheckinTable() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canViewCheckins) {
        elements.checkinTable.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                <div class="empty-state">Tai khoan nay chua duoc cap quyen xem log diem danh.</div>
            </div>
        `;
        return;
    }

    const allRows = filteredCheckins();
    const { items: rows, meta } = paginateItems('checkins', allRows);
    if (allRows.length === 0) {
        elements.checkinTable.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                ${renderCollectionToolbar('checkins', meta, 'Luot diem danh', 'ban ghi')}
                <div class="empty-state">Chua co ban ghi diem danh nao.</div>
            </div>
        `;
        return;
    }

    elements.checkinTable.innerHTML = `
        <div class="table-shell card border-0 shadow-sm">
            ${renderCollectionToolbar('checkins', meta, 'Luot diem danh', 'ban ghi')}
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 admin-table">
                    <thead>
                        <tr>
                            <th>Su kien</th>
                            <th>Thanh vien</th>
                            <th>Khoa/phong</th>
                            <th>Thoi gian</th>
                            <th>IP</th>
                            <th>Do khop</th>
                            <th>Anh</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map((row) => `
                            <tr>
                                <td>
                                    <div class="fw-semibold">${escapeHtml(row.eventName)}</div>
                                </td>
                                <td>${escapeHtml(row.memberName)}${row.memberCode ? `<br><span class="small text-secondary-emphasis">${escapeHtml(row.memberCode)}</span>` : ''}</td>
                                <td>${escapeHtml(row.departmentName || '---')}</td>
                                <td>${formatShort(row.checkinTime)}</td>
                                <td>${escapeHtml(row.ipAddress || '---')}</td>
                                <td>
                                    <div>${formatPercent(row.confidence)}</div>
                                    <div class="small text-secondary-emphasis">Distance ${formatDistance(row.matchDistance)}</div>
                                </td>
                                <td>${row.rawImagePath ? `<a href="${window.FaceAPI.assetUrl(row.rawImagePath)}" target="_blank">Anh checkin</a>` : '---'}${row.welcomeImagePath ? ` <span class="text-secondary-emphasis">/</span> <a href="${window.FaceAPI.assetUrl(row.welcomeImagePath)}" target="_blank">Anh frame</a>` : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderFeedbackTable() {
    const capabilities = capabilitiesFor(state.currentUser);
    if (!capabilities.canViewFeedback) {
        elements.feedbackTable.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                <div class="empty-state">Tai khoan nay chua duoc cap quyen xem gop y hoi nghi.</div>
            </div>
        `;
        return;
    }

    const eventId = elements.checkinEventFilter.value;
    const departmentId = elements.checkinDeptFilter.value;
    const allRows = (state.bootstrap?.feedback || []).filter((item) => {
        const matchesEvent = !eventId || Number(item.eventId) === Number(eventId);
        const matchesDept = !departmentId || Number(item.departmentId) === Number(departmentId);
        return matchesEvent && matchesDept;
    });
    const { items: rows, meta } = paginateItems('feedback', allRows);

    if (allRows.length === 0) {
        elements.feedbackTable.innerHTML = `
            <div class="table-shell card border-0 shadow-sm">
                ${renderCollectionToolbar('feedback', meta, 'Gop y hoi nghi', 'gop y')}
                <div class="empty-state">Chua co gop y nao.</div>
            </div>
        `;
        return;
    }

    elements.feedbackTable.innerHTML = `
        <div class="table-shell card border-0 shadow-sm">
            ${renderCollectionToolbar('feedback', meta, 'Gop y hoi nghi', 'gop y')}
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 admin-table">
                    <thead>
                        <tr>
                            <th>Su kien</th>
                            <th>Thanh vien</th>
                            <th>Khoa/phong</th>
                            <th>Noi dung</th>
                            <th>IP</th>
                            <th>Thoi gian</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map((row) => `
                            <tr>
                                <td>${escapeHtml(row.eventName)}</td>
                                <td>${escapeHtml(row.memberName || 'An danh')}${row.memberCode ? `<br><span class="small text-secondary-emphasis">${escapeHtml(row.memberCode)}</span>` : ''}</td>
                                <td>${escapeHtml(row.departmentName || '---')}</td>
                                <td>${escapeHtml(row.feedbackText)}</td>
                                <td>${escapeHtml(row.ipAddress || '---')}</td>
                                <td>${formatShort(row.createdAt)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function switchTab(tabKey) {
    state.activeTab = tabKey;
    elements.tabButtons.forEach((button) => {
        const isActive = button.dataset.tab === tabKey;
        button.classList.toggle('is-active', isActive);
        button.classList.toggle('active', isActive);
    });
    Object.entries(elements.tabViews).forEach(([key, view]) => {
        view.classList.toggle('is-active', key === tabKey);
    });
    window.requestAnimationFrame(syncMemberDepartmentListHeight);
}

async function refreshData() {
    setServerStatus('Dang tai du lieu...', 'warning');
    const data = await window.FaceAPI.bootstrap();
    setBootstrap(data);
    setServerStatus('Dong bo thanh cong', 'success');
}

async function ensureModelsReady() {
    setServerStatus('Dang nap model AI...', 'warning');
    await window.FaceAI.ensureModels();
    setServerStatus('AI san sang', 'success');
}

async function extractDescriptorsFromFiles(files) {
    const descriptors = [];
    const signatures = [];
    for (const file of files) {
        const url = URL.createObjectURL(file);
        try {
            const image = await new Promise((resolve, reject) => {
                const element = new Image();
                element.onload = () => resolve(element);
                element.onerror = () => reject(new Error(`Khong doc duoc anh ${file.name}.`));
                element.src = url;
            });
            const sample = await window.FaceAI.extractFaceSample(image, {
                scoreThreshold: 0.35,
                inputSize: 224,
            });
            const quality = window.FaceAI.evaluateSample(sample, {
                minScore: 0.4,
                minBoxFillRatio: 0.04,
                minEyeDistanceRatio: 0.025,
                maxRollRatio: 0.36,
            });
            if (!sample?.descriptor || !quality.ok) {
                throw new Error(`Anh ${file.name} khong dat chat luong: ${quality.reason || 'Khong tim thay khuon mat hop le.'}`);
            }
            descriptors.push(sample.descriptor);
            signatures.push([]);
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    return { descriptors, signatures };
}

function populateDepartmentChecklist(selectedIds = []) {
    const selectedSet = new Set((selectedIds || []).map((value) => Number(value)));
    elements.eventDepartmentChecklist.innerHTML = (state.bootstrap?.referenceData?.departments || [])
        .filter((item) => item.isActive || selectedSet.has(Number(item.id)))
        .map((item) => `
            <label class="check-item">
                <input type="checkbox" value="${item.id}" ${selectedSet.has(Number(item.id)) ? 'checked' : ''}>
                ${escapeHtml(item.name)}
            </label>
        `)
        .join('');
}

function selectedEventDepartments() {
    return Array.from(elements.eventDepartmentChecklist.querySelectorAll('input:checked')).map((input) => Number(input.value));
}

function snapshotEventSeatDraft() {
    if (!elements.eventSeatAssignments) {
        return;
    }

    const nextDraft = { ...state.eventSeatDraft };
    elements.eventSeatAssignments.querySelectorAll('[data-seat-member-id]').forEach((input) => {
        const memberId = Number(input.dataset.seatMemberId || 0);
        if (!memberId) {
            return;
        }
        nextDraft[memberId] = String(input.value || '').trim();
    });
    state.eventSeatDraft = nextDraft;
}

function eligibleSeatMembers(selectedDepartmentIds = selectedEventDepartments()) {
    const selectedSet = new Set((selectedDepartmentIds || []).map((value) => Number(value)));
    return (state.bootstrap?.members || [])
        .filter((member) => (member.isActive || state.eventSeatDraft[member.id]) && selectedSet.has(Number(member.departmentId)))
        .sort((left, right) => {
            const departmentCompare = String(left.departmentName || '').localeCompare(String(right.departmentName || ''), 'vi');
            if (departmentCompare !== 0) {
                return departmentCompare;
            }
            return String(left.fullName || '').localeCompare(String(right.fullName || ''), 'vi');
        });
}

function renderEventSeatAssignments(selectedDepartmentIds = selectedEventDepartments()) {
    if (!elements.eventSeatAssignments) {
        return;
    }

    const allMembers = eligibleSeatMembers(selectedDepartmentIds);
    const { items: members, meta } = paginateItems('eventSeats', allMembers);

    if (allMembers.length === 0) {
        elements.eventSeatAssignments.innerHTML = '<div class="empty-state">Chon khoa/phong tham gia de gan cho ngoi theo tung thanh vien.</div>';
        return;
    }

    elements.eventSeatAssignments.innerHTML = `
        <div class="table-shell card border-0 shadow-sm seat-assignment-card">
            ${renderCollectionToolbar('eventSeats', meta, 'Danh sach sap xep cho ngoi', 'thanh vien')}
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 admin-table seat-assignment-table">
                    <thead>
                        <tr>
                            <th>Thanh vien</th>
                            <th>Khoa/phong</th>
                            <th>Chuc vu</th>
                            <th>Cho ngoi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${members.map((member) => `
                            <tr>
                                <td>
                                    <div class="fw-semibold">${escapeHtml(member.fullName)}</div>
                                    ${member.code ? `<div class="small text-secondary-emphasis">${escapeHtml(member.code)}</div>` : ''}
                                </td>
                                <td>${escapeHtml(member.departmentName || '---')}</td>
                                <td>${escapeHtml(member.positionName || '---')}</td>
                                <td>
                                    <input
                                        class="form-control form-control-sm"
                                        type="text"
                                        maxlength="120"
                                        placeholder="VD: A-01"
                                        data-seat-member-id="${member.id}"
                                        value="${escapeHtml(state.eventSeatDraft[member.id] || '')}"
                                    >
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function selectedEventSeatAssignments() {
    snapshotEventSeatDraft();
    const eligibleMemberIds = new Set(eligibleSeatMembers().map((member) => Number(member.id)));
    return Object.entries(state.eventSeatDraft)
        .map(([memberId, seatLabel]) => ({
            memberId: Number(memberId),
            seatLabel: String(seatLabel || '').trim(),
        }))
        .filter((item) => eligibleMemberIds.has(item.memberId) && item.seatLabel);
}

function resetDeptModal() {
    elements.deptId.value = '';
    elements.deptName.value = '';
    elements.deptType.innerHTML = departmentTypeOptions('');
    elements.deptParent.innerHTML = departmentParentOptions('', '');
    elements.deptPhone.value = '';
    elements.deptEmail.value = '';
    elements.deptAddress.value = '';
    elements.deptDescription.value = '';
    elements.deptIsActive.checked = true;
}

function resetOrganizationModal() {
    elements.organizationId.value = '';
    elements.organizationName.value = '';
    elements.organizationTypeId.innerHTML = organizationTypeOptions('');
    elements.organizationParent.innerHTML = organizationParentOptions('', '');
    elements.organizationPhone.value = '';
    elements.organizationEmail.value = '';
    elements.organizationAddress.value = '';
    elements.organizationIsActive.checked = true;
}

function resetOrganizationTypeModal() {
    elements.organizationTypeId.value = '';
    elements.organizationTypeName.value = '';
    elements.organizationTypeDescription.value = '';
    elements.organizationTypeIsActive.checked = true;
}

function resetUserModal() {
    elements.userId.value = '';
    elements.userFullName.value = '';
    elements.userUsername.value = '';
    elements.userRole.innerHTML = userRoleOptions('MEMBER');
    elements.userRole.disabled = false;
    elements.userDepartment.innerHTML = `<option value="">Chon don vi</option>${departmentOptions()}`;
    elements.userDepartment.disabled = false;
    elements.userPassword.value = '';
    elements.userIsActive.checked = true;
    elements.userIsActive.disabled = false;
    setPasswordVisibility('userPassword', false);
    syncUserRoleState();
}

function resetRoleModal() {
    elements.roleId.value = '';
    elements.roleName.value = '';
    elements.roleCode.value = '';
    elements.roleCode.disabled = false;
    elements.roleDescription.value = '';
    renderRolePermissionGroups([]);
}

function resetPermissionModal() {
    elements.permissionId.value = '';
    elements.permissionName.value = '';
    elements.permissionCode.value = '';
    elements.permissionCategory.value = '';
    elements.permissionDescription.value = '';
}

function resetPositionModal() {
    elements.positionId.value = '';
    elements.positionName.value = '';
    elements.positionDescription.value = '';
    elements.positionIsActive.checked = true;
}

function resetMemberModal() {
    state.currentMemberDetail = null;
    stopMemberCapture();
    elements.memberId.value = '';
    elements.memberFullName.value = '';
    elements.memberCode.value = '';
    elements.memberDepartment.innerHTML = departmentOptions(state.currentDept === 'all' ? '' : state.currentDept);
    elements.memberPosition.innerHTML = positionOptions('', '');
    elements.memberEmail.value = '';
    elements.memberPhone.value = '';
    elements.memberNotes.value = '';
    elements.memberCurrentImages.innerHTML = '';
    resetMemberDraftFiles();
}

function resetEventModal() {
    state.currentEventDetail = null;
    state.eventSeatDraft = {};
    resetPagination('eventSeats');
    elements.eventId.value = '';
    elements.eventName.value = '';
    elements.eventVenueName.value = '';
    elements.eventStartTime.value = '';
    elements.eventEndTime.value = '';
    elements.eventIsPrivate.checked = false;
    elements.eventRequirePasswordOutsideWindow.checked = true;
    elements.eventShowWelcomeFrame.checked = true;
    elements.eventAllowFeedback.checked = true;
    elements.eventIsActive.checked = true;
    elements.eventAccessPassword.value = '';
    elements.eventClearPassword.checked = false;
    setPasswordVisibility('eventAccessPassword', false);
    elements.eventVenueImage.value = '';
    elements.eventWelcomeFrame.value = '';
    elements.eventClearVenueImage.checked = false;
    elements.eventClearWelcomeFrame.checked = false;
    elements.eventDocuments.value = '';
    renderCurrentEventAssets(null);
    renderPendingEventDocuments();
    elements.eventDocumentsCurrent.innerHTML = '';
    elements.eventVenueInfo.value = '';
    elements.eventSeatingInfo.value = '';
    elements.eventProgramContent.value = '';
    elements.eventRulesContent.value = '';
    populateDepartmentChecklist([]);
    renderEventSeatAssignments([]);
}

function fillCurrentMemberImages(detail) {
    const parts = [];
    if (detail.originalImagePath) {
        parts.push(`<a href="${window.FaceAPI.assetUrl(detail.originalImagePath)}" target="_blank">Anh goc hien tai</a>`);
    }
    if (detail.latestCheckinImagePath) {
        parts.push(`<a href="${window.FaceAPI.assetUrl(detail.latestCheckinImagePath)}" target="_blank">Anh checkin moi nhat</a>`);
    }
    if ((detail.faceSamples || []).length > 0) {
        parts.push(`<span>${detail.faceSamples.length} anh descriptor dang luu</span>`);
    }
    elements.memberCurrentImages.innerHTML = parts.length > 0 ? parts.join(' | ') : '';
}

async function openUserModal(userId = null) {
    resetUserModal();
    elements.userModalTitle.textContent = userId ? 'Cap nhat tai khoan' : 'Them tai khoan';
    if (userId) {
        const user = (state.bootstrap.users || []).find((item) => Number(item.id) === Number(userId));
        if (!user) {
            return;
        }
        const isSelf = Number(user.id) === Number(state.currentUser.id);
        elements.userId.value = user.id;
        elements.userFullName.value = user.fullName;
        elements.userUsername.value = user.username;
        elements.userRole.innerHTML = userRoleOptions(user.roleCode);
        elements.userRole.disabled = isSelf;
        elements.userDepartment.innerHTML = `<option value="">Chon don vi</option>${departmentOptions(user.departmentId)}`;
        elements.userDepartment.value = user.departmentId ? String(user.departmentId) : '';
        elements.userIsActive.checked = user.isActive !== false;
        elements.userIsActive.disabled = isSelf;
    }
    syncUserRoleState();
    openModal(elements.userModal);
}

async function openRoleModal(roleId = null) {
    resetRoleModal();
    elements.roleModalTitle.textContent = roleId ? 'Cap nhat role' : 'Them role';
    if (roleId) {
        const role = (state.bootstrap?.referenceData?.roles || []).find((item) => Number(item.id) === Number(roleId));
        if (!role) {
            return;
        }

        elements.roleId.value = role.id;
        elements.roleName.value = role.name;
        elements.roleCode.value = role.code;
        elements.roleCode.disabled = role.code === 'ADMIN';
        elements.roleDescription.value = role.description || '';
        renderRolePermissionGroups(role.permissionCodes || []);
    }
    updateRolePermissionEditorState();
    openModal(elements.roleModal);
}

async function openPermissionModal(permissionId = null) {
    resetPermissionModal();
    elements.permissionModalTitle.textContent = permissionId ? 'Cap nhat permission' : 'Them permission';
    if (permissionId) {
        const permission = (state.bootstrap?.referenceData?.permissions || []).find((item) => Number(item.id) === Number(permissionId));
        if (!permission) {
            return;
        }

        elements.permissionId.value = permission.id;
        elements.permissionName.value = permission.name;
        elements.permissionCode.value = permission.code;
        elements.permissionCategory.value = permission.category || '';
        elements.permissionDescription.value = permission.description || '';
    }
    openModal(elements.permissionModal);
}

async function openPositionModal(positionId = null) {
    resetPositionModal();
    elements.positionModalTitle.textContent = positionId ? 'Cap nhat chuc vu' : 'Them chuc vu';
    if (positionId) {
        const position = positionCatalog().find((item) => Number(item.id) === Number(positionId));
        if (!position) {
            return;
        }

        elements.positionId.value = position.id;
        elements.positionName.value = position.name || '';
        elements.positionDescription.value = position.description || '';
        elements.positionIsActive.checked = position.isActive !== false;
    }
    openModal(elements.positionModal);
}

async function openOrganizationModal(organizationId = null) {
    resetOrganizationModal();
    elements.organizationModalTitle.textContent = organizationId ? 'Cap nhat to chuc' : 'Them to chuc';
    if (organizationId) {
        const organization = organizationCatalog().find((item) => Number(item.id) === Number(organizationId));
        if (!organization) {
            return;
        }

        elements.organizationId.value = organization.id;
        elements.organizationName.value = organization.name || '';
        elements.organizationTypeId.innerHTML = organizationTypeOptions(organization.typeId || '');
        elements.organizationParent.innerHTML = organizationParentOptions(organization.parentOrganizationId || '', organization.id);
        elements.organizationPhone.value = organization.phone || '';
        elements.organizationEmail.value = organization.email || '';
        elements.organizationAddress.value = organization.address || '';
        elements.organizationIsActive.checked = organization.isActive !== false;
    }
    openModal(elements.organizationModal);
}

async function openOrganizationTypeModal(organizationTypeId = null) {
    resetOrganizationTypeModal();
    elements.organizationTypeModalTitle.textContent = organizationTypeId ? 'Cap nhat loai to chuc' : 'Them loai to chuc';
    if (organizationTypeId) {
        const organizationType = organizationTypeCatalog().find((item) => Number(item.id) === Number(organizationTypeId));
        if (!organizationType) {
            return;
        }

        elements.organizationTypeId.value = organizationType.id;
        elements.organizationTypeName.value = organizationType.name || '';
        elements.organizationTypeDescription.value = organizationType.description || '';
        elements.organizationTypeIsActive.checked = organizationType.isActive !== false;
    }
    openModal(elements.organizationTypeModal);
}

async function openMemberModal(memberId = null) {
    resetMemberModal();
    elements.memberModalTitle.textContent = memberId ? 'Cap nhat thanh vien' : 'Them thanh vien';
    if (memberId) {
        const detail = await window.FaceAPI.members.detail(memberId);
        state.currentMemberDetail = detail;
        elements.memberId.value = detail.id;
        elements.memberFullName.value = detail.fullName;
        elements.memberCode.value = detail.code || '';
        elements.memberDepartment.innerHTML = departmentOptions(detail.departmentId);
        elements.memberPosition.innerHTML = positionOptions(detail.positionId || '', detail.positionName || '');
        elements.memberEmail.value = detail.email || '';
        elements.memberPhone.value = detail.phone || '';
        elements.memberNotes.value = detail.notes || '';
        fillCurrentMemberImages(detail);
    }
    openModal(elements.memberModal);
}

async function openEventModal(eventId = null) {
    resetEventModal();
    elements.eventModalTitle.textContent = eventId ? 'Cap nhat su kien' : 'Them su kien';
    if (eventId) {
        const detail = await window.FaceAPI.events.detail(eventId);
        state.currentEventDetail = detail;
        elements.eventId.value = detail.id;
        elements.eventName.value = detail.name;
        elements.eventVenueName.value = detail.venueName || '';
        elements.eventStartTime.value = toLocalDateTimeInput(detail.startTime);
        elements.eventEndTime.value = toLocalDateTimeInput(detail.endTime);
        elements.eventIsPrivate.checked = detail.isPrivate;
        elements.eventRequirePasswordOutsideWindow.checked = detail.requirePasswordOutsideWindow;
        elements.eventShowWelcomeFrame.checked = detail.showWelcomeFrame !== false;
        elements.eventAllowFeedback.checked = detail.allowFeedback;
        elements.eventIsActive.checked = detail.isActive;
        elements.eventVenueInfo.value = detail.venueInfo || '';
        elements.eventSeatingInfo.value = detail.seatingInfo || '';
        elements.eventProgramContent.value = detail.programContent || '';
        elements.eventRulesContent.value = detail.rulesContent || '';
        populateDepartmentChecklist(detail.departmentIds || []);
        state.eventSeatDraft = Object.fromEntries(
            (detail.seatAssignments || []).map((item) => [item.memberId, item.seatLabel || ''])
        );
        renderCurrentEventAssets(detail);
        renderEventSeatAssignments(detail.departmentIds || []);
        elements.eventDocumentsCurrent.innerHTML = (detail.documents || []).length > 0
            ? (detail.documents || [])
                .map((document) => `
                <div class="doc-chip">
                    <a href="${window.FaceAPI.assetUrl(document.filePath)}" target="_blank">${escapeHtml(document.originalName)}</a>
                    <button class="icon-btn" type="button" data-action="delete-event-document" data-event-id="${detail.id}" data-document-id="${document.id}">x</button>
                </div>
            `)
                .join('')
            : '<div class="preview-empty">Chua co tai lieu nao.</div>';
    } else {
        renderCurrentEventAssets(null);
        renderEventSeatAssignments([]);
    }
    renderPendingEventDocuments();
    openModal(elements.eventModal);
}

async function handleLogin(event) {
    event.preventDefault();
    try {
        setServerStatus('Dang dang nhap...', 'warning');
        await window.FaceAPI.auth.login(elements.loginUsername.value, elements.loginPassword.value);
        window.location.replace('/admin');
    } catch (error) {
        setServerStatus('Dang nhap that bai', 'error');
        showToast(error.message, 'error');
    }
}

async function handleSaveDept() {
    const payload = {
        name: elements.deptName.value.trim(),
        typeName: elements.deptType.value.trim(),
        parentDepartmentId: elements.deptParent.value || '',
        phone: elements.deptPhone.value.trim(),
        email: elements.deptEmail.value.trim(),
        address: elements.deptAddress.value.trim(),
        description: elements.deptDescription.value.trim(),
        isActive: elements.deptIsActive.checked,
    };
    if (elements.deptId.value) {
        await window.FaceAPI.departments.update(elements.deptId.value, payload);
    } else {
        await window.FaceAPI.departments.create(payload);
    }
    closeModal(elements.deptModal);
    await refreshData();
    showToast('Da luu don vi thanh cong.');
}

async function handleSaveOrganization() {
    const payload = {
        name: elements.organizationName.value.trim(),
        typeId: elements.organizationTypeId.value || '',
        parentOrganizationId: elements.organizationParent.value || '',
        phone: elements.organizationPhone.value.trim(),
        email: elements.organizationEmail.value.trim(),
        address: elements.organizationAddress.value.trim(),
        isActive: elements.organizationIsActive.checked,
    };

    if (elements.organizationId.value) {
        await window.FaceAPI.organizations.update(elements.organizationId.value, payload);
    } else {
        await window.FaceAPI.organizations.create(payload);
    }

    closeModal(elements.organizationModal);
    await refreshData();
    showToast('Da luu to chuc thanh cong.');
}

async function handleSaveSettings() {
    const payload = {
        cleanupAfterHours: Number(elements.cleanupAfterHours.value || 0),
    };
    await window.FaceAPI.settings.update(payload);
    await refreshData();
    showToast('Da cap nhat cau hinh he thong.');
}

async function handleSaveUser() {
    const payload = {
        fullName: elements.userFullName.value.trim(),
        username: elements.userUsername.value.trim(),
        roleCode: elements.userRole.value,
        departmentId: elements.userDepartment.value || '',
        password: elements.userPassword.value,
        isActive: elements.userIsActive.checked,
    };
    if (elements.userId.value) {
        await window.FaceAPI.users.update(elements.userId.value, payload);
    } else {
        await window.FaceAPI.users.create(payload);
    }
    closeModal(elements.userModal);
    await refreshData();
    showToast('Da luu tai khoan thanh cong.');
}

async function handleSaveRole() {
    const permissionCodes = normalizePermissionCode(elements.roleCode.value) === 'ADMIN'
        ? []
        : selectedRolePermissionCodes();

    if (normalizePermissionCode(elements.roleCode.value) !== 'ADMIN' && permissionCodes.length === 0) {
        throw new Error('Role khong phai admin phai duoc set it nhat 1 permission.');
    }

    const payload = {
        code: elements.roleCode.value.trim(),
        name: elements.roleName.value.trim(),
        description: elements.roleDescription.value.trim(),
        permissionCodes,
    };

    if (elements.roleId.value) {
        await window.FaceAPI.roles.update(elements.roleId.value, payload);
    } else {
        await window.FaceAPI.roles.create(payload);
    }

    closeModal(elements.roleModal);
    await refreshData();
    showToast('Da luu role thanh cong.');
}

async function handleSavePermission() {
    const payload = {
        code: elements.permissionCode.value.trim(),
        name: elements.permissionName.value.trim(),
        category: elements.permissionCategory.value.trim(),
        description: elements.permissionDescription.value.trim(),
    };

    if (elements.permissionId.value) {
        await window.FaceAPI.permissions.update(elements.permissionId.value, payload);
    } else {
        await window.FaceAPI.permissions.create(payload);
    }

    closeModal(elements.permissionModal);
    await refreshData();
    showToast('Da luu permission thanh cong.');
}

async function handleSavePosition() {
    const payload = {
        name: elements.positionName.value.trim(),
        description: elements.positionDescription.value.trim(),
        isActive: elements.positionIsActive.checked,
    };

    if (elements.positionId.value) {
        await window.FaceAPI.positions.update(elements.positionId.value, payload);
    } else {
        await window.FaceAPI.positions.create(payload);
    }

    closeModal(elements.positionModal);
    await refreshData();
    showToast('Da luu chuc vu thanh cong.');
}

async function handleSaveOrganizationType() {
    const payload = {
        name: elements.organizationTypeName.value.trim(),
        description: elements.organizationTypeDescription.value.trim(),
        isActive: elements.organizationTypeIsActive.checked,
    };

    if (elements.organizationTypeId.value) {
        await window.FaceAPI.organizationTypes.update(elements.organizationTypeId.value, payload);
    } else {
        await window.FaceAPI.organizationTypes.create(payload);
    }

    closeModal(elements.organizationTypeModal);
    await refreshData();
    showToast('Da luu loai to chuc thanh cong.');
}

async function handleSaveMember() {
    const files = Array.from(state.memberDraftFiles || []);
    let descriptors = [];
    let signatures = [];
    if (files.length > 0) {
        await ensureModelsReady();
        const extracted = await extractDescriptorsFromFiles(files);
        descriptors = extracted.descriptors;
        signatures = extracted.signatures;
    }

    const payload = {
        fullName: elements.memberFullName.value.trim(),
        code: elements.memberCode.value.trim(),
        departmentId: elements.memberDepartment.value,
        positionId: elements.memberPosition.value,
        email: elements.memberEmail.value.trim(),
        phone: elements.memberPhone.value.trim(),
        notes: elements.memberNotes.value.trim(),
        images: files,
        descriptors,
        signatures,
    };

    if (elements.memberId.value) {
        await window.FaceAPI.members.update(elements.memberId.value, payload);
    } else {
        await window.FaceAPI.members.create(payload);
    }

    closeModal(elements.memberModal);
    await refreshData();
    showToast('Da luu thanh vien thanh cong.');
}

async function handleSaveEvent() {
    const payload = {
        name: elements.eventName.value.trim(),
        venueName: elements.eventVenueName.value.trim(),
        startTime: elements.eventStartTime.value,
        endTime: elements.eventEndTime.value,
        isPrivate: elements.eventIsPrivate.checked,
        requirePasswordOutsideWindow: elements.eventRequirePasswordOutsideWindow.checked,
        showWelcomeFrame: elements.eventShowWelcomeFrame.checked,
        allowFeedback: elements.eventAllowFeedback.checked,
        isActive: elements.eventIsActive.checked,
        accessPassword: elements.eventAccessPassword.value,
        clearPassword: elements.eventClearPassword.checked,
        departmentIds: selectedEventDepartments(),
        venueImage: elements.eventVenueImage.files[0] || null,
        welcomeFrame: elements.eventWelcomeFrame.files[0] || null,
        clearVenueImage: elements.eventClearVenueImage.checked,
        clearWelcomeFrame: elements.eventClearWelcomeFrame.checked,
        documents: Array.from(elements.eventDocuments.files || []),
        seatAssignments: selectedEventSeatAssignments(),
        venueInfo: elements.eventVenueInfo.value.trim(),
        seatingInfo: elements.eventSeatingInfo.value.trim(),
        programContent: elements.eventProgramContent.value.trim(),
        rulesContent: elements.eventRulesContent.value.trim(),
    };

    if (elements.eventId.value) {
        await window.FaceAPI.events.update(elements.eventId.value, payload);
    } else {
        await window.FaceAPI.events.create(payload);
    }

    closeModal(elements.eventModal);
    await refreshData();
    showToast('Da luu su kien thanh cong.');
}

async function bindActions(event) {
    const target = event.target.closest('[data-action], [data-dept-filter-id], [data-close-modal]');
    if (!target) {
        return;
    }

    if (target.dataset.closeModal) {
        closeModal(document.getElementById(target.dataset.closeModal));
        return;
    }

    if (target.dataset.deptFilterId) {
        state.currentDept = target.dataset.deptFilterId;
        resetPagination('members');
        renderDepartments();
        renderMembers();
        return;
    }

    try {
        const action = target.dataset.action;
        if (action === 'change-page') {
            setPage(target.dataset.listKey, target.dataset.page);
            rerenderCollection(target.dataset.listKey);
        } else if (action === 'view-dept-members') {
            state.currentDept = target.dataset.id;
            resetPagination('members');
            renderDepartments();
            renderMembers();
            switchTab('members');
        } else if (action === 'edit-dept') {
            const department = (state.bootstrap.referenceData.departments || []).find((item) => Number(item.id) === Number(target.dataset.id));
            if (!department) {
                return;
            }
            resetDeptModal();
            elements.deptModalTitle.textContent = 'Cap nhat don vi';
            elements.deptId.value = department.id;
            elements.deptName.value = department.name;
            elements.deptType.innerHTML = departmentTypeOptions(department.typeName || '');
            elements.deptParent.innerHTML = departmentParentOptions(department.parentDepartmentId || '', department.id);
            elements.deptPhone.value = department.phone || '';
            elements.deptEmail.value = department.email || '';
            elements.deptAddress.value = department.address || '';
            elements.deptDescription.value = department.description || '';
            elements.deptIsActive.checked = department.isActive !== false;
            openModal(elements.deptModal);
        } else if (action === 'edit-organization') {
            await openOrganizationModal(target.dataset.id);
        } else if (action === 'toggle-organization') {
            await window.FaceAPI.organizations.setStatus(target.dataset.id, target.dataset.active !== '1');
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} to chuc.`);
        } else if (action === 'delete-organization') {
            if (await confirmAction({
                title: 'Xoa to chuc',
                message: 'To chuc nay se bi xoa sau khi go cac lien ket su kien cu va tai khoan cu. Neu van dang duoc gan cho don vi he thong hoac co to chuc con, he thong se thong bao chi tiet.',
                confirmLabel: 'Xoa to chuc',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.organizations.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa to chuc thanh cong.');
            }
        } else if (action === 'edit-organization-type') {
            await openOrganizationTypeModal(target.dataset.id);
        } else if (action === 'toggle-organization-type') {
            await window.FaceAPI.organizationTypes.setStatus(target.dataset.id, target.dataset.active !== '1');
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} loai to chuc.`);
        } else if (action === 'delete-organization-type') {
            if (await confirmAction({
                title: 'Xoa loai to chuc',
                message: 'Loai to chuc nay se bi xoa neu chua duoc su dung trong don vi he thong hoac to chuc nao.',
                confirmLabel: 'Xoa loai to chuc',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.organizationTypes.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa loai to chuc thanh cong.');
            }
        } else if (action === 'edit-position') {
            await openPositionModal(target.dataset.id);
        } else if (action === 'toggle-position') {
            await window.FaceAPI.positions.setStatus(target.dataset.id, target.dataset.active !== '1');
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} chuc vu.`);
        } else if (action === 'delete-position') {
            if (await confirmAction({
                title: 'Xoa chuc vu',
                message: 'Chuc vu nay se bi xoa khoi danh muc neu khong con duoc gan cho thanh vien nao.',
                confirmLabel: 'Xoa chuc vu',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.positions.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa chuc vu thanh cong.');
            }
        } else if (action === 'toggle-dept') {
            const department = (state.bootstrap.referenceData.departments || []).find((item) => Number(item.id) === Number(target.dataset.id));
            if (!department) {
                return;
            }
            await window.FaceAPI.departments.update(department.id, {
                name: department.name,
                typeName: department.typeName || '',
                parentDepartmentId: department.parentDepartmentId || '',
                phone: department.phone || '',
                email: department.email || '',
                address: department.address || '',
                description: department.description || '',
                isActive: target.dataset.active !== '1',
            });
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} don vi.`);
        } else if (action === 'delete-dept') {
            if (await confirmAction({
                title: 'Xoa don vi',
                message: 'Don vi se bi xoa khoi he thong neu khong con rang buoc du lieu. Ban co chac chan muon tiep tuc?',
                confirmLabel: 'Xoa don vi',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.departments.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa don vi thanh cong.');
            }
        } else if (action === 'edit-user') {
            await openUserModal(target.dataset.id);
        } else if (action === 'edit-role') {
            await openRoleModal(target.dataset.id);
        } else if (action === 'delete-role') {
            if (await confirmAction({
                title: 'Xoa role',
                message: 'Role nay se bi xoa neu chua duoc gan cho tai khoan nao. Ban co chac chan muon tiep tuc?',
                confirmLabel: 'Xoa role',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.roles.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa role thanh cong.');
            }
        } else if (action === 'edit-permission') {
            await openPermissionModal(target.dataset.id);
        } else if (action === 'delete-permission') {
            if (await confirmAction({
                title: 'Xoa permission',
                message: 'Permission nay se bi xoa neu chua duoc role nao su dung. Ban co chac chan muon tiep tuc?',
                confirmLabel: 'Xoa permission',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.permissions.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa permission thanh cong.');
            }
        } else if (action === 'toggle-user') {
            await window.FaceAPI.users.setStatus(target.dataset.id, target.dataset.active !== '1');
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} tai khoan.`);
        } else if (action === 'delete-user') {
            if (await confirmAction({
                title: 'Xoa tai khoan',
                message: 'Tai khoan nay se bi xoa khoi he thong. Ban co chac chan muon thuc hien?',
                confirmLabel: 'Xoa tai khoan',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.users.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa tai khoan thanh cong.');
            }
        } else if (action === 'edit-member') {
            await openMemberModal(target.dataset.id);
        } else if (action === 'remove-member-draft-image') {
            const removeIndex = Number(target.dataset.index || -1);
            if (removeIndex >= 0) {
                const nextFiles = state.memberDraftFiles.filter((_, index) => index !== removeIndex);
                setMemberDraftFiles(nextFiles);
            }
        } else if (action === 'toggle-member') {
            await window.FaceAPI.members.setStatus(target.dataset.id, target.dataset.active !== '1');
            await refreshData();
            showToast(`Da ${target.dataset.active === '1' ? 'khoa' : 'kich hoat'} thanh vien.`);
        } else if (action === 'delete-member') {
            const deleteImpact = await window.FaceAPI.members.deleteImpact(target.dataset.id);
            const blockingEvents = deleteImpact?.blockingEvents || [];
            const confirmMessage = blockingEvents.length > 0
                ? [
                    `Thanh vien "${deleteImpact.memberName}" dang duoc sap ghe trong ${blockingEvents.length} su kien sap dien ra hoac dang dien ra.`,
                    '',
                    ...blockingEvents.map((event, index) => (
                        `${index + 1}. ${event.eventName} | ${eventStatusLabel(event.status)} | ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}`
                    )),
                    '',
                    'Neu tiep tuc, he thong se xoa thanh vien va go luon cac cho ngoi nay.',
                ].join('\n')
                : 'Thanh vien nay va du lieu khuon mat lien quan se bi xoa. Ban co chac chan muon tiep tuc?';

            if (await confirmAction({
                title: 'Xoa thanh vien',
                message: confirmMessage,
                confirmLabel: blockingEvents.length > 0 ? 'Van xoa thanh vien' : 'Xoa thanh vien',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.members.remove(target.dataset.id, { force: blockingEvents.length > 0 });
                await refreshData();
                showToast('Da xoa thanh vien thanh cong.');
            }
        } else if (action === 'edit-event') {
            await openEventModal(target.dataset.id);
        } else if (action === 'delete-event') {
            if (await confirmAction({
                title: 'Xoa su kien',
                message: 'Su kien, tai lieu va cac cau hinh lien quan se bi xoa. Ban co chac chan muon tiep tuc?',
                confirmLabel: 'Xoa su kien',
                confirmVariant: 'danger',
            })) {
                await window.FaceAPI.events.remove(target.dataset.id);
                await refreshData();
                showToast('Da xoa su kien thanh cong.');
            }
        } else if (action === 'clear-event-checkins') {
            if (await confirmAction({
                title: 'Clear log diem danh',
                message: 'Toan bo log diem danh cua su kien nay se bi xoa. Thao tac nay khong the phuc hoi.',
                confirmLabel: 'Clear log',
                confirmVariant: 'warning',
            })) {
                await window.FaceAPI.events.clearCheckins(target.dataset.id);
                await refreshData();
                showToast('Da clear log diem danh cua su kien.');
            }
        } else if (action === 'delete-event-document') {
            await window.FaceAPI.events.deleteDocument(target.dataset.eventId, target.dataset.documentId);
            await openEventModal(target.dataset.eventId);
            await refreshData();
            showToast('Da xoa tai lieu su kien.');
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function bindEvents() {
    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', handleLogin);
    }
    if (elements.refreshBtn) {
        elements.refreshBtn.addEventListener('click', () => refreshData().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveSettingsBtn) {
        elements.saveSettingsBtn.addEventListener('click', () => handleSaveSettings().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.logoutBtn) {
        elements.logoutBtn.addEventListener('click', async () => {
            await window.FaceAPI.auth.logout();
            showAdminView(false);
            window.location.replace('/admin/login');
        });
    }
    if (elements.confirmSubmitBtn) {
        elements.confirmSubmitBtn.addEventListener('click', () => {
            if (confirmDialog.resolver) {
                const resolve = confirmDialog.resolver;
                confirmDialog.resolver = null;
                resolve(true);
            }
            closeModal(elements.confirmModal);
        });
    }
    if (elements.confirmModal) {
        elements.confirmModal.addEventListener('hidden.bs.modal', () => {
            if (confirmDialog.resolver) {
                const resolve = confirmDialog.resolver;
                confirmDialog.resolver = null;
                resolve(false);
            }
        });
    }
    if (elements.memberSearch) {
        elements.memberSearch.addEventListener('input', () => {
            resetPagination('members');
            renderMembers();
        });
    }
    if (elements.positionSearch) {
        elements.positionSearch.addEventListener('input', () => {
            resetPagination('positions');
            renderPositions();
        });
    }
    if (elements.organizationSearch) {
        elements.organizationSearch.addEventListener('input', () => {
            resetPagination('organizations');
            renderOrganizations();
        });
    }
    if (elements.organizationTypeSearch) {
        elements.organizationTypeSearch.addEventListener('input', () => {
            resetPagination('organizationTypes');
            renderOrganizationTypes();
        });
    }
    if (elements.roleSearch) {
        elements.roleSearch.addEventListener('input', () => {
            resetPagination('roles');
            renderRoleManager();
        });
    }
    if (elements.permissionDefinitionSearch) {
        elements.permissionDefinitionSearch.addEventListener('input', () => {
            resetPagination('permissionDefinitions');
            renderPermissionCatalog();
        });
    }
    if (elements.checkinEventFilter) {
        elements.checkinEventFilter.addEventListener('change', () => {
            state.filters.checkinEventId = elements.checkinEventFilter.value;
            resetPagination(['checkins', 'feedback']);
            renderCheckinTable();
            renderFeedbackTable();
        });
    }
    if (elements.checkinDeptFilter) {
        elements.checkinDeptFilter.addEventListener('change', () => {
            state.filters.checkinDeptId = elements.checkinDeptFilter.value;
            resetPagination(['checkins', 'feedback']);
            renderCheckinTable();
            renderFeedbackTable();
        });
    }
    if (elements.addDeptBtn) {
        elements.addDeptBtn.addEventListener('click', () => {
            resetDeptModal();
            elements.deptModalTitle.textContent = 'Them don vi';
            openModal(elements.deptModal);
        });
    }
    if (elements.addOrganizationBtn) {
        elements.addOrganizationBtn.addEventListener('click', () => {
            resetOrganizationModal();
            elements.organizationModalTitle.textContent = 'Them to chuc';
            openModal(elements.organizationModal);
        });
    }
    if (elements.addOrganizationTypeBtn) {
        elements.addOrganizationTypeBtn.addEventListener('click', () => {
            resetOrganizationTypeModal();
            elements.organizationTypeModalTitle.textContent = 'Them loai to chuc';
            openModal(elements.organizationTypeModal);
        });
    }
    if (elements.addPositionBtn) {
        elements.addPositionBtn.addEventListener('click', () => {
            resetPositionModal();
            elements.positionModalTitle.textContent = 'Them chuc vu';
            openModal(elements.positionModal);
        });
    }
    if (elements.addUserBtn) {
        elements.addUserBtn.addEventListener('click', () => openUserModal().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.permissionOpenUsersBtn) {
        elements.permissionOpenUsersBtn.addEventListener('click', () => switchTab('users'));
    }
    if (elements.addRoleBtn) {
        elements.addRoleBtn.addEventListener('click', () => openRoleModal().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.addPermissionBtn) {
        elements.addPermissionBtn.addEventListener('click', () => openPermissionModal().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.addMemberBtn) {
        elements.addMemberBtn.addEventListener('click', () => openMemberModal().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.addEventBtn) {
        elements.addEventBtn.addEventListener('click', () => openEventModal().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveDeptBtn) {
        elements.saveDeptBtn.addEventListener('click', () => handleSaveDept().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveOrganizationBtn) {
        elements.saveOrganizationBtn.addEventListener('click', () => handleSaveOrganization().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveOrganizationTypeBtn) {
        elements.saveOrganizationTypeBtn.addEventListener('click', () => handleSaveOrganizationType().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.savePositionBtn) {
        elements.savePositionBtn.addEventListener('click', () => handleSavePosition().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveUserBtn) {
        elements.saveUserBtn.addEventListener('click', () => handleSaveUser().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveRoleBtn) {
        elements.saveRoleBtn.addEventListener('click', () => handleSaveRole().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.savePermissionBtn) {
        elements.savePermissionBtn.addEventListener('click', () => handleSavePermission().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveMemberBtn) {
        elements.saveMemberBtn.addEventListener('click', () => handleSaveMember().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.saveEventBtn) {
        elements.saveEventBtn.addEventListener('click', () => handleSaveEvent().catch((error) => showToast(error.message, 'error')));
    }
    if (elements.memberImages) {
        elements.memberImages.addEventListener('change', () => {
            appendMemberDraftFiles(Array.from(elements.memberImages.files || []));
        });
    }
    if (elements.startMemberCaptureBtn) {
        elements.startMemberCaptureBtn.addEventListener('click', () => {
            startMemberCapture().catch((error) => showToast(error.message, 'error'));
        });
    }
    if (elements.captureMemberPhotoBtn) {
        elements.captureMemberPhotoBtn.addEventListener('click', () => {
            captureMemberPhoto().catch((error) => showToast(error.message, 'error'));
        });
    }
    if (elements.stopMemberCaptureBtn) {
        elements.stopMemberCaptureBtn.addEventListener('click', stopMemberCapture);
    }
    if (elements.memberModal) {
        elements.memberModal.addEventListener('hidden.bs.modal', stopMemberCapture);
    }
    if (elements.userRole) {
        elements.userRole.addEventListener('change', () => {
            syncUserRoleState();
        });
    }
    if (elements.roleCode) {
        elements.roleCode.addEventListener('input', () => {
            elements.roleCode.value = elements.roleCode.value.toUpperCase();
            updateRolePermissionEditorState();
        });
    }
    if (elements.rolePermissionGroups) {
        elements.rolePermissionGroups.addEventListener('change', () => {
            if (normalizePermissionCode(elements.roleCode?.value) !== 'ADMIN') {
                elements.rolePermissionGroups.dataset.selection = JSON.stringify(selectedRolePermissionCodes());
            }
            updateRolePermissionEditorState();
        });
    }
    if (elements.permissionRoleViewBtn) {
        elements.permissionRoleViewBtn.addEventListener('click', () => switchPermissionAdminView('roles'));
    }
    if (elements.permissionCatalogViewBtn) {
        elements.permissionCatalogViewBtn.addEventListener('click', () => switchPermissionAdminView('permissionCatalog'));
    }
    if (elements.catalogDepartmentViewBtn) {
        elements.catalogDepartmentViewBtn.addEventListener('click', () => switchCatalogView('departments'));
    }
    if (elements.catalogOrganizationViewBtn) {
        elements.catalogOrganizationViewBtn.addEventListener('click', () => switchCatalogView('organizations'));
    }
    if (elements.catalogOrganizationTypeViewBtn) {
        elements.catalogOrganizationTypeViewBtn.addEventListener('click', () => switchCatalogView('organizationTypes'));
    }
    if (elements.catalogPositionViewBtn) {
        elements.catalogPositionViewBtn.addEventListener('click', () => switchCatalogView('positions'));
    }
    if (elements.eventDepartmentChecklist) {
        elements.eventDepartmentChecklist.addEventListener('change', () => {
            snapshotEventSeatDraft();
            resetPagination('eventSeats');
            renderEventSeatAssignments(selectedEventDepartments());
        });
    }
    if (elements.eventSeatAssignments) {
        elements.eventSeatAssignments.addEventListener('input', (event) => {
            const input = event.target.closest('[data-seat-member-id]');
            if (!input) {
                return;
            }

            const memberId = Number(input.dataset.seatMemberId || 0);
            if (!memberId) {
                return;
            }

            state.eventSeatDraft[memberId] = String(input.value || '').trim();
        });
    }
    if (elements.eventVenueImage) {
        elements.eventVenueImage.addEventListener('change', () => {
            renderCurrentEventAssets();
        });
    }
    if (elements.eventWelcomeFrame) {
        elements.eventWelcomeFrame.addEventListener('change', () => {
            renderCurrentEventAssets();
        });
    }
    if (elements.eventDocuments) {
        elements.eventDocuments.addEventListener('change', () => {
            renderPendingEventDocuments();
        });
    }
    elements.tabButtons.forEach((button) => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    document.body.addEventListener('click', (event) => {
        const toggleButton = event.target.closest('[data-password-toggle]');
        if (!toggleButton) {
            return;
        }

        const inputId = toggleButton.dataset.passwordToggle;
        const input = document.getElementById(inputId);
        if (!input) {
            return;
        }

        setPasswordVisibility(inputId, input.type === 'password');
    });
    document.body.addEventListener('click', (event) => {
        bindActions(event).catch((error) => showToast(error.message, 'error'));
    });
    document.body.addEventListener('change', (event) => {
        const pageSizeSelect = event.target.closest('[data-page-size-select]');
        if (!pageSizeSelect) {
            return;
        }

        setPageSize(pageSizeSelect.dataset.pageSizeSelect, pageSizeSelect.value);
        rerenderCollection(pageSizeSelect.dataset.pageSizeSelect);
    });
    window.addEventListener('resize', () => {
        window.requestAnimationFrame(syncMemberDepartmentListHeight);
    });
}

async function boot() {
    bindEvents();
    updateMemberCaptureUi();
    const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
    const isLoginPage = normalizedPath === '/admin/login' || Boolean(elements.loginForm && !elements.adminView);
    const isDashboardPage = normalizedPath === '/admin' || Boolean(elements.adminView && !elements.loginForm);

    if (isLoginPage) {
        showAdminView(false);
        if (window.FaceAPI.tokenStore.get()) {
            try {
                await window.FaceAPI.auth.me();
                window.location.replace('/admin');
                return;
            } catch (error) {
                window.FaceAPI.tokenStore.set('');
            }
        }
        return;
    }

    if (isDashboardPage) {
        if (!window.FaceAPI.tokenStore.get()) {
            window.location.replace('/admin/login');
            return;
        }
        try {
            await refreshData();
            showAdminView(true);
        } catch (error) {
            window.FaceAPI.tokenStore.set('');
            window.location.replace('/admin/login');
        }
        return;
    }
}

boot().catch((error) => {
    setServerStatus('Khoi tao that bai', 'error');
    showToast(error.message, 'error');
});
