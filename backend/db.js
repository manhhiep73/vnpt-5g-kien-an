const mysql = require('mysql2/promise');
require('dotenv').config();

const connectionUrl = process.env.DB_URL || process.env.MYSQL_URL || process.env.DATABASE_URL;

const poolConfig = connectionUrl
  ? connectionUrl
  : {
      host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
      port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
      user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
      password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || '',
      database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'vnpt_5g_kien_an',
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ...(process.env.DB_SSL === 'true'
        ? { ssl: { rejectUnauthorized: false } }
        : {})
    };

const pool = mysql.createPool(poolConfig);

pool.testConnection = async () => {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
};

module.exports = pool;