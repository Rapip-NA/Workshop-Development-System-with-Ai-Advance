const Joi = require('joi');

const createExpense = {
  body: Joi.object().keys({
    category: Joi.string().trim().max(100).required().messages({
      'string.empty': 'Kategori pengeluaran wajib diisi'
    }),
    description: Joi.string().trim().required().messages({
      'string.empty': 'Deskripsi pengeluaran wajib diisi'
    }),
    amount: Joi.number().positive().precision(2).required().messages({
      'number.positive': 'Nominal pengeluaran harus lebih besar dari 0',
      'any.required': 'Nominal pengeluaran wajib diisi'
    }),
    expense_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).required().messages({
      'string.pattern.base': 'Format tanggal pengeluaran harus YYYY-MM-DD'
    }),
    receipt_number: Joi.string().trim().max(100).allow('', null)
  })
};

const updateExpense = {
  params: Joi.object().keys({
    id: Joi.number().integer().positive().required()
  }),
  body: Joi.object().keys({
    category: Joi.string().trim().max(100),
    description: Joi.string().trim(),
    amount: Joi.number().positive().precision(2),
    expense_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    receipt_number: Joi.string().trim().max(100).allow('', null)
  }).min(1)
};

const getExpenses = {
  query: Joi.object().keys({
    category: Joi.string().allow('', null),
    start_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    end_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    search: Joi.string().allow('', null),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

module.exports = {
  createExpense,
  updateExpense,
  getExpenses
};
