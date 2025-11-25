const db = require('../config/database');

const Step = {
    // Új lépés hozzáadása
    create: async (userId, date, count) => {
        const sql = `
            INSERT INTO steps (user_id, date, step_count) 
            VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE step_count = VALUES(step_count)
        `;
        const result = await db.query(sql, [userId, date, count]);
        return result;
    },

    // Összes lépés lekérdezése egy felhasználóhoz (dátum szerint csökkenő)
    findAllByUser: async (userId) => {
        const sql = 'SELECT * FROM steps WHERE user_id = ? ORDER BY date DESC';
        const results = await db.query(sql, [userId]);
        return results;
    },

    // Statisztikák lekérdezése (összes, átlag, utolsó 7 nap)
    getStats: async (userId) => {
        const sqlTotal = 'SELECT SUM(step_count) as total, AVG(step_count) as average, COUNT(*) as days FROM steps WHERE user_id = ?';
        const totalResult = await db.query(sqlTotal, [userId]);
        
        const sqlWeekly = 'SELECT date, step_count FROM steps WHERE user_id = ? ORDER BY date DESC LIMIT 7';
        const weeklyResult = await db.query(sqlWeekly, [userId]);

        return {
            total: totalResult[0].total || 0,
            average: Math.round(totalResult[0].average || 0),
            days: totalResult[0].days || 0,
            weekly: weeklyResult.reverse() // Hogy dátum szerint növekvő legyen a grafikonhoz
        };
    },

    // Admin: Összes lépés user adatokkal
    findAllWithUsers: async () => {
        const sql = `
            SELECT steps.*, users.username 
            FROM steps 
            JOIN users ON steps.user_id = users.id 
            ORDER BY steps.date DESC
        `;
        return await db.query(sql);
    },

    // Admin: Összes lépés száma globálisan
    getTotalGlobalSteps: async () => {
        const sql = 'SELECT SUM(step_count) as total FROM steps';
        const result = await db.query(sql);
        return result[0].total || 0;
    },

    // Admin: Mai aktivitás száma
    getTodayActivityCount: async () => {
        const today = new Date().toISOString().slice(0, 10);
        const sql = 'SELECT COUNT(*) as count FROM steps WHERE date = ?';
        const result = await db.query(sql, [today]);
        return result[0].count;
    },

    // Egy konkrét bejegyzés lekérése ID alapján
    findById: async (id) => {
        const sql = 'SELECT * FROM steps WHERE id = ?';
        const results = await db.query(sql, [id]);
        return results[0];
    },

    // Módosítás
    update: async (id, count) => {
        const sql = 'UPDATE steps SET step_count = ? WHERE id = ?';
        const result = await db.query(sql, [count, id]);
        return result;
    },

    // Törlés
    delete: async (id) => {
        const sql = 'DELETE FROM steps WHERE id = ?';
        const result = await db.query(sql, [id]);
        return result;
    }
};

module.exports = Step;
