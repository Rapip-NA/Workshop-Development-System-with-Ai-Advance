const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const studentRoutes = require('./student.routes');
const sppBillRoutes = require('./sppBill.routes');
const paymentRoutes = require('./payment.routes');
const expenseRoutes = require('./expense.routes');
const notificationRoutes = require('./notification.routes');
const reportRoutes = require('./report.routes');

// Mount routes on /api/v1
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/students', studentRoutes);
router.use('/spp-bills', sppBillRoutes);
router.use('/payments', paymentRoutes);
router.use('/expenses', expenseRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);

// Base API healthcheck
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'School Finance REST API v1 is active and running.',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
