/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 登录校验与管理员权限校验中间件
 */
const jsonwebtoken = require('jsonwebtoken');

// 校验 Authorization: Bearer <token>，成功后将用户信息挂到 req.feng_user
function feng_auth(req, res, next) {
  const feng_header = req.headers.authorization || '';
  const feng_parts = feng_header.split(' ');

  if (feng_parts.length !== 2 || feng_parts[0] !== 'Bearer' || !feng_parts[1]) {
    res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
    return;
  }

  try {
    const feng_payload = jsonwebtoken.verify(feng_parts[1], process.env.JWT_SECRET);
    req.feng_user = feng_payload;
    next();
  } catch (feng_err) {
    console.error('JWT 校验失败：', feng_err.message);
    res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
}

// 在登录校验基础上校验 role === 'admin'
function feng_auth_admin(req, res, next) {
  feng_auth(req, res, function () {
    if (!req.feng_user || req.feng_user.role !== 'admin') {
      res.status(401).json({ code: 401, msg: '无管理员权限', data: null });
      return;
    }
    next();
  });
}

module.exports = { feng_auth, feng_auth_admin };
