const axios = require('axios');
const fonnteConfig = require('../config/fonnte');
const { formatPhoneNumber } = require('../utils/phoneFormatter');

class FonnteService {
  /**
   * Send WhatsApp message via Fonnte API
   * @param {string} targetPhone - Target phone number
   * @param {string} message - Message body
   * @returns {Promise<{success: boolean, response: any, error?: string}>}
   */
  async sendMessage(targetPhone, message) {
    const formattedPhone = formatPhoneNumber(targetPhone);

    if (!formattedPhone) {
      return {
        success: false,
        error: 'Nomor WhatsApp tidak valid atau kosong.'
      };
    }

    if (!fonnteConfig.token) {
      console.warn('⚠️ FONNTE_TOKEN tidak diset. Notifikasi WA tidak dikirim secara riil (mode mock).');
      return {
        success: true,
        response: {
          status: true,
          detail: 'Mocked delivery - FONNTE_TOKEN not configured',
          target: formattedPhone
        }
      };
    }

    try {
      const endpoint = (fonnteConfig.apiUrl && fonnteConfig.apiUrl.startsWith('http'))
        ? fonnteConfig.apiUrl.trim()
        : 'https://api.fonnte.com/send';

      const response = await axios.post(
        endpoint,
        {
          target: formattedPhone,
          message: message,
          countryCode: '62'
        },
        {
          headers: {
            Authorization: fonnteConfig.token
          },
          timeout: 10000
        }
      );

      const isSuccess = response.data && (response.data.status === true || response.data.status === 'success');

      return {
        success: isSuccess,
        response: response.data,
        error: isSuccess ? null : (response.data.reason || response.data.detail || 'Pengiriman gagal dari server Fonnte')
      };
    } catch (error) {
      const errorMsg = error.response && error.response.data
        ? JSON.stringify(error.response.data)
        : error.message;

      console.error('❌ Fonnte API Error:', errorMsg);
      return {
        success: false,
        response: error.response ? error.response.data : null,
        error: `Fonnte Error: ${errorMsg}`
      };
    }
  }

  /**
   * Build payment receipt message
   */
  buildPaymentReceiptMessage({ studentName, nis, className, billMonth, amount, paymentNumber, paidAt, remainingAmount, isPaidOff, treasurerName }) {
    const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
    const formattedRemaining = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(remainingAmount);
    
    // Format Month
    const dateObj = new Date(billMonth);
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const monthStr = monthNames[dateObj.getMonth()] + ' ' + dateObj.getFullYear();

    let msg = `*BUKTI PEMBAYARAN SPP*\n${fonnteConfig.schoolName}\n=========================\n\n`;
    msg += `Yth. Orang Tua/Wali dari:\n`;
    msg += `*Nama:* ${studentName}\n`;
    msg += `*NIS:* ${nis}\n`;
    msg += `*Kelas:* ${className}\n\n`;
    msg += `Telah diterima pembayaran SPP:\n`;
    msg += `*No. Kwitansi:* ${paymentNumber}\n`;
    msg += `*Periode:* SPP ${monthStr}\n`;
    msg += `*Jumlah Bayar:* ${formattedAmount}\n`;
    msg += `*Waktu:* ${paidAt}\n`;
    msg += `*Status Tagihan:* ${isPaidOff ? '✅ LUNAS' : `⏳ CICILAN (Sisa: ${formattedRemaining})`}\n\n`;
    msg += `Terima kasih atas kerja samanya.\n\n`;
    msg += `Salam,\n*${treasurerName || fonnteConfig.treasurerTitle}*`;

    return msg;
  }

  /**
   * Build billing reminder message
   */
  buildReminderMessage({ studentName, nis, className, billMonth, amount, dueDate, remainingAmount }) {
    const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(remainingAmount || amount);
    
    const dateObj = new Date(billMonth);
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const monthStr = monthNames[dateObj.getMonth()] + ' ' + dateObj.getFullYear();

    let msg = `*PENGINGAT TAGIHAN SPP*\n${fonnteConfig.schoolName}\n=========================\n\n`;
    msg += `Yth. Orang Tua/Wali dari:\n`;
    msg += `*Nama:* ${studentName} (${className})\n`;
    msg += `*NIS:* ${nis}\n\n`;
    msg += `Kami mengingatkan tagihan SPP:\n`;
    msg += `*Periode:* SPP ${monthStr}\n`;
    msg += `*Total Tagihan:* ${formattedAmount}\n`;
    msg += `*Jatuh Tempo:* ${dueDate}\n\n`;
    msg += `Mohon melakukan pembayaran sebelum batas jatuh tempo.\n\n`;
    msg += `Terima kasih.\n*${fonnteConfig.treasurerTitle}*`;

    return msg;
  }
}

module.exports = new FonnteService();
