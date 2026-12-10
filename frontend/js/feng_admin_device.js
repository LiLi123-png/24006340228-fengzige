/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台设备管理脚本（搜索、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  if (!feng_admin_init('devices', '设备管理')) {
    return;
  }

  var feng_page = 1;
  var feng_size = 10;
  var feng_filter = { kw: '', status: '' };
  var feng_devices = [];
  var feng_rows = document.getElementById('feng_admin_device_rows');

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
    feng_devices = feng_data.list || [];
    feng_set('feng_admin_device_total', feng_data.stat.total_count);
    feng_set('feng_admin_device_online', feng_data.stat.online_count);
    feng_set('feng_admin_device_warning', feng_data.stat.warning_count);
    feng_set('feng_admin_device_offline', feng_data.stat.offline_count);
    feng_set('feng_admin_device_note', '共 ' + feng_data.total + ' 台');

    if (!feng_rows) {
      return;
    }
    if (feng_devices.length === 0) {
      feng_rows.innerHTML = '<tr><td colspan="9" class="feng_empty">没有符合条件的雷达设备</td></tr>';
    } else {
      feng_rows.innerHTML = feng_devices.map(function (feng_device) {
        return '<tr>' +
          '<td>' + feng_escape_html(feng_device.name) +
          '<br><span class="feng_mono feng_muted" style="font-size:10px;">' +
          feng_escape_html(feng_device.device_no) + '</span></td>' +
          '<td>' + feng_escape_html(feng_device.location) + '</td>' +
          '<td><span class="feng_mono">' + feng_escape_html(feng_device.ip) + '</span>' +
          '<br><span class="feng_muted" style="font-size:10px;">' + feng_escape_html(feng_device.firmware) + '</span></td>' +
          '<td>' + feng_badge_html(feng_device.status_label, feng_device.status) + '</td>' +
          '<td class="feng_mono">' + feng_device.range_max + ' m</td>' +
          '<td class="feng_mono">' + feng_device.today_count + ' / ' + feng_device.detect_count + '</td>' +
          '<td class="feng_mono">' + feng_device.pending_alerts + '</td>' +
          '<td class="feng_muted">' + feng_escape_html(feng_device.last_heartbeat) + '</td>' +
          '<td class="is_actions"><div class="feng_admin_actions">' +
          '<button class="feng_btn feng_btn_sm feng_btn_ghost" type="button" data-feng-edit="' +
          feng_device.id + '"><i class="iconfont icon-bianji"></i>编辑</button>' +
          '<button class="feng_btn feng_btn_sm feng_btn_danger" type="button" data-feng-del="' +
          feng_device.id + '">删除</button></div></td></tr>';
      }).join('');
    }

    feng_render_pager('#feng_admin_device_pager', feng_data.total, feng_data.page, feng_data.size,
      function (feng_target) {
        feng_page = feng_target;
        feng_load();
      });
  }

  function feng_load() {
    feng_request('/api/admin/device/list?' + feng_build_query())
      .then(feng_render)
      .catch(function (feng_err) {
        console.error('[feng_admin_device] 加载设备失败：', feng_err);
        if (feng_rows) {
          feng_rows.innerHTML = '<tr><td colspan="9" class="feng_empty">加载失败：' +
            feng_escape_html(feng_err.message) + '</td></tr>';
        }
        feng_toast(feng_err.message || '加载设备失败', 'error');
      });
  }

  function feng_open_form(feng_device) {
    var feng_is_edit = !!feng_device;
    var feng_item = feng_device || {
      device_no: '', name: '', location: '', ip: '', firmware: 'v1.0.0', status: 'online', range_max: 40
    };

    feng_admin_open_modal({
      title: feng_is_edit ? '编辑设备 · ' + feng_item.device_no : '新增雷达设备',
      saveText: feng_is_edit ? '保存修改' : '新增设备',
      bodyHtml:
        '<div class="feng_field"><label>设备编号</label>' +
        '<input class="feng_input" name="device_no" value="' + feng_escape_html(feng_item.device_no) + '"' +
        (feng_is_edit ? ' disabled' : ' placeholder="如 RADAR-E01"') + ' required></div>' +
        '<div class="feng_field"><label>设备名称</label>' +
        '<input class="feng_input" name="name" value="' + feng_escape_html(feng_item.name) + '" required></div>' +
        '<div class="feng_field"><label>安装位置</label>' +
        '<input class="feng_input" name="location" value="' + feng_escape_html(feng_item.location) + '"></div>' +
        '<div class="feng_field"><label>IP 地址</label>' +
        '<input class="feng_input" name="ip" value="' + feng_escape_html(feng_item.ip) + '" placeholder="如 192.168.10.120"></div>' +
        '<div class="feng_field"><label>固件版本</label>' +
        '<input class="feng_input" name="firmware" value="' + feng_escape_html(feng_item.firmware) + '"></div>' +
        '<div class="feng_field"><label>设备状态</label>' +
        '<select class="feng_select" name="status">' +
        '<option value="online"' + (feng_item.status === 'online' ? ' selected' : '') + '>在线</option>' +
        '<option value="warning"' + (feng_item.status === 'warning' ? ' selected' : '') + '>预警</option>' +
        '<option value="offline"' + (feng_item.status === 'offline' ? ' selected' : '') + '>离线</option>' +
        '</select></div>' +
        '<div class="feng_field"><label>最大量程（m）</label>' +
        '<input class="feng_input" name="range_max" type="number" min="1" max="200" step="0.5" value="' +
        feng_item.range_max + '"></div>',
      onSave: function (feng_form) {
        var feng_body = {
          name: feng_form.elements.name.value.trim(),
          location: feng_form.elements.location.value.trim(),
          ip: feng_form.elements.ip.value.trim(),
          firmware: feng_form.elements.firmware.value.trim(),
          status: feng_form.elements.status.value,
          range_max: Number(feng_form.elements.range_max.value)
        };
        if (!feng_is_edit) {
          feng_body.device_no = feng_form.elements.device_no.value.trim().toUpperCase();
        }
        var feng_url = feng_is_edit ? '/api/admin/device/' + feng_item.id : '/api/admin/device';
        var feng_method = feng_is_edit ? 'PUT' : 'POST';
        return feng_request(feng_url, { method: feng_method, body: feng_body }).then(function () {
          feng_toast(feng_is_edit ? '设备参数已更新' : '设备新增成功', 'success');
          feng_page = 1;
          feng_load();
        });
      }
    });
  }

  var feng_form = document.getElementById('feng_admin_device_filter');
  if (feng_form) {
    feng_form.addEventListener('submit', function (feng_event) {
      feng_event.preventDefault();
      feng_filter.kw = document.getElementById('feng_admin_device_kw').value.trim();
      feng_filter.status = document.getElementById('feng_admin_device_status').value;
      feng_page = 1;
      feng_load();
    });
  }

  var feng_reset = document.getElementById('feng_admin_device_reset');
  if (feng_reset) {
    feng_reset.addEventListener('click', function () {
      if (feng_form) {
        feng_form.reset();
      }
      feng_filter = { kw: '', status: '' };
      feng_page = 1;
      feng_load();
    });
  }

  var feng_add = document.getElementById('feng_admin_device_add');
  if (feng_add) {
    feng_add.addEventListener('click', function () {
      feng_open_form(null);
    });
  }

  if (feng_rows) {
    feng_rows.addEventListener('click', function (feng_event) {
      var feng_edit_btn = feng_event.target.closest('[data-feng-edit]');
      if (feng_edit_btn) {
        var feng_id = parseInt(feng_edit_btn.getAttribute('data-feng-edit'), 10);
        var feng_device = feng_devices.find(function (feng_item) {
          return feng_item.id === feng_id;
        });
        if (feng_device) {
          feng_open_form(feng_device);
        }
        return;
      }

      var feng_del_btn = feng_event.target.closest('[data-feng-del]');
      if (!feng_del_btn) {
        return;
      }
      if (!window.confirm('确定删除该雷达设备吗？设备下存在记录或告警时无法删除。')) {
        return;
      }
      feng_del_btn.disabled = true;
      feng_request('/api/admin/device/' + feng_del_btn.getAttribute('data-feng-del'), { method: 'DELETE' })
        .then(function () {
          feng_toast('设备已删除', 'success');
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_admin_device] 删除失败：', feng_err);
          feng_del_btn.disabled = false;
          feng_toast(feng_err.message || '删除失败', 'error');
        });
    });
  }

  feng_load();
})();
