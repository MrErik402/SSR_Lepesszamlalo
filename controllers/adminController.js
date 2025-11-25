const User = require('../models/userModel');
const Step = require('../models/stepModel');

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
            const users = await User.findAll();
            res.render('ADMIN/all_user', { users });
        } catch (err) {
            console.error(err);
            res.redirect('/admin/dashboard');
        }
    },

    // Lépések listája
    getSteps: async (req, res) => {
        try {
            const steps = await Step.findAllWithUsers();
            res.render('ADMIN/all_steps', { steps });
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

        try {
            await Step.create(user_id, date, step_count);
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
    }
};

module.exports = adminController;
