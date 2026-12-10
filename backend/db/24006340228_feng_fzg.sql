-- 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 说明：智能雷达汽车检测平台完整数据库导出（feng_fzg，4 张表）

-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: feng_fzg
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `feng_fzg`
--

/*!40000 DROP DATABASE IF EXISTS `feng_fzg`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `feng_fzg` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `feng_fzg`;

--
-- Table structure for table `feng_alerts`
--

DROP TABLE IF EXISTS `feng_alerts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feng_alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alert_no` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_id` int NOT NULL,
  `record_id` int DEFAULT NULL,
  `level` enum('low','medium','high') COLLATE utf8mb4_unicode_ci DEFAULT 'low',
  `type` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','handled') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `handled_by` int DEFAULT NULL,
  `handled_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `alert_no` (`alert_no`),
  KEY `idx_device` (`device_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feng_alerts`
--

LOCK TABLES `feng_alerts` WRITE;
/*!40000 ALTER TABLE `feng_alerts` DISABLE KEYS */;
INSERT INTO `feng_alerts` VALUES (1,'ALT20261207001',4,7,'high','超速告警','车辆 冀F4J6V8 实测 35.2 km/h，超过 2 号车道 30 km/h 限速。','pending',NULL,NULL,'2026-12-07 10:03:28'),(2,'ALT20261207002',8,11,'high','数据异常','车辆 鲁K3Q9E2 识别置信度 92.5%，角度偏差 -3.4°，建议人工复核。','pending',NULL,NULL,'2026-12-07 11:35:02'),(3,'ALT20261207003',2,2,'medium','超速告警','车辆 京N5T7M2 实测 32.8 km/h，超过 2 号车道 30 km/h 限速。','pending',NULL,NULL,'2026-12-07 08:31:05'),(4,'ALT20261207004',5,NULL,'high','设备离线','地库 B1 入口雷达心跳中断超过 15 分钟，请检查供电与网络。','pending',NULL,NULL,'2026-12-07 09:00:00'),(5,'ALT20261207005',4,NULL,'medium','信号波动','西门出口 2 号雷达信噪比低于阈值，检测数据可能抖动。','pending',NULL,NULL,'2026-12-07 07:50:00'),(6,'ALT20261207006',1,4,'low','车型超限','货车 京C6L9P4 驶入小型车专用车道，请现场引导。','pending',NULL,NULL,'2026-12-07 09:05:42'),(7,'ALT20261207007',2,12,'medium','超速告警','车辆 京L6Y4U1 实测 31.6 km/h，超过 2 号车道 30 km/h 限速。','pending',NULL,NULL,'2026-12-07 13:18:44'),(8,'ALT20261206008',8,19,'high','车型超限','货车 京U6G2H4 高度超限且车速 38.5 km/h，已通知现场处理。','handled',1,'2026-12-06 15:20:00','2026-12-06 15:08:33'),(9,'ALT20261206009',1,16,'medium','超速告警','车辆 京R4V6X2 实测 33.1 km/h，已由值班人员电话提醒。','handled',2,'2026-12-06 09:30:00','2026-12-06 09:14:22'),(10,'ALT20261205010',5,NULL,'medium','设备离线','地库 B1 入口雷达短时离线，重启交换机后恢复。','handled',1,'2026-12-05 09:12:00','2026-12-05 08:58:00'),(11,'ALT20261206011',3,21,'low','超速告警','车辆 京W3L8M6 实测 30.6 km/h，略超限速，记录备查。','handled',2,'2026-12-06 19:00:00','2026-12-06 18:45:52'),(12,'ALT20261206012',6,23,'low','置信度偏低','车辆 京Y2Q9R5 识别置信度 88.2%，建议核对抓拍图片。','pending',NULL,NULL,'2026-12-06 21:36:44');
/*!40000 ALTER TABLE `feng_alerts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feng_detection_records`
--

DROP TABLE IF EXISTS `feng_detection_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feng_detection_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `record_no` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_id` int NOT NULL,
  `plate_no` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vehicle_type` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lane` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `speed` decimal(6,2) DEFAULT '0.00',
  `distance` decimal(6,2) DEFAULT '0.00',
  `angle` decimal(6,2) DEFAULT '0.00',
  `confidence` decimal(5,2) DEFAULT '0.00',
  `result` enum('normal','speeding','oversize','abnormal') COLLATE utf8mb4_unicode_ci DEFAULT 'normal',
  `detect_time` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `record_no` (`record_no`),
  KEY `idx_device` (`device_id`),
  KEY `idx_detect_time` (`detect_time`),
  KEY `idx_plate` (`plate_no`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feng_detection_records`
--

LOCK TABLES `feng_detection_records` WRITE;
/*!40000 ALTER TABLE `feng_detection_records` DISABLE KEYS */;
INSERT INTO `feng_detection_records` VALUES (1,'RD20261207001',1,'京A8K2F9','轿车','1 号车道',24.60,12.40,-2.10,98.60,'normal','2026-12-07 08:12:33'),(2,'RD20261207002',2,'京N5T7M2','SUV','2 号车道',32.80,15.60,1.40,97.20,'speeding','2026-12-07 08:31:05'),(3,'RD20261207003',3,'沪B3M7Q1','新能源轿车','1 号车道',18.20,8.90,-0.80,99.10,'normal','2026-12-07 08:47:19'),(4,'RD20261207004',1,'京C6L9P4','货车','1 号车道',22.40,13.70,2.60,95.80,'oversize','2026-12-07 09:05:42'),(5,'RD20261207005',6,'津D2H8R5','MPV','1 号车道',16.90,10.20,0.60,98.30,'normal','2026-12-07 09:22:10'),(6,'RD20261207006',2,'京E9W3S7','轿车','2 号车道',28.50,14.80,-1.70,96.40,'normal','2026-12-07 09:41:55'),(7,'RD20261207007',4,'冀F4J6V8','客车','2 号车道',35.20,17.30,2.20,94.70,'speeding','2026-12-07 10:03:28'),(8,'RD20261207008',7,'京G7B1X3','SUV','1 号车道',19.80,9.60,0.30,99.40,'normal','2026-12-07 10:25:47'),(9,'RD20261207009',5,'京H1Z5C9','轿车','1 号车道',21.30,11.10,-1.20,97.90,'normal','2026-12-07 10:48:16'),(10,'RD20261207010',1,'京J8N2D6','新能源SUV','1 号车道',26.70,12.90,1.90,98.80,'normal','2026-12-07 11:12:39'),(11,'RD20261207011',8,'鲁K3Q9E2','货车','2 号车道',14.50,18.40,-3.40,92.50,'abnormal','2026-12-07 11:35:02'),(12,'RD20261207012',2,'京L6Y4U1','轿车','2 号车道',31.60,14.20,0.90,96.90,'speeding','2026-12-07 13:18:44'),(13,'RD20261207013',3,'京M2P8A5','新能源轿车','1 号车道',17.40,8.30,-0.50,99.20,'normal','2026-12-07 14:02:11'),(14,'RD20261207014',6,'京P5R7T3','SUV','1 号车道',23.90,13.10,1.50,98.10,'normal','2026-12-07 14:46:58'),(15,'RD20261207015',1,'京Q9S1W8','轿车','1 号车道',27.30,12.60,-2.40,97.60,'normal','2026-12-07 15:21:33'),(16,'RD20261206016',4,'京R4V6X2','客车','2 号车道',33.10,16.80,2.00,95.30,'speeding','2026-12-06 09:14:22'),(17,'RD20261206017',7,'京S8Z3B7','轿车','1 号车道',27.80,11.40,-1.10,98.20,'normal','2026-12-06 11:26:41'),(18,'RD20261206018',1,'京T1C5F9','SUV','1 号车道',20.40,10.70,0.80,99.00,'normal','2026-12-06 13:52:07'),(19,'RD20261206019',8,'京U6G2H4','货车','2 号车道',38.50,19.60,3.10,93.60,'oversize','2026-12-06 15:08:33'),(20,'RD20261206020',2,'沪V9J7K1','新能源轿车','2 号车道',25.20,13.30,-0.40,98.70,'normal','2026-12-06 17:31:19'),(21,'RD20261206021',3,'京W3L8M6','轿车','1 号车道',30.60,14.90,1.20,96.10,'speeding','2026-12-06 18:45:52'),(22,'RD20261206022',6,'京X7N4P2','MPV','1 号车道',22.80,12.20,0.20,98.40,'normal','2026-12-06 20:12:05'),(23,'RD20261206023',5,'京Y2Q9R5','轿车','1 号车道',19.10,9.80,-1.60,88.20,'abnormal','2026-12-06 21:36:44'),(24,'RD20261205024',1,'京Z5S1T8','新能源SUV','1 号车道',24.30,12.10,1.10,98.90,'normal','2026-12-05 08:36:18'),(25,'RD20261205025',4,'京A7U3V2','货车','2 号车道',41.70,21.50,-2.80,94.10,'oversize','2026-12-05 10:22:41'),(26,'RD20261205026',7,'京B1W6X9','轿车','1 号车道',29.40,13.60,0.70,98.10,'normal','2026-12-05 12:48:09'),(27,'RD20261205027',2,'京C8Y2Z4','SUV','2 号车道',34.90,16.20,-1.90,95.90,'speeding','2026-12-05 14:15:37'),(28,'RD20261205028',3,'京D4A7B1','新能源轿车','1 号车道',16.80,8.10,0.40,99.30,'normal','2026-12-05 16:33:26'),(29,'RD20261205029',8,'京E9C5D3','客车','2 号车道',26.20,17.90,2.30,96.60,'normal','2026-12-05 18:07:54'),(30,'RD20261205030',6,'京F2E8F6','轿车','1 号车道',21.70,11.80,-0.90,98.50,'normal','2026-12-05 19:41:12');
/*!40000 ALTER TABLE `feng_detection_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feng_radar_devices`
--

DROP TABLE IF EXISTS `feng_radar_devices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feng_radar_devices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_no` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `firmware` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('online','warning','offline') COLLATE utf8mb4_unicode_ci DEFAULT 'online',
  `range_max` decimal(6,2) DEFAULT '40.00',
  `detect_count` int DEFAULT '0',
  `last_heartbeat` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `device_no` (`device_no`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feng_radar_devices`
--

LOCK TABLES `feng_radar_devices` WRITE;
/*!40000 ALTER TABLE `feng_radar_devices` DISABLE KEYS */;
INSERT INTO `feng_radar_devices` VALUES (1,'RADAR-A01','东门入口 1 号雷达','东门入口 1 号车道','192.168.10.101','v2.4.1','online',40.00,5824,'2026-12-07 15:42:10','2026-09-12 09:00:00'),(2,'RADAR-A02','东门入口 2 号雷达','东门入口 2 号车道','192.168.10.102','v2.4.1','online',40.00,4312,'2026-12-07 15:41:58','2026-09-12 09:10:00'),(3,'RADAR-B01','西门出口 1 号雷达','西门出口 1 号车道','192.168.10.111','v2.3.8','online',35.00,3987,'2026-12-07 15:42:01','2026-09-18 10:20:00'),(4,'RADAR-B02','西门出口 2 号雷达','西门出口 2 号车道','192.168.10.112','v2.3.8','warning',35.00,2876,'2026-12-07 15:39:22','2026-09-18 10:30:00'),(5,'RADAR-C01','地库 B1 入口雷达','地库 B1 入口','192.168.10.121','v2.2.6','offline',25.00,1520,'2026-12-07 08:44:12','2026-10-02 14:00:00'),(6,'RADAR-C02','地库 B1 出口雷达','地库 B1 出口','192.168.10.122','v2.2.6','online',25.00,2654,'2026-12-07 15:42:05','2026-10-02 14:10:00'),(7,'RADAR-D01','南侧访客通道雷达','南侧访客通道','192.168.10.131','v2.4.0','online',30.00,1873,'2026-12-07 15:41:47','2026-10-15 08:40:00'),(8,'RADAR-D02','北侧货车通道雷达','北侧货车通道','192.168.10.132','v2.4.0','warning',50.00,993,'2026-12-07 15:40:11','2026-10-15 08:50:00');
/*!40000 ALTER TABLE `feng_radar_devices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feng_users`
--

DROP TABLE IF EXISTS `feng_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feng_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('user','admin') COLLATE utf8mb4_unicode_ci DEFAULT 'user',
  `status` tinyint DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feng_users`
--

LOCK TABLES `feng_users` WRITE;
/*!40000 ALTER TABLE `feng_users` DISABLE KEYS */;
INSERT INTO `feng_users` VALUES (1,'fengzige','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','冯子格','','admin',1,'2026-10-18 09:12:00'),(2,'radar_admin','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','雷达管理员','','admin',1,'2026-10-21 14:35:00'),(3,'operator_lin','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','林值守','','user',1,'2026-10-25 20:08:00'),(4,'operator_lu','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','陆巡检','','user',1,'2026-10-28 11:46:00'),(5,'operator_zhang','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','张维护','','user',1,'2026-11-02 08:20:00'),(6,'operator_wang','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','王调度','','user',1,'2026-11-05 16:02:00'),(7,'operator_chen','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','陈安保','','user',1,'2026-11-09 19:30:00'),(8,'operator_zhao','$2b$10$liDVKHkvJmUE7brMJCuK1.VRUO0m4sxyWRgqc51.UJMF0qOhOBMg2','赵值班','','user',1,'2026-11-12 10:15:00');
/*!40000 ALTER TABLE `feng_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 16:26:44
