/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：智能雷达汽车检测平台控制器（监控概览、实时帧模拟、检测记录、设备、告警、后台统计）
 */
const feng_pool = require('../config/feng_db');
const { feng_ok, feng_fail } = require('../utils/feng_response');
const { feng_parse_page, feng_escape_like, feng_clamp_number } = require('../utils/feng_common');

const feng_result_labels = {
  normal: '正常',
  speeding: '超速',
  oversize: '车型超限',
  abnormal: '数据异常'
};

const feng_status_labels = {
  online: '在线',
  warning: '预警',
  offline: '离线'
};

const feng_level_labels = {
  high: '高危',
  medium: '中危',
  low: '低危'
};

const feng_alert_status_labels = {
  pending: '待处理',
  handled: '已处理'
};

const feng_record_select =
  'SELECT r.id, r.record_no, r.device_id, r.plate_no, r.vehicle_type, r.lane, ' +
  'r.speed, r.distance, r.angle, r.confidence, r.result, ' +
  "DATE_FORMAT(r.detect_time, '%Y-%m-%d %H:%i:%s') AS detect_time, " +
  'd.device_no, d.name AS device_name, d.location AS device_location ' +
  'FROM feng_detection_records r ' +
  'LEFT JOIN feng_radar_devices d ON d.id = r.device_id ';

const feng_device_select =
  'SELECT d.id, d.device_no, d.name, d.location, d.ip, d.firmware, d.status, ' +
  'd.range_max, d.detect_count, ' +
  "DATE_FORMAT(d.last_heartbeat, '%Y-%m-%d %H:%i:%s') AS last_heartbeat, " +
  "DATE_FORMAT(d.created_at, '%Y-%m-%d %H:%i:%s') AS created_at, " +
  "(SELECT COUNT(*) FROM feng_alerts a WHERE a.device_id = d.id AND a.status = 'pending') AS pending_alerts, " +
  '(SELECT COUNT(*) FROM feng_detection_records r WHERE r.device_id = d.id ' +
  'AND DATE(r.detect_time) = CURDATE()) AS today_count ' +
  'FROM feng_radar_devices d ';

const feng_alert_select =
  'SELECT a.id, a.alert_no, a.device_id, a.record_id, a.level, a.type, a.content, a.status, ' +
  "DATE_FORMAT(a.created_at, '%Y-%m-%d %H:%i:%s') AS created_at, " +
  "DATE_FORMAT(a.handled_at, '%Y-%m-%d %H:%i:%s') AS handled_at, " +
  'd.device_no, d.name AS device_name, d.location AS device_location, ' +
  'u.nickname AS handler_name, r.plate_no ' +
  'FROM feng_alerts a ' +
  'LEFT JOIN feng_radar_devices d ON d.id = a.device_id ' +
  'LEFT JOIN feng_users u ON u.id = a.handled_by ' +
  'LEFT JOIN feng_detection_records r ON r.id = a.record_id ';

// 统一整理检测记录输出字段
function feng_map_record(feng_row) {
  return {
    id: feng_row.id,
    record_no: feng_row.record_no,
    device_id: feng_row.device_id,
    device_no: feng_row.device_no,
    device_name: feng_row.device_name,
    device_location: feng_row.device_location,
    plate_no: feng_row.plate_no,
    vehicle_type: feng_row.vehicle_type,
    lane: feng_row.lane,
    speed: Number(feng_row.speed),
    distance: Number(feng_row.distance),
    angle: Number(feng_row.angle),
    confidence: Number(feng_row.confidence),
    result: feng_row.result,
    result_label: feng_result_labels[feng_row.result] || feng_row.result,
    detect_time: feng_row.detect_time
  };
}

// 统一整理设备输出字段
function feng_map_device(feng_row) {
  return {
    id: feng_row.id,
    device_no: feng_row.device_no,
    name: feng_row.name,
    location: feng_row.location,
    ip: feng_row.ip,
    firmware: feng_row.firmware,
    status: feng_row.status,
    status_label: feng_status_labels[feng_row.status] || feng_row.status,
    range_max: Number(feng_row.range_max),
    detect_count: Number(feng_row.detect_count),
    last_heartbeat: feng_row.last_heartbeat,
    created_at: feng_row.created_at,
    pending_alerts: Number(feng_row.pending_alerts || 0),
    today_count: Number(feng_row.today_count || 0)
  };
}

// 统一整理告警输出字段
function feng_map_alert(feng_row) {
  return {
    id: feng_row.id,
    alert_no: feng_row.alert_no,
    device_id: feng_row.device_id,
    device_no: feng_row.device_no,
    device_name: feng_row.device_name,
    device_location: feng_row.device_location,
    record_id: feng_row.record_id,
    plate_no: feng_row.plate_no,
    level: feng_row.level,
    level_label: feng_level_labels[feng_row.level] || feng_row.level,
    type: feng_row.type,
    content: feng_row.content,
    status: feng_row.status,
    status_label: feng_alert_status_labels[feng_row.status] || feng_row.status,
    handler_name: feng_row.handler_name,
    handled_at: feng_row.handled_at,
    created_at: feng_row.created_at
  };
}

