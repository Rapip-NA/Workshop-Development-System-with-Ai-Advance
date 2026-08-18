const reportService = require('../services/report.service');
const { successResponse } = require('../utils/response');

class ReportController {
  async getSummary(req, res, next) {
    try {
      const summary = await reportService.getSummary();
      return successResponse(res, 200, 'Ringkasan laporan keuangan berhasil diambil.', summary);
    } catch (error) {
      next(error);
    }
  }

  async getIncomeReport(req, res, next) {
    try {
      const result = await reportService.getIncomeReport(req.query);
      return successResponse(res, 200, 'Laporan pemasukan berhasil diambil.', result);
    } catch (error) {
      next(error);
    }
  }

  async getExpenseReport(req, res, next) {
    try {
      const result = await reportService.getExpenseReport(req.query);
      return successResponse(res, 200, 'Laporan pengeluaran berhasil diambil.', result);
    } catch (error) {
      next(error);
    }
  }

  async getArrearsList(req, res, next) {
    try {
      const result = await reportService.getArrearsList(req.query);
      return successResponse(res, 200, 'Daftar tunggakan SPP berhasil diambil.', result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
