const db = require('./config/database');

const updateSchema = async () => {
    try {
        console.log('Adatbázis séma frissítése...');

        // Megnézzük, létezik-e már az oszlop
        const checkSql = "SHOW COLUMNS FROM users LIKE 'is_banned'";
        const columns = await db.query(checkSql);

        if (columns.length === 0) {
            const sql = "ALTER TABLE users ADD COLUMN is_banned BOOLEAN DEFAULT FALSE AFTER role";
            await db.query(sql);
            console.log('is_banned oszlop hozzáadva a users táblához.');
        } else {
            console.log('Az is_banned oszlop már létezik.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Hiba történt:', err);
        process.exit(1);
    }
};

updateSchema();

