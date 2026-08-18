const studentService = require('../services/student.service');
const { successResponse } = require('../utils/response');

class StudentController {
  async getAll(req, res, next) {
    try {
      const result = await studentService.getStudents(req.query);
      return successResponse(res, 200, 'Data siswa berhasil diambil.', result.rows, {
        total: result.total,
        page: result.page,
        limit: result.limit
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const student = await studentService.getStudentById(req.params.id);
      return successResponse(res, 200, 'Detail siswa berhasil diambil.', student);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const student = await studentService.createStudent(req.body);
      return successResponse(res, 201, 'Data siswa berhasil ditambahkan.', student);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const student = await studentService.updateStudent(req.params.id, req.body);
      return successResponse(res, 200, 'Data siswa berhasil diperbarui.', student);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await studentService.deleteStudent(req.params.id);
      return successResponse(res, 200, 'Data siswa berhasil dihapus.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StudentController();
