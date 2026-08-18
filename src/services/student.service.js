const studentRepository = require('../repositories/student.repository');

class StudentService {
  async getStudents(query) {
    return studentRepository.findAll(query);
  }

  async getStudentById(id) {
    const student = await studentRepository.findById(id);
    if (!student) {
      const err = new Error('Data siswa tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }
    return student;
  }

  async createStudent(data) {
    const existingNis = await studentRepository.findByNis(data.nis);
    if (existingNis) {
      const err = new Error(`Siswa dengan NIS ${data.nis} sudah terdaftar.`);
      err.statusCode = 409;
      err.errorCode = 'DUPLICATE_NIS';
      throw err;
    }

    return studentRepository.create(data);
  }

  async updateStudent(id, data) {
    await this.getStudentById(id);

    if (data.nis) {
      const existingNis = await studentRepository.findByNis(data.nis);
      if (existingNis && existingNis.id !== Number(id)) {
        const err = new Error(`NIS ${data.nis} sudah digunakan oleh siswa lain.`);
        err.statusCode = 409;
        err.errorCode = 'DUPLICATE_NIS';
        throw err;
      }
    }

    return studentRepository.update(id, data);
  }

  async deleteStudent(id) {
    await this.getStudentById(id);
    return studentRepository.delete(id);
  }
}

module.exports = new StudentService();
