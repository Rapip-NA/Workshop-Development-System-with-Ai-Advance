const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { validate } = require('../middlewares/validate.middleware');
const { createStudent, updateStudent, getStudents, getStudentById } = require('../validations/student.validation');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', validate(getStudents), studentController.getAll);
router.get('/:id', validate(getStudentById), studentController.getById);
router.post('/', validate(createStudent), studentController.create);
router.put('/:id', validate(updateStudent), studentController.update);
router.delete('/:id', requireRole('admin'), studentController.delete);

module.exports = router;
