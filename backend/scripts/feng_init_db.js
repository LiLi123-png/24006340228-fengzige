/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：执行 backend/db/feng_init.sql，创建智能雷达汽车检测平台数据库表并写入种子数据，
 *       结束后输出每张表的行数。重新运行会先删表再重建。
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const feng_sqlFile = path.join(__dirname, '..', 'db', 'feng_init.sql');

async function feng_main() {
  const feng_sql = fs.readFileSync(feng_sqlFile, 'utf8');

  const feng_conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // 本地 MySQL 8 默认 caching_sha2_password，需要允许获取公钥
    allowPublicKeyRetrieval: true,
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  try {
    await feng_conn.query('SET NAMES utf8mb4');
    await feng_conn.query(feng_sql);
    console.log('SQL 脚本执行完成：', feng_sqlFile);

    await feng_conn.changeUser({ database: process.env.DB_NAME });

    const feng_tables = ['feng_users', 'feng_radar_devices', 'feng_detection_records', 'feng_alerts'];
    for (const feng_table of feng_tables) {
      const [feng_rows] = await feng_conn.query(`SELECT COUNT(*) AS feng_total FROM ${feng_table}`);
      console.log(`${feng_table}: ${feng_rows[0].feng_total} 行`);
    }
  } finally {
    await feng_conn.end();
  }
}

feng_main().catch((feng_err) => {
  console.error('数据库初始化失败：', feng_err.message);
  process.exit(1);
});
