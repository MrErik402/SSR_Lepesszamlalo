const User = require('../models/userModel');
const Step = require('../models/stepModel');
const bcrypt = require('bcrypt');

const userController = {
    // Dashboard (Főoldal)
    getDashboard: async (req, res) => {
        if (req.session.user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        }

        try {
            const userId = req.session.user.id;
            const todaySteps = await Step.getTodaySteps(userId);
            const stats = await Step.getStats(userId);
            
            // Cél (egyelőre statikus)
            const dailyGoal = 10000;
            const progressPercent = Math.min(Math.round((todaySteps / dailyGoal) * 100), 100);

            res.render('USER/dashboard', {
                user: req.session.user,
                todaySteps: todaySteps,
                weeklyAverage: stats.average,
                dailyGoal: dailyGoal,
                progressPercent: progressPercent,
                error: null
            });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { 
                user: req.session.user,
                todaySteps: 0,
                weeklyAverage: 0,
                dailyGoal: 10000,
                progressPercent: 0,
                error: 'Hiba történt az adatok betöltésekor.' 
            });
        }
    },

    // Profil oldal
    getProfile: (req, res) => {
        res.render('USER/my_profile', { error: null, success: null });
    },

    // Profil frissítése (felhasználónév, email és jelszó)
    postUpdateProfile: async (req, res) => {
        const { username, email, current_password, new_password, confirm_password } = req.body;
        const userId = req.session.user.id;
        let successMsg = [];
        
        try {
            // 1. Felhasználónév frissítése
            if (username && username !== req.session.user.username) {
                await User.updateUsername(userId, username);
                req.session.user.username = username; // Session frissítése
                successMsg.push('Felhasználónév sikeresen módosítva!');
            }

            // 2. Email frissítése
            if (email && email !== req.session.user.email) {
                await User.updateEmail(userId, email);
                req.session.user.email = email; // Session frissítése
                successMsg.push('Email cím sikeresen módosítva!');
            }

            // 3. Jelszó frissítése
            if (new_password || confirm_password || current_password) {
                if (!current_password || !new_password || !confirm_password) {
                    return res.render('USER/my_profile', { error: 'Jelszó módosításhoz minden jelszó mező kitöltése kötelező!', success: null });
                }

                if (new_password !== confirm_password) {
                    return res.render('USER/my_profile', { error: 'Az új jelszavak nem egyeznek!', success: null });
                }

                const user = await User.findByEmail(req.session.user.email);
                const match = await bcrypt.compare(current_password, user.password);

                if (!match) {
                    return res.render('USER/my_profile', { error: 'A jelenlegi jelszó hibás!', success: null });
                }

                const hashedPassword = await bcrypt.hash(new_password, 10);
                await User.updatePassword(userId, hashedPassword);
                successMsg.push('Jelszó sikeresen módosítva!');
            }

            if (successMsg.length === 0) {
                return res.render('USER/my_profile', { error: null, success: 'Nem történt módosítás.' });
            }

            res.render('USER/my_profile', { error: null, success: successMsg.join(' ') });
        } catch (err) {
            console.error(err);
            // Duplicate entry handling (pl. felhasználónév vagy email foglalt)
            if (err.code === 'ER_DUP_ENTRY') {
                 return res.render('USER/my_profile', { error: 'A megadott felhasználónév vagy email már foglalt.', success: null });
            }
            res.render('USER/my_profile', { error: 'Hiba történt a frissítés során.', success: null });
        }
    },

    // Statisztika oldal
    getStatistics: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const stats = await Step.getStats(userId);
            const monthlyStats = await Step.getMonthlyStats(userId);
            
            // Chart adatok előkészítése (Heti)
            const chartLabels = stats.weekly.map(s => new Date(s.date).toLocaleDateString('hu-HU', { weekday: 'short' }));
            const chartData = stats.weekly.map(s => s.step_count);

            // Chart adatok előkészítése (Havi)
            const monthlyLabels = monthlyStats.map(s => {
                const [year, month] = s.month.split('-');
                return `${year}. ${new Date(year, month - 1).toLocaleDateString('hu-HU', { month: 'short' })}`;
            });
            const monthlyData = monthlyStats.map(s => s.total_steps);

            // Streak számítás (egyszerűsített: hány napja van folyamatosan adat)
            const streak = 0; // TODO: Implement streak calculation logic later

            res.render('USER/statistics', { 
                totalSteps: stats.total,
                avgSteps: stats.average,
                streak: streak,
                chartLabels: chartLabels,
                chartData: chartData,
                monthlyLabels: monthlyLabels,
                monthlyData: monthlyData
            });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { error: 'Hiba a statisztikák betöltésekor.' });
        }
    },

    // ÚJ: Részletes Chart oldal
    getCharts: async (req, res) => {
        try {
            const userId = req.session.user.id;
            const stats = await Step.getStats(userId);
            const monthlyStats = await Step.getMonthlyStats(userId);
            
            const weeklyLabels = stats.weekly.map(s => new Date(s.date).toLocaleDateString('hu-HU', { weekday: 'long' }));
            const weeklyData = stats.weekly.map(s => s.step_count);

            const monthlyLabels = monthlyStats.map(s => {
                const [year, month] = s.month.split('-');
                return `${year}. ${new Date(year, month - 1).toLocaleDateString('hu-HU', { month: 'short' })}`;
            });
            const monthlyData = monthlyStats.map(s => s.total_steps);

            res.render('USER/chart', {
                weeklyLabels: weeklyLabels,
                weeklyData: weeklyData,
                monthlyLabels: monthlyLabels,
                monthlyData: monthlyData
            });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { error: 'Hiba a grafikonok betöltésekor.' });
        }
    },

    // Naptár oldal
    getFullCalendar: async (req, res) => {
        try {
            const steps = await Step.findAllByUser(req.session.user.id);
            
            // Átalakítás FullCalendar formátumra
            const events = steps.map(step => ({
                id: step.id,
                title: `${step.step_count} lépés`,
                start: step.date, // YYYY-MM-DD
                allDay: true
            }));

            res.render('USER/fullcalendar', { calendarEvents: events });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { error: 'Hiba a naptár betöltésekor.' });
        }
    }
};

module.exports = userController;
