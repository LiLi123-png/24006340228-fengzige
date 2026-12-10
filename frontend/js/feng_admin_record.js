/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台检测记录管理脚本（筛选、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  if (!feng_admin_init('records', '检测记录管理')) {
    return;
  }

  var feng_page = 1;
  var feng_size = 12;
  var feng_filter = { kw: '', result: '', device_id: '', start: '', end: '' };
  var feng_records = [];
  var feng_devices = [];
  var feng_rows = document.getElementById('feng_admin_record_rows');
  var feng_device_select = document.getElementById('feng_admin_record_device');

  // 拉取设备列表，用于筛选下拉与新增/编辑表单
  feng_request('/api/device/list')
    .then(function (feng_list) {
      feng_devices = feng_list || [];
      if (!feng_device_select) {
        return;
      }
      feng_devices.forEach(function (feng_device) {
        var feng_opt = document.createElement('option');
        feng_opt.value = feng_device.id;
        feng_opt.textContent = feng_device.name;
        feng_device_select.appendChild(feng_opt);
      });
    })
    .catch(function (feng_err) {
      console.error('[feng_admin_record] 加载设备下拉失败：', feng_err);
    });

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
    feng_records = feng_data.list || [];
    if (!feng_rows) {
      return;
    }
    if (feng_records.length === 0) {
      feng_rows.innerHTML = '<tr><td colspan="10" class="feng_empty">没有符合条件的检测记录</td></tr>';
    } else {
      feng_rows.innerHTML = feng_records.map(function (feng_record) {
        return '<tr>' +
          '<td class="feng_mono">' + feng_escape_html(feng_record.record_no) + '</td>' +
          '<td class="feng_plate" style="font-size:13px;">' + feng_escape_html(feng_record.plate_no) + '</td>' +
          '<td>' + feng_escape_html(feng_record.vehicle_type) + '</td>' +
          '<td>' + feng_escape_html(feng_record.device_name || '-') + '</td>' +
          '<td class="feng_mono">' + feng_record.speed + ' km/h</td>' +
          '<td class="feng_mono">' + feng_record.distance + ' m / ' + feng_record.angle + '°</td>' +
          '<td class="feng_mono">' + feng_record.confidence + '%</td>' +
          '<td>' + feng_badge_html(feng_record.result_label, feng_record.result) + '</td>' +
          '<td class="feng_muted">' + feng_escape_html(feng_record.detect_time) + '</td>' +
          '<td class="is_actions"><div class="feng_admin_actions">' +
          '<a class="feng_btn feng_btn_sm feng_btn_ghost" href="../record-detail.html?id=' +
          feng_record.id + '" target="_blank">详情</a>' +
          '<button class="feng_btn feng_btn_sm feng_btn_ghost" type="button" data-feng-edit="' +
          feng_record.id + '"><i class="iconfont icon-bianji"></i>编辑</button>' +
          '<button class="feng_btn feng_btn_sm feng_btn_danger" type="button" data-feng-del="' +
          feng_record.id + '">删除</button></div></td></tr>';
      }).join('');
    }

    var feng_note = document.getElementById('feng_admin_record_note');
    if (feng_note) {
      feng_note.textContent = '共 ' + feng_data.total + ' 条';
    }

    feng_render_pager('#feng_admin_record_pager', feng_data.total, feng_data.page, feng_data.size,
      function (feng_target) {
        feng_page = feng_target;
        feng_load();
      });
  }

  function feng_load() {
    feng_request('/api/record/list?' + feng_build_query())
      .then(feng_render)
      .catch(function (feng_err) {
        console.error('[feng_admin_record] 加载记录失败：', feng_err);
        if (feng_rows) {
          feng_rows.innerHTML = '<tr><td colspan="10" class="feng_empty">加载失败：' +
            feng_escape_html(feng_err.message) + '</td></tr>';
        }
        feng_toast(feng_err.message || '加载失败', 'error');
      });
  }

  // 把 2026-12-10 14:30:00 转成 datetime-local 需要的 2026-12-10T14:30
  function feng_to_input_time(feng_time) {
    var feng_text = String(feng_time || '').replace(' ', 'T');
    return feng_text.length >= 16 ? feng_text.slice(0, 16) : feng_text;
  }

  function feng_device_options(feng_selected_id) {
    return feng_devices.map(function (feng_device) {
      return '<option value="' + feng_device.id + '"' +
        (Number(feng_selected_id) === feng_device.id ? ' selected' : '') + '>' +
        feng_escape_html(feng_device.name) + '（' + feng_escape_html(feng_device.device_no) + '）</option>';
    }).join('');
  }

  function feng_open_form(feng_record) {
    var feng_is_edit = !!feng_record;
    var feng_item = feng_record || {
      device_id: feng_devices.length > 0 ? feng_devices[0].id : '',
      plate_no: '',
      vehicle_type: '小型轿车',
      lane: '1号车道',
      speed: 60,
      distance: 20,
      angle: 5,
      confidence: 96,
      result: 'normal',
      detect_time: ''
    };

    feng_admin_open_modal({
      title: feng_is_edit ? '编辑记录 · ' + feng_item.record_no : '新增检测记录',
      saveText: feng_is_edit ? '保存修改' : '新增记录',
      bodyHtml:
        '<div class="feng_field"><label>检测设备</label>' +
        '<select class="feng_select" name="device_id" required>' +
        feng_device_options(feng_item.device_id) + '</select></div>' +
        '<div class="feng_field"><label>车牌号码</label>' +
        '<input class="feng_input" name="plate_no" value="' + feng_escape_html(feng_item.plate_no) +
        '" placeholder="如 京A8K2F9" maxlength="16" required></div>' +
        '<div class="feng_field"><label>车辆类型</label>' +
        '<input class="feng_input" name="vehicle_type" value="' +
        feng_escape_html(feng_item.vehicle_type) + '"></div>' +
        '<div class="feng_field"><label>行驶车道</label>' +
        '<input class="feng_input" name="lane" value="' + feng_escape_html(feng_item.lane) + '"></div>' +
        '<div class="feng_field"><label>车速（km/h）</label>' +
        '<input class="feng_input" name="speed" type="number" min="0" max="300" step="0.1" value="' +
        feng_item.speed + '"></div>' +
        '<div class="feng_field"><label>检测距离（m）</label>' +
        '<input class="feng_input" name="distance" type="number" min="0" max="200" step="0.1" value="' +
        feng_item.distance + '"></div>' +
        '<div class="feng_field"><label>偏转角度（°）</label>' +
        '<input class="feng_input" name="angle" type="number" min="0" max="180" step="0.1" value="' +
        feng_item.angle + '"></div>' +
        '<div class="feng_field"><label>识别置信度（%）</label>' +
        '<input class="feng_input" name="confidence" type="number" min="0" max="100" step="0.1" value="' +
        feng_item.confidence + '"></div>' +
        '<div class="feng_field"><label>检测结果</label>' +
        '<select class="feng_select" name="result">' +
        '<option value="normal"' + (feng_item.result === 'normal' ? ' selected' : '') + '>正常</option>' +
        '<option value="speeding"' + (feng_item.result === 'speeding' ? ' selected' : '') + '>超速</option>' +
        '<option value="oversize"' + (feng_item.result === 'oversize' ? ' selected' : '') + '>车型超限</option>' +
        '<option value="abnormal"' + (feng_item.result === 'abnormal' ? ' selected' : '') + '>数据异常</option>' +
        '</select></div>' +
        '<div class="feng_field"><label>检测时间（留空取当前时间）</label>' +
        '<input class="feng_input" name="detect_time" type="datetime-local" value="' +
        feng_escape_html(feng_to_input_time(feng_item.detect_time)) + '"></div>',
      onSave: function (feng_form) {
        var feng_body = {
          device_id: Number(feng_form.elements.device_id.value),
          plate_no: feng_form.elements.plate_no.value.trim().toUpperCase(),
          vehicle_type: feng_form.elements.vehicle_type.value.trim(),
          lane: feng_form.elements.lane.value.trim(),
          speed: Number(feng_form.elements.speed.value),
          distance: Number(feng_form.elements.distance.value),
          angle: Number(feng_form.elements.angle.value),
          confidence: Number(feng_form.elements.confidence.value),
          result: feng_form.elements.result.value
        };
        var feng_time = feng_form.elements.detect_time.value;
        if (feng_time) {
          feng_body.detect_time = feng_time.replace('T', ' ');
        }
        var feng_url = feng_is_edit ? '/api/admin/record/' + feng_item.id : '/api/admin/record';
        var feng_method = feng_is_edit ? 'PUT' : 'POST';
        return feng_request(feng_url, { method: feng_method, body: feng_body }).then(function () {
          feng_toast(feng_is_edit ? '记录已更新' : '记录新增成功', 'success');
          feng_page = 1;
          feng_load();
        });
      }
    });
  }

  var feng_form = document.getElementById('feng_admin_record_filter');
  if (feng_form) {
    feng_form.addEventListener('submit', function (feng_event) {
      feng_event.preventDefault();
      feng_filter.kw = document.getElementById('feng_admin_record_kw').value.trim();
      feng_filter.result = document.getElementById('feng_admin_record_result').value;
      feng_filter.device_id = document.getElementById('feng_admin_record_device').value;
      feng_filter.start = document.getElementById('feng_admin_record_start').value;
      feng_filter.end = document.getElementById('feng_admin_record_end').value;
      feng_page = 1;
      feng_load();
    });
  }

  var feng_reset = document.getElementById('feng_admin_record_reset');
  if (feng_reset) {
    feng_reset.addEventListener('click', function () {
      if (feng_form) {
        feng_form.reset();
      }
      feng_filter = { kw: '', result: '', device_id: '', start: '', end: '' };
      feng_page = 1;
      feng_load();
    });
  }

  var feng_add = document.getElementById('feng_admin_record_add');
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
        var feng_record = feng_records.find(function (feng_item) {
          return feng_item.id === feng_edit_id;
        });
        if (feng_record) {
          feng_open_form(feng_record);
        }
        return;
      }

      var feng_del_btn = feng_event.target.closest('[data-feng-del]');
      if (!feng_del_btn) {
        return;
      }
      if (!window.confirm('确定删除该条检测记录吗？关联告警会保留但解除关联。')) {
        return;
      }
      feng_del_btn.disabled = true;
      feng_request('/api/admin/record/' + feng_del_btn.getAttribute('data-feng-del'), { method: 'DELETE' })
        .then(function () {
          feng_toast('删除成功', 'success');
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_admin_record] 删除失败：', feng_err);
          feng_del_btn.disabled = false;
          feng_toast(feng_err.message || '删除失败', 'error');
        });
    });
  }

  feng_load();
})();
