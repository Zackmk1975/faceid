const { verifyPassword, hashPassword } = require('../security');
const { sql, getPool, StorageError, getUserById } = require('./common');

async function getUserCredentialRow(userName) {
    const pool = await getPool();
    const result = await pool.request()
        .input('UserName', sql.NVarChar(100), String(userName || '').trim())
        .query(`
            SELECT
                u.IdUser,
                u.UserName,
                u.PasswordHash,
                u.IsActive
            FROM AppUser AS u
            WHERE u.UserName = @UserName
        `);

    return result.recordset[0] || null;
}

async function authenticateUser(userName, password) {
    const row = await getUserCredentialRow(userName);
    if (!row || !verifyPassword(password, row.PasswordHash)) {
        throw new StorageError(401, 'Sai ten dang nhap hoac mat khau.');
    }

    if (!row.IsActive) {
        throw new StorageError(403, 'Tai khoan da bi khoa.');
    }

    const pool = await getPool();
    const request = pool.request()
        .input('UserId', sql.Int, row.IdUser)
        .input('PasswordHash', sql.NVarChar(255), row.PasswordHash.includes(':') ? row.PasswordHash : hashPassword(password));

    await request.query(`
            UPDATE AppUser
            SET
                PasswordHash = @PasswordHash,
                LastLoginDate = SYSDATETIME()
            WHERE IdUser = @UserId
        `);

    return getUserById(row.IdUser);
}

module.exports = {
    authenticateUser,
};
