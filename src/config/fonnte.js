require('dotenv').config();

module.exports = {
  token: process.env.FONNTE_TOKEN || '',
  apiUrl: process.env.FONNTE_URL || 'https://api.fonnte.com/send',
  schoolName: process.env.SCHOOL_NAME || 'SMAN Demo',
  treasurerTitle: process.env.TREASURER_TITLE || 'Bendahara Sekolah'
};
