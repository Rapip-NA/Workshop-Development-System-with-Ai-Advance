const expenseRepository = require('../repositories/expense.repository');

class ExpenseService {
  async getExpenses(query) {
    return expenseRepository.findAll(query);
  }

  async getExpenseById(id) {
    const expense = await expenseRepository.findById(id);
    if (!expense) {
      const err = new Error('Data pengeluaran tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }
    return expense;
  }

  async createExpense(data) {
    return expenseRepository.create(data);
  }

  async updateExpense(id, data) {
    await this.getExpenseById(id);
    return expenseRepository.update(id, data);
  }

  async deleteExpense(id) {
    await this.getExpenseById(id);
    return expenseRepository.delete(id);
  }
}

module.exports = new ExpenseService();
