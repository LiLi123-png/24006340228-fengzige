/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：实时检测大屏脚本（雷达扫描动画、回波波形、实时数据轮询、概览统计）
 */
(function () {
  'use strict';

  feng_init_bottom_nav('index');
  feng_init_topbar();

  var feng_user = feng_get_user();
  var feng_user_el = document.getElementById('feng_topbar_user');
  if (feng_user_el && feng_user) {
    feng_user_el.textContent = String(feng_user.nickname || feng_user.username || '冯').slice(0, 1);
  }

  /* ---------------- 雷达画布 ---------------- */
  var feng_radar_canvas = document.getElementById('feng_radar_canvas');
  var feng_radar_stage = document.getElementById('feng_radar_stage');
  var feng_radar_ctx = feng_radar_canvas ? feng_radar_canvas.getContext('2d') : null;
  var feng_radar_width = 0;
  var feng_radar_height = 0;
  var feng_targets = [];
  var feng_range_max = 40;

  function feng_resize_canvas(feng_canvas, feng_ctx, feng_box) {
    if (!feng_canvas || !feng_ctx || !feng_box) {
      return;
    }
    var feng_rect = feng_box.getBoundingClientRect();
    var feng_dpr = window.devicePixelRatio || 1;
    feng_canvas.width = Math.max(1, Math.round(feng_rect.width * feng_dpr));
    feng_canvas.height = Math.max(1, Math.round(feng_rect.height * feng_dpr));
    feng_ctx.setTransform(feng_dpr, 0, 0, feng_dpr, 0, 0);
    return { width: feng_rect.width, height: feng_rect.height };
  }

  function feng_resize_radar() {
    var feng_size = feng_resize_canvas(feng_radar_canvas, feng_radar_ctx, feng_radar_stage);
    if (feng_size) {
      feng_radar_width = feng_size.width;
      feng_radar_height = feng_size.height;
    }
  }

  function feng_normalize_angle(feng_angle) {
    var feng_pi2 = Math.PI * 2;
    return ((feng_angle % feng_pi2) + feng_pi2) % feng_pi2;
  }

  function feng_draw_radar() {
    if (!feng_radar_ctx || !feng_radar_width || !feng_radar_height) {
      requestAnimationFrame(feng_draw_radar);
      return;
    }

    var feng_ctx = feng_radar_ctx;
    var feng_w = feng_radar_width;
    var feng_h = feng_radar_height;
    var feng_cx = feng_w / 2;
    var feng_cy = feng_h / 2;
    var feng_radius = Math.min(feng_w, feng_h) / 2 - 18;

    feng_ctx.clearRect(0, 0, feng_w, feng_h);

    // 底盘光晕
    var feng_glow = feng_ctx.createRadialGradient(feng_cx, feng_cy, 0, feng_cx, feng_cy, feng_radius);
    feng_glow.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
    feng_glow.addColorStop(0.65, 'rgba(14, 116, 144, 0.06)');
    feng_glow.addColorStop(1, 'rgba(3, 12, 24, 0)');
    feng_ctx.fillStyle = feng_glow;
    feng_ctx.beginPath();
    feng_ctx.arc(feng_cx, feng_cy, feng_radius, 0, Math.PI * 2);
    feng_ctx.fill();

    // 同心圆
    for (var feng_ring = 1; feng_ring <= 4; feng_ring += 1) {
      feng_ctx.beginPath();
      feng_ctx.arc(feng_cx, feng_cy, (feng_radius * feng_ring) / 4, 0, Math.PI * 2);
      feng_ctx.strokeStyle = feng_ring === 4
        ? 'rgba(34, 211, 238, 0.42)'
        : 'rgba(56, 189, 248, 0.16)';
      feng_ctx.lineWidth = feng_ring === 4 ? 1.4 : 1;
      feng_ctx.stroke();
    }

    // 十字与刻度
    feng_ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    feng_ctx.lineWidth = 1;
    feng_ctx.beginPath();
    feng_ctx.moveTo(feng_cx - feng_radius, feng_cy);
    feng_ctx.lineTo(feng_cx + feng_radius, feng_cy);
    feng_ctx.moveTo(feng_cx, feng_cy - feng_radius);
    feng_ctx.lineTo(feng_cx, feng_cy + feng_radius);
    feng_ctx.stroke();

    // 30° 辐条
    for (var feng_spoke = 0; feng_spoke < 12; feng_spoke += 1) {
      var feng_spoke_angle = (Math.PI / 6) * feng_spoke;
      feng_ctx.beginPath();
      feng_ctx.moveTo(feng_cx + Math.cos(feng_spoke_angle) * feng_radius * 0.12,
        feng_cy + Math.sin(feng_spoke_angle) * feng_radius * 0.12);
      feng_ctx.lineTo(feng_cx + Math.cos(feng_spoke_angle) * feng_radius,
        feng_cy + Math.sin(feng_spoke_angle) * feng_radius);
      feng_ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
      feng_ctx.stroke();
    }

    // 扫描扇形
    var feng_time = performance.now() / 1000;
    var feng_sweep = feng_normalize_angle(feng_time * 1.15);
    var feng_trail = 0.85;
    var feng_sector = feng_ctx.createRadialGradient(feng_cx, feng_cy, 0, feng_cx, feng_cy, feng_radius);
    feng_sector.addColorStop(0, 'rgba(34, 211, 238, 0.02)');
    feng_sector.addColorStop(0.7, 'rgba(34, 211, 238, 0.12)');
    feng_sector.addColorStop(1, 'rgba(34, 211, 238, 0.3)');
    feng_ctx.beginPath();
    feng_ctx.moveTo(feng_cx, feng_cy);
    feng_ctx.arc(feng_cx, feng_cy, feng_radius, feng_sweep - feng_trail, feng_sweep);
    feng_ctx.closePath();
    feng_ctx.fillStyle = feng_sector;
    feng_ctx.fill();

    // 扫描亮线
    feng_ctx.save();
    feng_ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
    feng_ctx.shadowBlur = 14;
    feng_ctx.strokeStyle = 'rgba(125, 240, 255, 0.95)';
    feng_ctx.lineWidth = 2;
    feng_ctx.beginPath();
    feng_ctx.moveTo(feng_cx, feng_cy);
    feng_ctx.lineTo(feng_cx + Math.cos(feng_sweep) * feng_radius,
      feng_cy + Math.sin(feng_sweep) * feng_radius);
    feng_ctx.stroke();
    feng_ctx.restore();

    // 目标回波点
    for (var feng_i = 0; feng_i < feng_targets.length; feng_i += 1) {
      var feng_target = feng_targets[feng_i];
      var feng_theta = -Math.PI / 2 + (feng_target.angle * Math.PI) / 180;
      var feng_ratio = Math.min(1, feng_target.distance / feng_range_max);
      var feng_tx = feng_cx + Math.cos(feng_theta) * feng_radius * feng_ratio;
      var feng_ty = feng_cy + Math.sin(feng_theta) * feng_radius * feng_ratio;
      var feng_diff = Math.abs(feng_normalize_angle(feng_sweep - feng_theta));
      var feng_hot = feng_diff < 0.7 ? 1 - feng_diff / 0.7 : 0.18;

      feng_ctx.save();
      feng_ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
      feng_ctx.shadowBlur = 12 * feng_hot;
      feng_ctx.beginPath();
      feng_ctx.arc(feng_tx, feng_ty, 3 + feng_target.strength * 3, 0, Math.PI * 2);
      feng_ctx.fillStyle = 'rgba(103, 232, 249, ' + (0.25 + feng_hot * 0.7).toFixed(2) + ')';
      feng_ctx.fill();
      feng_ctx.restore();

      feng_ctx.beginPath();
      feng_ctx.arc(feng_tx, feng_ty, 9 + feng_target.strength * 6, 0, Math.PI * 2);
      feng_ctx.strokeStyle = 'rgba(34, 211, 238, ' + (0.1 + feng_hot * 0.3).toFixed(2) + ')';
      feng_ctx.lineWidth = 1;
      feng_ctx.stroke();
    }

    // 中心车辆
    feng_ctx.save();
    feng_ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
    feng_ctx.shadowBlur = 16;
    feng_ctx.beginPath();
    feng_ctx.arc(feng_cx, feng_cy, 5, 0, Math.PI * 2);
    feng_ctx.fillStyle = '#7df0ff';
    feng_ctx.fill();
    feng_ctx.restore();

    feng_ctx.beginPath();
    feng_ctx.arc(feng_cx, feng_cy, 12, 0, Math.PI * 2);
    feng_ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    feng_ctx.lineWidth = 1;
    feng_ctx.stroke();

    requestAnimationFrame(feng_draw_radar);
  }

  /* ---------------- 波形画布 ---------------- */
  var feng_wave_canvas = document.getElementById('feng_wave_canvas');
  var feng_wave_ctx = feng_wave_canvas ? feng_wave_canvas.getContext('2d') : null;
  var feng_wave_width = 0;
  var feng_wave_height = 0;
  var feng_wave_data = [];
  var feng_wave_seed = 0;

  function feng_resize_wave() {
    var feng_box = feng_wave_canvas ? feng_wave_canvas.parentNode : null;
    var feng_size = feng_resize_canvas(feng_wave_canvas, feng_wave_ctx, feng_box);
    if (feng_size) {
      feng_wave_width = feng_size.width;
      feng_wave_height = feng_size.height;
    }
  }

  function feng_draw_wave() {
    if (!feng_wave_ctx || !feng_wave_width || !feng_wave_height) {
      requestAnimationFrame(feng_draw_wave);
      return;
    }

    var feng_ctx = feng_wave_ctx;
    var feng_w = feng_wave_width;
    var feng_h = feng_wave_height;
    feng_ctx.clearRect(0, 0, feng_w, feng_h);

    // 网格
    feng_ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
    feng_ctx.lineWidth = 1;
    for (var feng_line = 1; feng_line <= 3; feng_line += 1) {
      var feng_y = (feng_h / 4) * feng_line;
      feng_ctx.beginPath();
      feng_ctx.moveTo(0, feng_y);
      feng_ctx.lineTo(feng_w, feng_y);
      feng_ctx.stroke();
    }
    for (var feng_vline = 1; feng_vline <= 5; feng_vline += 1) {
      var feng_x = (feng_w / 6) * feng_vline;
      feng_ctx.beginPath();
      feng_ctx.moveTo(feng_x, 0);
      feng_ctx.lineTo(feng_x, feng_h);
      feng_ctx.stroke();
    }

    var feng_data = feng_wave_data.length > 1 ? feng_wave_data : [0.4, 0.6, 0.35, 0.75, 0.5, 0.62, 0.3, 0.55];
    var feng_count = feng_data.length;
    feng_wave_seed += 0.05;
    var feng_step = feng_w / (feng_count - 1);

    feng_ctx.beginPath();
    for (var feng_i = 0; feng_i < feng_count; feng_i += 1) {
      var feng_jitter = Math.sin(feng_wave_seed + feng_i * 0.7) * 0.012;
      var feng_value = Math.min(0.96, Math.max(0.04, feng_data[feng_i] + feng_jitter));
      var feng_px = feng_i * feng_step;
      var feng_py = feng_h - feng_value * (feng_h - 8) - 4;
      if (feng_i === 0) {
        feng_ctx.moveTo(feng_px, feng_py);
      } else {
        feng_ctx.lineTo(feng_px, feng_py);
      }
    }
    feng_ctx.save();
    feng_ctx.shadowColor = 'rgba(34, 211, 238, 0.8)';
    feng_ctx.shadowBlur = 9;
    feng_ctx.strokeStyle = 'rgba(103, 232, 249, 0.95)';
    feng_ctx.lineWidth = 1.8;
    feng_ctx.lineJoin = 'round';
    feng_ctx.stroke();
    feng_ctx.restore();

    // 填充
    feng_ctx.lineTo(feng_w, feng_h);
    feng_ctx.lineTo(0, feng_h);
    feng_ctx.closePath();
    var feng_fill = feng_ctx.createLinearGradient(0, 0, 0, feng_h);
    feng_fill.addColorStop(0, 'rgba(34, 211, 238, 0.18)');
    feng_fill.addColorStop(1, 'rgba(34, 211, 238, 0)');
    feng_ctx.fillStyle = feng_fill;
    feng_ctx.fill();

    requestAnimationFrame(feng_draw_wave);
  }

  /* ---------------- 数据渲染 ---------------- */
  function feng_set_text(feng_id, feng_text) {
    var feng_el = document.getElementById(feng_id);
    if (feng_el) {
      feng_el.innerHTML = feng_text;
    }
  }

  function feng_render_devices(feng_devices) {
    var feng_box = document.getElementById('feng_device_mini');
    if (!feng_box) {
      return;
    }
    if (!feng_devices || feng_devices.length === 0) {
      feng_box.innerHTML = '<div class="feng_empty">暂无雷达设备</div>';
      return;
    }
    feng_box.innerHTML = feng_devices.map(function (feng_device) {
      return '<a class="feng_device_mini_item" href="devices.html">' +
        '<span class="feng_dot is_' + feng_escape_html(feng_device.status) + '"></span>' +
        '<span class="feng_device_mini_name">' + feng_escape_html(feng_device.name) + '</span>' +
        '<span class="feng_device_mini_state">' + feng_escape_html(feng_device.status_label) +
        ' · ' + feng_device.today_count + ' 辆</span></a>';
    }).join('');
  }

  function feng_feed_item_html(feng_item) {
    var feng_tone = feng_item.result || 'normal';
    var feng_label = feng_item.result_label || '正常';
    var feng_time = feng_item.time || '';
    return '<div class="feng_feed_item">' +
      '<span class="feng_feed_plate">' + feng_escape_html(feng_item.plate_no) + '</span>' +
      '<span class="feng_feed_meta">' + feng_escape_html(feng_item.device_name || '') +
      ' · ' + feng_item.speed + ' km/h</span>' +
      '<span class="feng_badge feng_badge_' + feng_escape_html(feng_tone) + '">' +
      feng_escape_html(feng_label) + '</span>' +
      '<span class="feng_feed_time">' + feng_escape_html(feng_time) + '</span></div>';
  }

  function feng_render_recent_records(feng_records) {
    var feng_box = document.getElementById('feng_live_feed');
    if (!feng_box) {
      return;
    }
    if (!feng_records || feng_records.length === 0) {
      feng_box.innerHTML = '<div class="feng_empty">等待车辆驶入…</div>';
      return;
    }
    feng_box.innerHTML = feng_records.map(function (feng_record) {
      return feng_feed_item_html({
        plate_no: feng_record.plate_no,
        device_name: feng_record.device_name,
        speed: feng_record.speed,
        result: feng_record.result,
        result_label: feng_record.result_label,
        time: feng_format_date(feng_record.detect_time).slice(11)
      });
    }).join('');
  }

  function feng_prepend_feed(feng_frame) {
    var feng_box = document.getElementById('feng_live_feed');
    if (!feng_box) {
      return;
    }
    var feng_now = new Date();
    var feng_pad = function (feng_num) {
      return feng_num < 10 ? '0' + feng_num : String(feng_num);
    };
    var feng_time = feng_pad(feng_now.getHours()) + ':' + feng_pad(feng_now.getMinutes()) + ':' +
      feng_pad(feng_now.getSeconds());
    var feng_html = feng_feed_item_html({
      plate_no: feng_frame.plate_no,
      device_name: feng_frame.device_name,
      speed: feng_frame.speed,
      result: feng_frame.result,
      result_label: feng_frame.result_label,
      time: feng_time
    });
    var feng_empty = feng_box.querySelector('.feng_empty');
    if (feng_empty) {
      feng_box.innerHTML = '';
    }
    feng_box.insertAdjacentHTML('afterbegin', feng_html);
    while (feng_box.children.length > 12) {
      feng_box.removeChild(feng_box.lastElementChild);
    }
  }

  function feng_load_overview() {
    feng_request('/api/radar/overview')
      .then(function (feng_data) {
        feng_set_text('feng_stat_today', feng_data.today_count + '<small>辆</small>');
        feng_set_text('feng_stat_abnormal', feng_data.today_abnormal + '<small>辆</small>');
        feng_set_text('feng_stat_online', feng_data.online_devices + '<small>/' + feng_data.total_devices + ' 台</small>');
        feng_set_text('feng_stat_pending', feng_data.pending_alerts + '<small>条</small>');
        feng_render_devices(feng_data.devices);
        feng_render_recent_records(feng_data.recent_records);
      })
      .catch(function (feng_err) {
        console.error('[feng_load_overview] 加载概览失败：', feng_err);
      });
  }

  var feng_live_timer = null;

  function feng_load_live() {
    feng_request('/api/radar/live')
      .then(function (feng_frame) {
        feng_set_text('feng_radar_device', feng_escape_html(feng_frame.device_name) + ' · ' +
          feng_escape_html(feng_frame.device_location));
        feng_set_text('feng_radar_state', feng_frame.result === 'normal' ? 'TRACKING…' : 'ALERT · ' + feng_frame.result_label);
        feng_set_text('feng_metric_plate', feng_escape_html(feng_frame.plate_no));
        feng_set_text('feng_metric_speed', feng_frame.speed + '<em>km/h</em>');
        feng_set_text('feng_metric_distance', feng_frame.distance + '<em>m</em>');
        feng_set_text('feng_metric_angle', feng_frame.angle + '<em>°</em>');
        feng_set_text('feng_metric_confidence', feng_frame.confidence + '<em>%</em>');
        feng_targets = Array.isArray(feng_frame.targets) ? feng_frame.targets : [];
        feng_range_max = 40;
        if (Array.isArray(feng_frame.waveform) && feng_frame.waveform.length > 1) {
          feng_wave_data = feng_frame.waveform;
        }
        feng_prepend_feed(feng_frame);
      })
      .catch(function (feng_err) {
        console.error('[feng_load_live] 获取实时数据失败：', feng_err);
      });
  }

  // 初始位置随机，避免首屏空雷达
  for (var feng_init = 0; feng_init < 4; feng_init += 1) {
    feng_targets.push({
      angle: Math.random() * 140 - 70,
      distance: 4 + Math.random() * 18,
      strength: 0.4 + Math.random() * 0.5
    });
  }

  feng_load_overview();
  feng_load_live();
  feng_live_timer = setInterval(feng_load_live, 3200);
  setInterval(feng_load_overview, 15000);

  window.addEventListener('resize', function () {
    feng_resize_radar();
    feng_resize_wave();
  });
  window.addEventListener('beforeunload', function () {
    clearInterval(feng_live_timer);
  });

  // 等待布局完成后启动画布
  requestAnimationFrame(function () {
    feng_resize_radar();
    feng_resize_wave();
    feng_draw_radar();
    feng_draw_wave();
  });

  if (window.ResizeObserver) {
    var feng_observer = new ResizeObserver(function () {
      feng_resize_radar();
      feng_resize_wave();
    });
    if (feng_radar_stage) {
      feng_observer.observe(feng_radar_stage);
    }
    if (feng_wave_canvas && feng_wave_canvas.parentNode) {
      feng_observer.observe(feng_wave_canvas.parentNode);
    }
  }
})();