// 首页 / 监控大屏概览
async function feng_radar_overview(req, res) {
  const [feng_today_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS today_count, ' +
      "SUM(CASE WHEN result <> 'normal' THEN 1 ELSE 0 END) AS today_abnormal, " +
      'ROUND(AVG(speed), 1) AS avg_speed ' +
      'FROM feng_detection_records WHERE DATE(detect_time) = CURDATE()'
  );
  const [feng_device_count_rows] = await feng_pool.query(
    "SELECT COUNT(*) AS total_devices, " +
      "SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) AS online_devices, " +
      "SUM(CASE WHEN status = 'warning' THEN 1 ELSE 0 END) AS warning_devices " +
      'FROM feng_radar_devices'
  );
  const [feng_alert_rows] = await feng_pool.query(
    "SELECT COUNT(*) AS pending_alerts, " +
      "SUM(CASE WHEN level = 'high' THEN 1 ELSE 0 END) AS high_pending " +
      "FROM feng_alerts WHERE status = 'pending'"
  );
  const [feng_hourly_rows] = await feng_pool.query(
    'SELECT HOUR(detect_time) AS h, COUNT(*) AS c FROM feng_detection_records ' +
      'WHERE DATE(detect_time) = CURDATE() GROUP BY HOUR(detect_time)'
  );
  const [feng_recent_rows] = await feng_pool.query(
    feng_record_select + 'ORDER BY r.detect_time DESC LIMIT 6'
  );
  const [feng_device_rows] = await feng_pool.query(
    feng_device_select +
      "ORDER BY FIELD(d.status, 'online', 'warning', 'offline'), d.id ASC"
  );

  const feng_today = feng_today_rows[0];
  const feng_today_count = Number(feng_today.today_count) || 0;
  const feng_today_abnormal = Number(feng_today.today_abnormal) || 0;

  const feng_hourly = [];
  for (let feng_hour = 0; feng_hour < 24; feng_hour += 1) {
    const feng_hit = feng_hourly_rows.find(function (feng_item) {
      return Number(feng_item.h) === feng_hour;
    });
    feng_hourly.push({ hour: feng_hour, count: feng_hit ? Number(feng_hit.c) : 0 });
  }

  feng_ok(res, {
    today_count: feng_today_count,
    today_abnormal: feng_today_abnormal,
    avg_speed: Number(feng_today.avg_speed) || 0,
    pass_rate: feng_today_count
      ? Number((((feng_today_count - feng_today_abnormal) / feng_today_count) * 100).toFixed(1))
      : 100,
    total_devices: Number(feng_device_count_rows[0].total_devices) || 0,
    online_devices: Number(feng_device_count_rows[0].online_devices) || 0,
    warning_devices: Number(feng_device_count_rows[0].warning_devices) || 0,
    pending_alerts: Number(feng_alert_rows[0].pending_alerts) || 0,
    high_pending: Number(feng_alert_rows[0].high_pending) || 0,
    hourly: feng_hourly,
    devices: feng_device_rows.map(feng_map_device),
    recent_records: feng_recent_rows.map(feng_map_record)
  });
}

// 实时检测帧模拟：每次请求生成一辆驶入车辆与雷达回波
async function feng_radar_live(req, res) {
  const [feng_device_rows] = await feng_pool.query(
    "SELECT device_no, name, location FROM feng_radar_devices " +
      "WHERE status IN ('online', 'warning') ORDER BY RAND() LIMIT 1"
  );
  const feng_device = feng_device_rows[0] || {
    device_no: 'RADAR-A01',
    name: '东门入口 1 号雷达',
    location: '东门入口 1 号车道'
  };

  const feng_plates = [
    '京A8K2F9', '京N5T7M2', '沪B3M7Q1', '京C6L9P4', '津D2H8R5',
    '京E9W3S7', '冀F4J6V8', '京G7B1X3', '京H1Z5C9', '京J8N2D6',
    '鲁K3Q9E2', '京L6Y4U1', '粤M2P8A5', '京P5R7T3', '京Q9S1W8'
  ];
  const feng_types = ['轿车', 'SUV', 'MPV', '新能源轿车', '新能源SUV', '货车', '客车'];
  const feng_lanes = ['1 号车道', '2 号车道'];

  const feng_speed = Number((12 + Math.random() * 30).toFixed(1));
  const feng_distance = Number((6 + Math.random() * 18).toFixed(1));
  const feng_angle = Number((Math.random() * 8 - 4).toFixed(1));
  const feng_confidence = Number((90 + Math.random() * 9.7).toFixed(1));

  let feng_result = 'normal';
  if (feng_speed > 30) {
    feng_result = 'speeding';
  } else if (feng_confidence < 93) {
    feng_result = 'abnormal';
  } else if (Math.random() < 0.06) {
    feng_result = 'oversize';
  }

  // 生成雷达回波波形（多频正弦叠加 + 随机噪声）
  const feng_waveform = [];
  const feng_phase = Math.random() * Math.PI * 2;
  const feng_phase2 = Math.random() * Math.PI * 2;
  for (let feng_index = 0; feng_index < 72; feng_index += 1) {
    const feng_value =
      0.5 +
      0.24 * Math.sin(feng_index / 4.2 + feng_phase) +
      0.1 * Math.sin(feng_index / 1.7 + feng_phase2) +
      (Math.random() - 0.5) * 0.12;
    feng_waveform.push(Number(feng_value.toFixed(3)));
  }

  // 雷达界面上的目标点
  const feng_targets = [];
  const feng_target_count = 3 + Math.floor(Math.random() * 4);
  for (let feng_index = 0; feng_index < feng_target_count; feng_index += 1) {
    feng_targets.push({
      angle: Number((Math.random() * 150 - 75).toFixed(1)),
      distance: Number((3 + Math.random() * 20).toFixed(1)),
      strength: Number((0.35 + Math.random() * 0.6).toFixed(2))
    });
  }

  feng_ok(res, {
    frame_time: new Date().toISOString(),
    device_no: feng_device.device_no,
    device_name: feng_device.name,
    device_location: feng_device.location,
    plate_no: feng_plates[Math.floor(Math.random() * feng_plates.length)],
    vehicle_type: feng_types[Math.floor(Math.random() * feng_types.length)],
    lane: feng_lanes[Math.floor(Math.random() * feng_lanes.length)],
    speed: feng_speed,
    distance: feng_distance,
    angle: feng_angle,
    confidence: feng_confidence,
    result: feng_result,
    result_label: feng_result_labels[feng_result],
    waveform: feng_waveform,
    targets: feng_targets
  });
}

