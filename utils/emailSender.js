const nodemailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');
const logger = require('./logger');
// Explicit útvonal a .env fájlhoz
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Transporter létrehozása
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // true a 465 porthoz, false más portokhoz (587)
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const sendEmail = async (to, subject, templatePath, data) => {
    try {
        // Ellenőrizzük, hogy megvannak-e a beállítások
        if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
            logger.error('Email küldési hiba: Hiányzó SMTP beállítások a .env fájlban!');
            return false;
        }

        // EJS sablon renderelése
        const fullPath = path.join(__dirname, '../email_template', templatePath);
        const html = await ejs.renderFile(fullPath, data);

        // Email küldése
        const info = await transporter.sendMail({
            from: `"Lépésszámláló App" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
            to: to,
            subject: subject,
            html: html
        });

        logger.info(`Email elküldve: ${info.messageId} - Címzett: ${to} - Tárgy: ${subject}`);
        return true;
    } catch (err) {
        logger.error(`Email küldési hiba: ${err.message} - Címzett: ${to}`);
        return false;
    }
};

module.exports = sendEmail;
