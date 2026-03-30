const crypto = require('crypto');

const TOKEN_TTL_MS = Number(process.env.AUTH_TOKEN_TTL_MS || 12 * 60 * 60 * 1000);
const TOKEN_SECRET = String(process.env.APP_TOKEN_SECRET || 'dev-faceid-token-secret-change-me');

function normalizePassword(value) {
    return String(value || '');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const normalized = normalizePassword(password);
    if (!normalized) {
        throw new Error('Password is required');
    }

    const derived = crypto.scryptSync(normalized, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

function verifyPassword(password, hashedValue) {
    const normalizedStoredValue = String(hashedValue || '');
    if (!normalizedStoredValue.includes(':')) {
        return normalizePassword(password) === normalizedStoredValue;
    }

    const [salt, storedHash] = normalizedStoredValue.split(':');
    if (!salt || !storedHash) {
        return false;
    }

    const derived = crypto
        .scryptSync(normalizePassword(password), salt, 64)
        .toString('hex');

    const left = Buffer.from(derived, 'hex');
    const right = Buffer.from(storedHash, 'hex');

    if (left.length !== right.length) {
        return false;
    }

    return crypto.timingSafeEqual(left, right);
}

function base64urlEncode(value) {
    return Buffer.from(value)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}

function base64urlDecode(value) {
    const normalized = String(value || '')
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
    return Buffer.from(padded, 'base64').toString('utf8');
}

function signTokenSegment(segment) {
    return crypto
        .createHmac('sha256', TOKEN_SECRET)
        .update(segment)
        .digest('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}

function createAuthToken(user) {
    const payload = {
        v: 1,
        sub: Number(user.id),
        role: String(user.roleCode || ''),
        iat: Date.now(),
        exp: Date.now() + TOKEN_TTL_MS,
    };
    const encodedPayload = base64urlEncode(JSON.stringify(payload));
    const signature = signTokenSegment(encodedPayload);
    return `${encodedPayload}.${signature}`;
}

function verifyAuthToken(token) {
    const rawToken = String(token || '').trim();
    if (!rawToken || !rawToken.includes('.')) {
        return null;
    }

    const [encodedPayload, incomingSignature] = rawToken.split('.', 2);
    const expectedSignature = signTokenSegment(encodedPayload);

    const left = Buffer.from(incomingSignature || '', 'utf8');
    const right = Buffer.from(expectedSignature, 'utf8');
    if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) {
        return null;
    }

    try {
        const payload = JSON.parse(base64urlDecode(encodedPayload));
        if (!payload?.sub || !payload?.exp || Date.now() > Number(payload.exp)) {
            return null;
        }
        return payload;
    } catch (error) {
        return null;
    }
}

module.exports = {
    TOKEN_TTL_MS,
    hashPassword,
    verifyPassword,
    createAuthToken,
    verifyAuthToken,
};
