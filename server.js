const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');
const { getConnectionInfo } = require('./db');
const {
    StorageError,
    initializeStorage,
    authenticateUser,
    getUserById,
    getReferenceData,
    getDashboard,
    getBootstrapData,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    listOrganizations,
    saveOrganization,
    setOrganizationStatus,
    deleteOrganization,
    listOrganizationTypes,
    saveOrganizationType,
    setOrganizationTypeStatus,
    deleteOrganizationType,
    getSystemSettings,
    updateSystemSettings,
    listUsers,
    saveUser,
    setUserStatus,
    deleteUser,
    listRoles,
    saveRole,
    deleteRole,
    listPermissionDefinitions,
    savePermissionDefinition,
    deletePermissionDefinition,
    listPositions,
    savePosition,
    setPositionStatus,
    deletePosition,
    listMembers,
    getMemberDetail,
    getMemberDeleteImpact,
    saveMember,
    setMemberStatus,
    deleteMember,
    listEvents,
    getEventDetail,
    saveEvent,
    deleteEvent,
    deleteEventDocument,
    listCheckins,
    listFeedback,
    clearEventCheckins,
    listPublicEvents,
    getPublicEvent,
    accessPublicEvent,
    listPublicFeed,
    resolveCheckinCandidate,
    resolveManualCheckinCandidate,
    createCheckinRecord,
    getCheckinById,
    submitFeedback,
} = require('./sqlStorage');
const {
    ROOT_DIR,
    UPLOADS_DIR,
    saveBufferFile,
    removePaths,
    composeWelcomeImage,
} = require('./imageService');
const {
    createAuthToken,
    verifyAuthToken,
} = require('./security');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const IS_PRODUCTION = String(process.env.NODE_ENV || '').trim().toLowerCase() === 'production';
const UPLOAD_MAX_FILE_SIZE = Number(process.env.UPLOAD_MAX_FILE_SIZE || 15 * 1024 * 1024);

if (IS_PRODUCTION && !process.env.APP_TOKEN_SECRET) {
    throw new Error('APP_TOKEN_SECRET is required when NODE_ENV=production.');
}

fs.ensureDirSync(UPLOADS_DIR);

function parseBoolean(value, fallback = false) {
    if (value === undefined || value === null || value === '') {
        return fallback;
    }

    const normalized = String(value).trim().toLowerCase();
    if (['1', 'true', 'yes', 'y', 'on'].includes(normalized)) {
        return true;
    }
    if (['0', 'false', 'no', 'n', 'off'].includes(normalized)) {
        return false;
    }
    return fallback;
}

function allowedOrigins() {
    return String(process.env.CORS_ORIGINS || '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
}

const trustProxy = process.env.TRUST_PROXY;
if (trustProxy !== undefined && trustProxy !== '') {
    const normalizedTrustProxy = String(trustProxy).trim().toLowerCase();
    if (['true', 'false', '1', '0', 'yes', 'no', 'on', 'off'].includes(normalizedTrustProxy)) {
        app.set('trust proxy', parseBoolean(trustProxy, true));
    } else if (/^\d+$/.test(String(trustProxy).trim())) {
        app.set('trust proxy', Number(trustProxy));
    } else {
        app.set('trust proxy', trustProxy);
    }
}

app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    if (IS_PRODUCTION) {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
});

app.use(cors({
    origin(origin, callback) {
        const configuredOrigins = allowedOrigins();
        if (!origin || configuredOrigins.length === 0 || configuredOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error('Origin is not allowed by CORS'));
    },
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(UPLOADS_DIR, {
    maxAge: IS_PRODUCTION ? '7d' : 0,
    etag: true,
}));
app.get('/', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});
app.get('/admin', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'admin', 'index.html'));
});
app.get('/admin/', (req, res) => {
    res.redirect(301, '/admin');
});
app.get('/admin/login', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'admin', 'login.html'));
});
app.get('/admin/login/', (req, res) => {
    res.redirect(301, '/admin/login');
});
app.get('/index.html', (req, res) => {
    res.redirect(301, '/');
});
app.get('/admin.html', (req, res) => {
    res.redirect(301, '/admin/login');
});
app.get('/admin/index.html', (req, res) => {
    res.redirect(301, '/admin');
});
app.get('/admin/login.html', (req, res) => {
    res.redirect(301, '/admin/login');
});
app.use(express.static(PUBLIC_DIR, {
    maxAge: IS_PRODUCTION ? '1d' : 0,
    etag: true,
}));

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: UPLOAD_MAX_FILE_SIZE,
    },
});

