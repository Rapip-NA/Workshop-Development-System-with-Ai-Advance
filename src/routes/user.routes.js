const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

// All user management routes require admin role
router.use(authenticateToken, requireRole('admin'));

router.get('/', userController.getAll);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.patch('/:id/status', userController.toggleStatus);
router.delete('/:id', userController.delete);

module.exports = router;
