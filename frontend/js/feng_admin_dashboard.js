/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台数据仪表盘脚本
 */
(function () {
  'use strict';

  if (!feng_admin_init('dashboard', '数据仪表盘')) {
    return;
  }

  function feng_set(feng_id, feng_value) {
    var feng_el = document.getElementById(feng_id);
    if (feng_el) {
      feng_el.textContent = feng_value;
    }
  }

  function feng_render_trend(feng_trend) {
    var feng_box = document.getElementById('feng_admin_trend');
    if (!feng_box) {
      return;
    }
    var feng_max = 1;
    feng_trend.forEach(function (feng_item) {
      feng_max = Math.max(feng_max, feng_item.count);
    });
    feng_box.innerHTML = feng_trend.map(function (feng_item) {
      var feng_height = Math.max(4, Math.round((feng_item.count / feng_max) * 130));
      return '<div class="feng_admin_bar_item">' +
        '<span class="feng_admin_bar_count">' + feng_item.count + '</span>' +
        '<span class="feng_admin_bar" style="height:' + feng_height + 'px;"></span>' +
        '<small>' + feng_escape_html(feng_item.day) + '</small></div>';
    }).join('');
  }

  function feng_render_types(feng_types) {
    var feng_box = document.getElementById('feng_admin_types');
    if (!feng_box) {
      return;
    }
    var feng_total = feng_types.reduce(function (feng_sum, feng_item) {
      return feng_sum + feng_item.count;
    }, 0) || 1;

    feng_box.innerHTML = feng_types.map(function (feng_item) {
      var feng_percent = Math.round((feng_item.count / feng_total) * 100);
      return '<div class="feng_admin_ratio_item">' +
        '<div class="feng_admin_ratio_top"><span>' + feng_escape_html(feng_item.name) + '</span>' +
        '<b>' + feng_item.count + ' 辆 · ' + feng_percent + '%</b></div>' +
        '<div class="feng_admin_ratio_track"><div class="feng_admin_ratio_fill" style="width:' +
        feng_percent + '%;"></div></div></div>';
    }).join('');
  }

  function feng_render_devices(feng_devices) {
    var feng_body = document.getElementById('feng_admin_device_rows');
    if (!feng_body) {
      return;
    }
    feng_body.innerHTML = feng_devices.map(function (feng_device) {
      return '<tr><td>' + feng_escape_html(feng_device.name) +
        '<br><span class="feng_muted feng_mono" style="font-size:10px;">' +
        feng_escape_html(feng_device.device_no) + '</span></td>' +
        '<td>' + feng_escape_html(feng_device.location) + '</td>' +
        '<td>' + feng_badge_html(feng_device.status_label, feng_device.status) + '</td>' +
        '<td class="feng_mono">' + feng_device.today_count + '</td>' +
        '<td class="feng_mono">' + feng_device.detect_count + '</td>' +
        '<td class="feng_mono">' + feng_device.pending_alerts + '</td></tr>';
    }).join('');
  }

  function feng_render_alerts(feng_alerts) {
    var feng_box = document.getElementById('feng_admin_recent_alerts');
    if (!feng_box) {
      return;
    }
    if (!feng_alerts || feng_alerts.length === 0) {
      feng_box.innerHTML = '<div class="feng_empty">暂无告警</div>';
      return;
    }
    feng_box.innerHTML = feng_alerts.map(function (feng_alert) {
      return '<a class="feng_link_item" href="alert.html">' +
        '<span style="min-width:0;">' + feng_escape_html(feng_alert.type) +
        '<br><small style="color:var(--feng-muted);font-size:11px;">' +
        feng_escape_html(feng_alert.content).slice(0, 30) + '…</small></span>' +
        feng_badge_html(feng_alert.level_label, feng_alert.level) + '</a>';
    }).join('');
  }

  feng_request('/api/admin/stat/overview')
    .then(function (feng_data) {
      feng_set('feng_admin_today', feng_data.today_count);
      feng_set('feng_admin_total', feng_data.total_records);
      feng_set('feng_admin_online', feng_data.online_devices + ' / ' + feng_data.total_devices);
      feng_set('feng_admin_pending', feng_data.pending_alerts);
      feng_set('feng_admin_trend_note', '近 7 天 · 共 ' + feng_data.total_records + ' 条');
      feng_set('feng_admin_types_note', '共 ' + feng_data.vehicle_types.length + ' 类车型');
      feng_render_trend(feng_data.trend);
      feng_render_types(feng_data.vehicle_types);
      feng_render_devices(feng_data.devices);
      feng_render_alerts(feng_data.recent_alerts);
    })
    .catch(function (feng_err) {
      console.error('[feng_admin_dashboard] 加载统计失败：', feng_err);
      feng_toast(feng_err.message || '加载统计失败', 'error');
    });
})();
