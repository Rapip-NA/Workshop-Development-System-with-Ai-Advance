const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validate } = require('../middlewares/validate.middleware');
const { register, login } = require('../validations/auth.validation');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');
const { authLimiter } = require('../middlewares/rateLimiter.middleware');

// Public login route
router.post('/login', authLimiter, validate(login), authController.login);

// Super Admin only registration for staff
router.post('/register', authLimiter, authenticateToken, requireRole('admin'), validate(register), authController.register);

// Get current profile
router.get('/me', authenticateToken, authController.getMe);

module.exports = router;
