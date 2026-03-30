const elements = {
    eventMonthFilter: document.getElementById('eventMonthFilter'),
    eventPageSize: document.getElementById('eventPageSize'),
    eventListSummary: document.getElementById('eventListSummary'),
    eventList: document.getElementById('eventList'),
    eventPagination: document.getElementById('eventPagination'),
    eventWorkspace: document.getElementById('eventWorkspace'),
    eventWorkspaceEmpty: document.getElementById('eventWorkspaceEmpty'),
    selectedEventBanner: document.getElementById('selectedEventBanner'),
    eventDetail: document.getElementById('eventDetail'),
    eventTabInfo: document.getElementById('eventTabInfo'),
    eventTabCheckin: document.getElementById('eventTabCheckin'),
    eventTabFeed: document.getElementById('eventTabFeed'),
    eventTabInfoBtn: document.getElementById('eventTabInfoBtn'),
    eventTabCheckinBtn: document.getElementById('eventTabCheckinBtn'),
    eventTabFeedBtn: document.getElementById('eventTabFeedBtn'),
    scanStatusTag: document.getElementById('scanStatusTag'),
    statusChip: document.querySelector('.status-chip'),
    video: document.getElementById('video'),
    canvas: document.getElementById('canvas'),
    statusDot: document.getElementById('statusDot'),
    statusText: document.getElementById('statusText'),
    statusHint: document.getElementById('statusHint'),
    scanBtn: document.getElementById('scanBtn'),
    stopBtn: document.getElementById('stopBtn'),
    refreshDataBtn: document.getElementById('refreshDataBtn'),
    resultContainer: document.getElementById('resultContainer'),
    feedbackSection: document.getElementById('feedbackSection'),
    feedbackText: document.getElementById('feedbackText'),
    submitFeedbackBtn: document.getElementById('submitFeedbackBtn'),
    toggleManualCheckinBtn: document.getElementById('toggleManualCheckinBtn'),
    manualCheckinNotice: document.getElementById('manualCheckinNotice'),
    manualCheckinPanel: document.getElementById('manualCheckinPanel'),
    manualMemberId: document.getElementById('manualMemberId'),
    manualFacultyId: document.getElementById('manualFacultyId'),
    manualDepartmentId: document.getElementById('manualDepartmentId'),
    submitManualCheckinBtn: document.getElementById('submitManualCheckinBtn'),
    attendanceFeed: document.getElementById('attendanceFeed'),
    feedSummary: document.getElementById('feedSummary'),
    toastStack: document.getElementById('toastStack'),
    eventPasswordModal: document.getElementById('eventPasswordModal'),
    eventPasswordTitle: document.getElementById('eventPasswordTitle'),
    eventPasswordPrompt: document.getElementById('eventPasswordPrompt'),
    eventPasswordInput: document.getElementById('eventPasswordInput'),
    confirmEventPasswordBtn: document.getElementById('confirmEventPasswordBtn'),
    cancelEventPasswordBtn: document.getElementById('cancelEventPasswordBtn'),
    closeEventPasswordModalBtn: document.getElementById('closeEventPasswordModalBtn'),
};

const EVENT_PAGE_SIZE_OPTIONS = [5, 15, 30, 50, 100];
const ctx = elements.canvas.getContext('2d');

const state = {
    events: [],
    currentEvent: null,
    currentEventId: null,
    feed: [],
    cameraActive: false,
    scanning: false,
    scanHandle: null,
    lastAttemptAt: 0,
    isBusy: false,
    currentMemberId: null,
    activeTab: 'info',
    infoTab: 'overview',
    eventList: {
        monthKey: '',
        page: 1,
        pageSize: 5,
    },
    eventPasswords: {},
    pendingPasswordEventId: null,
    manualCheckin: {
        visible: false,
        reason: '',
        memberId: '',
        facultyId: '',
        departmentId: '',
    },
};

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function joinMemberMeta(parts, fallback = '---') {
    const values = parts
        .map((value) => String(value || '').trim())
        .filter(Boolean);

    return values.length > 0 ? escapeHtml(values.join(' | ')) : fallback;
}

function setPasswordVisibility(inputId, visible) {
    const input = document.getElementById(inputId);
    const toggleButton = document.querySelector(`[data-password-toggle="${inputId}"]`);
    if (!input || !toggleButton) {
        return;
    }

    input.type = visible ? 'text' : 'password';
    toggleButton.textContent = visible ? 'An' : 'Hien';
}

function showToast(message, type = 'success', title = 'Thong bao') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.type = type;
    toast.innerHTML = `
        <div class="toast-title">${escapeHtml(title)}</div>
        <div class="toast-copy">${escapeHtml(message)}</div>
    `;
    elements.toastStack.appendChild(toast);
    window.setTimeout(() => toast.remove(), 4000);
}

function setStatus(title, hint, live = false, tag = 'San sang', tone = 'neutral') {
    elements.statusText.textContent = title;
    elements.statusHint.textContent = hint;
    elements.scanStatusTag.textContent = tag;
    elements.scanStatusTag.dataset.tone = tone;
    if (elements.statusChip) {
        elements.statusChip.dataset.tone = tone;
    }
    elements.statusDot.classList.toggle('is-live', live);
}

