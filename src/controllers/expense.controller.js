const expenseService = require('../services/expense.service');
const { successResponse } = require('../utils/response');

class ExpenseController {
  async getAll(req, res, next) {
    try {
      const result = await expenseService.getExpenses(req.query);
      return successResponse(res, 200, 'Data pengeluaran berhasil diambil.', result.rows, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const expense = await expenseService.getExpenseById(req.params.id);
      return successResponse(res, 200, 'Detail pengeluaran berhasil diambil.', expense);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const payload = {
        ...req.body,
        recorded_by: req.user ? req.user.id : null
      };
      const expense = await expenseService.createExpense(payload);
      return successResponse(res, 201, 'Pengeluaran berhasil dicatat.', expense);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const expense = await expenseService.updateExpense(req.params.id, req.body);
      return successResponse(res, 200, 'Data pengeluaran berhasil diperbarui.', expense);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await expenseService.deleteExpense(req.params.id);
      return successResponse(res, 200, 'Data pengeluaran berhasil dihapus.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExpenseController();