function respondError(res, error) {
    if (error instanceof StorageError) {
        res.status(error.statusCode).json({
            success: false,
            error: error.message,
        });
        return;
    }

    res.status(500).json({
        success: false,
        error: error?.message || 'Internal server error',
    });
}

function authTokenFromRequest(req) {
    const header = String(req.headers.authorization || '');
    if (header.toLowerCase().startsWith('bearer ')) {
        return header.slice(7).trim();
    }

    return String(req.headers['x-auth-token'] || '').trim();
}

async function requireAuth(req, res, next) {
    try {
        const token = authTokenFromRequest(req);
        const tokenPayload = verifyAuthToken(token);
        if (!tokenPayload) {
            res.status(401).json({ success: false, error: 'Phien dang nhap da het han hoac khong hop le.' });
            return;
        }

        const freshUser = await getUserById(tokenPayload.sub);
        if (!freshUser || !freshUser.isActive) {
            res.status(401).json({ success: false, error: 'Tai khoan khong con hop le.' });
            return;
        }

        req.authToken = token;
        req.user = freshUser;
        next();
    } catch (error) {
        respondError(res, error);
    }
}

function getClientIp(req) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    return forwarded || req.socket?.remoteAddress || '';
}

function parseJsonArrayBody(value) {
    if (!value) {
        return [];
    }

    if (Array.isArray(value)) {
        return value;
    }

    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

async function buildMemberFaceRecords(req) {
    const files = Array.isArray(req.files?.images) ? req.files.images : [];
    const descriptors = parseJsonArrayBody(req.body.descriptors);
    const signatures = parseJsonArrayBody(req.body.signatures);
    const memberCode = String(req.body.code || req.body.memberCode || 'member').trim() || 'member';
    const savedPaths = [];
    const faceRecords = [];

    if (files.length === 0) {
        return { savedPaths, faceRecords };
    }

    if (descriptors.length !== files.length) {
        throw new StorageError(400, 'So luong descriptor khong khop voi so anh goc.');
    }

    for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const imagePath = await saveBufferFile(
            file,
            ['members', memberCode, 'originals'],
            `face-${index + 1}`
        );
        savedPaths.push(imagePath);
        faceRecords.push({
            sortOrder: index,
            imagePath,
            descriptor: descriptors[index],
            signature: signatures[index] || [],
        });
    }

    return { savedPaths, faceRecords };
}

async function buildEventAssets(req) {
    const eventName = String(req.body.name || req.body.eventName || 'event').trim() || 'event';
    const files = req.files || {};
    const savedPaths = [];
    const assets = {
        venueImagePath: undefined,
        welcomeFramePath: undefined,
        documents: [],
    };

    if (files.venueImage?.[0]) {
        assets.venueImagePath = await saveBufferFile(
            files.venueImage[0],
            ['events', eventName, 'venue'],
            'venue'
        );
        savedPaths.push(assets.venueImagePath);
    }

    if (files.welcomeFrame?.[0]) {
        assets.welcomeFramePath = await saveBufferFile(
            files.welcomeFrame[0],
            ['events', eventName, 'frames'],
            'welcome'
        );
        savedPaths.push(assets.welcomeFramePath);
    }

    for (const documentFile of files.documents || []) {
        const filePath = await saveBufferFile(
            documentFile,
            ['events', eventName, 'documents'],
            'document'
        );
        savedPaths.push(filePath);
        assets.documents.push({
            originalName: documentFile.originalname,
            filePath,
        });
    }

    return { savedPaths, assets };
}

async function persistPublicCheckinAssets(candidate, captureFile) {
    const savedPaths = [];
    let rawImagePath = null;

    if (captureFile?.buffer) {
        rawImagePath = await saveBufferFile(
            captureFile,
            ['checkins', `event-${candidate.event.id}`, `member-${candidate.member.id}`],
            'raw'
        );
        savedPaths.push(rawImagePath);
    }

    const welcomeImagePath = candidate.event.showWelcomeFrame
        ? await composeWelcomeImage({
            originalImagePath: candidate.member.originalImagePath,
            frameImagePath: candidate.event.welcomeFramePath,
            folderSegments: ['checkins', `event-${candidate.event.id}`, `member-${candidate.member.id}`],
            filePrefix: 'welcome',
        })
        : null;

    if (welcomeImagePath) {
        savedPaths.push(welcomeImagePath);
    }

    return {
        savedPaths,
        rawImagePath,
        welcomeImagePath,
    };
}

