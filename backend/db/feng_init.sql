-- 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 说明：智能雷达汽车检测平台数据库初始化脚本
--       可整份重放：建库 -> 删表 -> 建表 -> 插入种子数据
--       统一账号密码：123456（password_hash 为 bcryptjs 真实哈希）

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS feng_fzg
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE feng_fzg;

DROP TABLE IF EXISTS feng_alerts;
DROP TABLE IF EXISTS feng_detection_records;
DROP TABLE IF EXISTS feng_radar_devices;
DROP TABLE IF EXISTS feng_favorites;
DROP TABLE IF EXISTS feng_travelogs;
DROP TABLE IF EXISTS feng_destinations;
DROP TABLE IF EXISTS feng_users;

-- ---------------------------------------------------------------------------
-- 用户表
-- ---------------------------------------------------------------------------
CREATE TABLE feng_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  nickname VARCHAR(50),
  avatar VARCHAR(200),
  role ENUM('user', 'admin') DEFAULT 'user',
  status TINYINT DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 雷达设备表
-- ---------------------------------------------------------------------------
CREATE TABLE feng_radar_devices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  device_no VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(64) NOT NULL,
  location VARCHAR(100),
  ip VARCHAR(32),
  firmware VARCHAR(32),
  status ENUM('online', 'warning', 'offline') DEFAULT 'online',
  range_max DECIMAL(6, 2) DEFAULT 40.00,
  detect_count INT DEFAULT 0,
  last_heartbeat DATETIME,
  created_at DATETIME
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 车辆检测记录表
-- ---------------------------------------------------------------------------
CREATE TABLE feng_detection_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  record_no VARCHAR(32) UNIQUE NOT NULL,
  device_id INT NOT NULL,
  plate_no VARCHAR(16) NOT NULL,
  vehicle_type VARCHAR(32),
  lane VARCHAR(32),
  speed DECIMAL(6, 2) DEFAULT 0,
  distance DECIMAL(6, 2) DEFAULT 0,
  angle DECIMAL(6, 2) DEFAULT 0,
  confidence DECIMAL(5, 2) DEFAULT 0,
  result ENUM('normal', 'speeding', 'oversize', 'abnormal') DEFAULT 'normal',
  detect_time DATETIME NOT NULL,
  KEY idx_device (device_id),
  KEY idx_detect_time (detect_time),
  KEY idx_plate (plate_no)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 告警记录表
