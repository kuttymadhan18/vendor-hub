const router = require('express').Router();
const { sendOTP, login, register } = require('../controllers/authController');
router.post('/send-otp', sendOTP);
router.post('/login',    login);
router.post('/register', register);
module.exports = router;