// 检测记录列表：支持车牌/记录编号、结果、设备、日期区间筛选与分页
async function feng_record_list(req, res) {
  const feng_query = req.query || {};
  const feng_page_info = feng_parse_page(feng_query);
  const feng_kw = String(feng_query.kw || '').trim();
  const feng_result = String(feng_query.result || '').trim();
  const feng_device_id = parseInt(feng_query.device_id, 10);
  const feng_start = String(feng_query.start || '').trim();
  const feng_end = String(feng_query.end || '').trim();

  const feng_where = [];
  const feng_params = [];

  if (feng_kw) {
    const feng_like = '%' + feng_escape_like(feng_kw) + '%';
    feng_where.push('(r.plate_no LIKE ? OR r.record_no LIKE ?)');
    feng_params.push(feng_like, feng_like);
  }
  if (feng_result_labels[feng_result]) {
    feng_where.push('r.result = ?');
    feng_params.push(feng_result);
  }
  if (Number.isInteger(feng_device_id) && feng_device_id > 0) {
    feng_where.push('r.device_id = ?');
    feng_params.push(feng_device_id);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(feng_start)) {
    feng_where.push('DATE(r.detect_time) >= ?');
    feng_params.push(feng_start);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(feng_end)) {
    feng_where.push('DATE(r.detect_time) <= ?');
    feng_params.push(feng_end);
  }

  const feng_where_sql = feng_where.length > 0 ? 'WHERE ' + feng_where.join(' AND ') : '';

  const [feng_count_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total FROM feng_detection_records r ' + feng_where_sql,
    feng_params
  );
  const [feng_rows] = await feng_pool.query(
    feng_record_select + feng_where_sql + ' ORDER BY r.detect_time DESC LIMIT ? OFFSET ?',
    feng_params.concat([feng_page_info.size, feng_page_info.offset])
  );

  feng_ok(res, {
    total: Number(feng_count_rows[0].total),
    page: feng_page_info.page,
    size: feng_page_info.size,
    list: feng_rows.map(feng_map_record)
  });
}

// 检测记录详情
async function feng_record_detail(req, res) {
  const feng_id = parseInt(req.query.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    feng_record_select + 'WHERE r.id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '检测记录不存在');
    return;
  }

  const feng_record = feng_map_record(feng_rows[0]);
  const [feng_alert_rows] = await feng_pool.query(
    feng_alert_select + 'WHERE a.record_id = ? ORDER BY a.created_at DESC',
    [feng_id]
  );
  const [feng_device_rows] = await feng_pool.query(
    feng_device_select + 'WHERE d.id = ? LIMIT 1',
    [feng_record.device_id]
  );

  feng_ok(res, {
    record: feng_record,
    device: feng_device_rows.length > 0 ? feng_map_device(feng_device_rows[0]) : null,
    alerts: feng_alert_rows.map(feng_map_alert)
  });
}

// 删除检测记录（管理员）：保留告警历史，仅解除关联
async function feng_record_delete(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_detection_records WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '检测记录不存在');
    return;
  }

  await feng_pool.query('UPDATE feng_alerts SET record_id = NULL WHERE record_id = ?', [feng_id]);
  await feng_pool.query('DELETE FROM feng_detection_records WHERE id = ?', [feng_id]);

  feng_ok(res, { id: feng_id }, '删除成功');
}

// 雷达设备列表
async function feng_device_list(req, res) {
  const [feng_rows] = await feng_pool.query(
    feng_device_select +
      "ORDER BY FIELD(d.status, 'online', 'warning', 'offline'), d.id ASC"
  );
  feng_ok(res, feng_rows.map(feng_map_device));
}

// 雷达设备详情：含最近 5 条检测记录和最近 5 条告警
async function feng_device_detail(req, res) {
  const feng_id = parseInt(req.query.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    feng_device_select + 'WHERE d.id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '雷达设备不存在');
    return;
  }

  const [feng_record_rows] = await feng_pool.query(
    feng_record_select + 'WHERE r.device_id = ? ORDER BY r.detect_time DESC LIMIT 5',
    [feng_id]
  );
  const [feng_alert_rows] = await feng_pool.query(
    feng_alert_select + 'WHERE a.device_id = ? ORDER BY a.created_at DESC LIMIT 5',
    [feng_id]
  );

  feng_ok(res, {
    device: feng_map_device(feng_rows[0]),
    recent_records: feng_record_rows.map(feng_map_record),
    recent_alerts: feng_alert_rows.map(feng_map_alert)
  });
}

