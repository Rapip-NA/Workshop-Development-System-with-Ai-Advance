require('dotenv').config();

const cleanString = (str) => (str ? str.replace(/['"]/g, '').trim() : '');

const rawUrl = cleanString(process.env.FONNTE_URL);
const validUrl = rawUrl.startsWith('http') ? rawUrl : 'https://api.fonnte.com/send';

module.exports = {
  token: cleanString(process.env.FONNTE_TOKEN),
  apiUrl: validUrl,
  schoolName: process.env.SCHOOL_NAME || 'SMAN Demo',
  treasurerTitle: process.env.TREASURER_TITLE || 'Bendahara Sekolah'
};

