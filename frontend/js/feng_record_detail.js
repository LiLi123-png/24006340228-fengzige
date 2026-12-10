/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：检测记录详情脚本
 */
(function () {
  'use strict';

  feng_init_bottom_nav('records');
  feng_init_topbar();

  var feng_body = document.getElementById('feng_detail_body');
  var feng_sub = document.getElementById('feng_detail_sub');
  var feng_id = feng_get_param('id');

  if (!feng_id) {
    if (feng_body) {
      feng_body.innerHTML = '<div class="feng_empty">缺少记录 id，请从检测记录列表进入。</div>';
    }
    return;
  }

  function feng_alert_html(feng_alert) {
    return '<div class="feng_alert_card is_' + feng_escape_html(feng_alert.level) + '">' +
      '<div class="feng_alert_body">' +
      '<div class="feng_alert_head">' +
      '<h3>' + feng_escape_html(feng_alert.type) + '</h3>' +
      feng_badge_html(feng_alert.level_label, feng_alert.level) +
      feng_badge_html(feng_alert.status_label, feng_alert.status) +
      '</div>' +
      '<p class="feng_alert_content">' + feng_escape_html(feng_alert.content) + '</p>' +
      '<div class="feng_alert_meta"><span>' + feng_escape_html(feng_alert.alert_no) + '</span>' +
      '<span>' + feng_escape_html(feng_alert.created_at) + '</span></div>' +
      '</div></div>';
  }

  feng_request('/api/record/detail?id=' + encodeURIComponent(feng_id))
    .then(function (feng_data) {
      var feng_record = feng_data.record;
      var feng_device = feng_data.device;
      var feng_alerts = feng_data.alerts || [];

      document.title = feng_record.plate_no + ' 检测详情 | 智能雷达汽车检测平台';
      if (feng_sub) {
        feng_sub.textContent = feng_record.record_no + ' · ' + feng_record.detect_time;
      }

      var feng_device_html = feng_device
        ? '<div class="feng_panel">' +
          '<div class="feng_panel_head"><h2 class="feng_panel_title">检测设备</h2>' +
          feng_badge_html(feng_device.status_label, feng_device.status) + '</div>' +
          '<dl class="feng_detail_list">' +
          '<div><dt>设备名称</dt><dd>' + feng_escape_html(feng_device.name) + '</dd></div>' +
          '<div><dt>设备编号</dt><dd class="feng_mono">' + feng_escape_html(feng_device.device_no) + '</dd></div>' +
          '<div><dt>安装位置</dt><dd>' + feng_escape_html(feng_device.location) + '</dd></div>' +
          '<div><dt>IP 地址</dt><dd class="feng_mono">' + feng_escape_html(feng_device.ip) + '</dd></div>' +
          '<div><dt>固件版本</dt><dd>' + feng_escape_html(feng_device.firmware) + '</dd></div>' +
          '<div><dt>最大量程</dt><dd>' + feng_device.range_max + ' m</dd></div>' +
          '<div><dt>累计检测</dt><dd>' + feng_device.detect_count + ' 辆</dd></div>' +
          '<div><dt>最近心跳</dt><dd>' + feng_escape_html(feng_device.last_heartbeat) + '</dd></div>' +
          '</dl></div>'
        : '<div class="feng_panel"><div class="feng_empty">设备信息已不存在</div></div>';

      var feng_alert_html_list = feng_alerts.length
        ? feng_alerts.map(feng_alert_html).join('')
        : '<div class="feng_empty">该记录没有关联告警</div>';

      feng_body.innerHTML =
        '<div class="feng_detail_grid">' +
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
        '<section class="feng_detail_hero">' +
        '<div class="feng_detail_plate"><strong>' + feng_escape_html(feng_record.plate_no) + '</strong>' +
        feng_badge_html(feng_record.result_label, feng_record.result) +
        '<span class="feng_muted" style="font-size:12px;"><i class="iconfont icon-qiche"></i> ' +
        feng_escape_html(feng_record.vehicle_type) + '</span></div>' +
        '<div class="feng_detail_metrics">' +
        '<div class="feng_detail_metric"><span>车速</span><b>' + feng_record.speed + ' <small>km/h</small></b></div>' +
        '<div class="feng_detail_metric"><span>检测距离</span><b>' + feng_record.distance + ' <small>m</small></b></div>' +
        '<div class="feng_detail_metric"><span>偏转角度</span><b>' + feng_record.angle + ' <small>°</small></b></div>' +
        '<div class="feng_detail_metric"><span>识别置信度</span><b>' + feng_record.confidence + ' <small>%</small></b></div>' +
        '<div class="feng_detail_metric"><span>车道</span><b style="font-size:14px;">' + feng_escape_html(feng_record.lane) + '</b></div>' +
        '<div class="feng_detail_metric"><span>检测结果</span><b style="font-size:14px;">' + feng_escape_html(feng_record.result_label) + '</b></div>' +
        '</div></section>' +
        '<section class="feng_panel">' +
        '<div class="feng_panel_head"><h2 class="feng_panel_title">记录信息</h2>' +
        '<span class="feng_panel_sub">' + feng_escape_html(feng_record.record_no) + '</span></div>' +
        '<dl class="feng_detail_list">' +
        '<div><dt>记录编号</dt><dd class="feng_mono">' + feng_escape_html(feng_record.record_no) + '</dd></div>' +
        '<div><dt>车牌号码</dt><dd class="feng_mono">' + feng_escape_html(feng_record.plate_no) + '</dd></div>' +
        '<div><dt>车辆类型</dt><dd>' + feng_escape_html(feng_record.vehicle_type) + '</dd></div>' +
        '<div><dt>行驶车道</dt><dd>' + feng_escape_html(feng_record.lane) + '</dd></div>' +
        '<div><dt>检测设备</dt><dd>' + feng_escape_html(feng_record.device_name || '-') + '</dd></div>' +
        '<div><dt>检测时间</dt><dd>' + feng_escape_html(feng_record.detect_time) + '</dd></div>' +
        '</dl></section>' +
        '<section class="feng_panel">' +
        '<div class="feng_panel_head"><h2 class="feng_panel_title">AI 智能分析</h2>' +
        '<button class="feng_btn feng_btn_sm feng_btn_primary" type="button" id="feng_ai_btn">' +
        '<i class="iconfont icon-jiankong"></i>开始分析</button></div>' +
        '<div class="feng_ai_body" id="feng_ai_body">' +
        '<p class="feng_muted" style="margin:0;font-size:12px;line-height:1.7;">' +
        '由大模型结合车速、距离、角度、置信度与关联告警，生成检测结论、风险分析与处置建议。</p></div>' +
        '</section>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
        feng_device_html +
        '<section class="feng_panel">' +
        '<div class="feng_panel_head"><h2 class="feng_panel_title">关联告警</h2>' +
        '<span class="feng_panel_sub">共 ' + feng_alerts.length + ' 条</span></div>' +
        '<div class="feng_alert_list" style="padding:12px;">' + feng_alert_html_list + '</div>' +
        '</section>' +
        '</div></div>';

      var feng_ai_btn = document.getElementById('feng_ai_btn');
      var feng_ai_body = document.getElementById('feng_ai_body');
      if (feng_ai_btn && feng_ai_body) {
        feng_ai_btn.addEventListener('click', function () {
          feng_ai_btn.disabled = true;
          feng_ai_body.innerHTML = '<p class="feng_ai_loading">大模型分析中，请稍候…</p>';
          feng_request('/api/ai/analyze', {
            method: 'POST',
            body: { record_id: Number(feng_id) }
          }).then(function (feng_ai) {
            feng_ai_body.innerHTML =
              '<p class="feng_ai_text">' + feng_escape_html(feng_ai.analysis) + '</p>' +
              '<p class="feng_ai_meta">模型：' + feng_escape_html(feng_ai.model) + '</p>';
            feng_ai_btn.disabled = false;
          }).catch(function (feng_ai_err) {
            console.error('[feng_record_detail] AI 分析失败：', feng_ai_err);
            feng_ai_body.innerHTML = '<p class="feng_ai_error">' +
              feng_escape_html(feng_ai_err.message || 'AI 分析失败') + '</p>';
            feng_ai_btn.disabled = false;
          });
        });
      }
    })
    .catch(function (feng_err) {
      console.error('[feng_record_detail] 加载详情失败：', feng_err);
      if (feng_body) {
        feng_body.innerHTML = '<div class="feng_empty">加载失败：' +
          feng_escape_html(feng_err.message) + '</div>';
      }
      feng_toast(feng_err.message || '加载失败', 'error');
    });
})();
