const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { register, login, getMe, logout, updateProfile } = require('../controllers/authController');
const { registerRules, loginRules, profileRules } = require('../utils/validators');
const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, profileRules, validate, updateProfile);
router.post('/logout', logout);

module.exports = router;