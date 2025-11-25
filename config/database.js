const mysql = require('mysql');
const logger = require('../utils/logger');
require('dotenv').config();

const pool = mysql.createPool({
    connectionLimit: 10,
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Promise wrapper a mysql query-khez, hogy használhassuk az async/await szintaxist
const db = {
    query: (text, params) => {
        return new Promise((resolve, reject) => {
            pool.query(text, params, (err, results) => {
                if (err) {
                    logger.error(`Adatbázis hiba: ${err.message} - Query: ${text}`);
                    return reject(err);
                }
                resolve(results);
            });
        });
    },
    escape: mysql.escape
};

module.exports = db;

