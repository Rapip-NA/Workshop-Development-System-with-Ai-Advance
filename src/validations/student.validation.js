const Joi = require('joi');

const createStudent = {
  body: Joi.object().keys({
    nis: Joi.string().trim().max(20).required().messages({
      'string.empty': 'NIS wajib diisi'
    }),
    name: Joi.string().trim().min(2).max(150).required().messages({
      'string.empty': 'Nama siswa wajib diisi'
    }),
    class: Joi.string().trim().max(20).required().messages({
      'string.empty': 'Kelas wajib diisi'
    }),
    phone: Joi.string().trim().max(20).allow('', null),
    address: Joi.string().allow('', null),
    is_active: Joi.number().valid(0, 1).default(1)
  })
};

const updateStudent = {
  params: Joi.object().keys({
    id: Joi.number().integer().positive().required()
  }),
  body: Joi.object().keys({
    nis: Joi.string().trim().max(20),
    name: Joi.string().trim().min(2).max(150),
    class: Joi.string().trim().max(20),
    phone: Joi.string().trim().max(20).allow('', null),
    address: Joi.string().allow('', null),
    is_active: Joi.number().valid(0, 1)
  }).min(1)
};

const getStudents = {
  query: Joi.object().keys({
    search: Joi.string().allow('', null),
    class: Joi.string().allow('', null),
    is_active: Joi.number().valid(0, 1).allow('', null),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

const getStudentById = {
  params: Joi.object().keys({
    id: Joi.number().integer().positive().required()
  })
};

module.exports = {
  createStudent,
  updateStudent,
  getStudents,
  getStudentById
};
