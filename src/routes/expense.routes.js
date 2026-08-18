const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expense.controller');
const { validate } = require('../middlewares/validate.middleware');
const { createExpense, updateExpense, getExpenses } = require('../validations/expense.validation');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', validate(getExpenses), expenseController.getAll);
router.get('/:id', expenseController.getById);
router.post('/', validate(createExpense), expenseController.create);
router.put('/:id', requireRole('admin'), validate(updateExpense), expenseController.update);
router.delete('/:id', requireRole('admin'), expenseController.delete);

module.exports = router;
