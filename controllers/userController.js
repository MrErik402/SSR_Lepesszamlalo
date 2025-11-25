const User = require('../models/userModel');
const Step = require('../models/stepModel');
const bcrypt = require('bcrypt');

const userController = {
    // Profil oldal
    getProfile: (req, res) => {
        res.render('USER/my_profile', { error: null, success: null });
    },

    // Profil frissítése (jelszó)
    postUpdateProfile: async (req, res) => {
        const { current_password, new_password, confirm_password } = req.body;
        const userId = req.session.user.id;

        if (!current_password || !new_password || !confirm_password) {
            return res.render('USER/my_profile', { error: 'Minden jelszó mező kitöltése kötelező!', success: null });
        }

        if (new_password !== confirm_password) {
            return res.render('USER/my_profile', { error: 'Az új jelszavak nem egyeznek!', success: null });
        }

        try {
            // Ellenőrizzük a régi jelszót - ehhez le kell kérni a teljes user objektumot jelszóval együtt
            // Mivel a User.findById nem ad jelszót, a findByEmail-t használjuk (vagy írunk újat, de ez is jó ha megvan az email a sessionben)
            const user = await User.findByEmail(req.session.user.email);

            const match = await bcrypt.compare(current_password, user.password);
            if (!match) {
                return res.render('USER/my_profile', { error: 'A jelenlegi jelszó hibás!', success: null });
            }

            const hashedPassword = await bcrypt.hash(new_password, 10);
            await User.updatePassword(userId, hashedPassword);

            res.render('USER/my_profile', { error: null, success: 'A jelszó sikeresen módosítva!' });
        } catch (err) {
            console.error(err);
            res.render('USER/my_profile', { error: 'Hiba történt a frissítés során.', success: null });
        }
    },

    // Statisztika oldal
    getStatistics: async (req, res) => {
        try {
            const stats = await Step.getStats(req.session.user.id);
            
            // Chart adatok előkészítése
            const chartLabels = stats.weekly.map(s => new Date(s.date).toLocaleDateString('hu-HU', { weekday: 'short' }));
            const chartData = stats.weekly.map(s => s.step_count);

            // Streak számítás (egyszerűsített: hány napja van folyamatosan adat)
            const streak = 0; // TODO: Implement streak calculation logic later

            res.render('USER/statistics', { 
                totalSteps: stats.total,
                avgSteps: stats.average,
                streak: streak,
                chartLabels: chartLabels,
                chartData: chartData
            });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { error: 'Hiba a statisztikák betöltésekor.' });
        }
    },

    // ÚJ: Részletes Chart oldal
    getCharts: async (req, res) => {
        try {
            // Újrahasznosítjuk a heti statisztika lekérdezést, de lehetne bővebb is
            const stats = await Step.getStats(req.session.user.id);
            
            const weeklyLabels = stats.weekly.map(s => new Date(s.date).toLocaleDateString('hu-HU', { weekday: 'long' }));
            const weeklyData = stats.weekly.map(s => s.step_count);

            res.render('USER/chart', {
                weeklyLabels: weeklyLabels,
                weeklyData: weeklyData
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
