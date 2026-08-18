/**
 * Normalize phone numbers to international format without '+' (e.g., 628123456789)
 * for Fonnte API.
 * @param {string} phone
 * @returns {string}
 */
const formatPhoneNumber = (phone) => {
  if (!phone) return '';

  let cleaned = String(phone).trim().replace(/[^0-9]/g, '');

  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('+62')) {
    cleaned = cleaned.slice(1);
  } else if (!cleaned.startsWith('62') && cleaned.length > 5) {
    cleaned = '62' + cleaned;
  }

  return cleaned;
};

module.exports = {
  formatPhoneNumber
};
