const { errorResponse } = require('../utils/response');

/**
 * Centralized error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('🔥 Global Error Handler:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.originalUrl,
    method: req.method
  });

  // Custom application error with statusCode
  if (err.statusCode) {
    return errorResponse(res, err.statusCode, err.message, err.errorCode || 'BAD_REQUEST', err.details);
  }

  // MySQL Duplicate Entry (ER_DUP_ENTRY / 1062)
  if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
    return errorResponse(res, 409, 'Data duplikat terdeteksi. Data sudah ada dalam sistem.', 'DUPLICATE_ENTRY');
  }

  // MySQL Foreign Key Constraint (ER_NO_REFERENCED_ROW_2 / 1452)
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.errno === 1452) {
    return errorResponse(res, 400, 'Relasi data tidak valid. ID referensi tidak ditemukan.', 'FOREIGN_KEY_VIOLATION');
  }

  // MySQL Foreign Key Delete Restriction (ER_ROW_IS_REFERENCED_2 / 1451)
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.errno === 1451) {
    return errorResponse(res, 400, 'Data tidak dapat dihapus karena masih digunakan di tabel lain.', 'RESTRICT_DELETE');
  }

  // Joi Validation Error
  if (err.isJoi) {
    return errorResponse(
      res,
      400,
      'Validasi data gagal.',
      'VALIDATION_ERROR',
      err.details.map(d => ({ field: d.path.join('.'), message: d.message }))
    );
  }

  // Syntax Error in JSON Body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return errorResponse(res, 400, 'Format JSON request body tidak valid.', 'INVALID_JSON');
  }

  // Default Internal Server Error
  return errorResponse(
    res,
    500,
    process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan internal pada server.'
      : err.message || 'Internal Server Error',
    'INTERNAL_SERVER_ERROR'
  );
};

/**
 * 404 Route Not Found Middleware
 */
const notFoundHandler = (req, res) => {
  return errorResponse(
    res,
    404,
    `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
    'ROUTE_NOT_FOUND'
  );
};

module.exports = {
  errorHandler,
  notFoundHandler
};
