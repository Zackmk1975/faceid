require('dotenv').config({ quiet: true });

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MIGRATIONS_DIR = path.join(__dirname, 'sql', 'migrations');

let poolPromise = null;
let initPromise = null;

function parseBoolean(value, fallback) {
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

function shouldUseTrustedDriver() {
    return parseBoolean(process.env.DB_TRUSTED_CONNECTION, false);
}

const sql = (() => {
    if (shouldUseTrustedDriver()) {
        try {
            return require('mssql/msnodesqlv8');
        } catch (error) {
            throw new Error(
                'DB_TRUSTED_CONNECTION=true nhung chua cai driver msnodesqlv8. Hay chay: npm install msnodesqlv8'
            );
        }
    }

    return require('mssql');
})();

function parseServerTarget(value) {
    const rawValue = String(value || '.\\SQLEXPRESS').trim();
    const normalized = rawValue
        .replace(/^\(local\)/i, 'localhost')
        .replace(/^\./, 'localhost');

    if (normalized.includes('\\')) {
        const [serverPart, instanceName] = normalized.split('\\');
        return {
            server: serverPart || 'localhost',
            instanceName: instanceName || undefined,
        };
    }

    return {
        server: normalized || 'localhost',
        instanceName: undefined,
    };
}

function envConnectionParts() {
    const serverTarget = process.env.DB_SERVER || '.\\SQLEXPRESS';
    const database = process.env.DB_NAME || 'demo_ddbvbt';
    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;
    const port = Number(process.env.DB_PORT || 1433);
    const encrypt = parseBoolean(process.env.DB_ENCRYPT, false);
    const trustServerCertificate = parseBoolean(
        process.env.DB_TRUST_SERVER_CERTIFICATE,
        true
    );
    const trustedConnection = parseBoolean(process.env.DB_TRUSTED_CONNECTION, false);
    const driver = process.env.DB_DRIVER || '';

    return {
        serverTarget,
        database,
        user,
        password,
        port,
        encrypt,
        trustServerCertificate,
        trustedConnection,
        driver,
    };
}

function urlConnectionParts() {
    if (!process.env.DB_CONNECTION_STRING) {
        return null;
    }

    try {
        const url = new URL(process.env.DB_CONNECTION_STRING);
        const queryInstance = url.searchParams.get('instanceName');
        const queryServer = url.searchParams.get('server');
        const hostPort = url.port ? Number(url.port) : undefined;

        return {
            serverTarget: queryServer || url.hostname || '.\\SQLEXPRESS',
            database: (url.pathname || '').replace(/^\/+/, '') || 'demo_ddbvbt',
            user: decodeURIComponent(url.username || ''),
            password: decodeURIComponent(url.password || ''),
            port: hostPort,
            instanceName: queryInstance || undefined,
            encrypt: parseBoolean(url.searchParams.get('encrypt'), false),
            trustServerCertificate: parseBoolean(
                url.searchParams.get('trustServerCertificate'),
                true
            ),
            trustedConnection: parseBoolean(
                url.searchParams.get('trustedConnection') || url.searchParams.get('trusted_connection'),
                false
            ),
            driver: url.searchParams.get('driver') || '',
        };
    } catch (error) {
        return null;
    }
}

function connectionParts() {
    return urlConnectionParts() || envConnectionParts();
}

function usingTrustedConnection() {
    return Boolean(connectionParts().trustedConnection);
}

function getConnectionInfo() {
    const parts = connectionParts();
    const parsed = parseServerTarget(parts.serverTarget);
    const instanceName = parts.instanceName || parsed.instanceName;

    return {
        mode: 'sqlserver',
        authMode: parts.trustedConnection ? 'windows' : 'sql',
        server: parsed.server,
        instanceName,
        port: instanceName ? null : Number(parts.port || 1433),
        database: parts.database || 'demo_ddbvbt',
    };
}

function buildConnectionConfig(databaseOverride) {
    const parts = connectionParts();
    const parsed = parseServerTarget(parts.serverTarget);
    const database = databaseOverride || parts.database || 'demo_ddbvbt';
    const trustedConnection = Boolean(parts.trustedConnection);
    const instanceName = parts.instanceName || parsed.instanceName;

    if (trustedConnection) {
        const config = {
            server: parsed.server,
            database,
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000,
            },
            options: {
                trustedConnection: true,
                enableArithAbort: true,
                encrypt: parts.encrypt,
                trustServerCertificate: parts.trustServerCertificate,
            },
        };

        if (parts.driver) {
            config.driver = parts.driver;
        }

        if (instanceName) {
            config.options.instanceName = instanceName;
        } else {
            config.port = Number(parts.port || 1433);
        }

        return config;
    }

    const user = parts.user || process.env.DB_USER;
    const password = parts.password || process.env.DB_PASSWORD;

    if (!user || !password) {
        throw new Error(
            'Missing SQL Server credentials. Set DB_USER and DB_PASSWORD, or enable DB_TRUSTED_CONNECTION=true for local Windows Authentication.'
        );
    }

    const config = {
        server: parsed.server,
        database,
        user,
        password,
        pool: {
            max: 10,
            min: 0,
            idleTimeoutMillis: 30000,
        },
        options: {
            enableArithAbort: true,
            encrypt: parts.encrypt,
            trustServerCertificate: parts.trustServerCertificate,
        },
    };

    if (instanceName) {
        config.options.instanceName = instanceName;
    } else {
        config.port = Number(parts.port || 1433);
    }

    return config;
}