function formatDateTime(value) {
    if (!value) {
        return '---';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '---' : date.toLocaleString('vi-VN');
}

function formatEventWindow(event) {
    return `${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}`;
}

function formatDateShort(value) {
    if (!value) {
        return '---';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? '---'
        : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatTimeShort(value) {
    if (!value) {
        return '---';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? '---'
        : date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function clampText(value, limit = 180) {
    const normalized = String(value || '').trim();
    if (!normalized) {
        return '';
    }
    if (normalized.length <= limit) {
        return normalized;
    }
    return `${normalized.slice(0, limit).trim()}...`;
}

function monthKeyFromValue(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabelFromKey(monthKey) {
    if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) {
        return 'Tat ca thang';
    }
    const [year, month] = monthKey.split('-');
    return `Thang ${month}/${year}`;
}

function monthOptions() {
    const keys = [];
    const seen = new Set();
    state.events.forEach((event) => {
        const key = monthKeyFromValue(event.startTime);
        if (!key || seen.has(key)) {
            return;
        }
        seen.add(key);
        keys.push(key);
    });

    return [
        '<option value="">Tat ca thang bat dau</option>',
        ...keys.map((key) => `
            <option value="${key}" ${key === state.eventList.monthKey ? 'selected' : ''}>
                ${escapeHtml(monthLabelFromKey(key))}
            </option>
        `),
    ].join('');
}

function filteredEvents() {
    return state.events.filter((event) => {
        if (!state.eventList.monthKey) {
            return true;
        }
        return monthKeyFromValue(event.startTime) === state.eventList.monthKey;
    });
}

function paginatedEvents() {
    const items = filteredEvents();
    const pageSize = EVENT_PAGE_SIZE_OPTIONS.includes(Number(state.eventList.pageSize))
        ? Number(state.eventList.pageSize)
        : EVENT_PAGE_SIZE_OPTIONS[0];
    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(Math.max(totalItems, 1) / pageSize));
    const page = Math.min(Math.max(1, Number(state.eventList.page) || 1), totalPages);
    const startIndex = totalItems === 0 ? 0 : (page - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);

    state.eventList.page = page;
    state.eventList.pageSize = pageSize;

    return {
        items: items.slice(startIndex, endIndex),
        totalItems,
        totalPages,
        page,
        start: totalItems === 0 ? 0 : startIndex + 1,
        end: endIndex,
    };
}

function currentEventSummary() {
    return state.events.find((event) => Number(event.id) === Number(state.currentEventId)) || null;
}

function currentEventViewModel() {
    if (!state.currentEvent && !state.currentEventId) {
        return null;
    }

    const summary = currentEventSummary() || {};
    const detail = state.currentEvent || {};
    const detailSeatCount = Array.isArray(detail.seatAssignments) ? detail.seatAssignments.length : 0;
    const summarySeatCount = Number(summary.seatAssignmentCount || 0);
    const explicitDetailSeatCount = Number(detail.seatAssignmentCount || 0);

    return {
        ...summary,
        ...detail,
        seatAssignmentCount: Math.max(summarySeatCount, explicitDetailSeatCount, detailSeatCount, 0),
    };
}

function setInfoTab(tab) {
    state.infoTab = ['overview', 'content', 'departments', 'documents'].includes(tab)
        ? tab
        : 'overview';
    renderEventDetail();
}

function passwordRequiredForSelection(event) {
    return Boolean(event?.hasAccessPassword && (event?.isPrivate || event?.accessRequiredNow));
}

function eventAccessSummary(event) {
    if (passwordRequiredForSelection(event)) {
        return 'Can pass';
    }
    if (event?.isPrivate) {
        return 'Noi bo';
    }
    return 'Mo tu do';
}

function eventSelectionHint(event, isSelected) {
    if (isSelected) {
        return 'Su kien nay dang duoc hien o cot ben phai.';
    }
    if (passwordRequiredForSelection(event)) {
        return 'An de nhap pass va mo khu vuc checkin.';
    }
    return 'An de xem thong tin va vao khu vuc diem danh.';
}

function eventStatusBadge(event) {
    if (event.status === 'live') {
        return '<span class="tag" data-tone="success">Dang dien ra</span>';
    }
    if (event.status === 'upcoming') {
        return '<span class="tag" data-tone="warning">Sap dien ra</span>';
    }
    return '<span class="tag" data-tone="neutral">Da ket thuc</span>';
}

function participatingDepartments() {
    if (!state.currentEvent) {
        return [];
    }

    if (Array.isArray(state.currentEvent.participatingDepartments) && state.currentEvent.participatingDepartments.length > 0) {
        return state.currentEvent.participatingDepartments.map((department) => ({
            id: Number(department.id),
            name: department.name,
            typeName: department.typeName || '',
            parentDepartmentId: department.parentDepartmentId ? Number(department.parentDepartmentId) : null,
            parentDepartmentName: department.parentDepartmentName || '',
        }));
    }

    const departmentIds = Array.isArray(state.currentEvent.departmentIds) ? state.currentEvent.departmentIds : [];
    const departmentNames = Array.isArray(state.currentEvent.departmentNames) ? state.currentEvent.departmentNames : [];
    return departmentIds.map((id, index) => ({
        id: Number(id),
        name: departmentNames[index] || `Don vi ${id}`,
        typeName: '',
        parentDepartmentId: null,
        parentDepartmentName: '',
    }));
}

function manualMembers() {
    if (!Array.isArray(state.currentEvent?.manualMembers)) {
        return [];
    }

    return state.currentEvent.manualMembers.map((member) => ({
        id: Number(member.id),
        fullName: member.fullName || '',
        memberCode: member.memberCode || '',
        departmentId: Number(member.departmentId || 0),
        departmentName: member.departmentName || '',
        departmentTypeName: member.departmentTypeName || '',
        parentDepartmentId: member.parentDepartmentId ? Number(member.parentDepartmentId) : null,
        parentDepartmentName: member.parentDepartmentName || '',
    }));
}

function manualFacultyOptions() {
    const options = new Map();
    participatingDepartments().forEach((department) => {
        const facultyId = department.parentDepartmentId || department.id;
        const facultyName = department.parentDepartmentName || department.name;
        if (!options.has(facultyId)) {
            options.set(facultyId, { id: facultyId, name: facultyName });
        }
    });
    return Array.from(options.values());
}

function manualDepartmentsForFaculty(facultyId = Number(state.manualCheckin.facultyId || 0)) {
    const departments = participatingDepartments();
    if (!facultyId) {
        return departments;
    }
    return departments.filter((department) => Number(department.parentDepartmentId || department.id) === Number(facultyId));
}

function manualMembersForSelection() {
    const selectedDepartmentId = Number(state.manualCheckin.departmentId || 0);
    const selectedFacultyId = Number(state.manualCheckin.facultyId || 0);
    return manualMembers().filter((member) => {
        if (selectedDepartmentId && Number(member.departmentId) !== selectedDepartmentId) {
            return false;
        }
        if (selectedFacultyId) {
            const memberFacultyId = Number(member.parentDepartmentId || member.departmentId || 0);
            if (memberFacultyId !== selectedFacultyId) {
                return false;
            }
        }
        return true;
    });
}

function renderEventFilterControls() {
    elements.eventMonthFilter.innerHTML = monthOptions();
    elements.eventMonthFilter.value = state.eventList.monthKey;
    elements.eventPageSize.value = String(state.eventList.pageSize);
}

function renderEventList() {
    renderEventFilterControls();

    if (state.events.length === 0) {
        elements.eventListSummary.textContent = '0 su kien';
        elements.eventList.innerHTML = `
            <div class="empty-state empty-state-rich">
                <strong>Hien chua co su kien nao.</strong>
                <span>Khi co lich moi, danh sach checkin se duoc cap nhat tai day.</span>
            </div>
        `;
        elements.eventPagination.innerHTML = '';
        return;
    }

    const { items, totalItems, totalPages, page, start, end } = paginatedEvents();
    elements.eventListSummary.textContent = totalItems === 0
        ? 'Khong co su kien phu hop'
        : `${start}-${end} / ${totalItems} su kien`;

    if (items.length === 0) {
        elements.eventList.innerHTML = `
            <div class="empty-state empty-state-rich">
                <strong>Khong co su kien nao trong bo loc hien tai.</strong>
                <span>Thu doi thang bat dau hoac tang so su kien moi trang de xem them.</span>
            </div>
        `;
        elements.eventPagination.innerHTML = '';
        return;
    }

    elements.eventList.innerHTML = items.map((event) => {
        const isSelected = Number(state.currentEventId) === Number(event.id);
        return `
            <button
                class="event-pick-card ${isSelected ? 'is-active' : ''}"
                type="button"
                data-event-select-id="${event.id}"
            >
                <div class="event-pick-head">
                    <div class="event-pick-title">
                        <strong>${escapeHtml(event.name)}</strong>
                        <span class="event-pick-window">${escapeHtml(formatEventWindow(event))}</span>
                        <div class="event-pick-meta">
                            ${eventStatusBadge(event)}
                            ${event.isPrivate ? '<span class="tag" data-tone="dark">Noi bo</span>' : '<span class="tag" data-tone="info">Cong khai</span>'}
                            ${passwordRequiredForSelection(event) ? '<span class="tag" data-tone="warning">Can pass</span>' : ''}
                        </div>
                    </div>
                    <span class="event-pick-count">
                        <strong>${escapeHtml(String(event.checkinCount || 0))}</strong>
                        <small>da vao</small>
                    </span>
                </div>
                <div class="event-pick-detail-grid">
                    <div class="event-pick-stat">
                        <small>Ngay bat dau</small>
                        <strong>${escapeHtml(formatDateShort(event.startTime))}</strong>
                    </div>
                    <div class="event-pick-stat">
                        <small>Khung gio</small>
                        <strong>${escapeHtml(`${formatTimeShort(event.startTime)} - ${formatTimeShort(event.endTime)}`)}</strong>
                    </div>
                    <div class="event-pick-stat">
                        <small>Truy cap</small>
                        <strong>${escapeHtml(eventAccessSummary(event))}</strong>
                    </div>
                </div>
                <div class="event-pick-footer">
                    <span class="event-pick-note">${escapeHtml(eventSelectionHint(event, isSelected))}</span>
                    <span class="event-pick-cta">${isSelected ? 'Dang xem' : 'Xem chi tiet'}</span>
                </div>
            </button>
        `;
    }).join('');

    if (totalPages <= 1) {
        elements.eventPagination.innerHTML = '';
        return;
    }

    elements.eventPagination.innerHTML = `
        <button class="btn btn-secondary" type="button" data-event-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Truoc</button>
        <span class="pager-chip">Trang ${page}/${totalPages}</span>
        <button class="btn btn-secondary" type="button" data-event-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Sau</button>
    `;
}

function renderSelectedEventBanner() {
    if (!state.currentEvent) {
        elements.selectedEventBanner.innerHTML = '';
        return;
    }

    const summary = currentEventViewModel() || state.currentEvent;
    const departmentNames = participatingDepartments().map((department) => department.name);
    elements.selectedEventBanner.innerHTML = `
        <div class="selected-event-copy">
            <div class="selected-event-meta">
                ${eventStatusBadge(summary)}
                ${summary.isPrivate ? '<span class="tag" data-tone="dark">Su kien noi bo</span>' : '<span class="tag" data-tone="info">Su kien cong khai</span>'}
                ${passwordRequiredForSelection(summary) ? '<span class="tag" data-tone="warning">Da vao bang pass</span>' : ''}
            </div>
            <h2 class="headline">${escapeHtml(summary.name)}</h2>
            <p class="selected-event-window">${escapeHtml(formatEventWindow(summary))}</p>
            <p class="selected-event-support">
                ${escapeHtml(passwordRequiredForSelection(summary)
                    ? 'Truy cap su kien dang duoc bao ve bang pass.'
                    : 'Su kien nay da san sang de xem thong tin va tien hanh diem danh.')}
            </p>
            <div class="event-highlight-list">
                ${departmentNames.length > 0
                    ? departmentNames.map((name) => `<span class="department-chip">${escapeHtml(name)}</span>`).join('')
                    : '<span class="department-chip">Tat ca don vi</span>'}
            </div>
        </div>
        <div class="selected-event-stats">
            <div class="selected-stat-card">
                <span>Da tham gia</span>
                <strong>${escapeHtml(String(summary.checkinCount || 0))}</strong>
            </div>
            <div class="selected-stat-card">
                <span>Tai lieu</span>
                <strong>${escapeHtml(String(summary.documentCount || 0))}</strong>
            </div>
            <div class="selected-stat-card">
                <span>Cho ngoi da xep</span>
                <strong>${escapeHtml(String(summary.seatAssignmentCount || 0))}</strong>
            </div>
        </div>
    `;
}

function renderEventDetail() {
    if (!state.currentEvent) {
        elements.eventDetail.innerHTML = `
            <div class="empty-state empty-state-rich">
                <strong>Chon su kien de xem thong tin chi tiet.</strong>
                <span>Noi dung, don vi tham gia va tai lieu hoi nghi se hien tai day.</span>
            </div>
        `;
        return;
    }

    const summary = currentEventViewModel() || state.currentEvent;
    const venueImageUrl = state.currentEvent.venueImagePath
        ? window.FaceAPI.assetUrl(state.currentEvent.venueImagePath)
        : '';
    const departmentsMarkup = participatingDepartments()
        .map((department) => `<span class="department-chip">${escapeHtml(department.name)}</span>`)
        .join('');
    const documentsMarkup = (state.currentEvent.documents || []).length > 0
        ? state.currentEvent.documents.map((document) => `
            <a class="document-item" href="${window.FaceAPI.assetUrl(document.filePath)}" target="_blank" rel="noreferrer">
                <span>${escapeHtml(document.originalName)}</span>
                <small>Mo tai lieu</small>
            </a>
        `).join('')
        : '<div class="empty-state empty-state-rich"><strong>Su kien nay chua co tai lieu dinh kem.</strong><span>Khi admin cap nhat tai lieu, danh sach se hien tai day.</span></div>';
    const infoTabs = [
        { key: 'overview', label: 'Tong quan' },
        { key: 'content', label: 'Noi dung' },
        { key: 'departments', label: 'Don vi' },
        { key: 'documents', label: 'Tai lieu' },
    ];
    let infoPanelMarkup = '';

    if (state.infoTab === 'content') {
        infoPanelMarkup = `
            <section class="event-rich-grid">
                <article class="detail-card">
                    <h4>Chuong trinh su kien</h4>
                    <div class="content-block">${escapeHtml(state.currentEvent.programContent || 'Chua cap nhat.')}</div>
                </article>
                <article class="detail-card">
                    <h4>Noi quy hoi nghi</h4>
                    <div class="content-block">${escapeHtml(state.currentEvent.rulesContent || 'Chua cap nhat.')}</div>
                </article>
            </section>
        `;
    } else if (state.infoTab === 'departments') {
        infoPanelMarkup = `
            <section class="event-rich-grid event-rich-grid-single">
                <article class="detail-card">
                    <h4>Don vi tham gia</h4>
                    <div class="department-list">
                        ${departmentsMarkup || '<div class="empty-state">Khong co don vi nao duoc gan.</div>'}
                    </div>
                </article>
            </section>
        `;
    } else if (state.infoTab === 'documents') {
        infoPanelMarkup = `
            <section class="event-rich-grid event-rich-grid-single">
                <article class="event-documents-card">
                    <h3 class="headline" style="font-size: 1.05rem;">Tai lieu hoi nghi</h3>
                    <div class="document-list">${documentsMarkup}</div>
                </article>
            </section>
        `;
    } else {
        infoPanelMarkup = `
            <section class="event-rich-grid">
                <article class="detail-card">
                    <h4>Thong tin hoi truong</h4>
                    <div class="content-block">${escapeHtml(state.currentEvent.venueInfo || 'Chua cap nhat.')}</div>
                </article>
                <article class="detail-card">
                    <h4>Vi tri cho ngoi</h4>
                    <div class="content-block">${escapeHtml(state.currentEvent.seatingInfo || 'Chua cap nhat.')}</div>
                </article>
            </section>
        `;
    }

    elements.eventDetail.innerHTML = `
        <section class="event-info-hero ${venueImageUrl ? 'has-image' : ''}">
            ${venueImageUrl ? `<img class="event-hero-image" src="${venueImageUrl}" alt="Hoi truong su kien">` : ''}
            <div class="event-hero-overlay"></div>
            <div class="event-hero-copy">
                <span class="eyebrow">${escapeHtml(summary.isPrivate ? 'Su kien noi bo' : 'Su kien cong khai')}</span>
                <h3 class="headline">${escapeHtml(state.currentEvent.name)}</h3>
                <p>${escapeHtml(formatEventWindow(state.currentEvent))}</p>
                <div class="event-highlight-list">
                    ${departmentsMarkup || '<span class="department-chip">Tat ca don vi</span>'}
                </div>
                <div class="event-hero-caption">
                    ${escapeHtml(clampText(state.currentEvent.venueInfo || state.currentEvent.programContent || 'Thong tin chi tiet se hien ben duoi.'))}
                </div>
            </div>
            <div class="event-summary-card">
                <h3 class="headline">Tong quan su kien</h3>
                <div class="event-summary-grid">
                    <div class="info-card">
                        <span>Hoi truong</span>
                        <strong>${escapeHtml(state.currentEvent.venueName || '---')}</strong>
                    </div>
                    <div class="info-card">
                        <span>Da tham gia</span>
                        <strong>${escapeHtml(String(summary.checkinCount || 0))} nguoi</strong>
                    </div>
                    <div class="info-card">
                        <span>Pass su kien</span>
                        <strong>${passwordRequiredForSelection(summary) ? 'Dang yeu cau' : 'Khong can'}</strong>
                    </div>
                    <div class="info-card">
                        <span>Gop y</span>
                        <strong>${state.currentEvent.allowFeedback ? 'Duoc phep' : 'Da tat'}</strong>
                    </div>
                </div>
                <div class="toolbar">
                    <button class="btn btn-primary" type="button" data-switch-event-tab="checkin">Sang tab diem danh</button>
                    <button class="btn btn-secondary" type="button" data-switch-event-tab="feed">Xem luot gan day</button>
                </div>
            </div>
        </section>

        <section class="event-info-stack">
            <nav class="event-subtab-nav" aria-label="Thong tin chi tiet su kien">
                ${infoTabs.map((tab) => `
                    <button
                        class="event-subtab-btn ${state.infoTab === tab.key ? 'is-active' : ''}"
                        type="button"
                        data-event-info-tab="${tab.key}"
                    >${escapeHtml(tab.label)}</button>
                `).join('')}
            </nav>
            ${infoPanelMarkup}
        </section>
    `;
}

function renderFeed() {
    elements.feedSummary.textContent = `${state.feed.length} ban ghi`;
    if (!state.currentEvent) {
        elements.attendanceFeed.innerHTML = '<div class="empty-state">Chon su kien de xem luot checkin gan nhat.</div>';
        return;
    }

    if (state.feed.length === 0) {
        elements.attendanceFeed.innerHTML = '<div class="empty-state">Chua co luot diem danh nao.</div>';
        return;
    }

    elements.attendanceFeed.innerHTML = state.feed.map((item) => `
        <article class="attendance-item">
            <strong>${escapeHtml(item.memberName)}</strong>
            <span>${joinMemberMeta([item.memberCode, item.departmentName])}</span>
            <span>${escapeHtml(formatDateTime(item.checkinTime))} | ${escapeHtml(item.ipAddress || '---')}</span>
        </article>
    `).join('');
}

function renderResultPlaceholder(message = 'Ket qua checkin se hien o day ngay sau khi he thong ghi nhan thanh cong.') {
    elements.resultContainer.innerHTML = `<div class="empty-state empty-state-rich"><strong>Cho luot checkin moi</strong><span>${escapeHtml(message)}</span></div>`;
}

function renderManualSelectionOptions() {
    const faculties = manualFacultyOptions();

    if (state.manualCheckin.facultyId && !faculties.some((faculty) => Number(faculty.id) === Number(state.manualCheckin.facultyId))) {
        state.manualCheckin.facultyId = '';
    }

    const departments = manualDepartmentsForFaculty();
    if (state.manualCheckin.departmentId && !departments.some((department) => Number(department.id) === Number(state.manualCheckin.departmentId))) {
        state.manualCheckin.departmentId = '';
    }

    const members = manualMembersForSelection();
    if (state.manualCheckin.memberId && !members.some((member) => Number(member.id) === Number(state.manualCheckin.memberId))) {
        state.manualCheckin.memberId = '';
    }

    elements.manualFacultyId.innerHTML = [
        '<option value="">Chon khoa</option>',
        ...faculties.map((faculty) => `
            <option value="${faculty.id}" ${Number(state.manualCheckin.facultyId || 0) === Number(faculty.id) ? 'selected' : ''}>
                ${escapeHtml(faculty.name)}
            </option>
        `),
    ].join('');

    elements.manualDepartmentId.innerHTML = [
        '<option value="">Chon don vi</option>',
        ...departments.map((department) => `
            <option value="${department.id}" ${Number(state.manualCheckin.departmentId || 0) === Number(department.id) ? 'selected' : ''}>
                ${escapeHtml(department.name)}
            </option>
        `),
    ].join('');

    elements.manualMemberId.innerHTML = [
        '<option value="">Chon ho va ten</option>',
        ...members.map((member) => `
            <option value="${member.id}" ${Number(state.manualCheckin.memberId || 0) === Number(member.id) ? 'selected' : ''}>
                ${escapeHtml(member.fullName)}${member.departmentName ? ` - ${escapeHtml(member.departmentName)}` : ''}
            </option>
        `),
    ].join('');
}

function renderManualCheckinPanel() {
    elements.manualCheckinPanel.hidden = !state.manualCheckin.visible;
    elements.toggleManualCheckinBtn.textContent = state.manualCheckin.visible ? 'Dong form chon tay' : 'Mo form chon tay';

    if (state.manualCheckin.reason) {
        elements.manualCheckinNotice.hidden = false;
        elements.manualCheckinNotice.textContent = state.manualCheckin.reason;
    } else {
        elements.manualCheckinNotice.hidden = true;
        elements.manualCheckinNotice.textContent = '';
    }

    renderManualSelectionOptions();
}

function updateScanControls() {
    const canScan = Boolean(state.currentEvent);
    elements.scanBtn.disabled = !canScan || state.isBusy || state.scanning;
    elements.stopBtn.disabled = !state.cameraActive && !state.scanning;

    if (!canScan) {
        elements.scanBtn.textContent = 'Bat dau quet';
        return;
    }

    if (state.scanning) {
        elements.scanBtn.textContent = 'Dang quet...';
        return;
    }

    elements.scanBtn.textContent = state.cameraActive ? 'Quet lai' : 'Bat dau quet';
}

function renderActiveTab() {
    const hasEvent = Boolean(state.currentEvent);
    const activeTab = hasEvent ? state.activeTab : 'info';
    const tabs = [
        ['info', elements.eventTabInfoBtn, elements.eventTabInfo],
        ['checkin', elements.eventTabCheckinBtn, elements.eventTabCheckin],
        ['feed', elements.eventTabFeedBtn, elements.eventTabFeed],
    ];

    tabs.forEach(([tab, button, panel]) => {
        const isActive = tab === activeTab;
        button.classList.toggle('is-active', isActive);
        panel.hidden = !isActive;
    });
}

function renderWorkspace() {
    const hasEvent = Boolean(state.currentEvent);
    elements.eventWorkspace.hidden = !hasEvent;
    elements.eventWorkspaceEmpty.hidden = hasEvent;

    if (!hasEvent) {
        return;
    }

    renderSelectedEventBanner();
    renderEventDetail();
    renderFeed();
    renderManualSelectionOptions();
    renderManualCheckinPanel();
    renderActiveTab();
    updateScanControls();
}

function resetCheckinView() {
    state.currentMemberId = null;
    state.manualCheckin.visible = false;
    state.manualCheckin.reason = '';
    state.manualCheckin.memberId = '';
    state.manualCheckin.facultyId = '';
    state.manualCheckin.departmentId = '';
    elements.feedbackSection.hidden = true;
    elements.feedbackText.value = '';
    renderManualCheckinPanel();
    renderResultPlaceholder();
    setStatus(
        'San sang cho luot quet moi',
        state.currentEvent ? `Su kien da chon: ${state.currentEvent.name}. Nhan "Bat dau quet".` : 'Chon su kien de bat dau checkin.',
        false,
        'San sang',
        'neutral'
    );
}

function clearCurrentEventSelection() {
    stopCamera();
    state.currentEvent = null;
    state.currentEventId = null;
    state.feed = [];
    state.currentMemberId = null;
    state.activeTab = 'info';
    state.infoTab = 'overview';
    state.manualCheckin.visible = false;
    state.manualCheckin.reason = '';
    state.manualCheckin.memberId = '';
    state.manualCheckin.facultyId = '';
    state.manualCheckin.departmentId = '';
    elements.feedbackSection.hidden = true;
    elements.feedbackText.value = '';
    elements.attendanceFeed.innerHTML = '<div class="empty-state">Chon su kien de xem luot checkin gan nhat.</div>';
    elements.feedSummary.textContent = '0 ban ghi';
    renderResultPlaceholder('Sau khi checkin thanh cong, ket qua se hien o day.');
    renderEventList();
    renderWorkspace();
}

function showManualCheckinPanel(visible, reason = '') {
    state.manualCheckin.visible = visible;
    state.manualCheckin.reason = visible ? String(reason || '').trim() : '';
    renderManualCheckinPanel();
    if (visible) {
        window.setTimeout(() => elements.manualMemberId.focus(), 60);
    }
}

function openEventPasswordModal(event, message = '') {
    state.pendingPasswordEventId = Number(event.id);
    elements.eventPasswordTitle.textContent = `Nhap pass de vao "${event.name}"`;
    elements.eventPasswordPrompt.textContent = message || 'Su kien nay la su kien noi bo hoac dang yeu cau mat khau. Nhap pass de tiep tuc.';
    elements.eventPasswordInput.value = state.eventPasswords[event.id] || '';
    setPasswordVisibility('eventPasswordInput', false);
    elements.eventPasswordModal.hidden = false;
    window.setTimeout(() => elements.eventPasswordInput.focus(), 60);
}

function closeEventPasswordModal() {
    elements.eventPasswordModal.hidden = true;
    state.pendingPasswordEventId = null;
    elements.eventPasswordInput.value = '';
}

async function accessEvent(eventId, options = {}) {
    const summary = state.events.find((event) => Number(event.id) === Number(eventId));
    if (!summary) {
        clearCurrentEventSelection();
        return false;
    }

    const explicitPassword = String(options.password || '').trim();
    const storedPassword = String(state.eventPasswords[summary.id] || '').trim();
    const accessPassword = explicitPassword || storedPassword;

    if (passwordRequiredForSelection(summary) && !accessPassword) {
        openEventPasswordModal(summary);
        return false;
    }

    try {
        const previousEventId = Number(state.currentEventId || 0);
        const eventDetail = await window.FaceAPI.public.access(summary.id, accessPassword);
        const feed = await window.FaceAPI.public.feed(summary.id);
        stopCamera();
        state.events = state.events.map((event) =>
            Number(event.id) === Number(summary.id)
                ? { ...event, ...eventDetail }
                : event
        );
        state.currentEvent = eventDetail;
        state.currentEventId = Number(summary.id);
        state.feed = feed;
        state.activeTab = options.keepTab && ['info', 'checkin', 'feed'].includes(state.activeTab) ? state.activeTab : 'info';
        if (!options.keepTab || previousEventId !== Number(summary.id)) {
            state.infoTab = 'overview';
        }
        if (accessPassword) {
            state.eventPasswords[summary.id] = accessPassword;
        }
        resetCheckinView();
        renderEventList();
        renderWorkspace();

        if (!options.silent) {
            setStatus(
                'Da vao su kien',
                `Su kien "${summary.name}" da san sang. Chuyen sang tab "Diem danh" de bat dau.`,
                false,
                'San sang',
                'info'
            );
        }

        return true;
    } catch (error) {
        if (error.status === 403 && passwordRequiredForSelection(summary)) {
            delete state.eventPasswords[summary.id];
            openEventPasswordModal(summary, 'Mat khau chua dung. Vui long nhap lai de vao su kien.');
            return false;
        }
        throw error;
    }
}

async function refreshCurrentEventData() {
    if (!state.currentEventId) {
        return;
    }

    const accessPassword = state.eventPasswords[state.currentEventId] || '';
    const [events, eventDetail, feed] = await Promise.all([
        window.FaceAPI.public.events(),
        window.FaceAPI.public.access(state.currentEventId, accessPassword),
        window.FaceAPI.public.feed(state.currentEventId),
    ]);

    state.events = events;
    state.currentEvent = eventDetail;
    state.feed = feed;
    renderEventList();
    renderWorkspace();
}

async function confirmSelectedEventPassword() {
    if (!state.pendingPasswordEventId) {
        closeEventPasswordModal();
        return;
    }

    const password = elements.eventPasswordInput.value.trim();
    if (!password) {
        showToast('Can nhap pass de vao su kien nay.', 'warning');
        elements.eventPasswordInput.focus();
        return;
    }

    const event = state.events.find((item) => Number(item.id) === Number(state.pendingPasswordEventId));
    if (!event) {
        closeEventPasswordModal();
        return;
    }

    const selected = await accessEvent(event.id, { password });
    if (selected) {
        closeEventPasswordModal();
        showToast(`Da vao su kien ${event.name}.`, 'success');
    }
}

async function loadEvents() {
    state.events = await window.FaceAPI.public.events();
    renderEventList();

    if (state.currentEventId && state.events.some((event) => Number(event.id) === Number(state.currentEventId))) {
        const currentSummary = currentEventSummary();
        const storedPassword = currentSummary ? state.eventPasswords[currentSummary.id] || '' : '';
        if (!passwordRequiredForSelection(currentSummary) || storedPassword) {
            const keptSelection = await accessEvent(state.currentEventId, { silent: true, keepTab: true, password: storedPassword });
            if (keptSelection) {
                return;
            }
        }
    }

    clearCurrentEventSelection();
}

function setActiveTab(tab) {
    if (!state.currentEvent) {
        return;
    }

    const normalizedTab = ['info', 'checkin', 'feed'].includes(tab) ? tab : 'info';
    if (state.activeTab === 'checkin' && normalizedTab !== 'checkin') {
        stopCamera();
    }

    state.activeTab = normalizedTab;
    renderActiveTab();

    if (normalizedTab === 'checkin') {
        setStatus(
            'San sang cho luot quet moi',
            `Su kien da chon: ${state.currentEvent.name}. Nhan "Bat dau quet".`,
            false,
            'San sang',
            'neutral'
        );
    }
}

async function startCamera() {
    if (!state.currentEvent) {
        throw new Error('Hay vao 1 su kien truoc khi bat dau quet.');
    }

    if (state.activeTab !== 'checkin') {
        setActiveTab('checkin');
    }

    if (!window.isSecureContext && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
        throw new Error('Trang checkin tren web can chay bang HTTPS de truy cap camera.');
    }

    if (state.cameraActive) {
        state.scanning = true;
        updateScanControls();
        setStatus('Dang quet khuon mat', 'Giu mat o giua khung hinh.', true, 'Dang quet', 'live');
        return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
    });
    elements.video.srcObject = stream;
    await elements.video.play();
    state.cameraActive = true;
    state.scanning = true;
    tick();
    updateScanControls();
    setStatus('Dang quet khuon mat', 'Giu mat o giua khung hinh.', true, 'Dang quet', 'live');
}

function stopCamera() {
    state.scanning = false;
    state.cameraActive = false;
    if (state.scanHandle) {
        cancelAnimationFrame(state.scanHandle);
        state.scanHandle = null;
    }

    const stream = elements.video.srcObject;
    if (stream) {
        stream.getTracks().forEach((track) => track.stop());
    }
    elements.video.srcObject = null;
    ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
    updateScanControls();

    setStatus(
        'San sang cho luot quet moi',
        state.currentEvent ? `Su kien da chon: ${state.currentEvent.name}. Nhan "Bat dau quet".` : 'Chon su kien de bat dau checkin.',
        false,
        'San sang',
        'neutral'
    );
}

function drawFrame() {
    const width = elements.video.videoWidth || 640;
    const height = elements.video.videoHeight || 480;
    if (!width || !height) {
        return;
    }

    if (elements.canvas.width !== width || elements.canvas.height !== height) {
        elements.canvas.width = width;
        elements.canvas.height = height;
    }

    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(elements.video, 0, 0, width, height);
    ctx.restore();
}

async function captureFile() {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = elements.video.videoWidth || 640;
    tempCanvas.height = elements.video.videoHeight || 480;
    tempCanvas.getContext('2d').drawImage(elements.video, 0, 0, tempCanvas.width, tempCanvas.height);
    const blob = await new Promise((resolve) => tempCanvas.toBlob(resolve, 'image/jpeg', 0.92));
    return new File([blob], `checkin-${Date.now()}.jpg`, { type: 'image/jpeg' });
}

async function captureOptionalFile() {
    if (!state.cameraActive || !elements.video.videoWidth || !elements.video.videoHeight) {
        return null;
    }

    try {
        return await captureFile();
    } catch (error) {
        return null;
    }
}

async function attemptCheckin() {
    if (!state.currentEvent || state.isBusy) {
        return;
    }

    state.isBusy = true;
    updateScanControls();

    try {
        const sample = await window.FaceAI.extractFaceSample(elements.video, {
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
            state.scanning = false;
            setStatus(
                'Chua tim thay khuon mat hop le',
                quality.reason || 'Hay canh lai khuon mat va thu lai.',
                false,
                'Can canh lai',
                'warning'
            );
            updateScanControls();
            return;
        }

        const capture = await captureFile();
        const result = await window.FaceAPI.public.checkin({
            eventId: state.currentEvent.id,
            accessPassword: state.eventPasswords[state.currentEvent.id] || '',
            descriptor: sample.descriptor,
            capture,
        });

        state.scanning = false;
        updateScanControls();
        renderCheckinResult(result, 'face');
        await refreshCurrentEventData();
        state.currentMemberId = result.member.id;
        elements.feedbackSection.hidden = !result.event.allowFeedback;
        setStatus('Checkin thanh cong', `Xin chao ${result.member.fullName}`, false, 'Thanh cong', 'success');
        showToast(`Da checkin cho ${result.member.fullName}`, 'success');
    } catch (error) {
        state.scanning = false;
        updateScanControls();

        if (error.status === 403 && state.currentEvent && passwordRequiredForSelection(state.currentEvent)) {
            delete state.eventPasswords[state.currentEvent.id];
            openEventPasswordModal(state.currentEvent, 'Mat khau vua nhap khong con hop le. Vui long nhap lai de tiep tuc.');
            return;
        }

        if ([404, 409].includes(Number(error.status || 0))) {
            showManualCheckinPanel(true, `${error.message} Ban co the diem danh thu cong bang cach chon ho ten, khoa va don vi.`);
        }

        setStatus('Checkin that bai', error.message, false, 'Loi', 'danger');
        showToast(error.message, 'error');
    } finally {
        state.isBusy = false;
        updateScanControls();
    }
}

function renderCheckinResult(result, mode = 'face') {
    const manualMode = mode === 'manual' || result?.checkin?.matchDistance === null;
    elements.resultContainer.innerHTML = `
        <article class="result-card">
            <div class="result-copy">
                <span class="tag ${manualMode ? 'is-warning' : 'is-success'}">${manualMode ? 'Diem danh thu cong' : 'Checkin thanh cong'}</span>
                <h3>${escapeHtml(result.member.fullName)}</h3>
                <p>${joinMemberMeta([result.member.code, result.member.departmentName])}</p>
                <p>${escapeHtml(result.event.name)}</p>
                ${result.member.seatLabel ? `<p><strong>Cho ngoi:</strong> ${escapeHtml(result.member.seatLabel)}</p>` : ''}
            </div>
            <div class="result-images">
                ${result.checkin.rawImagePath ? `<img src="${window.FaceAPI.assetUrl(result.checkin.rawImagePath)}" alt="Anh checkin">` : ''}
                ${result.checkin.welcomeImagePath ? `<img src="${window.FaceAPI.assetUrl(result.checkin.welcomeImagePath)}" alt="Anh welcome">` : ''}
            </div>
        </article>
    `;
}

function tick() {
    if (!state.cameraActive) {
        return;
    }

    drawFrame();
    if (state.scanning && !state.isBusy && Date.now() - state.lastAttemptAt > 900) {
        state.lastAttemptAt = Date.now();
        attemptCheckin();
    }

    state.scanHandle = requestAnimationFrame(tick);
}

async function submitManualCheckin() {
    if (!state.currentEvent) {
        showToast('Hay chon su kien truoc.', 'warning');
        return;
    }

    const memberId = Number(elements.manualMemberId.value || 0);
    const departmentId = Number(elements.manualDepartmentId.value || 0);
    const selectedMember = manualMembers().find((member) => Number(member.id) === memberId);

    if (!memberId || !selectedMember) {
        showToast('Can chon ho va ten.', 'warning');
        elements.manualMemberId.focus();
        return;
    }
    if (!departmentId) {
        showToast('Can chon don vi cong tac.', 'warning');
        elements.manualDepartmentId.focus();
        return;
    }

    const capture = await captureOptionalFile();
    const result = await window.FaceAPI.public.manualCheckin({
        eventId: state.currentEvent.id,
        accessPassword: state.eventPasswords[state.currentEvent.id] || '',
        memberId,
        fullName: selectedMember.fullName,
        departmentId,
        capture,
    });

    renderCheckinResult(result, 'manual');
    await refreshCurrentEventData();
    state.currentMemberId = result.member.id;
    elements.feedbackSection.hidden = !result.event.allowFeedback;
    state.manualCheckin.memberId = '';
    showManualCheckinPanel(false);
    setStatus('Diem danh thu cong thanh cong', `Da ghi nhan cho ${result.member.fullName}`, false, 'Thanh cong', 'success');
    showToast(`Da diem danh thu cong cho ${result.member.fullName}`, 'success');
}

async function submitFeedback() {
    if (!state.currentEvent || !state.currentMemberId) {
        showToast('Ban can checkin thanh cong truoc khi gui gop y.', 'warning');
        return;
    }

    await window.FaceAPI.public.feedback(state.currentEvent.id, {
        memberId: state.currentMemberId,
        feedbackText: elements.feedbackText.value.trim(),
    });
    elements.feedbackText.value = '';
    showToast('Da gui gop y.', 'success');
}

function handleManualCheckinError(error) {
    if (error.status === 403 && state.currentEvent && passwordRequiredForSelection(state.currentEvent)) {
        delete state.eventPasswords[state.currentEvent.id];
        openEventPasswordModal(state.currentEvent, 'Pass su kien khong con hop le. Vui long nhap lai de diem danh.');
        return;
    }
    showManualCheckinPanel(true, error.message);
    showToast(error.message, 'error');
}

function bindEvents() {
    elements.refreshDataBtn.addEventListener('click', () => loadEvents().catch((error) => showToast(error.message, 'error')));
    elements.scanBtn.addEventListener('click', () => startCamera().catch((error) => showToast(error.message, 'error')));
    elements.stopBtn.addEventListener('click', stopCamera);
    elements.submitFeedbackBtn.addEventListener('click', () => submitFeedback().catch((error) => showToast(error.message, 'error')));
    elements.toggleManualCheckinBtn.addEventListener('click', () => showManualCheckinPanel(!state.manualCheckin.visible));
    elements.submitManualCheckinBtn.addEventListener('click', () => {
        submitManualCheckin().catch(handleManualCheckinError);
    });
    elements.manualFacultyId.addEventListener('change', () => {
        state.manualCheckin.facultyId = elements.manualFacultyId.value;
        if (!manualDepartmentsForFaculty(Number(state.manualCheckin.facultyId || 0))
            .some((department) => Number(department.id) === Number(state.manualCheckin.departmentId || 0))) {
            state.manualCheckin.departmentId = '';
        }
        if (!manualMembersForSelection().some((member) => Number(member.id) === Number(state.manualCheckin.memberId || 0))) {
            state.manualCheckin.memberId = '';
        }
        renderManualCheckinPanel();
    });
    elements.manualDepartmentId.addEventListener('change', () => {
        state.manualCheckin.departmentId = elements.manualDepartmentId.value;
        const selectedDepartment = participatingDepartments().find(
            (department) => Number(department.id) === Number(state.manualCheckin.departmentId || 0)
        );
        if (selectedDepartment) {
            state.manualCheckin.facultyId = String(selectedDepartment.parentDepartmentId || selectedDepartment.id);
        }
        if (!manualMembersForSelection().some((member) => Number(member.id) === Number(state.manualCheckin.memberId || 0))) {
            state.manualCheckin.memberId = '';
        }
        renderManualCheckinPanel();
    });
    elements.manualMemberId.addEventListener('change', () => {
        state.manualCheckin.memberId = elements.manualMemberId.value;
        const selectedMember = manualMembers().find((member) => Number(member.id) === Number(state.manualCheckin.memberId || 0));
        if (selectedMember) {
            state.manualCheckin.departmentId = String(selectedMember.departmentId || '');
            state.manualCheckin.facultyId = String(selectedMember.parentDepartmentId || selectedMember.departmentId || '');
        }
        renderManualCheckinPanel();
    });
    elements.eventMonthFilter.addEventListener('change', () => {
        state.eventList.monthKey = elements.eventMonthFilter.value;
        state.eventList.page = 1;
        renderEventList();
    });
    elements.eventPageSize.addEventListener('change', () => {
        state.eventList.pageSize = Number(elements.eventPageSize.value || 5);
        state.eventList.page = 1;
        renderEventList();
    });
    elements.confirmEventPasswordBtn.addEventListener('click', () => confirmSelectedEventPassword().catch((error) => showToast(error.message, 'error')));
    elements.cancelEventPasswordBtn.addEventListener('click', closeEventPasswordModal);
    elements.closeEventPasswordModalBtn.addEventListener('click', closeEventPasswordModal);
    elements.eventPasswordModal.addEventListener('click', (event) => {
        if (event.target === elements.eventPasswordModal) {
            closeEventPasswordModal();
        }
    });
    elements.eventPasswordInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            confirmSelectedEventPassword().catch((error) => showToast(error.message, 'error'));
        }
    });

    document.body.addEventListener('click', (event) => {
        const toggleButton = event.target.closest('[data-password-toggle]');
        if (toggleButton) {
            const inputId = toggleButton.dataset.passwordToggle;
            const input = document.getElementById(inputId);
            if (input) {
                setPasswordVisibility(inputId, input.type === 'password');
            }
            return;
        }

        const eventCard = event.target.closest('[data-event-select-id]');
        if (eventCard) {
            accessEvent(eventCard.dataset.eventSelectId).catch((error) => showToast(error.message, 'error'));
            return;
        }

        const pageButton = event.target.closest('[data-event-page]');
        if (pageButton) {
            state.eventList.page = Number(pageButton.dataset.eventPage || 1);
            renderEventList();
            return;
        }

        const tabButton = event.target.closest('[data-event-tab]');
        if (tabButton) {
            setActiveTab(tabButton.dataset.eventTab);
            return;
        }

        const infoTabButton = event.target.closest('[data-event-info-tab]');
        if (infoTabButton) {
            setInfoTab(infoTabButton.dataset.eventInfoTab);
            return;
        }

        const switchTabButton = event.target.closest('[data-switch-event-tab]');
        if (switchTabButton) {
            setActiveTab(switchTabButton.dataset.switchEventTab);
        }
    });
}

async function boot() {
    bindEvents();
    renderResultPlaceholder();
    renderEventList();
    renderWorkspace();
    updateScanControls();
    setStatus('Dang nap AI va du lieu su kien', 'Vui long doi trong giay lat.', false, 'Dang tai', 'info');
    await window.FaceAI.ensureModels();
    await loadEvents();
    if (state.events.length === 0) {
        setStatus('Hien chua co su kien nao', 'Khi co lich moi, danh sach checkin se duoc cap nhat tai day.', false, 'Trong', 'warning');
        return;
    }
    setStatus('San sang chon su kien', 'Chon 1 su kien o cot ben trai de mo thong tin va khu vuc checkin.', false, 'San sang', 'neutral');
}

boot().catch((error) => {
    setStatus('Khoi tao that bai', error.message, false, 'Loi', 'danger');
    showToast(error.message, 'error');
});
