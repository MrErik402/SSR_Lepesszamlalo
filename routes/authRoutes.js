const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Landing Page
router.get('/', authController.getLanding);

// Login
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);

// Regisztráció
router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);

// Elfelejtett jelszó
router.get('/forgot-password', authController.getForgotPassword);
router.post('/forgot-password', authController.postForgotPassword);

// Jelszó visszaállítás (tokennel)
router.get('/reset-password/:token', authController.getResetPassword);
router.post('/reset-password/:token', authController.postResetPassword);

// Kijelentkezés
router.get('/logout', authController.logout);

module.exports = router;