function splitSqlBatches(script) {
    return String(script || '')
        .split(/^\s*GO\s*$/gim)
        .map((batch) => batch.trim())
        .filter(Boolean);
}

function readSqlFile(filePath) {
    return fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
}

function computeChecksum(script) {
    return crypto.createHash('sha256').update(String(script || ''), 'utf8').digest('hex');
}

function listMigrationFiles() {
    if (!fs.existsSync(MIGRATIONS_DIR)) {
        return [];
    }

    return fs
        .readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.sql'))
        .map((entry) => entry.name)
        .sort((left, right) => left.localeCompare(right, 'en'));
}

async function ensureDatabaseExists() {
    const { database } = getConnectionInfo();
    const escapedDbName = database.replace(/]/g, ']]');
    const masterConfig = buildConnectionConfig('master');
    const masterPool = new sql.ConnectionPool(masterConfig);

    try {
        await masterPool.connect();
        await masterPool.request().batch(`
            IF DB_ID(N'${database.replace(/'/g, "''")}') IS NULL
            BEGIN
                CREATE DATABASE [${escapedDbName}];
            END
        `);
    } finally {
        await masterPool.close();
    }
}

async function getPool() {
    if (!poolPromise) {
        poolPromise = (async () => {
            await ensureDatabaseExists();
            return sql.connect(buildConnectionConfig());
        })().catch((error) => {
            poolPromise = null;
            throw error;
        });
    }

    return poolPromise;
}

async function ensureMigrationHistoryTable(pool) {
    await pool.request().batch(`
        IF OBJECT_ID(N'dbo.SchemaMigrationHistory', N'U') IS NULL
        BEGIN
            CREATE TABLE dbo.SchemaMigrationHistory (
                IdMigrationHistory INT IDENTITY(1,1) PRIMARY KEY,
                MigrationKey NVARCHAR(255) NOT NULL UNIQUE,
                Checksum NVARCHAR(64) NOT NULL,
                AppliedAt DATETIME2 NOT NULL
                    CONSTRAINT DF_SchemaMigrationHistory_AppliedAt DEFAULT SYSDATETIME()
            );
        END
    `);
}

async function getAppliedMigrations(pool) {
    await ensureMigrationHistoryTable(pool);

    const result = await pool.request().query(`
        SELECT MigrationKey, Checksum
        FROM dbo.SchemaMigrationHistory
        ORDER BY MigrationKey
    `);

    return new Map(
        result.recordset.map((row) => [
            String(row.MigrationKey || ''),
            String(row.Checksum || '').toLowerCase(),
        ])
    );
}

async function runMigration(pool, migrationKey, script, checksum) {
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        const batches = splitSqlBatches(script);

        for (const batch of batches) {
            await new sql.Request(transaction).batch(batch);
        }

        await new sql.Request(transaction)
            .input('MigrationKey', sql.NVarChar(255), migrationKey)
            .input('Checksum', sql.NVarChar(64), checksum)
            .query(`
                INSERT INTO dbo.SchemaMigrationHistory (MigrationKey, Checksum)
                VALUES (@MigrationKey, @Checksum)
            `);

        await transaction.commit();
    } catch (error) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            // Keep the original migration error as the primary failure.
        }
        throw error;
    }
}

async function applyPendingMigrations(pool) {
    const migrationFiles = listMigrationFiles();

    if (migrationFiles.length === 0) {
        throw new Error(`No SQL migrations found in ${MIGRATIONS_DIR}`);
    }

    const appliedMigrations = await getAppliedMigrations(pool);

    for (const migrationFile of migrationFiles) {
        const filePath = path.join(MIGRATIONS_DIR, migrationFile);
        const script = readSqlFile(filePath);
        const checksum = computeChecksum(script);
        const appliedChecksum = appliedMigrations.get(migrationFile);

        if (appliedChecksum) {
            if (appliedChecksum !== checksum.toLowerCase()) {
                throw new Error(
                    `Migration ${migrationFile} was changed after being applied. Do not edit old migrations; create a new file in sql/migrations instead.`
                );
            }

            continue;
        }

        await runMigration(pool, migrationFile, script, checksum);
    }
}

async function initializeDatabase() {
    if (!initPromise) {
        initPromise = (async () => {
            const pool = await getPool();
            await applyPendingMigrations(pool);
        })().catch((error) => {
            initPromise = null;
            throw error;
        });
    }

    return initPromise;
}

module.exports = {
    sql,
    getPool,
    getConnectionInfo,
    initializeDatabase,
    usingTrustedConnection,
};
