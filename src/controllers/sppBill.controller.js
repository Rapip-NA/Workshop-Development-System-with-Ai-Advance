const sppBillService = require('../services/sppBill.service');
const { successResponse } = require('../utils/response');

class SppBillController {
  async getAll(req, res, next) {
    try {
      const result = await sppBillService.getBills(req.query);
      return successResponse(res, 200, 'Data tagihan SPP berhasil diambil.', result.rows, {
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
      const bill = await sppBillService.getBillById(req.params.id);
      return successResponse(res, 200, 'Detail tagihan SPP berhasil diambil.', bill);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const bill = await sppBillService.createBill(req.body);
      return successResponse(res, 201, 'Tagihan SPP berhasil dibuat.', bill);
    } catch (error) {
      next(error);
    }
  }

  async generateMonthly(req, res, next) {
    try {
      const result = await sppBillService.generateMonthlyBills(req.body);
      return successResponse(res, 201, 'Generate tagihan SPP bulanan selesai.', result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const bill = await sppBillService.updateBill(req.params.id, req.body);
      return successResponse(res, 200, 'Tagihan SPP berhasil diperbarui.', bill);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await sppBillService.deleteBill(req.params.id);
      return successResponse(res, 200, 'Tagihan SPP berhasil dihapus.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SppBillController();
