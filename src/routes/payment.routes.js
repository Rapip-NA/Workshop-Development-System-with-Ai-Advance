const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { validate } = require('../middlewares/validate.middleware');
const { createPayment, getPayments } = require('../validations/payment.validation');
const { authenticateToken } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', validate(getPayments), paymentController.getAll);
router.get('/:id', paymentController.getById);
router.post('/', validate(createPayment), paymentController.create);

module.exports = router;