// 修改雷达设备（管理员）：仅更新传入字段
async function feng_device_update(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_radar_devices WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '雷达设备不存在');
    return;
  }

  const feng_body = req.body || {};
  const feng_sets = [];
  const feng_params = [];

  if (feng_body.name !== undefined) {
    const feng_name = String(feng_body.name).trim();
    if (!feng_name) {
      feng_fail(res, 400, '设备名称不能为空');
      return;
    }
    feng_sets.push('name = ?');
    feng_params.push(feng_name);
  }
  if (feng_body.location !== undefined) {
    feng_sets.push('location = ?');
    feng_params.push(String(feng_body.location).trim());
  }
  if (feng_body.ip !== undefined) {
    feng_sets.push('ip = ?');
    feng_params.push(String(feng_body.ip).trim());
  }
  if (feng_body.firmware !== undefined) {
    feng_sets.push('firmware = ?');
    feng_params.push(String(feng_body.firmware).trim());
  }
  if (feng_body.status !== undefined) {
    const feng_status = String(feng_body.status).trim();
    if (!feng_status_labels[feng_status]) {
      feng_fail(res, 400, 'status 参数错误');
      return;
    }
    feng_sets.push('status = ?');
    feng_params.push(feng_status);
  }
  if (feng_body.range_max !== undefined) {
    const feng_range = feng_clamp_number(feng_body.range_max, 1, 200, 0);
    if (!feng_range) {
      feng_fail(res, 400, 'range_max 参数错误');
      return;
    }
    feng_sets.push('range_max = ?');
    feng_params.push(feng_range);
  }

  if (feng_sets.length === 0) {
    feng_fail(res, 400, '没有需要更新的字段');
    return;
  }

  feng_params.push(feng_id);
  await feng_pool.query(
    'UPDATE feng_radar_devices SET ' + feng_sets.join(', ') + ' WHERE id = ?',
    feng_params
  );

  feng_ok(res, { id: feng_id }, '修改成功');
}

// 告警列表：支持等级、状态、关键词筛选与分页
async function feng_alert_list(req, res) {
  const feng_query = req.query || {};
  const feng_page_info = feng_parse_page(feng_query);
  const feng_level = String(feng_query.level || '').trim();
  const feng_status = String(feng_query.status || '').trim();
  const feng_kw = String(feng_query.kw || '').trim();

  const feng_where = [];
  const feng_params = [];

  if (feng_level_labels[feng_level]) {
    feng_where.push('a.level = ?');
    feng_params.push(feng_level);
  }
  if (feng_alert_status_labels[feng_status]) {
    feng_where.push('a.status = ?');
    feng_params.push(feng_status);
  }
  if (feng_kw) {
    const feng_like = '%' + feng_escape_like(feng_kw) + '%';
    feng_where.push('(a.type LIKE ? OR a.content LIKE ? OR a.alert_no LIKE ? OR r.plate_no LIKE ?)');
    feng_params.push(feng_like, feng_like, feng_like, feng_like);
  }

  const feng_where_sql = feng_where.length > 0 ? 'WHERE ' + feng_where.join(' AND ') : '';

  const [feng_count_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total FROM feng_alerts a ' +
      'LEFT JOIN feng_detection_records r ON r.id = a.record_id ' + feng_where_sql,
    feng_params
  );
  const [feng_rows] = await feng_pool.query(
    feng_alert_select + feng_where_sql + ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?',
    feng_params.concat([feng_page_info.size, feng_page_info.offset])
  );

  const [feng_stat_rows] = await feng_pool.query(
    'SELECT ' +
      "SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count, " +
      "SUM(CASE WHEN status = 'pending' AND level = 'high' THEN 1 ELSE 0 END) AS high_pending, " +
      "SUM(CASE WHEN status = 'handled' THEN 1 ELSE 0 END) AS handled_count, " +
      'COUNT(*) AS total_count ' +
      'FROM feng_alerts'
  );

  feng_ok(res, {
    total: Number(feng_count_rows[0].total),
    page: feng_page_info.page,
    size: feng_page_info.size,
    stat: {
      total_count: Number(feng_stat_rows[0].total_count) || 0,
      pending_count: Number(feng_stat_rows[0].pending_count) || 0,
      high_pending: Number(feng_stat_rows[0].high_pending) || 0,
      handled_count: Number(feng_stat_rows[0].handled_count) || 0
    },
    list: feng_rows.map(feng_map_alert)
  });
}

// 处理告警（管理员）：标记为已处理并记录处理人
async function feng_alert_handle(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }

  const [feng_rows] = await feng_pool.query(
    'SELECT id, status FROM feng_alerts WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '告警记录不存在');
    return;
  }
  if (feng_rows[0].status === 'handled') {
    feng_fail(res, 1, '该告警已处理');
    return;
  }

  await feng_pool.query(
    "UPDATE feng_alerts SET status = 'handled', handled_by = ?, handled_at = NOW() WHERE id = ?",
    [req.feng_user.id, feng_id]
  );

  feng_ok(res, { id: feng_id }, '告警已处理');
}

