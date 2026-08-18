const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');

class UserService {
  async getAllUsers(query) {
    return userRepository.findAll(query);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      const err = new Error('User tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }
    return user;
  }

  async createUser(data) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      const err = new Error('Email sudah digunakan.');
      err.statusCode = 409;
      err.errorCode = 'EMAIL_ALREADY_EXISTS';
      throw err;
    }

    const salt = await bcrypt.genSalt(10);
    data.password = await bcrypt.hash(data.password, salt);

    return userRepository.create(data);
  }

  async updateUser(id, data) {
    await this.getUserById(id);

    if (data.email) {
      const existingUser = await userRepository.findByEmail(data.email);
      if (existingUser && existingUser.id !== Number(id)) {
        const err = new Error('Email sudah digunakan oleh user lain.');
        err.statusCode = 409;
        err.errorCode = 'EMAIL_ALREADY_EXISTS';
        throw err;
      }
    }

    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }

    return userRepository.update(id, data);
  }

  async toggleUserStatus(id) {
    const user = await this.getUserById(id);
    const newStatus = user.is_active ? 0 : 1;
    return userRepository.update(id, { is_active: newStatus });
  }

  async deleteUser(id) {
    await this.getUserById(id);
    return userRepository.delete(id);
  }
}

module.exports = new UserService();
