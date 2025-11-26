const db = require('./config/database');

const updateSchemaForReset = async () => {
    try {
        console.log('Adatbázis séma frissítése (jelszó visszaállítás)...');

        // Megnézzük, létezik-e már az oszlop
        const checkSql = "SHOW COLUMNS FROM users LIKE 'reset_token'";
        const columns = await db.query(checkSql);

        if (columns.length === 0) {
            const sql1 = "ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) DEFAULT NULL";
            const sql2 = "ALTER TABLE users ADD COLUMN reset_token_expires DATETIME DEFAULT NULL";
            await db.query(sql1);
            await db.query(sql2);
            console.log('reset_token és reset_token_expires oszlopok hozzáadva.');
        } else {
            console.log('A reset oszlopok már léteznek.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Hiba történt:', err);
        process.exit(1);
    }
};

updateSchemaForReset();

