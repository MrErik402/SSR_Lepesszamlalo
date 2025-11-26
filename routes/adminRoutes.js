const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const ensureAuthenticated = require('../middleware/authMiddleware');
const ensureAdmin = require('../middleware/adminMiddleware');

// Minden admin útvonal védett (login + admin role)
router.use(ensureAuthenticated);
router.use(ensureAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.get('/users/export', adminController.exportUsers); 
router.get('/users/add', adminController.getAddUser); 
router.post('/users/add', adminController.postAddUser); 

// Lépés kezelés
router.get('/steps', adminController.getSteps);
router.get('/steps/export', adminController.exportSteps); 
router.get('/steps/add', adminController.getAddStep); 
router.post('/steps/add', adminController.postAddStep); 

// Felhasználó műveletek
router.get('/users/:id', adminController.getUserDetails);
router.post('/users/:id/ban', adminController.banUser);
router.post('/users/:id/unban', adminController.unbanUser);

module.exports = router;
