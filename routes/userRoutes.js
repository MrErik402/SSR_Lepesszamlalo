const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const ensureAuthenticated = require('../middleware/authMiddleware');

router.use(ensureAuthenticated);

// Dashboard
router.get('/dashboard', userController.getDashboard);

// Profil
router.get('/profile', userController.getProfile);
router.post('/profile/update', userController.postUpdateProfile);

// Statisztika
router.get('/statistics', userController.getStatistics);

// Részletes Grafikonok 
router.get('/charts', userController.getCharts);

// Naptár
router.get('/calendar', userController.getFullCalendar);

module.exports = router;
