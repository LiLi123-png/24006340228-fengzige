/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统相关控制器
 */
const feng_pool = require('../config/feng_db');

// 健康检查：返回服务状态与数据库连通性
async function feng_get_health(req, res) {
  let feng_db_connected = false;
  try {
    await feng_pool.query('SELECT 1');
    feng_db_connected = true;
  } catch (feng_err) {
    console.error('数据库连接失败：', feng_err.message);
  }

  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      serverTime: new Date().toISOString(),
      port: 9228,
      database: feng_db_connected
    }
  });
}

module.exports = { feng_get_health };
