const { errorResponse } = require('../utils/response');

/**
 * Middleware factory for Joi schema validation
 * @param {Object} schema - Joi schema object (can have body, query, params)
 */
const validate = (schema) => {
  return (req, res, next) => {
    const validSchema = {};
    const payload = {};

    ['params', 'query', 'body'].forEach((key) => {
      if (schema[key]) {
        validSchema[key] = schema[key];
        payload[key] = req[key];
      }
    });

    const object = payload;
    const { value, error } = require('joi')
      .compile(validSchema)
      .prefs({ errors: { label: 'key' }, abortEarly: false })
      .validate(object);

    if (error) {
      const details = error.details.map((details) => ({
        field: details.path.join('.').replace(/^(body|query|params)\./, ''),
        message: details.message.replace(/['"]/g, '')
      }));
      return errorResponse(res, 400, 'Validasi input tidak berhasil.', 'VALIDATION_ERROR', details);
    }

    Object.assign(req, value);
    return next();
  };
};

module.exports = {
  validate
};