// 后台统计：车辆类型分布、近 7 天检测趋势、告警概览
async function feng_admin_stat(req, res) {
  const [feng_today_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS today_count, ' +
      "SUM(CASE WHEN result <> 'normal' THEN 1 ELSE 0 END) AS today_abnormal " +
      'FROM feng_detection_records WHERE DATE(detect_time) = CURDATE()'
  );
  const [feng_total_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total_records, COUNT(DISTINCT plate_no) AS total_plates ' +
      'FROM feng_detection_records'
  );
  const [feng_device_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total_devices, ' +
      "SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) AS online_devices " +
      'FROM feng_radar_devices'
  );
  const [feng_alert_rows] = await feng_pool.query(
    "SELECT COUNT(*) AS total_alerts, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_alerts " +
      'FROM feng_alerts'
  );
  const [feng_type_rows] = await feng_pool.query(
    'SELECT vehicle_type, COUNT(*) AS count FROM feng_detection_records ' +
      'GROUP BY vehicle_type ORDER BY count DESC'
  );
  const [feng_result_rows] = await feng_pool.query(
    'SELECT result, COUNT(*) AS count FROM feng_detection_records GROUP BY result'
  );
  const [feng_trend_rows] = await feng_pool.query(
    'SELECT DATE_FORMAT(detect_time, "%Y-%m-%d") AS day, COUNT(*) AS count ' +
      'FROM feng_detection_records ' +
      'WHERE detect_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) ' +
      'GROUP BY DATE_FORMAT(detect_time, "%Y-%m-%d") ORDER BY day ASC'
  );
  const [feng_recent_alert_rows] = await feng_pool.query(
    feng_alert_select + 'ORDER BY a.created_at DESC LIMIT 5'
  );
  const [feng_device_list_rows] = await feng_pool.query(
    feng_device_select + "ORDER BY FIELD(d.status, 'online', 'warning', 'offline'), d.id ASC"
  );

  const feng_trend = [];
  for (let feng_offset = 6; feng_offset >= 0; feng_offset -= 1) {
    const feng_date = new Date();
    feng_date.setDate(feng_date.getDate() - feng_offset);
    const feng_key =
      feng_date.getFullYear() + '-' +
      String(feng_date.getMonth() + 1).padStart(2, '0') + '-' +
      String(feng_date.getDate()).padStart(2, '0');
    const feng_hit = feng_trend_rows.find(function (feng_item) {
      return feng_item.day === feng_key;
    });
    feng_trend.push({ day: feng_key.slice(5), count: feng_hit ? Number(feng_hit.count) : 0 });
  }

  feng_ok(res, {
    today_count: Number(feng_today_rows[0].today_count) || 0,
    today_abnormal: Number(feng_today_rows[0].today_abnormal) || 0,
    total_records: Number(feng_total_rows[0].total_records) || 0,
    total_plates: Number(feng_total_rows[0].total_plates) || 0,
    total_devices: Number(feng_device_rows[0].total_devices) || 0,
    online_devices: Number(feng_device_rows[0].online_devices) || 0,
    total_alerts: Number(feng_alert_rows[0].total_alerts) || 0,
    pending_alerts: Number(feng_alert_rows[0].pending_alerts) || 0,
    vehicle_types: feng_type_rows.map(function (feng_row) {
      return { name: feng_row.vehicle_type, count: Number(feng_row.count) };
    }),
    result_types: feng_result_rows.map(function (feng_row) {
      return {
        name: feng_result_labels[feng_row.result] || feng_row.result,
        key: feng_row.result,
        count: Number(feng_row.count)
      };
    }),
    trend: feng_trend,
    recent_alerts: feng_recent_alert_rows.map(feng_map_alert),
    devices: feng_device_list_rows.map(feng_map_device)
  });
}

// ---------------------------------------------------------------------------
// 后台：设备管理（分页、搜索、新增、删除）
// ---------------------------------------------------------------------------
async function feng_admin_device_list(req, res) {
  const feng_query = req.query || {};
  const feng_page_info = feng_parse_page(feng_query);
  const feng_kw = String(feng_query.kw || '').trim();
  const feng_status = String(feng_query.status || '').trim();

  const feng_where = [];
  const feng_params = [];
  if (feng_kw) {
    const feng_like = '%' + feng_escape_like(feng_kw) + '%';
    feng_where.push('(d.device_no LIKE ? OR d.name LIKE ? OR d.location LIKE ?)');
    feng_params.push(feng_like, feng_like, feng_like);
  }
  if (feng_status_labels[feng_status]) {
    feng_where.push('d.status = ?');
    feng_params.push(feng_status);
  }
  const feng_where_sql = feng_where.length > 0 ? 'WHERE ' + feng_where.join(' AND ') : '';

  const [feng_count_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total FROM feng_radar_devices d ' + feng_where_sql,
    feng_params
  );
  const [feng_rows] = await feng_pool.query(
    feng_device_select + feng_where_sql +
      " ORDER BY FIELD(d.status, 'online', 'warning', 'offline'), d.id ASC LIMIT ? OFFSET ?",
    feng_params.concat([feng_page_info.size, feng_page_info.offset])
  );
  const [feng_stat_rows] = await feng_pool.query(
    'SELECT ' +
      "SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) AS online_count, " +
      "SUM(CASE WHEN status = 'warning' THEN 1 ELSE 0 END) AS warning_count, " +
      "SUM(CASE WHEN status = 'offline' THEN 1 ELSE 0 END) AS offline_count, " +
      'COUNT(*) AS total_count FROM feng_radar_devices'
  );

  feng_ok(res, {
    total: Number(feng_count_rows[0].total),
    page: feng_page_info.page,
    size: feng_page_info.size,
    stat: {
      total_count: Number(feng_stat_rows[0].total_count) || 0,
      online_count: Number(feng_stat_rows[0].online_count) || 0,
      warning_count: Number(feng_stat_rows[0].warning_count) || 0,
      offline_count: Number(feng_stat_rows[0].offline_count) || 0
    },
    list: feng_rows.map(feng_map_device)
  });
}

