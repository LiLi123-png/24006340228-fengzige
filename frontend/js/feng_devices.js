/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：雷达设备列表脚本（状态展示、管理员参数修改）
 */
(function () {
  'use strict';

  feng_init_bottom_nav('devices');
  feng_init_topbar();

  var feng_user = feng_get_user();
  var feng_is_admin = !!(feng_user && feng_user.role === 'admin');
  var feng_grid = document.getElementById('feng_device_grid');
  var feng_device_cache = [];

  function feng_device_card_html(feng_device) {
    return '<article class="feng_device_card is_' + feng_escape_html(feng_device.status) + '">' +
      '<div class="feng_device_top">' +
      '<div class="feng_device_title"><h3>' + feng_escape_html(feng_device.name) + '</h3>' +
      '<span class="feng_device_no">' + feng_escape_html(feng_device.device_no) + '</span></div>' +
      feng_badge_html(feng_device.status_label, feng_device.status) + '</div>' +
      '<div class="feng_device_facts">' +
      '<div>安装位置<b>' + feng_escape_html(feng_device.location) + '</b></div>' +
      '<div>IP 地址<b>' + feng_escape_html(feng_device.ip) + '</b></div>' +
      '<div>固件版本<b>' + feng_escape_html(feng_device.firmware) + '</b></div>' +
      '<div>最大量程<b>' + feng_device.range_max + ' m</b></div>' +
      '</div>' +
      '<div class="feng_device_foot">' +
      '<div class="feng_device_stats"><span>今日 <b>' + feng_device.today_count + '</b></span>' +
      '<span>累计 <b>' + feng_device.detect_count + '</b></span>' +
      '<span>告警 <b>' + feng_device.pending_alerts + '</b></span></div>' +
      (feng_is_admin
        ? '<button class="feng_btn feng_btn_sm feng_btn_ghost" type="button" data-feng-edit="' +
          feng_device.id + '"><i class="iconfont icon-bianji"></i>参数设置</button>'
        : '') +
      '</div></article>';
  }

  function feng_render(feng_devices) {
    feng_device_cache = feng_devices || [];
    if (!feng_grid) {
      return;
    }
    if (feng_device_cache.length === 0) {
      feng_grid.innerHTML = '<div class="feng_empty" style="grid-column:1/-1;">暂无雷达设备</div>';
      return;
    }
    feng_grid.innerHTML = feng_device_cache.map(feng_device_card_html).join('');
  }

  function feng_load() {
    feng_request('/api/device/list')
      .then(feng_render)
      .catch(function (feng_err) {
        console.error('[feng_devices] 加载设备失败：', feng_err);
        if (feng_grid) {
          feng_grid.innerHTML = '<div class="feng_empty" style="grid-column:1/-1;">加载失败：' +
            feng_escape_html(feng_err.message) + '</div>';
        }
        feng_toast(feng_err.message || '加载失败', 'error');
      });
  }

  function feng_close_modal() {
    var feng_modal = document.getElementById('feng_modal_mask');
    if (feng_modal) {
      feng_modal.remove();
    }
  }

  function feng_open_modal(feng_device) {
    feng_close_modal();
    var feng_mask = document.createElement('div');
    feng_mask.id = 'feng_modal_mask';
    feng_mask.className = 'feng_modal_mask';
    feng_mask.innerHTML =
      '<div class="feng_modal" role="dialog" aria-modal="true" aria-label="设备参数设置">' +
      '<div class="feng_modal_head"><h3>设备参数设置</h3>' +
      '<button type="button" class="feng_modal_close" data-feng-act="close" aria-label="关闭">×</button></div>' +
      '<form class="feng_modal_body" id="feng_device_form">' +
      '<div class="feng_field"><label for="feng_dev_name">设备名称</label>' +
      '<input class="feng_input" id="feng_dev_name" name="name" value="' + feng_escape_html(feng_device.name) + '" required></div>' +
      '<div class="feng_field"><label for="feng_dev_location">安装位置</label>' +
      '<input class="feng_input" id="feng_dev_location" name="location" value="' + feng_escape_html(feng_device.location) + '"></div>' +
      '<div class="feng_field"><label for="feng_dev_ip">IP 地址</label>' +
      '<input class="feng_input" id="feng_dev_ip" name="ip" value="' + feng_escape_html(feng_device.ip) + '"></div>' +
      '<div class="feng_field"><label for="feng_dev_firmware">固件版本</label>' +
      '<input class="feng_input" id="feng_dev_firmware" name="firmware" value="' + feng_escape_html(feng_device.firmware) + '"></div>' +
      '<div class="feng_field"><label for="feng_dev_status">设备状态</label>' +
      '<select class="feng_select" id="feng_dev_status" name="status">' +
      '<option value="online"' + (feng_device.status === 'online' ? ' selected' : '') + '>在线</option>' +
      '<option value="warning"' + (feng_device.status === 'warning' ? ' selected' : '') + '>预警</option>' +
      '<option value="offline"' + (feng_device.status === 'offline' ? ' selected' : '') + '>离线</option>' +
      '</select></div>' +
      '<div class="feng_field"><label for="feng_dev_range">最大量程（m）</label>' +
      '<input class="feng_input" id="feng_dev_range" name="range_max" type="number" min="1" max="200" step="0.5" value="' +
      feng_device.range_max + '"></div>' +
      '</form>' +
      '<div class="feng_modal_foot">' +
      '<button class="feng_btn feng_btn_ghost" type="button" data-feng-act="close">取消</button>' +
      '<button class="feng_btn feng_btn_primary" type="button" id="feng_device_save">保存</button></div>' +
      '</div>';
    document.body.appendChild(feng_mask);

    feng_mask.addEventListener('click', function (feng_event) {
      if (feng_event.target === feng_mask || feng_event.target.getAttribute('data-feng-act') === 'close') {
        feng_close_modal();
      }
    });

    var feng_save_btn = document.getElementById('feng_device_save');
    feng_save_btn.addEventListener('click', function () {
      var feng_form = document.getElementById('feng_device_form');
      if (feng_form && !feng_form.checkValidity()) {
        feng_form.reportValidity();
        return;
      }
      var feng_payload = {
        name: feng_form.elements.name.value.trim(),
        location: feng_form.elements.location.value.trim(),
        ip: feng_form.elements.ip.value.trim(),
        firmware: feng_form.elements.firmware.value.trim(),
        status: feng_form.elements.status.value,
        range_max: Number(feng_form.elements.range_max.value)
      };
      feng_save_btn.disabled = true;
      feng_request('/api/admin/device/' + feng_device.id, {
        method: 'PUT',
        body: feng_payload
      })
        .then(function () {
          feng_toast('设备参数已更新', 'success');
          feng_close_modal();
          feng_load();
        })
        .catch(function (feng_err) {
          console.error('[feng_devices] 保存失败：', feng_err);
          feng_save_btn.disabled = false;
          feng_toast(feng_err.message || '保存失败', 'error');
        });
    });
  }

  if (feng_grid) {
    feng_grid.addEventListener('click', function (feng_event) {
      var feng_btn = feng_event.target.closest('[data-feng-edit]');
      if (!feng_btn) {
        return;
      }
      var feng_id = parseInt(feng_btn.getAttribute('data-feng-edit'), 10);
      var feng_device = feng_device_cache.find(function (feng_item) {
        return feng_item.id === feng_id;
      });
      if (feng_device) {
        feng_open_modal(feng_device);
      }
    });
  }

  document.addEventListener('keydown', function (feng_event) {
    if (feng_event.key === 'Escape') {
      feng_close_modal();
    }
  });

  feng_load();
})();