-- ---------------------------------------------------------------------------
CREATE TABLE feng_alerts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  alert_no VARCHAR(32) UNIQUE NOT NULL,
  device_id INT NOT NULL,
  record_id INT DEFAULT NULL,
  level ENUM('low', 'medium', 'high') DEFAULT 'low',
  type VARCHAR(32) NOT NULL,
  content VARCHAR(255),
  status ENUM('pending', 'handled') DEFAULT 'pending',
  handled_by INT DEFAULT NULL,
  handled_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL,
  KEY idx_device (device_id),
  KEY idx_status (status),
  KEY idx_created_at (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 用户（8 条，密码统一 123456，bcryptjs 哈希）
-- ---------------------------------------------------------------------------
INSERT INTO feng_users (username, password_hash, nickname, avatar, role, status, created_at) VALUES
('fengzige', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '冯子格', '', 'admin', 1, '2026-10-18 09:12:00'),
('radar_admin', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '雷达管理员', '', 'admin', 1, '2026-10-21 14:35:00'),
('operator_lin', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '林值守', '', 'user', 1, '2026-10-25 20:08:00'),
('operator_lu', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '陆巡检', '', 'user', 1, '2026-10-28 11:46:00'),
('operator_zhang', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '张维护', '', 'user', 1, '2026-11-02 08:20:00'),
('operator_wang', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '王调度', '', 'user', 1, '2026-11-05 16:02:00'),
('operator_chen', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '陈安保', '', 'user', 1, '2026-11-09 19:30:00'),
('operator_zhao', '$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2', '赵值班', '', 'user', 1, '2026-11-12 10:15:00');

-- ---------------------------------------------------------------------------
-- 雷达设备（8 条）
-- ---------------------------------------------------------------------------
INSERT INTO feng_radar_devices
(device_no, name, location, ip, firmware, status, range_max, detect_count, last_heartbeat, created_at) VALUES
('RADAR-A01', '东门入口 1 号雷达', '东门入口 1 号车道', '192.168.10.101', 'v2.4.1', 'online', 40.00, 5824, '2026-12-07 15:42:10', '2026-09-12 09:00:00'),
('RADAR-A02', '东门入口 2 号雷达', '东门入口 2 号车道', '192.168.10.102', 'v2.4.1', 'online', 40.00, 4312, '2026-12-07 15:41:58', '2026-09-12 09:10:00'),
('RADAR-B01', '西门出口 1 号雷达', '西门出口 1 号车道', '192.168.10.111', 'v2.3.8', 'online', 35.00, 3987, '2026-12-07 15:42:01', '2026-09-18 10:20:00'),
('RADAR-B02', '西门出口 2 号雷达', '西门出口 2 号车道', '192.168.10.112', 'v2.3.8', 'warning', 35.00, 2876, '2026-12-07 15:39:22', '2026-09-18 10:30:00'),
('RADAR-C01', '地库 B1 入口雷达', '地库 B1 入口', '192.168.10.121', 'v2.2.6', 'offline', 25.00, 1520, '2026-12-07 08:44:12', '2026-10-02 14:00:00'),
('RADAR-C02', '地库 B1 出口雷达', '地库 B1 出口', '192.168.10.122', 'v2.2.6', 'online', 25.00, 2654, '2026-12-07 15:42:05', '2026-10-02 14:10:00'),
('RADAR-D01', '南侧访客通道雷达', '南侧访客通道', '192.168.10.131', 'v2.4.0', 'online', 30.00, 1873, '2026-12-07 15:41:47', '2026-10-15 08:40:00'),
('RADAR-D02', '北侧货车通道雷达', '北侧货车通道', '192.168.10.132', 'v2.4.0', 'warning', 50.00, 993, '2026-12-07 15:40:11', '2026-10-15 08:50:00');

-- ---------------------------------------------------------------------------
-- 检测记录（30 条）
-- ---------------------------------------------------------------------------
INSERT INTO feng_detection_records
(record_no, device_id, plate_no, vehicle_type, lane, speed, distance, angle, confidence, result, detect_time) VALUES
('RD20261207001', 1, '京A8K2F9', '轿车', '1 号车道', 24.60, 12.40, -2.10, 98.60, 'normal', '2026-12-07 08:12:33'),
('RD20261207002', 2, '京N5T7M2', 'SUV', '2 号车道', 32.80, 15.60, 1.40, 97.20, 'speeding', '2026-12-07 08:31:05'),
('RD20261207003', 3, '沪B3M7Q1', '新能源轿车', '1 号车道', 18.20, 8.90, -0.80, 99.10, 'normal', '2026-12-07 08:47:19'),
('RD20261207004', 1, '京C6L9P4', '货车', '1 号车道', 22.40, 13.70, 2.60, 95.80, 'oversize', '2026-12-07 09:05:42'),
('RD20261207005', 6, '津D2H8R5', 'MPV', '1 号车道', 16.90, 10.20, 0.60, 98.30, 'normal', '2026-12-07 09:22:10'),
('RD20261207006', 2, '京E9W3S7', '轿车', '2 号车道', 28.50, 14.80, -1.70, 96.40, 'normal', '2026-12-07 09:41:55'),
('RD20261207007', 4, '冀F4J6V8', '客车', '2 号车道', 35.20, 17.30, 2.20, 94.70, 'speeding', '2026-12-07 10:03:28'),
('RD20261207008', 7, '京G7B1X3', 'SUV', '1 号车道', 19.80, 9.60, 0.30, 99.40, 'normal', '2026-12-07 10:25:47'),
('RD20261207009', 5, '京H1Z5C9', '轿车', '1 号车道', 21.30, 11.10, -1.20, 97.90, 'normal', '2026-12-07 10:48:16'),
('RD20261207010', 1, '京J8N2D6', '新能源SUV', '1 号车道', 26.70, 12.90, 1.90, 98.80, 'normal', '2026-12-07 11:12:39'),
('RD20261207011', 8, '鲁K3Q9E2', '货车', '2 号车道', 14.50, 18.40, -3.40, 92.50, 'abnormal', '2026-12-07 11:35:02'),
('RD20261207012', 2, '京L6Y4U1', '轿车', '2 号车道', 31.60, 14.20, 0.90, 96.90, 'speeding', '2026-12-07 13:18:44'),
('RD20261207013', 3, '京M2P8A5', '新能源轿车', '1 号车道', 17.40, 8.30, -0.50, 99.20, 'normal', '2026-12-07 14:02:11'),
('RD20261207014', 6, '京P5R7T3', 'SUV', '1 号车道', 23.90, 13.10, 1.50, 98.10, 'normal', '2026-12-07 14:46:58'),
('RD20261207015', 1, '京Q9S1W8', '轿车', '1 号车道', 27.30, 12.60, -2.40, 97.60, 'normal', '2026-12-07 15:21:33'),
('RD20261206016', 4, '京R4V6X2', '客车', '2 号车道', 33.10, 16.80, 2.00, 95.30, 'speeding', '2026-12-06 09:14:22'),
('RD20261206017', 7, '京S8Z3B7', '轿车', '1 号车道', 27.80, 11.40, -1.10, 98.20, 'normal', '2026-12-06 11:26:41'),
('RD20261206018', 1, '京T1C5F9', 'SUV', '1 号车道', 20.40, 10.70, 0.80, 99.00, 'normal', '2026-12-06 13:52:07'),
('RD20261206019', 8, '京U6G2H4', '货车', '2 号车道', 38.50, 19.60, 3.10, 93.60, 'oversize', '2026-12-06 15:08:33'),
('RD20261206020', 2, '沪V9J7K1', '新能源轿车', '2 号车道', 25.20, 13.30, -0.40, 98.70, 'normal', '2026-12-06 17:31:19'),
('RD20261206021', 3, '京W3L8M6', '轿车', '1 号车道', 30.60, 14.90, 1.20, 96.10, 'speeding', '2026-12-06 18:45:52'),
('RD20261206022', 6, '京X7N4P2', 'MPV', '1 号车道', 22.80, 12.20, 0.20, 98.40, 'normal', '2026-12-06 20:12:05'),
('RD20261206023', 5, '京Y2Q9R5', '轿车', '1 号车道', 19.10, 9.80, -1.60, 88.20, 'abnormal', '2026-12-06 21:36:44'),
('RD20261205024', 1, '京Z5S1T8', '新能源SUV', '1 号车道', 24.30, 12.10, 1.10, 98.90, 'normal', '2026-12-05 08:36:18'),
('RD20261205025', 4, '京A7U3V2', '货车', '2 号车道', 41.70, 21.50, -2.80, 94.10, 'oversize', '2026-12-05 10:22:41'),
('RD20261205026', 7, '京B1W6X9', '轿车', '1 号车道', 29.40, 13.60, 0.70, 98.10, 'normal', '2026-12-05 12:48:09'),
('RD20261205027', 2, '京C8Y2Z4', 'SUV', '2 号车道', 34.90, 16.20, -1.90, 95.90, 'speeding', '2026-12-05 14:15:37'),
('RD20261205028', 3, '京D4A7B1', '新能源轿车', '1 号车道', 16.80, 8.10, 0.40, 99.30, 'normal', '2026-12-05 16:33:26'),
('RD20261205029', 8, '京E9C5D3', '客车', '2 号车道', 26.20, 17.90, 2.30, 96.60, 'normal', '2026-12-05 18:07:54'),
('RD20261205030', 6, '京F2E8F6', '轿车', '1 号车道', 21.70, 11.80, -0.90, 98.50, 'normal', '2026-12-05 19:41:12');

-- ---------------------------------------------------------------------------
-- 告警记录（12 条）
-- ---------------------------------------------------------------------------
INSERT INTO feng_alerts
(alert_no, device_id, record_id, level, type, content, status, handled_by, handled_at, created_at) VALUES
('ALT20261207001', 4, 7, 'high', '超速告警', '车辆 冀F4J6V8 实测 35.2 km/h，超过 2 号车道 30 km/h 限速。', 'pending', NULL, NULL, '2026-12-07 10:03:28'),
('ALT20261207002', 8, 11, 'high', '数据异常', '车辆 鲁K3Q9E2 识别置信度 92.5%，角度偏差 -3.4°，建议人工复核。', 'pending', NULL, NULL, '2026-12-07 11:35:02'),
('ALT20261207003', 2, 2, 'medium', '超速告警', '车辆 京N5T7M2 实测 32.8 km/h，超过 2 号车道 30 km/h 限速。', 'pending', NULL, NULL, '2026-12-07 08:31:05'),
('ALT20261207004', 5, NULL, 'high', '设备离线', '地库 B1 入口雷达心跳中断超过 15 分钟，请检查供电与网络。', 'pending', NULL, NULL, '2026-12-07 09:00:00'),
('ALT20261207005', 4, NULL, 'medium', '信号波动', '西门出口 2 号雷达信噪比低于阈值，检测数据可能抖动。', 'pending', NULL, NULL, '2026-12-07 07:50:00'),
('ALT20261207006', 1, 4, 'low', '车型超限', '货车 京C6L9P4 驶入小型车专用车道，请现场引导。', 'pending', NULL, NULL, '2026-12-07 09:05:42'),
('ALT20261207007', 2, 12, 'medium', '超速告警', '车辆 京L6Y4U1 实测 31.6 km/h，超过 2 号车道 30 km/h 限速。', 'pending', NULL, NULL, '2026-12-07 13:18:44'),
('ALT20261206008', 8, 19, 'high', '车型超限', '货车 京U6G2H4 高度超限且车速 38.5 km/h，已通知现场处理。', 'handled', 1, '2026-12-06 15:20:00', '2026-12-06 15:08:33'),
('ALT20261206009', 1, 16, 'medium', '超速告警', '车辆 京R4V6X2 实测 33.1 km/h，已由值班人员电话提醒。', 'handled', 2, '2026-12-06 09:30:00', '2026-12-06 09:14:22'),
('ALT20261205010', 5, NULL, 'medium', '设备离线', '地库 B1 入口雷达短时离线，重启交换机后恢复。', 'handled', 1, '2026-12-05 09:12:00', '2026-12-05 08:58:00'),
('ALT20261206011', 3, 21, 'low', '超速告警', '车辆 京W3L8M6 实测 30.6 km/h，略超限速，记录备查。', 'handled', 2, '2026-12-06 19:00:00', '2026-12-06 18:45:52'),
('ALT20261206012', 6, 23, 'low', '置信度偏低', '车辆 京Y2Q9R5 识别置信度 88.2%，建议核对抓拍图片。', 'pending', NULL, NULL, '2026-12-06 21:36:44');
