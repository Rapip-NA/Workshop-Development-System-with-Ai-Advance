const Joi = require('joi');

const createPayment = {
  body: Joi.object().keys({
    spp_bill_id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID Tagihan SPP wajib diisi'
    }),
    amount: Joi.number().positive().precision(2).required().messages({
      'number.positive': 'Nominal pembayaran harus lebih besar dari 0',
      'any.required': 'Nominal pembayaran wajib diisi'
    }),
    method: Joi.string().valid('cash', 'transfer', 'qris', 'other').default('cash'),
    paid_at: Joi.date().iso().allow(null, ''),
    notes: Joi.string().allow('', null)
  })
};

const getPayments = {
  query: Joi.object().keys({
    student_id: Joi.number().integer().positive().allow('', null),
    spp_bill_id: Joi.number().integer().positive().allow('', null),
    method: Joi.string().valid('cash', 'transfer', 'qris', 'other').allow('', null),
    start_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    end_date: Joi.string().regex(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    search: Joi.string().allow('', null),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

module.exports = {
  createPayment,
  getPayments
};
