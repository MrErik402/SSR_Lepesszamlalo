const winston = require('winston');
const path = require('path');

// Log formátum definiálása
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
);

const logger = winston.createLogger({
    level: 'info',
    format: logFormat,
    transports: [
        // Hibaüzenetek külön fájlba
        new winston.transports.File({ 
            filename: path.join(__dirname, '../logs/ERROR/error.log'), 
            level: 'error' 
        }),
        // Minden egyéb log (info, warn, error) egy másik fájlba
        new winston.transports.File({ 
            filename: path.join(__dirname, '../logs/SERVER/server.log') 
        }),
    ],
});

// Ha nem éles környezetben vagyunk, írjuk ki a konzolra is
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: winston.format.simple(),
    }));
}

module.exports = logger;

