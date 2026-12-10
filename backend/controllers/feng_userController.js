/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户模块控制器（注册、登录、当前登录用户资料）
 */
const bcrypt = require('bcryptjs');
const jsonwebtoken = require('jsonwebtoken');
const feng_pool = require('../config/feng_db');
const { feng_ok, feng_fail } = require('../utils/feng_response');

const feng_username_regex = /^[A-Za-z0-9_]{3,20}$/;

// 注册：用户名 3-20 位字母数字下划线，密码至少 6 位，昵称可选
async function feng_register(req, res) {
  const feng_body = req.body || {};
  const feng_username = String(feng_body.username || '').trim();
  const feng_password = String(feng_body.password || '');
  const feng_nickname = String(feng_body.nickname || '').trim() || feng_username;

  if (!feng_username_regex.test(feng_username)) {
    feng_fail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (feng_password.length < 6) {
    feng_fail(res, 400, '密码至少 6 位');
    return;
  }
  if (feng_nickname.length > 50) {
    feng_fail(res, 400, '昵称长度不能超过 50 个字符');
    return;
  }

  const [feng_exists] = await feng_pool.query(
    'SELECT id FROM feng_users WHERE username = ? LIMIT 1',
    [feng_username]
  );
  if (feng_exists.length > 0) {
    feng_fail(res, 1, '用户名已存在');
    return;
  }

  const feng_hash = await bcrypt.hash(feng_password, 10);
  const [feng_result] = await feng_pool.query(
    'INSERT INTO feng_users (username, password_hash, nickname, avatar, role, status, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, NOW())',
    [feng_username, feng_hash, feng_nickname, '', 'user', 1]
  );

  feng_ok(
    res,
    { id: feng_result.insertId, username: feng_username, nickname: feng_nickname },
    '注册成功'
  );
}

// 登录：校验密码并签发 7 天有效期的 JWT
async function feng_login(req, res) {
  const feng_body = req.body || {};
  const feng_username = String(feng_body.username || '').trim();
  const feng_password = String(feng_body.password || '');

  if (!feng_username || !feng_password) {
    feng_fail(res, 400, '请输入用户名和密码');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    'SELECT id, username, password_hash, nickname, avatar, role, status FROM feng_users WHERE username = ? LIMIT 1',
    [feng_username]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '用户名或密码错误');
    return;
  }

  const feng_user = feng_rows[0];
  const feng_matched = await bcrypt.compare(feng_password, feng_user.password_hash);
  if (!feng_matched) {
    feng_fail(res, 1, '用户名或密码错误');
    return;
  }
  if (feng_user.status !== 1) {
    feng_fail(res, 1, '该账号已被禁用');
    return;
  }

  const feng_token = jsonwebtoken.sign(
    { id: feng_user.id, username: feng_user.username, role: feng_user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  feng_ok(
    res,
    {
      token: feng_token,
      user: {
        id: feng_user.id,
        username: feng_user.username,
        nickname: feng_user.nickname,
        avatar: feng_user.avatar,
        role: feng_user.role
      }
    },
    '登录成功'
  );
}

// 当前登录用户资料
async function feng_profile(req, res) {
  const [feng_rows] = await feng_pool.query(
    'SELECT id, username, nickname, avatar, role, created_at FROM feng_users WHERE id = ? LIMIT 1',
    [req.feng_user.id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 401, '用户不存在');
    return;
  }
  feng_ok(res, feng_rows[0]);
}

module.exports = {
  feng_register,
  feng_login,
  feng_profile
};
