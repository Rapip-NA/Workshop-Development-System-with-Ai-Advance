const Joi = require('joi');

const createSppBill = {
  body: Joi.object().keys({
    student_id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID Siswa wajib diisi'
    }),
    billing_month: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).required().messages({
      'string.pattern.base': 'Format billing_month harus YYYY-MM-DD (contoh: 2026-08-01)'
    }),
    amount: Joi.number().positive().precision(2).required().messages({
      'number.positive': 'Nominal tagihan harus lebih besar dari 0'
    }),
    due_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).required().messages({
      'string.pattern.base': 'Format due_date harus YYYY-MM-DD (contoh: 2026-08-15)'
    }),
    description: Joi.string().allow('', null)
  })
};

const generateMonthlyBills = {
  body: Joi.object().keys({
    class: Joi.string().trim().allow('', null),
    billing_month: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).required().messages({
      'string.pattern.base': 'Format billing_month harus YYYY-MM-DD'
    }),
    amount: Joi.number().positive().precision(2).required(),
    due_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).required(),
    description: Joi.string().allow('', null)
  })
};

const updateSppBill = {
  params: Joi.object().keys({
    id: Joi.number().integer().positive().required()
  }),
  body: Joi.object().keys({
    amount: Joi.number().positive().precision(2),
    due_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    description: Joi.string().allow('', null),
    status: Joi.string().valid('unpaid', 'partial', 'paid')
  }).min(1)
};

const getSppBills = {
  query: Joi.object().keys({
    student_id: Joi.number().integer().positive().allow('', null),
    class: Joi.string().allow('', null),
    status: Joi.string().valid('unpaid', 'partial', 'paid').allow('', null),
    billing_month: Joi.string().allow('', null),
    is_overdue: Joi.boolean().allow('', null),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

module.exports = {
  createSppBill,
  generateMonthlyBills,
  updateSppBill,
  getSppBills
};
