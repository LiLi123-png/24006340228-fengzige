/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后端入口文件，提供跨域、静态托管与 /api 路由挂载
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const feng_api_router = require('./routes/feng_api');

const feng_app = express();
const feng_port = 9228;

// 支持所有跨域访问
feng_app.use(cors());
feng_app.use(express.json());
feng_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
feng_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api 为前缀
feng_app.use('/api', feng_api_router);

// 未匹配的接口统一返回 JSON
feng_app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 全局错误处理：任何未捕获异常统一返回 500 JSON
feng_app.use((feng_err, req, res, next) => {
  console.error('服务器内部错误：', feng_err && feng_err.stack ? feng_err.stack : feng_err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

feng_app.listen(feng_port, () => {
  console.log(`fzg 服务已启动：http://localhost:${feng_port}`);
});
