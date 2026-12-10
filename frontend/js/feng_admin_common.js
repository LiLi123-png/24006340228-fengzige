/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台公共脚本（登录校验、侧边导航、顶栏、弹窗）
 */
(function () {
  'use strict';

  var FENG_ADMIN_ICONS = {
    dashboard: '<i class="iconfont icon-shujutongji"></i>',
    devices: '<i class="iconfont icon-icon"></i>',
    records: '<i class="iconfont icon-bijijilu"></i>',
    alerts: '<i class="iconfont icon-gaojing"></i>',
    monitor: '<i class="iconfont icon-shouye"></i>'
  };

  var FENG_ADMIN_NAV = [
    { key: 'dashboard', label: '数据仪表盘', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'devices', label: '设备管理', href: 'device.html', icon: 'devices' },
    { key: 'records', label: '检测记录', href: 'record.html', icon: 'records' },
    { key: 'alerts', label: '告警管理', href: 'alert.html', icon: 'alerts' },
    { key: 'monitor', label: '前台监控', href: '../index.html', icon: 'monitor' }
  ];

  function feng_admin_get_user() {
    return window.feng_get_user ? window.feng_get_user() : null;
  }

  // 后台登录校验：非管理员一律跳转后台登录页
  function feng_admin_guard() {
    var feng_user = feng_admin_get_user();
    var feng_token = window.feng_get_token ? window.feng_get_token() : '';
    if (!feng_token || !feng_user || feng_user.role !== 'admin') {
      window.location.href = 'login.html';
      return null;
    }
    return feng_user;
  }

  function feng_admin_render_sidebar(feng_active) {
    var feng_sidebar = document.getElementById('feng_admin_sidebar');
    if (!feng_sidebar) {
      return;
    }

    feng_sidebar.className = 'feng_admin_sidebar';
    feng_sidebar.innerHTML =
      '<a class="feng_admin_brand" href="dashboard.html">' +
      '<span class="feng_admin_brand_mark">R</span>' +
      '<span class="feng_admin_brand_text"><strong>雷达检测后台</strong>' +
      '<small>RADAR ADMIN</small></span></a>' +
      '<nav class="feng_admin_nav" aria-label="后台导航">' +
      FENG_ADMIN_NAV.map(function (feng_item) {
        return '<a class="feng_admin_nav_item' + (feng_item.key === feng_active ? ' is_active' : '') +
          '" href="' + feng_item.href + '">' + FENG_ADMIN_ICONS[feng_item.icon] +
          '<span>' + feng_item.label + '</span></a>';
      }).join('') +
      '</nav>' +
      '<div class="feng_admin_sidebar_foot">智 能 雷 达 汽 车 检 测 平 台<br>姓名：冯子格 · 24006340228</div>';
  }

  function feng_admin_render_topbar(feng_user, feng_title) {
    var feng_topbar = document.getElementById('feng_admin_topbar');
    if (!feng_topbar) {
      return;
    }

    var feng_name = String(feng_user.nickname || feng_user.username || '管理员');
    feng_topbar.className = 'feng_admin_topbar';
    feng_topbar.innerHTML =
      '<h2>' + (window.feng_escape_html ? feng_escape_html(feng_title) : feng_title) + '</h2>' +
      '<span class="feng_admin_topbar_spacer"></span>' +
      '<div class="feng_admin_user"><span class="feng_admin_avatar">' +
      (window.feng_escape_html ? feng_escape_html(feng_name.slice(0, 1)) : feng_name.slice(0, 1)) +
      '</span><span>' + (window.feng_escape_html ? feng_escape_html(feng_name) : feng_name) +
      ' · 管理员</span></div>' +
      '<button class="feng_btn feng_btn_sm feng_btn_danger" type="button" id="feng_admin_logout">' +
      '<i class="iconfont icon-tuichudenglu"></i>退出</button>';

    var feng_logout = document.getElementById('feng_admin_logout');
    if (feng_logout) {
      feng_logout.addEventListener('click', function () {
        if (window.confirm('确定退出后台登录吗？')) {
          window.feng_clear_token();
          window.location.href = 'login.html';
        }
      });
    }
  }

  // 页面初始化：校验登录 + 渲染框架
  function feng_admin_init(feng_active, feng_title) {
    var feng_user = feng_admin_guard();
    if (!feng_user) {
      return null;
    }
    feng_admin_render_sidebar(feng_active);
    feng_admin_render_topbar(feng_user, feng_title);
    return feng_user;
  }

  // 弹窗：bodyHtml 为表单内容，onSave 返回 Promise
  function feng_admin_open_modal(feng_options) {
    var feng_opts = feng_options || {};
    var feng_exist = document.getElementById('feng_admin_modal_mask');
    if (feng_exist) {
      feng_exist.remove();
    }

    var feng_mask = document.createElement('div');
    feng_mask.id = 'feng_admin_modal_mask';
    feng_mask.className = 'feng_admin_modal_mask';
    feng_mask.innerHTML =
      '<div class="feng_admin_modal" role="dialog" aria-modal="true">' +
      '<div class="feng_admin_modal_head"><h3>' + feng_escape_html(feng_opts.title || '编辑') + '</h3>' +
      '<button class="feng_admin_modal_close" type="button" data-feng-modal-close aria-label="关闭">×</button></div>' +
      '<form class="feng_admin_modal_body" id="feng_admin_modal_form">' + (feng_opts.bodyHtml || '') + '</form>' +
      '<div class="feng_admin_modal_foot">' +
      '<button class="feng_btn feng_btn_ghost" type="button" data-feng-modal-close>取消</button>' +
      '<button class="feng_btn feng_btn_primary" type="button" id="feng_admin_modal_save">' +
      '<i class="iconfont icon-baocun"></i> ' + feng_escape_html(feng_opts.saveText || '保存') +
      '</button></div></div>';

    document.body.appendChild(feng_mask);
    document.body.classList.add('feng_admin_modal_open');

    function feng_close() {
      feng_mask.remove();
      document.body.classList.remove('feng_admin_modal_open');
    }

    feng_mask.addEventListener('click', function (feng_event) {
      if (feng_event.target === feng_mask || feng_event.target.hasAttribute('data-feng-modal-close')) {
        feng_close();
      }
    });

    var feng_save_btn = document.getElementById('feng_admin_modal_save');
    if (feng_save_btn) {
      feng_save_btn.addEventListener('click', function () {
        var feng_form = document.getElementById('feng_admin_modal_form');
        if (feng_form && !feng_form.checkValidity()) {
          feng_form.reportValidity();
          return;
        }
        if (typeof feng_opts.onSave !== 'function') {
          feng_close();
          return;
        }
        feng_save_btn.disabled = true;
        feng_save_btn.textContent = '保存中…';
        Promise.resolve(feng_opts.onSave(feng_form))
          .then(function () {
            feng_close();
          })
          .catch(function (feng_err) {
            console.error('[feng_admin_modal] 保存失败：', feng_err);
            feng_toast(feng_err.message || '保存失败', 'error');
            feng_save_btn.disabled = false;
            feng_save_btn.innerHTML = '<i class="iconfont icon-baocun"></i> ' +
              feng_escape_html(feng_opts.saveText || '保存');
          });
      });
    }

    document.addEventListener('keydown', function feng_esc(feng_event) {
      if (feng_event.key === 'Escape') {
        feng_close();
        document.removeEventListener('keydown', feng_esc);
      }
    });
  }

  window.feng_admin_guard = feng_admin_guard;
  window.feng_admin_init = feng_admin_init;
  window.feng_admin_open_modal = feng_admin_open_modal;
})();
