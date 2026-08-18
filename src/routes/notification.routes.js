const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', notificationController.getAll);
router.get('/:id', notificationController.getById);
router.post('/:id/resend', requireRole('admin'), notificationController.resend);
router.post('/send-reminder', notificationController.sendReminder);

module.exports = router;
