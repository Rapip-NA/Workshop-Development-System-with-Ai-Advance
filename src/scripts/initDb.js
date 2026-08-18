const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDb() {
  console.log('🔄 Initializing Database on Railway MySQL...');

  const connectionUrl = process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL;

  let connection;
  try {
    if (connectionUrl) {
      connection = await mysql.createConnection({
        uri: connectionUrl,
        multipleStatements: true
      });
    } else {
      connection = await mysql.createConnection({
        host: process.env.MYSQLHOST || process.env.DB_HOST,
        port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
        user: process.env.MYSQLUSER || process.env.DB_USER,
        password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD,
        database: process.env.MYSQLDATABASE || process.env.DB_NAME,
        multipleStatements: true
      });
    }

    console.log('✅ Connected to database.');

    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const seedPath = path.join(__dirname, '../../database/seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    console.log('⏳ Running schema.sql...');
    await connection.query(schemaSql);
    console.log('✅ schema.sql executed successfully.');

    const seedSql = fs.readFileSync(seedPath, 'utf8');
    console.log('⏳ Running seed.sql...');
    await connection.query(seedSql);
    console.log('✅ seed.sql executed successfully.');

    console.log('🎉 Database initialization complete!');
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

initDb();
