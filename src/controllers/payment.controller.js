const paymentService = require('../services/payment.service');
const { successResponse } = require('../utils/response');

class PaymentController {
  async getAll(req, res, next) {
    try {
      const result = await paymentService.getPayments(req.query);
      return successResponse(res, 200, 'Data transaksi pembayaran berhasil diambil.', result.rows, {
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
      const payment = await paymentService.getPaymentById(req.params.id);
      return successResponse(res, 200, 'Detail transaksi pembayaran berhasil diambil.', payment);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const payload = {
        ...req.body,
        received_by: req.user ? req.user.id : null
      };
      const payment = await paymentService.createPayment(payload);
      return successResponse(res, 201, 'Pembayaran SPP berhasil diproses.', payment);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();
