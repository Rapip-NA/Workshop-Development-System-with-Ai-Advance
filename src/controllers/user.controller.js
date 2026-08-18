const userService = require('../services/user.service');
const { successResponse } = require('../utils/response');

class UserController {
  async getAll(req, res, next) {
    try {
      const result = await userService.getAllUsers(req.query);
      return successResponse(res, 200, 'Data pengguna berhasil diambil.', result.rows, {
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
      const user = await userService.getUserById(req.params.id);
      return successResponse(res, 200, 'Detail pengguna berhasil diambil.', user);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      return successResponse(res, 201, 'Pengguna baru berhasil dibuat.', user);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      return successResponse(res, 200, 'Data pengguna berhasil diperbarui.', user);
    } catch (error) {
      next(error);
    }
  }

  async toggleStatus(req, res, next) {
    try {
      const user = await userService.toggleUserStatus(req.params.id);
      return successResponse(res, 200, 'Status pengguna berhasil diperbarui.', user);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await userService.deleteUser(req.params.id);
      return successResponse(res, 200, 'Pengguna berhasil dihapus.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
