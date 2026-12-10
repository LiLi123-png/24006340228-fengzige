/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台告警管理脚本（统计、筛选、分页、新增、编辑、处理、删除）
 */
(function () {
  'use strict';

  if (!feng_admin_init('alerts', '告警管理')) {
    return;
  }

  var feng_page = 1;
  var feng_size = 12;
  var feng_filter = { kw: '', level: '', status: '' };
  var feng_alerts = [];
  var feng_devices = [];
  var feng_records = [];
  var feng_rows = document.getElementById('feng_admin_alert_rows');

  // 并行加载设备与最近记录，供新增/编辑表单下拉使用
  Promise.all([
    feng_request('/api/device/list'),
    feng_request('/api/record/list?page=1&size=100')
  ]).then(function (feng_result) {
    feng_devices = feng_result[0] || [];
    feng_records = (feng_result[1] && feng_result[1].list) || [];
  }).catch(function (feng_err) {
    console.error('[feng_admin_alert] 加载表单基础数据失败：', feng_err);
  });

  function feng_set(feng_id, feng_value) {
    var feng_el = document.getElementById(feng_id);
    if (feng_el) {
      feng_el.textContent = feng_value;
    }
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

  function feng_render(feng_data) {
    feng_alerts = feng_data.list || [];
    feng_set('feng_admin_alert_total', feng_data.stat.total_count);
    feng_set('feng_admin_alert_pending', feng_data.stat.pending_count);
    feng_set('feng_admin_alert_high', feng_data.stat.high_pending);
    feng_set('feng_admin_alert_handled', feng_data.stat.handled_count);

    var feng_note = document.getElementById('feng_admin_alert_note');
    if (feng_note) {
      feng_note.textContent = '当前筛选共 ' + feng_data.total + ' 条';
    }

    if (!feng_rows) {
      return;
    }
    if (feng_alerts.length === 0) {
      feng_rows.innerHTML = '<tr><td colspan="9" class="feng_empty">没有符合条件的告警</td></tr>';
    } else {
      feng_rows.innerHTML = feng_alerts.map(function (feng_alert) {
        return '<tr>' +
          '<td class="feng_mono">' + feng_escape_html(feng_alert.alert_no) + '</td>' +
          '<td>' + feng_badge_html(feng_alert.level_label, feng_alert.level) + '</td>' +
          '<td>' + feng_escape_html(feng_alert.type) + '</td>' +
          '<td style="white-space:normal;max-width:280px;">' +
          feng_escape_html(feng_alert.content) + '</td>' +
          '<td>' + feng_escape_html(feng_alert.device_name || '-') +
          (feng_alert.plate_no
            ? '<br><span class="feng_mono feng_muted" style="font-size:10px;">' +
              feng_escape_html(feng_alert.plate_no) + '</span>'
            : '') + '</td>' +
          '<td>' + feng_badge_html(feng_alert.status_label, feng_alert.status) + '</td>' +
          '<td class="feng_muted">' + feng_escape_html(feng_alert.created_at) + '</td>' +
          '<td class="feng_muted">' + feng_escape_html(feng_alert.handler_name || '-') + '</td>' +
          '<td class="is_actions"><div class="feng_admin_actions">' +
          '<button class="feng_btn feng_btn_sm feng_btn_ghost" type="button" data-feng-edit="' +
          feng_alert.id + '"><i class="iconfont icon-bianji"></i>编辑</button>' +
          (feng_alert.status === 'pending'
            ? '<button class="feng_btn feng_btn_sm feng_btn_primary" type="button" data-feng-handle="' +
              feng_alert.id + '">处理</button>'
            : '') +
          '<button class="feng_btn feng_btn_sm feng_btn_danger" type="button" data-feng-del="' +
          feng_alert.id + '">删除</button></div></td></tr>';
      }).join('');
    }

    feng_render_pager('#feng_admin_alert_pager', feng_data.total, feng_data.page, feng_data.size,
      function (feng_target) {
        feng_page = feng_target;
        feng_load();
      });
  }

  function feng_load() {
    feng_request('/api/alert/list?' + feng_build_query())
      .then(feng_render)
      .catch(function (feng_err) {
        console.error('[feng_admin_alert] 加载告警失败：', feng_err);
        if (feng_rows) {
          feng_rows.innerHTML = '<tr><td colspan="9" class="feng_empty">加载失败：' +
            feng_escape_html(feng_err.message) + '</td></tr>';
        }
        feng_toast(feng_err.message || '加载失败', 'error');
      });
  }

  function feng_device_options(feng_selected_id) {
    return feng_devices.map(function (feng_device) {
      return '<option value="' + feng_device.id + '"' +
        (Number(feng_selected_id) === feng_device.id ? ' selected' : '') + '>' +
        feng_escape_html(feng_device.name) + '（' + feng_escape_html(feng_device.device_no) + '）</option>';
    }).join('');
  }

  function feng_record_options(feng_selected_id) {
    return '<option value="">不关联检测记录</option>' + feng_records.map(function (feng_record) {
      return '<option value="' + feng_record.id + '"' +
        (Number(feng_selected_id) === feng_record.id ? ' selected' : '') + '>' +
        feng_escape_html(feng_record.record_no) + ' · ' + feng_escape_html(feng_record.plate_no) + '</option>';
    }).join('');
  }

  function feng_open_form(feng_alert) {
    var feng_is_edit = !!feng_alert;
    var feng_item = feng_alert || {
      device_id: feng_devices.length > 0 ? feng_devices[0].id : '',
      record_id: '',
      level: 'medium',
      type: '超速告警',
      content: '',
      status: 'pending'
    };

    feng_admin_open_modal({
      title: feng_is_edit ? '编辑告警 · ' + feng_item.alert_no : '新增告警',
      saveText: feng_is_edit ? '保存修改' : '新增告警',
      bodyHtml:
        '<div class="feng_field"><label>关联设备</label>' +
        '<select class="feng_select" name="device_id" required>' +
        feng_device_options(feng_item.device_id) + '</select></div>' +
        '<div class="feng_field"><label>关联检测记录</label>' +
        '<select class="feng_select" name="record_id">' +
        feng_record_options(feng_item.record_id) + '</select></div>' +
        '<div class="feng_field"><label>告警等级</label>' +
        '<select class="feng_select" name="level">' +
        '<option value="high"' + (feng_item.level === 'high' ? ' selected' : '') + '>高危</option>' +
        '<option value="medium"' + (feng_item.level === 'medium' ? ' selected' : '') + '>中危</option>' +
        '<option value="low"' + (feng_item.level === 'low' ? ' selected' : '') + '>低危</option>' +
        '</select></div>' +
        '<div class="feng_field"><label>告警类型</label>' +
        '<input class="feng_input" name="type" value="' + feng_escape_html(feng_item.type) +
        '" placeholder="如 超速告警 / 车型超限 / 设备离线" required></div>' +
        '<div class="feng_field"><label>告警内容</label>' +
        '<textarea class="feng_input" name="content" style="min-height:72px;padding:8px 11px;line-height:1.6;"' +
        ' placeholder="描述告警的具体情况">' + feng_escape_html(feng_item.content || '') + '</textarea></div>' +
        '<div class="feng_field"><label>处理状态</label>' +
        '<select class="feng_select" name="status">' +
        '<option value="pending"' + (feng_item.status === 'pending' ? ' selected' : '') + '>待处理</option>' +
        '<option value="handled"' + (feng_item.status === 'handled' ? ' selected' : '') + '>已处理</option>' +
        '</select></div>',
      onSave: function (feng_form) {
        var feng_body = {
          device_id: Number(feng_form.elements.device_id.value),
          record_id: feng_form.elements.record_id.value,
          level: feng_form.elements.level.value,
          type: feng_form.elements.type.value.trim(),
          content: feng_form.elements.content.value.trim(),
          status: feng_form.elements.status.value
        };
        var feng_url = feng_is_edit ? '/api/admin/alert/' + feng_item.id : '/api/admin/alert';
        var feng_method = feng_is_edit ? 'PUT' : 'POST';
        return feng_request(feng_url, { method: feng_method, body: feng_body }).then(function () {
          feng_toast(feng_is_edit ? '告警已更新' : '告警新增成功', 'success');
          feng_page = 1;
          feng_load();
        });
      }
    });
  }

  var feng_form = document.getElementById('feng_admin_alert_filter');
  if (feng_form) {
    feng_form.addEventListener('submit', function (feng_event) {
      feng_event.preventDefault();
      feng_filter.kw = document.getElementById('feng_admin_alert_kw').value.trim();
      feng_filter.level = document.getElementById('feng_admin_alert_level').value;
      feng_filter.status = document.getElementById('feng_admin_alert_status').value;
      feng_page = 1;
      feng_load();
    });
  }

  var feng_reset = document.getElementById('feng_admin_alert_reset');
  if (feng_reset) {
    feng_reset.addEventListener('click', function () {
      if (feng_form) {
        feng_form.reset();
      }
      feng_filter = { kw: '', level: '', status: '' };
      feng_page = 1;
      feng_load();
    });
  }

  var feng_add = document.getElementById('feng_admin_alert_add');
  if (feng_add) {
    feng_add.addEventListener('click', function () {
      feng_open_form(null);
    });
  }

  if (feng_rows) {
    feng_rows.addEventListener('click', function (feng_event) {
      var feng_edit_btn = feng_event.target.closest('[data-feng-edit]');
      if (feng_edit_btn) {
        var feng_edit_id = parseInt(feng_edit_btn.getAttribute('data-feng-edit'), 10);
        var feng_alert = feng_alerts.find(function (feng_item) {
          return feng_item.id === feng_edit_id;
        });
        if (feng_alert) {
          feng_open_form(feng_alert);
        }
        return;
      }

      var feng_del_btn = feng_event.target.closest('[data-feng-del]');
      if (feng_del_btn) {
        if (!window.confirm('确定删除该条告警吗？删除后不可恢复。')) {
          return;
        }
        feng_del_btn.disabled = true;
        feng_request('/api/admin/alert/' + feng_del_btn.getAttribute('data-feng-del'), { method: 'DELETE' })
          .then(function () {
            feng_toast('告警已删除', 'success');
            feng_load();
          })
          .catch(function (feng_err) {
            console.error('[feng_admin_alert] 删除失败：', feng_err);
            feng_del_btn.disabled = false;
            feng_toast(feng_err.message || '删除失败', 'error');
          });
        return;
      }

      var feng_handle_btn = feng_event.target.closest('[data-feng-handle]');
      if (!feng_handle_btn) {
        return;
      }
      if (!window.confirm('确认将该告警标记为已处理吗？')) {
        return;
      }
      feng_handle_btn.disabled = true;
      feng_request('/api/admin/alert/' + feng_handle_btn.getAttribute('data-feng-handle') + '/handle',
        { method: 'PUT' })
        .then(function () {
          feng_toast('告警已处理', 'success');
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_admin_alert] 处理失败：', feng_err);
          feng_handle_btn.disabled = false;
          feng_toast(feng_err.message || '处理失败', 'error');
        });
    });
  }

  feng_load();
})();
