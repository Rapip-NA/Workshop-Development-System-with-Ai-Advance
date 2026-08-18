const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/summary', reportController.getSummary);
router.get('/income', reportController.getIncomeReport);
router.get('/expense', reportController.getExpenseReport);
router.get('/arrears', reportController.getArrearsList);

module.exports = router;