async function feng_device_create(req, res) {
  const feng_body = req.body || {};
  const feng_device_no = String(feng_body.device_no || '').trim().toUpperCase();
  const feng_name = String(feng_body.name || '').trim();
  const feng_status = String(feng_body.status || 'online').trim();

  if (!/^[A-Z0-9-]{3,32}$/.test(feng_device_no)) {
    feng_fail(res, 400, '设备编号需为 3-32 位字母、数字或短横线');
    return;
  }
  if (!feng_name) {
    feng_fail(res, 400, '设备名称不能为空');
    return;
  }
  if (!feng_status_labels[feng_status]) {
    feng_fail(res, 400, 'status 参数错误');
    return;
  }
  const feng_range = feng_clamp_number(feng_body.range_max, 1, 200, 0) || 40;

  const [feng_exist] = await feng_pool.query(
    'SELECT id FROM feng_radar_devices WHERE device_no = ? LIMIT 1',
    [feng_device_no]
  );
  if (feng_exist.length > 0) {
    feng_fail(res, 1, '设备编号已存在');
    return;
  }

  const [feng_result] = await feng_pool.query(
    'INSERT INTO feng_radar_devices ' +
      '(device_no, name, location, ip, firmware, status, range_max, detect_count, last_heartbeat, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())',
    [
      feng_device_no,
      feng_name,
      String(feng_body.location || '').trim(),
      String(feng_body.ip || '').trim(),
      String(feng_body.firmware || '').trim(),
      feng_status,
      feng_range
    ]
  );

  feng_ok(res, { id: feng_result.insertId }, '设备新增成功');
}

async function feng_device_delete(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }
  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_radar_devices WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '雷达设备不存在');
    return;
  }

  const [feng_record_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total FROM feng_detection_records WHERE device_id = ?',
    [feng_id]
  );
  if (Number(feng_record_rows[0].total) > 0) {
    feng_fail(res, 1, '该设备下存在检测记录，请先删除记录后再删除设备');
    return;
  }
  const [feng_alert_rows] = await feng_pool.query(
    'SELECT COUNT(*) AS total FROM feng_alerts WHERE device_id = ?',
    [feng_id]
  );
  if (Number(feng_alert_rows[0].total) > 0) {
    feng_fail(res, 1, '该设备下存在告警记录，请先删除告警后再删除设备');
    return;
  }

  await feng_pool.query('DELETE FROM feng_radar_devices WHERE id = ?', [feng_id]);
  feng_ok(res, { id: feng_id }, '设备已删除');
}

// ---------------------------------------------------------------------------
// 后台：检测记录新增与修改
// ---------------------------------------------------------------------------
function feng_make_no(feng_prefix) {
  const feng_now = new Date();
  const feng_pad = function (feng_value, feng_len) {
    return String(feng_value).padStart(feng_len, '0');
  };
  return feng_prefix + feng_now.getFullYear() + feng_pad(feng_now.getMonth() + 1, 2) +
    feng_pad(feng_now.getDate(), 2) + feng_pad(feng_now.getHours(), 2) +
    feng_pad(feng_now.getMinutes(), 2) + feng_pad(feng_now.getSeconds(), 2) +
    feng_pad(Math.floor(Math.random() * 100), 2);
}