app.get('/api/health', (req, res) => {
    const connection = getConnectionInfo();
    res.json({
        success: true,
        data: {
            time: new Date().toISOString(),
            authMode: connection.authMode,
            database: connection.database,
            server: connection.instanceName
                ? `${connection.server}\\${connection.instanceName}`
                : `${connection.server}:${connection.port}`,
        },
    });
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const user = await authenticateUser(req.body.username, req.body.password);
        const token = createAuthToken(user);
        res.json({ success: true, data: { token, user } });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
    res.json({ success: true, data: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ success: true, data: req.user });
});

app.get('/api/bootstrap', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await getBootstrapData(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/reference-data', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await getReferenceData(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/departments', requireAuth, async (req, res) => {
    try {
        const reference = await getReferenceData(req.user);
        res.json({ success: true, data: reference.departments });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/dashboard', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await getDashboard(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/settings', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await getSystemSettings(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/settings', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await updateSystemSettings(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/departments', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await createDepartment(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/departments/:id', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await updateDepartment(req.user, req.params.id, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/departments/:id', requireAuth, async (req, res) => {
    try {
        await deleteDepartment(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/organizations', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listOrganizations(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/organizations', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveOrganization(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/organizations/:id', requireAuth, async (req, res) => {
    try {
        res.json({
            success: true,
            data: await saveOrganization(req.user, { ...req.body, id: Number(req.params.id) }),
        });
    } catch (error) {
        respondError(res, error);
    }
});

app.patch('/api/organizations/:id/status', requireAuth, async (req, res) => {
    try {
        res.json({
            success: true,
            data: await setOrganizationStatus(req.user, req.params.id, req.body.isActive),
        });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/organizations/:id', requireAuth, async (req, res) => {
    try {
        await deleteOrganization(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/organization-types', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listOrganizationTypes(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/organization-types', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveOrganizationType(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/organization-types/:id', requireAuth, async (req, res) => {
    try {
        res.json({
            success: true,
            data: await saveOrganizationType(req.user, { ...req.body, id: Number(req.params.id) }),
        });
    } catch (error) {
        respondError(res, error);
    }
});

app.patch('/api/organization-types/:id/status', requireAuth, async (req, res) => {
    try {
        res.json({
            success: true,
            data: await setOrganizationTypeStatus(req.user, req.params.id, req.body.isActive),
        });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/organization-types/:id', requireAuth, async (req, res) => {
    try {
        await deleteOrganizationType(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/users', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listUsers(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/users', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveUser(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/users/:id', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveUser(req.user, { ...req.body, id: Number(req.params.id) }) });
    } catch (error) {
        respondError(res, error);
    }
});

app.patch('/api/users/:id/status', requireAuth, async (req, res) => {
    try {
        await setUserStatus(req.user, req.user.id, req.params.id, req.body.isActive);
        res.json({ success: true, data: await listUsers(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/users/:id', requireAuth, async (req, res) => {
    try {
        await deleteUser(req.user, req.user.id, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/roles', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listRoles(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/roles', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveRole(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/roles/:id', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await saveRole(req.user, { ...req.body, id: Number(req.params.id) }) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/roles/:id', requireAuth, async (req, res) => {
    try {
        await deleteRole(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/permissions', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listPermissionDefinitions(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/permissions', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await savePermissionDefinition(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/permissions/:id', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await savePermissionDefinition(req.user, { ...req.body, id: Number(req.params.id) }) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/permissions/:id', requireAuth, async (req, res) => {
    try {
        await deletePermissionDefinition(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/positions', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listPositions(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/positions', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await savePosition(req.user, req.body) });
    } catch (error) {
        respondError(res, error);
    }
});

app.put('/api/positions/:id', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await savePosition(req.user, { ...req.body, id: Number(req.params.id) }) });
    } catch (error) {
        respondError(res, error);
    }
});

app.patch('/api/positions/:id/status', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await setPositionStatus(req.user, req.params.id, req.body.isActive) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/positions/:id', requireAuth, async (req, res) => {
    try {
        await deletePosition(req.user, req.params.id);
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/members', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listMembers(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/members/:id', requireAuth, async (req, res) => {
    try {
        const member = await getMemberDetail(req.user, req.params.id);
        if (!member) {
            res.status(404).json({ success: false, error: 'Khong tim thay thanh vien.' });
            return;
        }
        res.json({ success: true, data: member });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/members/:id/delete-impact', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await getMemberDeleteImpact(req.user, req.params.id) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/members', requireAuth, upload.fields([{ name: 'images', maxCount: 8 }]), async (req, res) => {
    let savedPaths = [];
    try {
        const memberPayload = await buildMemberFaceRecords(req);
        savedPaths = memberPayload.savedPaths;
        const result = await saveMember(req.user, req.body, memberPayload.faceRecords);
        await removePaths(result.cleanupPaths);
        res.json({ success: true, data: result.members });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.put('/api/members/:id', requireAuth, upload.fields([{ name: 'images', maxCount: 8 }]), async (req, res) => {
    let savedPaths = [];
    try {
        const memberPayload = await buildMemberFaceRecords(req);
        savedPaths = memberPayload.savedPaths;
        const result = await saveMember(req.user, { ...req.body, id: Number(req.params.id) }, memberPayload.faceRecords);
        await removePaths(result.cleanupPaths);
        res.json({ success: true, data: result.members });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.patch('/api/members/:id/status', requireAuth, async (req, res) => {
    try {
        await setMemberStatus(req.user, req.params.id, req.body.isActive);
        res.json({ success: true, data: await listMembers(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/members/:id', requireAuth, async (req, res) => {
    try {
        const cleanupPaths = await deleteMember(req.user, req.params.id, {
            force: parseBoolean(req.query.force, false),
        });
        await removePaths(cleanupPaths);
        res.json({ success: true, data: await listMembers(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/events', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listEvents(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/events/:id', requireAuth, async (req, res) => {
    try {
        const event = await getEventDetail(req.user, req.params.id);
        if (!event) {
            res.status(404).json({ success: false, error: 'Khong tim thay su kien.' });
            return;
        }
        res.json({ success: true, data: event });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/events', requireAuth, upload.fields([
    { name: 'venueImage', maxCount: 1 },
    { name: 'welcomeFrame', maxCount: 1 },
    { name: 'documents', maxCount: 50 },
]), async (req, res) => {
    let savedPaths = [];
    try {
        const eventPayload = await buildEventAssets(req);
        savedPaths = eventPayload.savedPaths;
        const result = await saveEvent(req.user, req.body, eventPayload.assets);
        await removePaths(result.cleanupPaths);
        res.json({ success: true, data: result.events });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.put('/api/events/:id', requireAuth, upload.fields([
    { name: 'venueImage', maxCount: 1 },
    { name: 'welcomeFrame', maxCount: 1 },
    { name: 'documents', maxCount: 50 },
]), async (req, res) => {
    let savedPaths = [];
    try {
        const eventPayload = await buildEventAssets(req);
        savedPaths = eventPayload.savedPaths;
        const result = await saveEvent(req.user, { ...req.body, id: Number(req.params.id) }, eventPayload.assets);
        await removePaths(result.cleanupPaths);
        res.json({ success: true, data: result.events });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.delete('/api/events/:id/documents/:documentId', requireAuth, async (req, res) => {
    try {
        const cleanupPath = await deleteEventDocument(req.user, req.params.id, req.params.documentId);
        await removePaths(cleanupPath ? [cleanupPath] : []);
        res.json({ success: true, data: await getEventDetail(req.user, req.params.id) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/events/:id/clear-checkins', requireAuth, async (req, res) => {
    try {
        const cleanupPaths = await clearEventCheckins(req.user, req.params.id);
        await removePaths(cleanupPaths);
        res.json({ success: true, data: await listCheckins(req.user, { eventId: req.params.id }) });
    } catch (error) {
        respondError(res, error);
    }
});

app.delete('/api/events/:id', requireAuth, async (req, res) => {
    try {
        const cleanupPaths = await deleteEvent(req.user, req.params.id);
        await removePaths(cleanupPaths);
        res.json({ success: true, data: await listEvents(req.user) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/checkins', requireAuth, async (req, res) => {
    try {
        res.json({
            success: true,
            data: await listCheckins(req.user, {
                eventId: req.query.eventId,
                departmentId: req.query.departmentId,
            }),
        });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/feedback', requireAuth, async (req, res) => {
    try {
        res.json({ success: true, data: await listFeedback(req.user, req.query.eventId || null) });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/public/events', async (req, res) => {
    try {
        res.json({ success: true, data: await listPublicEvents() });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/public/events/:id', async (req, res) => {
    try {
        const event = await getPublicEvent(req.params.id);
        if (!event) {
            res.status(404).json({ success: false, error: 'Khong tim thay su kien.' });
            return;
        }
        res.json({ success: true, data: event });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/public/events/:id/access', async (req, res) => {
    try {
        const event = await accessPublicEvent(req.params.id, String(req.body.accessPassword || ''));
        res.json({ success: true, data: event });
    } catch (error) {
        respondError(res, error);
    }
});

app.get('/api/public/events/:id/feed', async (req, res) => {
    try {
        const feed = await listPublicFeed(req.params.id);
        res.json({ success: true, data: feed.slice(0, 12) });
    } catch (error) {
        respondError(res, error);
    }
});

app.post('/api/public/checkin', upload.single('capture'), async (req, res) => {
    let savedPaths = [];
    try {
        const descriptor = parseJsonArrayBody(req.body.descriptor);
        const candidate = await resolveCheckinCandidate(
            Number(req.body.eventId),
            descriptor,
            String(req.body.accessPassword || '')
        );

        const persistedAssets = await persistPublicCheckinAssets(candidate, req.file);
        savedPaths = persistedAssets.savedPaths;

        const checkinId = await createCheckinRecord({
            eventId: candidate.event.id,
            memberId: candidate.member.id,
            ipAddress: getClientIp(req),
            rawImagePath: persistedAssets.rawImagePath,
            welcomeImagePath: persistedAssets.welcomeImagePath,
            matchDistance: candidate.matchDistance,
            confidence: candidate.confidence,
        });

        const checkin = await getCheckinById(checkinId);
        res.json({
            success: true,
            data: {
                checkin,
                member: candidate.member,
                event: await getPublicEvent(candidate.event.id),
            },
        });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.post('/api/public/manual-checkin', upload.single('capture'), async (req, res) => {
    let savedPaths = [];
    try {
        const candidate = await resolveManualCheckinCandidate(
            Number(req.body.eventId),
            {
                memberId: Number(req.body.memberId || 0),
                fullName: String(req.body.fullName || ''),
                departmentId: Number(req.body.departmentId || 0),
            },
            String(req.body.accessPassword || '')
        );

        const persistedAssets = await persistPublicCheckinAssets(candidate, req.file);
        savedPaths = persistedAssets.savedPaths;

        const checkinId = await createCheckinRecord({
            eventId: candidate.event.id,
            memberId: candidate.member.id,
            ipAddress: getClientIp(req),
            rawImagePath: persistedAssets.rawImagePath,
            welcomeImagePath: persistedAssets.welcomeImagePath,
            matchDistance: candidate.matchDistance,
            confidence: candidate.confidence,
        });

        const checkin = await getCheckinById(checkinId);
        res.json({
            success: true,
            data: {
                checkin,
                member: candidate.member,
                event: await getPublicEvent(candidate.event.id),
            },
        });
    } catch (error) {
        await removePaths(savedPaths);
        respondError(res, error);
    }
});

app.post('/api/public/events/:id/feedback', async (req, res) => {
    try {
        await submitFeedback(req.params.id, req.body.memberId, req.body.feedbackText, getClientIp(req));
        res.json({ success: true, data: true });
    } catch (error) {
        respondError(res, error);
    }
});

app.use((error, req, res, next) => {
    if (error?.message === 'Origin is not allowed by CORS') {
        res.status(403).json({
            success: false,
            error: 'Origin khong duoc phep truy cap API.',
        });
        return;
    }

    next(error);
});

initializeStorage()
    .then(() => {
        app.listen(PORT, () => {
            const connection = getConnectionInfo();
            console.log(`Server listening on port ${PORT}`);
            console.log(`SQL Server: ${connection.server}${connection.instanceName ? `\\${connection.instanceName}` : `:${connection.port}`} / ${connection.database} / auth=${connection.authMode}`);
        });
    })
    .catch((error) => {
        console.error('Failed to initialize storage:', error);
        process.exitCode = 1;
    });
