/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：检测记录列表脚本（筛选、分页、详情跳转、管理员删除）
 */
(function () {
  'use strict';

  feng_init_bottom_nav('records');
  feng_init_topbar();

  var feng_user = feng_get_user();
  var feng_is_admin = !!(feng_user && feng_user.role === 'admin');
  var feng_page = 1;
  var feng_size = 10;
  var feng_filter = {
    kw: '',
    result: '',
    device_id: '',
    start: '',
    end: ''
  };

  var feng_kw_el = document.getElementById('feng_record_kw');
  var feng_result_el = document.getElementById('feng_record_result');
  var feng_device_el = document.getElementById('feng_record_device');
  var feng_start_el = document.getElementById('feng_record_start');
  var feng_end_el = document.getElementById('feng_record_end');
  var feng_list_el = document.getElementById('feng_record_list');

  // 设备下拉
  feng_request('/api/device/list')
    .then(function (feng_devices) {
      if (!feng_device_el) {
        return;
      }
      feng_devices.forEach(function (feng_device) {
        var feng_opt = document.createElement('option');
        feng_opt.value = feng_device.id;
        feng_opt.textContent = feng_device.name;
        feng_device_el.appendChild(feng_opt);
      });
    })
    .catch(function (feng_err) {
      console.error('[feng_records] 加载设备下拉失败：', feng_err);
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

  function feng_row_html(feng_item) {
    return '<article class="feng_row" data-id="' + feng_item.id + '">' +
      '<div class="feng_cell feng_cell_plate">' +
      '<span class="feng_cell_label">车牌号</span>' +
      '<a class="feng_plate" href="record-detail.html?id=' + feng_item.id + '">' +
      feng_escape_html(feng_item.plate_no) + '</a></div>' +
      '<div class="feng_cell"><span class="feng_cell_label">车型</span>' +
      '<i class="iconfont icon-qiche"></i> ' + feng_escape_html(feng_item.vehicle_type) + '</div>' +
      '<div class="feng_cell"><span class="feng_cell_label">检测设备</span>' +
      feng_escape_html(feng_item.device_name || '-') + '</div>' +
      '<div class="feng_cell feng_mono"><span class="feng_cell_label">车速</span>' +
      feng_item.speed + ' km/h</div>' +
      '<div class="feng_cell feng_mono"><span class="feng_cell_label">距离 / 角度</span>' +
      feng_item.distance + ' m / ' + feng_item.angle + '°</div>' +
      '<div class="feng_cell"><span class="feng_cell_label">结果</span>' +
      feng_badge_html(feng_item.result_label, feng_item.result) + '</div>' +
      '<div class="feng_cell feng_muted"><span class="feng_cell_label">检测时间</span>' +
      feng_format_date(feng_item.detect_time, true) + '</div>' +
      '<div class="feng_row_action">' +
      '<a class="feng_btn feng_btn_sm feng_btn_ghost" href="record-detail.html?id=' + feng_item.id + '">详情</a>' +
      (feng_is_admin
        ? '<button class="feng_btn feng_btn_sm feng_btn_danger" type="button" data-feng-del="' +
          feng_item.id + '">删除</button>'
        : '') +
      '</div></article>';
  }

  function feng_render(feng_data) {
    if (!feng_list_el) {
      return;
    }
    if (!feng_data.list || feng_data.list.length === 0) {
      feng_list_el.innerHTML = '<div class="feng_empty">没有符合筛选条件的检测记录</div>';
    } else {
      feng_list_el.innerHTML = feng_data.list.map(feng_row_html).join('');
    }

    feng_render_pager('#feng_record_pager', feng_data.total, feng_data.page, feng_data.size, function (feng_target) {
      feng_page = feng_target;
      feng_load();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function feng_load() {
    feng_request('/api/record/list?' + feng_build_query())
      .then(function (feng_data) {
        feng_render(feng_data);
      })
      .catch(function (feng_err) {
        console.error('[feng_records] 加载记录失败：', feng_err);
        if (feng_list_el) {
          feng_list_el.innerHTML = '<div class="feng_empty">加载失败：' +
            feng_escape_html(feng_err.message) + '</div>';
        }
        feng_toast(feng_err.message || '加载失败', 'error');
      });
  }

  var feng_filter_form = document.getElementById('feng_record_filter');
  if (feng_filter_form) {
    feng_filter_form.addEventListener('submit', function (feng_event) {
      feng_event.preventDefault();
      feng_filter.kw = feng_kw_el ? feng_kw_el.value.trim() : '';
      feng_filter.result = feng_result_el ? feng_result_el.value : '';
      feng_filter.device_id = feng_device_el ? feng_device_el.value : '';
      feng_filter.start = feng_start_el ? feng_start_el.value : '';
      feng_filter.end = feng_end_el ? feng_end_el.value : '';
      feng_page = 1;
      feng_load();
    });
  }

  var feng_reset_btn = document.getElementById('feng_record_reset');
  if (feng_reset_btn) {
    feng_reset_btn.addEventListener('click', function () {
      if (feng_filter_form) {
        feng_filter_form.reset();
      }
      feng_filter = { kw: '', result: '', device_id: '', start: '', end: '' };
      feng_page = 1;
      feng_load();
    });
  }

  // 管理员删除
  if (feng_list_el) {
    feng_list_el.addEventListener('click', function (feng_event) {
      var feng_target = feng_event.target.closest('[data-feng-del]');
      if (!feng_target) {
        return;
      }
      var feng_id = feng_target.getAttribute('data-feng-del');
      if (!window.confirm('确定删除该条检测记录吗？删除后不可恢复。')) {
        return;
      }
      feng_target.disabled = true;
      feng_request('/api/admin/record/' + feng_id, { method: 'DELETE' })
        .then(function () {
          feng_toast('删除成功', 'success');
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_records] 删除失败：', feng_err);
          feng_target.disabled = false;
          feng_toast(feng_err.message || '删除失败', 'error');
        });
    });
  }

  feng_load();
})();