async function feng_record_create(req, res) {
  const feng_body = req.body || {};
  const feng_device_id = parseInt(feng_body.device_id, 10);
  const feng_plate_no = String(feng_body.plate_no || '').trim().toUpperCase();
  const feng_result = String(feng_body.result || 'normal').trim();

  if (!Number.isInteger(feng_device_id) || feng_device_id <= 0) {
    feng_fail(res, 400, '请选择检测设备');
    return;
  }
  if (!feng_plate_no || feng_plate_no.length > 16) {
    feng_fail(res, 400, '车牌号不能为空且不超过 16 个字符');
    return;
  }
  if (!feng_result_labels[feng_result]) {
    feng_fail(res, 400, 'result 参数错误');
    return;
  }
  const [feng_device_rows] = await feng_pool.query(
    'SELECT id FROM feng_radar_devices WHERE id = ? LIMIT 1',
    [feng_device_id]
  );
  if (feng_device_rows.length === 0) {
    feng_fail(res, 1, '检测设备不存在');
    return;
  }

  const feng_speed = feng_clamp_number(feng_body.speed, 0, 300, 2) || 0;
  const feng_distance = feng_clamp_number(feng_body.distance, 0, 200, 2) || 0;
  const feng_angle = feng_clamp_number(feng_body.angle, 0, 180, 2) || 0;
  const feng_confidence = feng_clamp_number(feng_body.confidence, 0, 100, 2) || 0;
  const feng_record_no = feng_make_no('R');
  const feng_detect_time = /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$/.test(
    String(feng_body.detect_time || '').trim()
  ) ? String(feng_body.detect_time).trim() : null;

  const [feng_result_row] = await feng_pool.query(
    'INSERT INTO feng_detection_records ' +
      '(record_no, device_id, plate_no, vehicle_type, lane, speed, distance, angle, confidence, result, detect_time) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ' + (feng_detect_time ? '?' : 'NOW()') + ')',
    [
      feng_record_no,
      feng_device_id,
      feng_plate_no,
      String(feng_body.vehicle_type || '小型轿车').trim(),
      String(feng_body.lane || '1号车道').trim(),
      feng_speed,
      feng_distance,
      feng_angle,
      feng_confidence,
      feng_result
    ].concat(feng_detect_time ? [feng_detect_time] : [])
  );

  await feng_pool.query(
    'UPDATE feng_radar_devices SET detect_count = detect_count + 1 WHERE id = ?',
    [feng_device_id]
  );

  feng_ok(res, { id: feng_result_row.insertId, record_no: feng_record_no }, '检测记录新增成功');
}

async function feng_record_update(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }
  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_detection_records WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '检测记录不存在');
    return;
  }

  const feng_body = req.body || {};
  const feng_sets = [];
  const feng_params = [];

  if (feng_body.plate_no !== undefined) {
    const feng_plate_no = String(feng_body.plate_no).trim().toUpperCase();
    if (!feng_plate_no) {
      feng_fail(res, 400, '车牌号不能为空');
      return;
    }
    feng_sets.push('plate_no = ?');
    feng_params.push(feng_plate_no);
  }
  if (feng_body.vehicle_type !== undefined) {
    feng_sets.push('vehicle_type = ?');
    feng_params.push(String(feng_body.vehicle_type).trim());
  }
  if (feng_body.lane !== undefined) {
    feng_sets.push('lane = ?');
    feng_params.push(String(feng_body.lane).trim());
  }
  if (feng_body.device_id !== undefined) {
    const feng_device_id = parseInt(feng_body.device_id, 10);
    if (!Number.isInteger(feng_device_id) || feng_device_id <= 0) {
      feng_fail(res, 400, 'device_id 参数错误');
      return;
    }
    feng_sets.push('device_id = ?');
    feng_params.push(feng_device_id);
  }
  const feng_number_fields = [
    ['speed', 0, 300],
    ['distance', 0, 200],
    ['angle', 0, 180],
    ['confidence', 0, 100]
  ];
  for (const [feng_field, feng_min, feng_max] of feng_number_fields) {
    if (feng_body[feng_field] !== undefined) {
      const feng_raw = Number(feng_body[feng_field]);
      if (!Number.isFinite(feng_raw)) {
        feng_fail(res, 400, feng_field + ' 参数错误');
        return;
      }
      feng_sets.push(feng_field + ' = ?');
      feng_params.push(feng_clamp_number(feng_raw, feng_min, feng_max, feng_min));
    }
  }
  if (feng_body.result !== undefined) {
    const feng_result = String(feng_body.result).trim();
    if (!feng_result_labels[feng_result]) {
      feng_fail(res, 400, 'result 参数错误');
      return;
    }
    feng_sets.push('result = ?');
    feng_params.push(feng_result);
  }
  if (feng_body.detect_time !== undefined) {
    const feng_detect_time = String(feng_body.detect_time).trim();
    if (!/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$/.test(feng_detect_time)) {
      feng_fail(res, 400, 'detect_time 参数错误');
      return;
    }
    feng_sets.push('detect_time = ?');
    feng_params.push(feng_detect_time);
  }

  if (feng_sets.length === 0) {
    feng_fail(res, 400, '没有需要更新的字段');
    return;
  }
  feng_params.push(feng_id);
  await feng_pool.query(
    'UPDATE feng_detection_records SET ' + feng_sets.join(', ') + ' WHERE id = ?',
    feng_params
  );
  feng_ok(res, { id: feng_id }, '记录已更新');
}

