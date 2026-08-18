/**
 * Generate invoice/payment number in format: PAY-YYYYMM-XXXX
 * @param {number} sequence - Sequence number for current month
 * @param {Date} date - Optional payment date
 * @returns {string} Example: PAY-202608-0001
 */
const generatePaymentNumber = (sequence = 1, date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const seqStr = String(sequence).padStart(4, '0');
  return `PAY-${year}${month}-${seqStr}`;
};

module.exports = {
  generatePaymentNumber
};
