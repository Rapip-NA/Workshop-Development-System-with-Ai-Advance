const fonnteService = require('../services/fonnte.service');

async function testSend() {
  const targetNumber = '0895629262301';
  const testMessage = `*TEST NOTIFIKASI WHATSAPP*\nSchool Finance REST API\n=========================\n\nHalo, ini adalah pesan uji coba integrasi Fonnte WhatsApp Gateway dari sistem School Finance.\n\nWaktu kirim: ${new Date().toLocaleString('id-ID')}\nStatus: Berhasil Terhubung ✅`;

  console.log(`Mengirim pesan WhatsApp ke: ${targetNumber}...`);
  const result = await fonnteService.sendMessage(targetNumber, testMessage);

  console.log('\nHasil pengiriman:');
  console.log(JSON.stringify(result, null, 2));
}

testSend();
