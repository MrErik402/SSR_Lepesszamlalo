const bcrypt = require('bcrypt');
const User = require('../models/userModel');
const sendEmail = require('../utils/emailSender');
const { v4: uuidv4 } = require('uuid');

const authController = {
    // Landing page megjelenítése (csak sima render)
    getLanding: (req, res) => {
        res.render('index', { user: req.session.user || null });
    },

    // Bejelentkezési oldal megjelenítése
    getLogin: (req, res) => {
        if (req.session.user) {
            return res.redirect('/dashboard');
        }
        res.render('USER/login', { error: null, success: null });
    },

    // Regisztrációs oldal megjelenítése
    getRegister: (req, res) => {
        if (req.session.user) {
            return res.redirect('/dashboard');
        }
        res.render('USER/register', { error: null, success: null });
    },

    // Regisztráció feldolgozása
    postRegister: async (req, res) => {
        const { username, email, password, password_confirm } = req.body;

        if (!username || !email || !password || !password_confirm) {
            return res.render('USER/register', { error: 'Minden mező kitöltése kötelező!', success: null });
        }

        if (password !== password_confirm) {
            return res.render('USER/register', { error: 'A jelszavak nem egyeznek!', success: null });
        }

        try {
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.render('USER/register', { error: 'Ezzel az email címmel már regisztráltak!', success: null });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await User.create(username, email, hashedPassword);

            sendEmail(email, 'Üdvözlünk a Lépésszámláló Appban!', 'USER/register.ejs', { name: username })
                .catch(err => console.error('Email küldési hiba:', err));

            res.render('USER/login', { error: null, success: 'Sikeres regisztráció! Most már beléphetsz.' }); 
        } catch (err) {
            console.error(err);
            res.render('USER/register', { error: 'Hiba történt a regisztráció során.', success: null });
        }
    },

    // Belépés feldolgozása
    postLogin: async (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('USER/login', { error: 'Add meg az email címet és a jelszót!', success: null });
        }

        try {
            const user = await User.findByEmail(email);

            if (!user) {
                return res.render('USER/login', { error: 'Hibás email vagy jelszó!', success: null });
            }

            if (user.is_banned) {
                return res.render('USER/login', { error: 'A fiókodat felfüggesztették! Kérlek vedd fel a kapcsolatot az adminisztrátorral.', success: null });
            }

            const match = await bcrypt.compare(password, user.password);

            if (match) {
                req.session.user = {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                };
                return res.redirect('/dashboard');
            } else {
                return res.render('USER/login', { error: 'Hibás email vagy jelszó!', success: null });
            }
        } catch (err) {
            console.error(err);
            res.render('USER/login', { error: 'Hiba történt a bejelentkezés során.', success: null });
        }
    },

    // Kijelentkezés
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) console.error(err);
            res.redirect('/');
        });
    },

    // Elfelejtett jelszó oldal
    getForgotPassword: (req, res) => {
        res.render('USER/forgot_password', { error: null, success: null });
    },

    // Elfelejtett jelszó kérés feldolgozása
    postForgotPassword: async (req, res) => {
        const { email } = req.body;

        try {
            const user = await User.findByEmail(email);
            if (!user) {
                // Biztonsági okokból nem áruljuk el, ha nem létezik az email, de most egyszerűsítünk
                return res.render('USER/forgot_password', { error: 'Nem található felhasználó ezzel az email címmel.', success: null });
            }

            const token = uuidv4();
            const expires = new Date(Date.now() + 3600000); // 1 óra

            await User.saveResetToken(email, token, expires);

            const resetLink = `${req.protocol}://${req.get('host')}/reset-password/${token}`;
            
            await sendEmail(email, 'Jelszó visszaállítás', 'USER/restore_pass.ejs', { 
                name: user.username, 
                resetLink: resetLink 
            });

            res.render('USER/forgot_password', { error: null, success: 'Az instrukciókat elküldtük az email címedre.' });
        } catch (err) {
            console.error(err);
            res.render('USER/forgot_password', { error: 'Hiba történt a kérés feldolgozása során.', success: null });
        }
    },

    // Jelszó visszaállítás oldal (tokennel)
    getResetPassword: async (req, res) => {
        const { token } = req.params;
        try {
            const user = await User.findByResetToken(token);
            if (!user) {
                return res.render('USER/login', { error: 'A link érvénytelen vagy lejárt.', success: null });
            }
            res.render('USER/reset_password', { token: token, error: null });
        } catch (err) {
            console.error(err);
            res.redirect('/');
        }
    },

    // Új jelszó mentése
    postResetPassword: async (req, res) => {
        const { token } = req.params;
        const { password, password_confirm } = req.body;

        if (password !== password_confirm) {
            return res.render('USER/reset_password', { token: token, error: 'A jelszavak nem egyeznek!' });
        }

        try {
            const user = await User.findByResetToken(token);
            if (!user) {
                return res.render('USER/login', { error: 'A link érvénytelen vagy lejárt.', success: null });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await User.updatePassword(user.id, hashedPassword);

            res.render('USER/login', { error: null, success: 'A jelszó sikeresen megváltozott! Most már beléphetsz.' });
        } catch (err) {
            console.error(err);
            res.render('USER/reset_password', { token: token, error: 'Hiba történt a jelszó mentésekor.' });
        }
    }
};

module.exports = authController;
