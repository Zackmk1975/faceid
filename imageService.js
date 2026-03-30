const fs = require('fs-extra');
const path = require('path');
const { Jimp } = require('jimp');

const ROOT_DIR = __dirname;
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');

function slugify(text) {
    return String(text || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[\u0111\u0110]/g, (char) => (char === '\u0111' ? 'd' : 'D'))
        .replace(/[^\w\s-]+/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function sanitizeSegment(value, fallback = 'item') {
    const slug = slugify(value);
    return slug || fallback;
}

function safeExtension(fileName, fallback = '.jpg') {
    const extension = path.extname(String(fileName || '')).toLowerCase();
    if (!extension || extension.length > 8) {
        return fallback;
    }
    return extension;
}

function relativeUploadPath(...segments) {
    return `/${path.join('uploads', ...segments).replace(/\\/g, '/')}`;
}

function absolutePath(relativePath) {
    const normalized = String(relativePath || '').replace(/^\/+/, '');
    return path.join(ROOT_DIR, normalized);
}

async function saveBufferFile(file, folderSegments, prefix) {
    if (!file?.buffer) {
        return null;
    }

    const extension = safeExtension(file.originalname, '.jpg');
    const timestamp = Date.now();
    const randomPart = Math.random().toString(36).slice(2, 8);
    const fileName = `${sanitizeSegment(prefix, 'file')}-${timestamp}-${randomPart}${extension}`;
    const targetDir = path.join(UPLOADS_DIR, ...folderSegments.map((value) => sanitizeSegment(value)));
    await fs.ensureDir(targetDir);

    const absoluteTarget = path.join(targetDir, fileName);
    await fs.writeFile(absoluteTarget, file.buffer);

    return relativeUploadPath(...folderSegments.map((value) => sanitizeSegment(value)), fileName);
}

async function removePaths(paths) {
    for (const relativePath of paths || []) {
        if (!relativePath) {
            continue;
        }

        try {
            await fs.remove(absolutePath(relativePath));
        } catch (error) {
            // Best effort cleanup.
        }
    }
}

async function composeWelcomeImage(options) {
    const originalAbs = absolutePath(options.originalImagePath);
    if (!await fs.pathExists(originalAbs)) {
        return null;
    }

    const baseImage = await Jimp.read(originalAbs);
    const frameAbs = options.frameImagePath ? absolutePath(options.frameImagePath) : null;

    if (frameAbs && await fs.pathExists(frameAbs)) {
        const frameImage = await Jimp.read(frameAbs);
        frameImage.resize({
            w: baseImage.bitmap.width,
            h: baseImage.bitmap.height,
        });
        baseImage.composite(frameImage, 0, 0);
    }

    const folderSegments = (options.folderSegments || ['checkins']).map((value) =>
        sanitizeSegment(value)
    );
    const targetDir = path.join(UPLOADS_DIR, ...folderSegments);
    await fs.ensureDir(targetDir);

    const targetName = `${sanitizeSegment(options.filePrefix || 'welcome')}-${Date.now()}.jpg`;
    const absoluteTarget = path.join(targetDir, targetName);
    await baseImage.write(absoluteTarget);

    return relativeUploadPath(...folderSegments, targetName);
}

module.exports = {
    ROOT_DIR,
    UPLOADS_DIR,
    slugify,
    sanitizeSegment,
    absolutePath,
    saveBufferFile,
    removePaths,
    composeWelcomeImage,
};
