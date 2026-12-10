/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器
 */
const mysql = require('mysql2/promise');

// 使用前端提交的用户名、密码尝试连接 MySQL，目标库由 .env 决定
async function feng_test_connection(req, res) {
  const feng_username = (req.body && req.body.username ? String(req.body.username) : '').trim();
  const feng_password = req.body && req.body.password ? String(req.body.password) : '';

  if (!feng_username) {
    res.json({ code: 1, msg: '请输入用户名', data: null });
    return;
  }

  let feng_connection = null;
  try {
    feng_connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: feng_username,
      password: feng_password,
      database: process.env.DB_NAME,
      allowPublicKeyRetrieval: true,
      connectTimeout: 5000
    });

    const [feng_version_rows] = await feng_connection.query(
      'SELECT VERSION() AS version, DATABASE() AS db_name'
    );
    const [feng_table_rows] = await feng_connection.query('SHOW TABLES');

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        host: process.env.DB_HOST,
        database: feng_version_rows[0].db_name,
        version: feng_version_rows[0].version,
        tableCount: feng_table_rows.length
      }
    });
  } catch (feng_err) {
    console.error('数据库连接测试失败：', feng_err.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + feng_err.message,
      data: null
    });
  } finally {
    if (feng_connection) {
      await feng_connection.end().catch(function () {});
    }
  }
}

module.exports = { feng_test_connection };
