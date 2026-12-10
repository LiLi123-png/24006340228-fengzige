/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：/api 路由汇总（用户、雷达监控、检测记录、设备、告警、后台统计）
 */
const express = require('express');
const feng_health_controller = require('../controllers/feng_healthController');
const feng_database_controller = require('../controllers/feng_databaseController');
const feng_user_controller = require('../controllers/feng_userController');
const feng_radar_controller = require('../controllers/feng_radarController');
const feng_ai_controller = require('../controllers/feng_aiController');
const { feng_auth, feng_auth_admin } = require('../middlewares/feng_auth');
const { feng_handle } = require('../utils/feng_response');

const feng_api_router = express.Router();

// 服务健康检查与数据库连接测试
feng_api_router.get('/health', feng_health_controller.feng_get_health);
feng_api_router.post('/database/test', feng_database_controller.feng_test_connection);

// ------------------------------ 用户 ------------------------------
feng_api_router.post('/user/register', feng_handle(feng_user_controller.feng_register));
feng_api_router.post('/user/login', feng_handle(feng_user_controller.feng_login));
feng_api_router.get('/user/profile', feng_auth, feng_handle(feng_user_controller.feng_profile));

// ------------------------------ 雷达监控与业务查询 ------------------------------
feng_api_router.get('/radar/overview', feng_handle(feng_radar_controller.feng_radar_overview));
feng_api_router.get('/radar/live', feng_handle(feng_radar_controller.feng_radar_live));

feng_api_router.get('/record/list', feng_handle(feng_radar_controller.feng_record_list));
feng_api_router.get('/record/detail', feng_handle(feng_radar_controller.feng_record_detail));

feng_api_router.get('/device/list', feng_handle(feng_radar_controller.feng_device_list));
feng_api_router.get('/device/detail', feng_handle(feng_radar_controller.feng_device_detail));

feng_api_router.get('/alert/list', feng_handle(feng_radar_controller.feng_alert_list));

// ------------------------------ 大模型能力（需登录） ------------------------------
feng_api_router.post('/ai/analyze', feng_auth, feng_handle(feng_ai_controller.feng_ai_analyze));

// ------------------------------ 后台管理（均需管理员） ------------------------------
const feng_admin_router = express.Router();
feng_admin_router.use(feng_auth_admin);

feng_admin_router.get('/stat/overview', feng_handle(feng_radar_controller.feng_admin_stat));

feng_admin_router.get('/device/list', feng_handle(feng_radar_controller.feng_admin_device_list));
feng_admin_router.post('/device', feng_handle(feng_radar_controller.feng_device_create));
feng_admin_router.put('/device/:id', feng_handle(feng_radar_controller.feng_device_update));
feng_admin_router.delete('/device/:id', feng_handle(feng_radar_controller.feng_device_delete));

feng_admin_router.post('/record', feng_handle(feng_radar_controller.feng_record_create));
feng_admin_router.put('/record/:id', feng_handle(feng_radar_controller.feng_record_update));
feng_admin_router.delete('/record/:id', feng_handle(feng_radar_controller.feng_record_delete));

feng_admin_router.post('/alert', feng_handle(feng_radar_controller.feng_alert_create));
feng_admin_router.put('/alert/:id', feng_handle(feng_radar_controller.feng_alert_update));
feng_admin_router.delete('/alert/:id', feng_handle(feng_radar_controller.feng_alert_delete));
feng_admin_router.put('/alert/:id/handle', feng_handle(feng_radar_controller.feng_alert_handle));

feng_api_router.use('/admin', feng_admin_router);

module.exports = feng_api_router;
