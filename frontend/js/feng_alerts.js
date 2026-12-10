/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：告警中心脚本（统计、筛选、分页、管理员处理告警）
 */
(function () {
  'use strict';

  feng_init_bottom_nav('alerts');
  feng_init_topbar();

  var feng_user = feng_get_user();
  var feng_is_admin = !!(feng_user && feng_user.role === 'admin');
  var feng_page = 1;
  var feng_size = 8;
  var feng_filter = { kw: '', level: '', status: '' };
  var feng_list_el = document.getElementById('feng_alert_list');

  function feng_set_text(feng_id, feng_value) {
    var feng_el = document.getElementById(feng_id);
    if (feng_el) {
      feng_el.textContent = feng_value;
    }
  }

  function feng_card_html(feng_alert) {
    var feng_meta = '<span>' + feng_escape_html(feng_alert.alert_no) + '</span>' +
      '<span>' + feng_escape_html(feng_alert.device_name || '未知设备') + '</span>' +
      (feng_alert.plate_no ? '<span>车牌 ' + feng_escape_html(feng_alert.plate_no) + '</span>' : '') +
      '<span>' + feng_escape_html(feng_alert.created_at) + '</span>' +
      (feng_alert.handler_name
        ? '<span>处理人 ' + feng_escape_html(feng_alert.handler_name) + '</span>' +
          '<span>' + feng_escape_html(feng_alert.handled_at || '') + '</span>'
        : '');

    return '<article class="feng_alert_card is_' + feng_escape_html(feng_alert.level) + '">' +
      '<div class="feng_alert_body">' +
      '<div class="feng_alert_head"><h3>' + feng_escape_html(feng_alert.type) + '</h3>' +
      feng_badge_html(feng_alert.level_label, feng_alert.level) +
      feng_badge_html(feng_alert.status_label, feng_alert.status) + '</div>' +
      '<p class="feng_alert_content">' + feng_escape_html(feng_alert.content) + '</p>' +
      '<div class="feng_alert_meta">' + feng_meta + '</div></div>' +
      '<div class="feng_alert_side">' +
      (feng_alert.record_id
        ? '<a class="feng_btn feng_btn_sm feng_btn_ghost" href="record-detail.html?id=' +
          feng_alert.record_id + '">查看记录</a>'
        : '<span></span>') +
      (feng_is_admin && feng_alert.status === 'pending'
        ? '<button class="feng_btn feng_btn_sm feng_btn_primary" type="button" data-feng-handle="' +
          feng_alert.id + '">标记处理</button>'
        : '') +
      '</div></article>';
  }

  function feng_build_query() {
    var feng_params = ['page=' + feng_page, 'size=' + feng_size];
    Object.keys(feng_filter).forEach(function (feng_key) {
      if (feng_filter[feng_key]) {
        feng_params.push(encodeURIComponent(feng_key) + '=' + encodeURIComponent(feng_filter[feng_key]));
      }
    });
    return feng_params.join('&');
  }

  function feng_load() {
    feng_request('/api/alert/list?' + feng_build_query())
      .then(function (feng_data) {
        feng_set_text('feng_alert_total', feng_data.stat.total_count);
        feng_set_text('feng_alert_pending', feng_data.stat.pending_count);
        feng_set_text('feng_alert_high', feng_data.stat.high_pending);
        feng_set_text('feng_alert_handled', feng_data.stat.handled_count);

        if (!feng_list_el) {
          return;
        }
        if (!feng_data.list || feng_data.list.length === 0) {
          feng_list_el.innerHTML = '<div class="feng_empty">没有符合条件的告警</div>';
        } else {
          feng_list_el.innerHTML = feng_data.list.map(feng_card_html).join('');
        }

        feng_render_pager('#feng_alert_pager', feng_data.total, feng_data.page, feng_data.size,
          function (feng_target) {
            feng_page = feng_target;
            feng_load();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
      })
      .catch(function (feng_err) {
        console.error('[feng_alerts] 加载告警失败：', feng_err);
        if (feng_list_el) {
          feng_list_el.innerHTML = '<div class="feng_empty">加载失败：' +
            feng_escape_html(feng_err.message) + '</div>';
        }
        feng_toast(feng_err.message || '加载失败', 'error');
      });
  }

  var feng_filter_form = document.getElementById('feng_alert_filter');
  if (feng_filter_form) {
    feng_filter_form.addEventListener('submit', function (feng_event) {
      feng_event.preventDefault();
      feng_filter.kw = (document.getElementById('feng_alert_kw') || {}).value || '';
      feng_filter.kw = feng_filter.kw.trim();
      feng_filter.level = (document.getElementById('feng_alert_level') || {}).value || '';
      feng_filter.status = (document.getElementById('feng_alert_status') || {}).value || '';
      feng_page = 1;
      feng_load();
    });
  }

  var feng_reset_btn = document.getElementById('feng_alert_reset');
  if (feng_reset_btn) {
    feng_reset_btn.addEventListener('click', function () {
      if (feng_filter_form) {
        feng_filter_form.reset();
      }
      feng_filter = { kw: '', level: '', status: '' };
      feng_page = 1;
      feng_load();
    });
  }

  if (feng_list_el) {
    feng_list_el.addEventListener('click', function (feng_event) {
      var feng_btn = feng_event.target.closest('[data-feng-handle]');
      if (!feng_btn) {
        return;
      }
      if (!window.confirm('确认将该告警标记为已处理吗？')) {
        return;
      }
      var feng_id = feng_btn.getAttribute('data-feng-handle');
      feng_btn.disabled = true;
      feng_request('/api/admin/alert/' + feng_id + '/handle', { method: 'PUT' })
        .then(function () {
          feng_toast('告警已处理', 'success');
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_alerts] 处理告警失败：', feng_err);
          feng_btn.disabled = false;
          feng_toast(feng_err.message || '处理失败', 'error');
        });
    });
  }

  feng_load();
})();
