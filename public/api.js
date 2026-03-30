(() => {
    const DEFAULT_ORIGIN = 'http://localhost:3000';
    const TOKEN_KEY = 'faceid_token';
    let resolvedOrigin = '';

    function unique(values) {
        return values.filter((value, index) => value && values.indexOf(value) === index);
    }

    function buildBaseUrl(origin) {
        return `${String(origin || DEFAULT_ORIGIN).replace(/\/+$/, '')}/api`;
    }

    function configuredApiBase() {
        const metaValue = document.querySelector('meta[name="faceid-api-base"]')?.getAttribute('content');
        if (metaValue) {
            return String(metaValue).replace(/\/+$/, '');
        }

        const windowValue = window.__FACEID_API_BASE__;
        if (windowValue) {
            return String(windowValue).replace(/\/+$/, '');
        }

        return '';
    }

    function buildOriginCandidates() {
        const protocol = window.location.protocol;
        const hostname = window.location.hostname || '';
        const currentOrigin =
            protocol !== 'file:' && window.location.origin && window.location.origin !== 'null'
                ? window.location.origin
                : '';
        const candidates = [];
        const configuredBase = configuredApiBase();

        if (configuredBase) {
            candidates.push(configuredBase.replace(/\/api$/i, ''));
        }

        if (currentOrigin) {
            candidates.push(currentOrigin);
        }

        if (window.location.port === '3000' && currentOrigin) {
            candidates.push(currentOrigin);
        }

        if (protocol !== 'file:' && hostname && !currentOrigin) {
            candidates.push(`${protocol}//${hostname}:3000`);
        }

        candidates.push(DEFAULT_ORIGIN, 'http://127.0.0.1:3000');

        if (currentOrigin) {
            candidates.push(currentOrigin);
        }

        return unique(candidates);
    }

    function tokenStore() {
        return {
            get() {
                try {
                    return window.sessionStorage.getItem(TOKEN_KEY) || '';
                } catch (error) {
                    return window.__faceidToken || '';
                }
            },
            set(value) {
                window.__faceidToken = value;
                try {
                    if (value) {
                        window.sessionStorage.setItem(TOKEN_KEY, value);
                    } else {
                        window.sessionStorage.removeItem(TOKEN_KEY);
                    }
                } catch (error) {
                    // Ignore storage errors.
                }
            },
        };
    }

    function createConnectionError(lastError, attemptedOrigins) {
        const detail = lastError?.message ? ` Chi tiet: ${lastError.message}` : '';
        const tried = attemptedOrigins.length ? ` Da thu: ${attemptedOrigins.join(', ')}.` : '';
        return new Error(
            `Khong ket noi duoc backend API. Kiem tra domain deploy hoac bien cau hinh API base.${tried}${detail}`
        );
    }

    async function request(path, options = {}) {
        const origins = resolvedOrigin ? [resolvedOrigin] : buildOriginCandidates();
        let lastError = null;

        for (let index = 0; index < origins.length; index += 1) {
            const origin = origins[index];
            const hasMoreCandidates = index < origins.length - 1;

            try {
                const headers = { ...(options.headers || {}) };
                const token = tokenStore().get();
                if (!(options.body instanceof FormData) && !headers['Content-Type']) {
                    headers['Content-Type'] = 'application/json';
                }
                if (!headers.Authorization && token && options.auth !== false) {
                    headers.Authorization = `Bearer ${token}`;
                }

                const response = await fetch(`${buildBaseUrl(origin)}${path}`, {
                    ...options,
                    headers,
                });
                const payload = await response.json().catch(() => ({
                    success: false,
                    error: 'Phan hoi may chu khong hop le.',
                }));

                if (response.ok && payload.success !== false) {
                    resolvedOrigin = origin;
                    return payload.data;
                }

                if (response.status === 401 && options.auth !== false) {
                    tokenStore().set('');
                }

                const error = new Error(payload.error || `Request failed with status ${response.status}`);
                error.status = response.status;
                throw error;
            } catch (error) {
                lastError = error;
                if (error instanceof TypeError && hasMoreCandidates) {
                    continue;
                }
                if (error.status && error.status >= 400) {
                    throw error;
                }
            }
        }

        throw createConnectionError(lastError, origins);
    }

    function memberFormData(payload) {
        const formData = new FormData();
        const fields = ['id', 'fullName', 'code', 'departmentId', 'positionId', 'positionName', 'email', 'phone', 'notes'];
        fields.forEach((field) => {
            if (payload[field] !== undefined && payload[field] !== null && payload[field] !== '') {
                formData.append(field, payload[field]);
            }
        });

        formData.append('descriptors', JSON.stringify(payload.descriptors || []));
        formData.append('signatures', JSON.stringify(payload.signatures || []));

        (payload.images || []).forEach((file) => {
            formData.append('images', file, file.name);
        });

        return formData;
    }

    function eventFormData(payload) {
        const formData = new FormData();
        const fields = [
            'id',
            'name',
            'startTime',
            'endTime',
            'venueName',
            'venueInfo',
            'seatingInfo',
            'programContent',
            'rulesContent',
            'accessPassword',
        ];
        fields.forEach((field) => {
            if (payload[field] !== undefined && payload[field] !== null && payload[field] !== '') {
                formData.append(field, payload[field]);
            }
        });

        [
            'isPrivate',
            'requirePasswordOutsideWindow',
            'showWelcomeFrame',
            'allowFeedback',
            'isActive',
            'clearPassword',
            'clearVenueImage',
            'clearWelcomeFrame',
        ].forEach((field) => {
            formData.append(field, payload[field] ? 'true' : 'false');
        });

        formData.append('departmentIds', JSON.stringify(payload.departmentIds || []));
        formData.append('seatAssignments', JSON.stringify(payload.seatAssignments || []));

        if (payload.venueImage) {
            formData.append('venueImage', payload.venueImage, payload.venueImage.name);
        }
        if (payload.welcomeFrame) {
            formData.append('welcomeFrame', payload.welcomeFrame, payload.welcomeFrame.name);
        }
        (payload.documents || []).forEach((file) => {
            formData.append('documents', file, file.name);
        });

        return formData;
    }

    function checkinFormData(payload) {
        const formData = new FormData();
        formData.append('eventId', payload.eventId);
        formData.append('descriptor', JSON.stringify(payload.descriptor || []));
        if (payload.accessPassword) {
            formData.append('accessPassword', payload.accessPassword);
        }
        if (payload.capture) {
            formData.append('capture', payload.capture, payload.capture.name || 'capture.jpg');
        }
        return formData;
    }

    function manualCheckinFormData(payload) {
        const formData = new FormData();
        formData.append('eventId', payload.eventId);
        formData.append('memberId', payload.memberId || '');
        formData.append('fullName', payload.fullName || '');
        formData.append('departmentId', payload.departmentId || '');
        if (payload.accessPassword) {
            formData.append('accessPassword', payload.accessPassword);
        }
        if (payload.capture) {
            formData.append('capture', payload.capture, payload.capture.name || 'capture.jpg');
        }
        return formData;
    }

    const api = {
        get origin() {
            return resolvedOrigin || buildOriginCandidates()[0] || DEFAULT_ORIGIN;
        },
        request,
        tokenStore: tokenStore(),
        assetUrl(assetPath) {
            if (!assetPath) {
                return '';
            }
            if (/^https?:\/\//i.test(assetPath)) {
                return assetPath;
            }
            const origin = api.origin;
            return assetPath.startsWith('/') ? `${origin}${assetPath}` : `${origin}/${assetPath}`;
        },
        auth: {
            async login(username, password) {
                const data = await request('/auth/login', {
                    method: 'POST',
                    auth: false,
                    body: JSON.stringify({ username, password }),
                });
                tokenStore().set(data.token);
                return data;
            },
            async logout() {
                try {
                    await request('/auth/logout', { method: 'POST' });
                } finally {
                    tokenStore().set('');
                }
            },
            me() {
                return request('/auth/me');
            },
        },
        bootstrap: () => request('/bootstrap'),
        referenceData: () => request('/reference-data'),
        dashboard: () => request('/dashboard'),
        settings: {
            get: () => request('/settings'),
            update: (payload) => request('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
        },
        departments: {
            create: (payload) => request('/departments', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            remove: (id) => request(`/departments/${id}`, { method: 'DELETE' }),
        },
        organizations: {
            list: () => request('/organizations'),
            create: (payload) => request('/organizations', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/organizations/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            setStatus: (id, isActive) => request(`/organizations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
            remove: (id) => request(`/organizations/${id}`, { method: 'DELETE' }),
        },
        organizationTypes: {
            list: () => request('/organization-types'),
            create: (payload) => request('/organization-types', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/organization-types/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            setStatus: (id, isActive) => request(`/organization-types/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
            remove: (id) => request(`/organization-types/${id}`, { method: 'DELETE' }),
        },
        users: {
            list: () => request('/users'),
            create: (payload) => request('/users', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            setStatus: (id, isActive) => request(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
            remove: (id) => request(`/users/${id}`, { method: 'DELETE' }),
        },
        roles: {
            list: () => request('/roles'),
            create: (payload) => request('/roles', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/roles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            remove: (id) => request(`/roles/${id}`, { method: 'DELETE' }),
        },
        permissions: {
            list: () => request('/permissions'),
            create: (payload) => request('/permissions', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/permissions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            remove: (id) => request(`/permissions/${id}`, { method: 'DELETE' }),
        },
        positions: {
            list: () => request('/positions'),
            create: (payload) => request('/positions', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/positions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            setStatus: (id, isActive) => request(`/positions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
            remove: (id) => request(`/positions/${id}`, { method: 'DELETE' }),
        },
        members: {
            list: () => request('/members'),
            detail: (id) => request(`/members/${id}`),
            deleteImpact: (id) => request(`/members/${id}/delete-impact`),
            create: (payload) => request('/members', { method: 'POST', body: memberFormData(payload) }),
            update: (id, payload) => request(`/members/${id}`, { method: 'PUT', body: memberFormData(payload) }),
            setStatus: (id, isActive) => request(`/members/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
            remove: (id, options = {}) => request(`/members/${id}${options.force ? '?force=true' : ''}`, { method: 'DELETE' }),
        },
        events: {
            list: () => request('/events'),
            detail: (id) => request(`/events/${id}`),
            create: (payload) => request('/events', { method: 'POST', body: eventFormData(payload) }),
            update: (id, payload) => request(`/events/${id}`, { method: 'PUT', body: eventFormData(payload) }),
            remove: (id) => request(`/events/${id}`, { method: 'DELETE' }),
            deleteDocument: (eventId, documentId) => request(`/events/${eventId}/documents/${documentId}`, { method: 'DELETE' }),
            clearCheckins: (eventId) => request(`/events/${eventId}/clear-checkins`, { method: 'POST' }),
        },
        checkins: {
            list: (filters = {}) => {
                const params = new URLSearchParams();
                if (filters.eventId) {
                    params.set('eventId', filters.eventId);
                }
                if (filters.departmentId) {
                    params.set('departmentId', filters.departmentId);
                }
                return request(`/checkins${params.toString() ? `?${params.toString()}` : ''}`);
            },
        },
        feedback: {
            list: (eventId = '') => request(`/feedback${eventId ? `?eventId=${encodeURIComponent(eventId)}` : ''}`),
        },
        public: {
            events: () => request('/public/events', { auth: false }),
            event: (id) => request(`/public/events/${id}`, { auth: false }),
            access: (id, accessPassword = '') =>
                request(`/public/events/${id}/access`, {
                    method: 'POST',
                    auth: false,
                    body: JSON.stringify({ accessPassword }),
                }),
            feed: (id) => request(`/public/events/${id}/feed`, { auth: false }),
            checkin: (payload) => request('/public/checkin', { method: 'POST', auth: false, body: checkinFormData(payload) }),
            manualCheckin: (payload) =>
                request('/public/manual-checkin', {
                    method: 'POST',
                    auth: false,
                    body: manualCheckinFormData(payload),
                }),
            feedback: (eventId, payload) =>
                request(`/public/events/${eventId}/feedback`, {
                    method: 'POST',
                    auth: false,
                    body: JSON.stringify(payload),
                }),
        },
    };

    window.FaceAPI = api;
})();
