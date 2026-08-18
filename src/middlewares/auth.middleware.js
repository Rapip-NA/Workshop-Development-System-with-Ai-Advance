const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_school_finance_2026';

/**
 * Middleware to verify JWT token in Authorization: Bearer <token>
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return errorResponse(res, 401, 'Akses ditolak. Token otentikasi tidak ditemukan.', 'UNAUTHORIZED');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email, role, name }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 401, 'Sesi telah berakhir. Token kadaluwarsa.', 'TOKEN_EXPIRED');
    }
    return errorResponse(res, 401, 'Token otentikasi tidak valid.', 'INVALID_TOKEN');
  }
};

/**
 * Middleware to authorize roles (e.g. requireRole('admin') or authorize(['admin', 'staff']))
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'Otentikasi diperlukan.', 'UNAUTHORIZED');
    }

    // Flatten array in case passed as requireRole(['admin']) or requireRole('admin', 'staff')
    const roles = allowedRoles.flat();

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Akses terlarang. Diperlukan hak akses: ${roles.join(' atau ')}.`,
        'FORBIDDEN'
      );
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requireRole,
  authorize: requireRole
};
