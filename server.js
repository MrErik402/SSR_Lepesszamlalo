const express = require('express');
const session = require('express-session');
const path = require('path');
const logger = require('./utils/logger');
require('dotenv').config();

const app = express();

// Request Logger Middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

// Middleware beállítások
app.use(express.urlencoded({ extended: true })); // Form adatok kezelése
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // Statikus fájlok (css, js, képek)
// Régi assets mappa kompatibilitás miatt, ha még nem mozgattad át:
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// View engine beállítása (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session beállítás
app.use(session({
    secret: process.env.SESSION_SECRET || 'titkos_kulcs',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 nap
}));

// Globális változók a nézeteknek (pl. be van-e lépve a user)
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Útvonalak (Routes) importálása
const authRoutes = require('./routes/authRoutes');
const stepRoutes = require('./routes/stepRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Útvonalak használata
app.use('/', authRoutes);
app.use('/', userRoutes); // Profil, Statisztika, Naptár
app.use('/steps', stepRoutes);
app.use('/admin', adminRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    logger.info(`Szerver elindult a http://localhost:${PORT} címen`);
    console.log(`Szerver fut a http://localhost:${PORT} címen`);
});

