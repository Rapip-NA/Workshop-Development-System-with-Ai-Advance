const notificationService = require('../services/notification.service');
const { successResponse } = require('../utils/response');

class NotificationController {
  async getAll(req, res, next) {
    try {
      const result = await notificationService.getNotifications(req.query);
      return successResponse(res, 200, 'Data log notifikasi berhasil diambil.', result.rows, {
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
      const notif = await notificationService.getNotificationById(req.params.id);
      return successResponse(res, 200, 'Detail log notifikasi berhasil diambil.', notif);
    } catch (error) {
      next(error);
    }
  }

  async resend(req, res, next) {
    try {
      const notif = await notificationService.resendNotification(req.params.id);
      return successResponse(res, 200, 'Notifikasi berhasil dikirim ulang.', notif);
    } catch (error) {
      next(error);
    }
  }

  async sendReminder(req, res, next) {
    try {
      const { spp_bill_id } = req.body;
      if (!spp_bill_id) {
        const err = new Error('spp_bill_id wajib dikirimkan.');
        err.statusCode = 400;
        throw err;
      }
      const notif = await notificationService.sendSppReminder(spp_bill_id);
      return successResponse(res, 200, 'Pengingat SPP sedang diproses untuk dikirimkan via WhatsApp.', notif);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
