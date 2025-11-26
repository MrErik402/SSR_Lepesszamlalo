const express = require('express');
const router = express.Router();
const stepController = require('../controllers/stepController');
const ensureAuthenticated = require('../middleware/authMiddleware');

// Minden /steps alatti útvonal védett legyen
router.use(ensureAuthenticated);

// Lista
router.get('/', stepController.getSteps);

// Exportálás (Fontos: az :id paraméteres route-ok előtt legyen!)
router.get('/export', stepController.exportSteps);

// Hozzáadás
router.get('/add', stepController.getAddStep);
router.post('/add', stepController.postAddStep);

// Szerkesztés
router.get('/edit/:id', stepController.getEditStep);
router.post('/edit/:id', stepController.postEditStep);

// Törlés
router.post('/delete/:id', stepController.deleteStep);

module.exports = router;

