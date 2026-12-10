/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池，凭据统一从 .env 读取
 */
const mysql = require('mysql2/promise');

const feng_pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // 本地 MySQL 8 默认使用 caching_sha2_password，需要允许获取公钥
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = feng_pool;
