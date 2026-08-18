const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

try {
  // Support Railway auto-generated connection URLs or individual credentials
  const connectionUrl = process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL;

  if (connectionUrl) {
    pool = mysql.createPool({
      uri: connectionUrl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });
  } else {
    pool = mysql.createPool({
      host: process.env.MYSQLHOST || process.env.DB_HOST || 'localhost',
      port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
      user: process.env.MYSQLUSER || process.env.DB_USER || 'root',
      password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '',
      database: process.env.MYSQLDATABASE || process.env.DB_NAME || 'railway',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });
  }

  // Test connection on startup
  pool.getConnection()
    .then(conn => {
      console.log('✅ Connected to MySQL Database successfully.');
      conn.release();
    })
    .catch(err => {
      console.error('❌ Failed to connect to MySQL Database:', err.message);
    });

} catch (error) {
  console.error('❌ Database Pool Initialization Error:', error.message);
}

module.exports = pool;
