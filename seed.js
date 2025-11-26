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

        // 3. Sok véletlenszerű felhasználó generálása
        const extraUsersCount = 30; // +30 felhasználó
        console.log(`${extraUsersCount} további felhasználó generálása...`);

        const firstNames = ['Anna', 'Béla', 'Cecil', 'Dávid', 'Eszter', 'Ferenc', 'Gabi', 'Hanna', 'István', 'Juli'];
        const lastNames = ['Nagy', 'Kiss', 'Kovács', 'Tóth', 'Horváth', 'Varga', 'Szabó', 'Molnár', 'Németh', 'Farkas'];

        for (let i = 0; i < extraUsersCount; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const randomNum = Math.floor(Math.random() * 1000);
            const username = `${lastName} ${firstName} ${randomNum}`;
            const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomNum}@example.com`;
            
            // Mindenkinek ugyanaz a jelszó a teszteléshez: user123
            await db.query(`
                INSERT INTO users (username, email, password, role) 
                VALUES (?, ?, ?, ?) 
                ON DUPLICATE KEY UPDATE password = VALUES(password)
            `, [username, email, userPassword, 'user']);
        }

        // Megkeressük az összes usert a lépésgeneráláshoz
        const allUsers = await db.query('SELECT id FROM users');

        // 4. Lépésadatok generálása az elmúlt 60 napra minden felhasználónak
        console.log('Lépésadatok generálása minden felhasználónak...');
        const today = new Date();
        const daysToGenerate = 120;

        for (const user of allUsers) {
            // Nem generálunk minden napra, hogy életszerűbb legyen (pl. 80% eséllyel van adat)
            for (let i = 0; i < daysToGenerate; i++) {
                if (Math.random() > 0.2) { 
                    const date = new Date();
                    date.setDate(today.getDate() - i);
                    const dateStr = date.toISOString().slice(0, 10);
                    
                    // Véletlenszerű lépésszám 1000 és 20000 között, súlyozva a realitás felé (több 4000-8000 közötti)
                    let steps;
                    const r = Math.random();
                    if (r < 0.2) {
                        steps = Math.floor(Math.random() * (4000 - 1000 + 1)) + 1000; // Lusta nap
                    } else if (r < 0.8) {
                        steps = Math.floor(Math.random() * (10000 - 4000 + 1)) + 4000; // Átlagos nap
                    } else {
                        steps = Math.floor(Math.random() * (20000 - 10000 + 1)) + 10000; // Aktív nap
                    }

                    await db.query(`
                        INSERT INTO steps (user_id, date, step_count) 
                        VALUES (?, ?, ?)
                        ON DUPLICATE KEY UPDATE step_count = VALUES(step_count)
                    `, [user.id, dateStr, steps]);
                }
            }
        }

        console.log('Kész! Az adatbázis sikeresen feltöltve rengeteg adattal.');
        process.exit(0);
    } catch (err) {
        console.error('Hiba történt:', err);
        process.exit(1);
    }
};

seedDatabase();
