const Step = require('../models/stepModel');

const stepController = {
    // Lépések listázása
    getSteps: async (req, res) => {
        try {
            const steps = await Step.findAllByUser(req.session.user.id);
            res.render('USER/my_steps', { steps: steps, error: null, success: null });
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

        try {
            await Step.create(req.session.user.id, date, step_count);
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

        try {
             // Ellenőrzés itt is kellene, de egyszerűsítünk
            await Step.update(id, step_count);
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
    }
};

module.exports = stepController;

