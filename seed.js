const db = require('./config/database');
const bcrypt = require('bcrypt');

const seedDatabase = async () => {
    try {
        console.log('Adatbázis inicializálása...');

        // 0. Táblák létrehozása (ha nem léteznek)
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('user', 'admin') DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS steps (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                step_count INT NOT NULL,
                date DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_date (user_id, date)
            )
        `);
        console.log('Táblák ellenőrizve/létrehozva.');

        console.log('Adatok feltöltése...');

        // 1. Admin felhasználó létrehozása
        const adminPassword = await bcrypt.hash('admin123', 10);
        await db.query(`
            INSERT INTO users (username, email, password, role) 
            VALUES (?, ?, ?, ?) 
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, ['Admin', 'admin@example.com', adminPassword, 'admin']);
        console.log('Admin felhasználó (admin@example.com / admin123) létrehozva.');

        // 2. Teszt felhasználó létrehozása
        const userPassword = await bcrypt.hash('user123', 10);
        await db.query(`
            INSERT INTO users (username, email, password, role) 
            VALUES (?, ?, ?, ?) 
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, ['Teszt Elek', 'teszt@example.com', userPassword, 'user']);
        console.log('Teszt felhasználó (teszt@example.com / user123) létrehozva.');

        // Megkeressük a teszt user ID-ját
        const userRows = await db.query('SELECT id FROM users WHERE email = ?', ['teszt@example.com']);
        const userId = userRows[0].id;

        // 3. Lépésadatok generálása az elmúlt 30 napra
        console.log('Lépésadatok generálása...');
        const today = new Date();
        
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().slice(0, 10);
            
            // Véletlenszerű lépésszám 2000 és 15000 között
            const steps = Math.floor(Math.random() * (15000 - 2000 + 1)) + 2000;

            await db.query(`
                INSERT INTO steps (user_id, date, step_count) 
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE step_count = VALUES(step_count)
            `, [userId, dateStr, steps]);
        }

        console.log('Kész! Az adatbázis sikeresen frissítve.');
        process.exit(0);
    } catch (err) {
        console.error('Hiba történt:', err);
        process.exit(1);
    }
};

seedDatabase();
