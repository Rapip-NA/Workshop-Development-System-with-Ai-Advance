/**
 * Helper standardized response format
 */

const successResponse = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  const response = {
    success: true,
    message,
    data: data !== null ? data : {}
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

const errorResponse = (res, statusCode = 500, message = 'Internal Server Error', code = 'INTERNAL_ERROR', details = null) => {
  const response = {
    success: false,
    message,
    error: {
      code,
      ...(details && { details })
    }
  };

  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse
};