// ---------------------------------------------------------------------------
// 后台：告警新增、修改、删除
// ---------------------------------------------------------------------------
async function feng_alert_create(req, res) {
  const feng_body = req.body || {};
  const feng_device_id = parseInt(feng_body.device_id, 10);
  const feng_level = String(feng_body.level || 'low').trim();
  const feng_type = String(feng_body.type || '').trim();

  if (!Number.isInteger(feng_device_id) || feng_device_id <= 0) {
    feng_fail(res, 400, '请选择关联设备');
    return;
  }
  if (!feng_level_labels[feng_level]) {
    feng_fail(res, 400, 'level 参数错误');
    return;
  }
  if (!feng_type) {
    feng_fail(res, 400, '告警类型不能为空');
    return;
  }
  const [feng_device_rows] = await feng_pool.query(
    'SELECT id FROM feng_radar_devices WHERE id = ? LIMIT 1',
    [feng_device_id]
  );
  if (feng_device_rows.length === 0) {
    feng_fail(res, 1, '关联设备不存在');
    return;
  }

  let feng_record_id = null;
  if (feng_body.record_id !== undefined && String(feng_body.record_id).trim() !== '') {
    feng_record_id = parseInt(feng_body.record_id, 10);
    if (!Number.isInteger(feng_record_id) || feng_record_id <= 0) {
      feng_fail(res, 400, 'record_id 参数错误');
      return;
    }
    const [feng_record_rows] = await feng_pool.query(
      'SELECT id FROM feng_detection_records WHERE id = ? LIMIT 1',
      [feng_record_id]
    );
    if (feng_record_rows.length === 0) {
      feng_fail(res, 1, '关联检测记录不存在');
      return;
    }
  }

  const feng_status = String(feng_body.status || 'pending').trim();
  if (!feng_alert_status_labels[feng_status]) {
    feng_fail(res, 400, 'status 参数错误');
    return;
  }
  const feng_alert_no = feng_make_no('A');

  const [feng_result] = await feng_pool.query(
    'INSERT INTO feng_alerts ' +
      '(alert_no, device_id, record_id, level, type, content, status, handled_by, handled_at, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
    [
      feng_alert_no,
      feng_device_id,
      feng_record_id,
      feng_level,
      feng_type,
      String(feng_body.content || '').trim(),
      feng_status,
      feng_status === 'handled' ? req.feng_user.id : null,
      feng_status === 'handled' ? new Date() : null
    ]
  );

  feng_ok(res, { id: feng_result.insertId, alert_no: feng_alert_no }, '告警新增成功');
}

async function feng_alert_update(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }
  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_alerts WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '告警记录不存在');
    return;
  }

  const feng_body = req.body || {};
  const feng_sets = [];
  const feng_params = [];

  if (feng_body.device_id !== undefined) {
    const feng_device_id = parseInt(feng_body.device_id, 10);
    if (!Number.isInteger(feng_device_id) || feng_device_id <= 0) {
      feng_fail(res, 400, 'device_id 参数错误');
      return;
    }
    feng_sets.push('device_id = ?');
    feng_params.push(feng_device_id);
  }
  if (feng_body.record_id !== undefined) {
    let feng_record_id = null;
    if (String(feng_body.record_id).trim() !== '') {
      feng_record_id = parseInt(feng_body.record_id, 10);
      if (!Number.isInteger(feng_record_id) || feng_record_id <= 0) {
        feng_fail(res, 400, 'record_id 参数错误');
        return;
      }
    }
    feng_sets.push('record_id = ?');
    feng_params.push(feng_record_id);
  }
  if (feng_body.level !== undefined) {
    const feng_level = String(feng_body.level).trim();
    if (!feng_level_labels[feng_level]) {
      feng_fail(res, 400, 'level 参数错误');
      return;
    }
    feng_sets.push('level = ?');
    feng_params.push(feng_level);
  }
  if (feng_body.type !== undefined) {
    const feng_type = String(feng_body.type).trim();
    if (!feng_type) {
      feng_fail(res, 400, '告警类型不能为空');
      return;
    }
    feng_sets.push('type = ?');
    feng_params.push(feng_type);
  }
  if (feng_body.content !== undefined) {
    feng_sets.push('content = ?');
    feng_params.push(String(feng_body.content).trim());
  }
  if (feng_body.status !== undefined) {
    const feng_status = String(feng_body.status).trim();
    if (!feng_alert_status_labels[feng_status]) {
      feng_fail(res, 400, 'status 参数错误');
      return;
    }
    feng_sets.push('status = ?');
    feng_params.push(feng_status);
    if (feng_status === 'handled') {
      feng_sets.push('handled_by = ?', 'handled_at = NOW()');
      feng_params.push(req.feng_user.id);
    } else {
      feng_sets.push('handled_by = NULL', 'handled_at = NULL');
    }
  }

  if (feng_sets.length === 0) {
    feng_fail(res, 400, '没有需要更新的字段');
    return;
  }
  feng_params.push(feng_id);
  await feng_pool.query(
    'UPDATE feng_alerts SET ' + feng_sets.join(', ') + ' WHERE id = ?',
    feng_params
  );
  feng_ok(res, { id: feng_id }, '告警已更新');
}

async function feng_alert_delete(req, res) {
  const feng_id = parseInt(req.params.id, 10);
  if (!Number.isInteger(feng_id) || feng_id <= 0) {
    feng_fail(res, 400, 'id 参数错误');
    return;
  }
  const [feng_rows] = await feng_pool.query(
    'SELECT id FROM feng_alerts WHERE id = ? LIMIT 1',
    [feng_id]
  );
  if (feng_rows.length === 0) {
    feng_fail(res, 1, '告警记录不存在');
    return;
  }
  await feng_pool.query('DELETE FROM feng_alerts WHERE id = ?', [feng_id]);
  feng_ok(res, { id: feng_id }, '告警已删除');
}

module.exports = {
  feng_radar_overview,
  feng_radar_live,
  feng_record_list,
  feng_record_detail,
  feng_record_delete,
  feng_device_list,
  feng_device_detail,
  feng_device_update,
  feng_alert_list,
  feng_alert_handle,
  feng_admin_stat,
  feng_admin_device_list,
  feng_device_create,
  feng_device_delete,
  feng_record_create,
  feng_record_update,
  feng_alert_create,
  feng_alert_update,
  feng_alert_delete
};
