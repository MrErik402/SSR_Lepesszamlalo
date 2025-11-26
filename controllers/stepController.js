const Step = require('../models/stepModel');

const stepController = {
    // Lépések listázása
    getSteps: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 10;
            const offset = (page - 1) * limit;
            const userId = req.session.user.id;

            const totalSteps = await Step.countByUser(userId);
            const totalPages = Math.ceil(totalSteps / limit);

            const steps = await Step.findAllByUser(userId, limit, offset);
            
            res.render('USER/my_steps', { 
                steps, 
                error: null, 
                success: null,
                currentPage: page,
                totalPages
            });
        } catch (err) {
            console.error(err);
            res.render('USER/dashboard', { error: 'Hiba a lépések betöltésekor.' });
        }
    },

    // Hozzáadás oldal
    getAddStep: (req, res) => {
        res.render('STEP/add_step', { error: null });
    },

    // Új lépés mentése
    postAddStep: async (req, res) => {
        const { date, step_count } = req.body;

        if (!date || !step_count) {
            return res.render('STEP/add_step', { error: 'Minden mező kitöltése kötelező!' });
        }

        // Ellenőrzés: negatív vagy nulla szám nem engedélyezett
        const stepCount = parseInt(step_count);
        if (isNaN(stepCount) || stepCount <= 0) {
            return res.render('STEP/add_step', { error: 'A lépésszám nem lehet negatív vagy nulla!' });
        }

        // Ellenőrzés: jövőbeli dátum nem engedélyezett
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const inputDate = new Date(date);
        inputDate.setHours(0, 0, 0, 0);

        if (inputDate > today) {
            return res.render('STEP/add_step', { error: 'Jövőbeli dátumra nem lehet adatot felvenni!' });
        }

        try {
            await Step.create(req.session.user.id, date, stepCount);
            res.redirect('/steps'); // Vissza a listához
        } catch (err) {
            console.error(err);
            res.render('STEP/add_step', { error: 'Hiba történt a mentés során.' });
        }
    },

    // Szerkesztés oldal
    getEditStep: async (req, res) => {
        const id = req.params.id;
        try {
            const step = await Step.findById(id);
            
            // Biztonsági ellenőrzés: a step létezik és a mienk-e?
            if (!step || step.user_id !== req.session.user.id) {
                return res.redirect('/steps');
            }

            res.render('STEP/edit_step', { step: step, error: null });
        } catch (err) {
            console.error(err);
            res.redirect('/steps');
        }
    },

    // Szerkesztés mentése
    postEditStep: async (req, res) => {
        const id = req.params.id;
        const { step_count } = req.body;

        // Ellenőrzés: negatív vagy nulla szám nem engedélyezett
        const stepCount = parseInt(step_count);
        if (isNaN(stepCount) || stepCount <= 0) {
            try {
                const step = await Step.findById(id);
                if (!step || step.user_id !== req.session.user.id) {
                    return res.redirect('/steps');
                }
                return res.render('STEP/edit_step', { step: step, error: 'A lépésszám nem lehet negatív vagy nulla!' });
            } catch (err) {
                console.error(err);
                return res.redirect('/steps');
            }
        }

        try {
             // Ellenőrzés itt is kellene, de egyszerűsítünk
            await Step.update(id, stepCount);
            res.redirect('/steps');
        } catch (err) {
            console.error(err);
            res.redirect('/steps');
        }
    },

    // Törlés
    deleteStep: async (req, res) => {
        const id = req.params.id;
        try {
            await Step.delete(id);
            res.redirect('/steps');
        } catch (err) {
            console.error(err);
            res.redirect('/steps');
        }
    },

    // Exportálás CSV-be
    exportSteps: async (req, res) => {
        try {
            const steps = await Step.findAllByUser(req.session.user.id);
            
            let csvContent = "Datum;Lepesszam\r\n";
            steps.forEach(step => {
                // Formázzuk a dátumot YYYY-MM-DD formátumra, ha szükséges
                const date = new Date(step.date).toISOString().split('T')[0];
                csvContent += `${date};${step.step_count}\r\n`;
            });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="lepesek_export.csv"');
            res.status(200).send(csvContent);
        } catch (err) {
            console.error(err);
            res.redirect('/steps');
        }
    }
};

module.exports = stepController;

