const db = require('../config/database');

const User = {
    // Felhasználó keresése email alapján (belépéshez)
    findByEmail: async (email) => {
        const sql = 'SELECT * FROM users WHERE email = ?';
        const results = await db.query(sql, [email]);
        return results[0];
    },

    // Új felhasználó létrehozása (regisztráció)
    create: async (username, email, password) => {
        const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        const result = await db.query(sql, [username, email, password]);
        return result.insertId;
    },

    // Felhasználó keresése ID alapján (session-höz)
    findById: async (id) => {
        const sql = 'SELECT id, username, email, role, is_banned, created_at FROM users WHERE id = ?';
        const results = await db.query(sql, [id]);
        return results[0];
    },

    // Jelszó frissítése
    updatePassword: async (id, hashedPassword) => {
        const sql = 'UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?';
        return await db.query(sql, [hashedPassword, id]);
    },

    // Felhasználónév frissítése
    updateUsername: async (id, username) => {
        const sql = 'UPDATE users SET username = ? WHERE id = ?';
        return await db.query(sql, [username, id]);
    },

    // Email frissítése
    updateEmail: async (id, email) => {
        const sql = 'UPDATE users SET email = ? WHERE id = ?';
        return await db.query(sql, [email, id]);
    },

    // Admin: Összes felhasználó
    findAll: async (limit = null, offset = 0) => {
        let sql = 'SELECT id, username, email, role, is_banned, created_at FROM users ORDER BY created_at DESC';
        const params = [];
        if (limit !== null) {
            sql += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);
        }
        return await db.query(sql, params);
    },

    // Admin: Felhasználók száma
    count: async () => {
        const sql = 'SELECT COUNT(*) as count FROM users';
        const result = await db.query(sql);
        return result[0].count;
    },

    // Admin: Legutóbbi 5 regisztráció
    getRecent: async () => {
        const sql = 'SELECT username, email, created_at FROM users ORDER BY created_at DESC LIMIT 5';
        return await db.query(sql);
    },

    // Admin: Tiltás státusz módosítása
    setBanStatus: async (id, isBanned) => {
        const sql = 'UPDATE users SET is_banned = ? WHERE id = ?';
        return await db.query(sql, [isBanned, id]);
    },

    // Admin: Részletes adatok + statisztika (jelszó nélkül)
    getDetailsWithStats: async (id) => {
        const userSql = 'SELECT id, username, email, role, is_banned, created_at FROM users WHERE id = ?';
        const user = (await db.query(userSql, [id]))[0];

        if (!user) return null;

        const statsSql = `
            SELECT 
                COUNT(*) as total_days,
                SUM(step_count) as total_steps,
                AVG(step_count) as avg_steps,
                MAX(step_count) as max_steps
            FROM steps 
            WHERE user_id = ?
        `;
        const stats = (await db.query(statsSql, [id]))[0];

        return { ...user, stats };
    },

    // Jelszó visszaállító token mentése
    saveResetToken: async (email, token, expires) => {
        const sql = 'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?';
        return await db.query(sql, [token, expires, email]);
    },

    // Felhasználó keresése token alapján
    findByResetToken: async (token) => {
        const sql = 'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()';
        const results = await db.query(sql, [token]);
        return results[0];
    }
};

module.exports = User;
