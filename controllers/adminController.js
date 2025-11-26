const User = require('../models/userModel');
const Step = require('../models/stepModel');
const bcrypt = require('bcrypt');

const adminController = {
    // Dashboard
    getDashboard: async (req, res) => {
        try {
            const userCount = await User.count();
            const totalStepsCount = await Step.getTotalGlobalSteps();
            const todayActivity = await Step.getTodayActivityCount();
            const recentUsers = await User.getRecent();

            res.render('ADMIN/dashboard', {
                user: req.session.user,
                userCount,
                totalStepsCount,
                todayActivity,
                recentUsers
            });
        } catch (err) {
            console.error(err);
            res.redirect('/');
        }
    },

    // Felhasználók listája
    getUsers: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 10;
            const offset = (page - 1) * limit;

            const totalUsers = await User.count();
            const totalPages = Math.ceil(totalUsers / limit);

            const users = await User.findAll(limit, offset);
            res.render('ADMIN/all_user', { users, currentPage: page, totalPages });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/dashboard');
        }
    },

    // Lépések listája
    getSteps: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 10;
            const offset = (page - 1) * limit;

            const totalSteps = await Step.countAll();
            const totalPages = Math.ceil(totalSteps / limit);

            const steps = await Step.findAllWithUsers(limit, offset);
            res.render('ADMIN/all_steps', { steps, currentPage: page, totalPages });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/dashboard');
        }
    },

    // Új lépés rögzítése oldal (ADMIN)
    getAddStep: async (req, res) => {
        try {
            const users = await User.findAll(); // Kell a lista a selecthez
            res.render('ADMIN/add_step', { users, error: null, success: null });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/steps');
        }
    },

    // Új lépés mentése (ADMIN)
    postAddStep: async (req, res) => {
        const { user_id, date, step_count } = req.body;

        if (!user_id || !date || !step_count) {
            const users = await User.findAll();
            return res.render('ADMIN/add_step', { users, error: 'Minden mező kitöltése kötelező!', success: null });
        }

        // Ellenőrzés: negatív vagy nulla szám nem engedélyezett
        const stepCount = parseInt(step_count);
        if (isNaN(stepCount) || stepCount <= 0) {
            const users = await User.findAll();
            return res.render('ADMIN/add_step', { users, error: 'A lépésszám nem lehet negatív vagy nulla!', success: null });
        }

        // Ellenőrzés: jövőbeli dátum nem engedélyezett
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const inputDate = new Date(date);
        inputDate.setHours(0, 0, 0, 0);

        if (inputDate > today) {
            const users = await User.findAll();
            return res.render('ADMIN/add_step', { users, error: 'Jövőbeli dátumra nem lehet adatot felvenni!', success: null });
        }

        try {
            await Step.create(user_id, date, stepCount);
            res.redirect('/admin/steps');
        } catch (err) {
            console.error(err);
            const users = await User.findAll();
            res.render('ADMIN/add_step', { users, error: 'Hiba történt a mentés során.', success: null });
        }
    },

    // Felhasználó tiltása
    banUser: async (req, res) => {
        const userId = req.params.id;
        try {
            // Saját magát ne tilthassa le
            if (parseInt(userId) === req.session.user.id) {
                return res.redirect('/admin/users'); // TODO: Hibaüzenet
            }
            await User.setBanStatus(userId, true);
            res.redirect('/admin/users');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/users');
        }
    },

    // Felhasználó tiltás feloldása
    unbanUser: async (req, res) => {
        const userId = req.params.id;
        try {
            await User.setBanStatus(userId, false);
            res.redirect('/admin/users');
        } catch (err) {
            console.error(err);
            res.redirect('/admin/users');
        }
    },

    // Felhasználó részletei
    getUserDetails: async (req, res) => {
        const userId = req.params.id;
        try {
            const user = await User.getDetailsWithStats(userId);
            if (!user) {
                return res.redirect('/admin/users');
            }
            res.render('ADMIN/user_details', { user });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/users');
        }
    },

    // Új felhasználó hozzáadása oldal (ADMIN)
    getAddUser: (req, res) => {
        res.render('ADMIN/add_user', { error: null, success: null });
    },

    // Új felhasználó mentése (ADMIN)
    postAddUser: async (req, res) => {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.render('ADMIN/add_user', { error: 'Minden mező kitöltése kötelező!', success: null });
        }

        try {
            // Ellenőrizzük, hogy létezik-e már
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.render('ADMIN/add_user', { error: 'Ez az email cím már foglalt.', success: null });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await User.create(username, email, hashedPassword);
            
            res.render('ADMIN/add_user', { error: null, success: 'Felhasználó sikeresen létrehozva!' });
        } catch (err) {
            console.error(err);
            res.render('ADMIN/add_user', { error: 'Hiba történt a mentés során.', success: null });
        }
    },

    // Exportálás CSV-be (Lépések)
    exportSteps: async (req, res) => {
        try {
            const steps = await Step.findAllWithUsers(); // Minden lépés felhasználóval
            
            let csvContent = "Felhasznalo;Datum;Lepesszam\r\n";
            steps.forEach(step => {
                const date = new Date(step.date).toISOString().split('T')[0];
                csvContent += `${step.username};${date};${step.step_count}\r\n`;
            });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="osszes_lepes_export.csv"');
            res.status(200).send(csvContent);
        } catch (err) {
            console.error(err);
            res.redirect('/admin/dashboard');
        }
    },

    // Exportálás CSV-be (Felhasználók)
    exportUsers: async (req, res) => {
        try {
            const users = await User.findAll();
            
            let csvContent = "ID;Felhasznalonev;Email;Szerep;Statusz;Regisztracio\r\n";
            users.forEach(u => {
                const regDate = new Date(u.created_at).toISOString().split('T')[0];
                const status = u.is_banned ? 'Tiltott' : 'Aktiv';
                csvContent += `${u.id};${u.username};${u.email};${u.role};${status};${regDate}\r\n`;
            });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="felhasznalok_export.csv"');
            res.status(200).send(csvContent);
        } catch (err) {
            console.error(err);
            res.redirect('/admin/dashboard');
        }
    }
};

module.exports = adminController;
