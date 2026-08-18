const Joi = require('joi');

const register = {
  body: Joi.object().keys({
    name: Joi.string().trim().min(3).max(150).required().messages({
      'string.empty': 'Nama wajib diisi',
      'string.min': 'Nama minimal 3 karakter'
    }),
    email: Joi.string().trim().email().max(255).required().messages({
      'string.email': 'Format email tidak valid',
      'string.empty': 'Email wajib diisi'
    }),
    password: Joi.string().min(6).max(100).required().messages({
      'string.min': 'Password minimal 6 karakter',
      'string.empty': 'Password wajib diisi'
    }),
    role: Joi.string().valid('admin', 'staff').default('staff')
  })
};

const login = {
  body: Joi.object().keys({
    email: Joi.string().trim().email().required().messages({
      'string.email': 'Format email tidak valid',
      'string.empty': 'Email wajib diisi'
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password wajib diisi'
    })
  })
};

module.exports = {
  register,
  login
};
