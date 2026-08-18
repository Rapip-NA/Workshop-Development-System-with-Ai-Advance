const rateLimit = require('express-rate-limit');
const { errorResponse } = require('../utils/response');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      429,
      'Terlalu banyak permintaan dari IP ini. Silakan coba beberapa saat lagi.',
      'RATE_LIMIT_EXCEEDED'
    );
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30, // Limit auth attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      429,
      'Terlalu banyak percobaan autentikasi. Silakan tunggu 15 menit.',
      'AUTH_RATE_LIMIT_EXCEEDED'
    );
  }
});

module.exports = {
  apiLimiter,
  authLimiter
};
