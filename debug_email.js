require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('Környezeti változók ellenőrzése:');
console.log('SMTP_HOST:', process.env.SMTP_HOST ? 'OK' : 'HIÁNYZIK');
console.log('SMTP_PORT:', process.env.SMTP_PORT ? 'OK' : 'HIÁNYZIK');
console.log('SMTP_USER:', process.env.SMTP_USER ? 'OK (hossz: ' + process.env.SMTP_USER.length + ')' : 'HIÁNYZIK');
console.log('SMTP_PASS:', process.env.SMTP_PASS ? 'OK (hossz: ' + process.env.SMTP_PASS.length + ')' : 'HIÁNYZIK');
console.log('SMTP_FROM:', process.env.SMTP_FROM ? 'OK' : 'HIÁNYZIK');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

transporter.verify(function (error, success) {
    if (error) {
        console.log('SMTP Kapcsolódási HIBA:', error);
    } else {
        console.log('SMTP Kapcsolat SIKERES! A szerver kész az üzenetek fogadására.');
    }
});

