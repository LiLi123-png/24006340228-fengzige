/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台公共脚本（请求封装、登录态、轻提示、格式化、分页、底部导航）
 */
(function () {
  'use strict';

  var feng_TOKEN_KEY = 'feng_token';
  var feng_USER_KEY = 'feng_user';

  /* ---------------- 登录态 ---------------- */
  function feng_get_token() {
    try {
      return localStorage.getItem(feng_TOKEN_KEY) || '';
    } catch (feng_err) {
      console.error('读取 token 失败：', feng_err);
      return '';
    }
  }

  function feng_set_token(feng_token) {
    try {
      if (feng_token) {
        localStorage.setItem(feng_TOKEN_KEY, feng_token);
      } else {
        localStorage.removeItem(feng_TOKEN_KEY);
      }
    } catch (feng_err) {
      console.error('写入 token 失败：', feng_err);
    }
  }

  function feng_get_user() {
    try {
      var feng_raw = localStorage.getItem(feng_USER_KEY);
      return feng_raw ? JSON.parse(feng_raw) : null;
    } catch (feng_err) {
      console.error('读取用户信息失败：', feng_err);
      return null;
    }
  }

  function feng_set_user(feng_user) {
    try {
      if (feng_user) {
        localStorage.setItem(feng_USER_KEY, JSON.stringify(feng_user));
      } else {
        localStorage.removeItem(feng_USER_KEY);
      }
    } catch (feng_err) {
      console.error('写入用户信息失败：', feng_err);
    }
  }

  function feng_clear_token() {
    try {
      localStorage.removeItem(feng_TOKEN_KEY);
      localStorage.removeItem(feng_USER_KEY);
    } catch (feng_err) {
      console.error('清除 token 失败：', feng_err);
    }
  }

  /* ---------------- 请求封装 ---------------- */
  function feng_request(feng_url, feng_options) {
    var feng_opts = feng_options || {};
    var feng_headers = {};

    Object.keys(feng_opts.headers || {}).forEach(function (feng_key) {
      feng_headers[feng_key] = feng_opts.headers[feng_key];
    });

    var feng_token = feng_get_token();
    var feng_has_auth = feng_headers.Authorization || feng_headers.authorization;
    if (feng_token && !feng_has_auth) {
      feng_headers.Authorization = 'Bearer ' + feng_token;
    }

    var feng_body = feng_opts.body;
    if (feng_body && typeof feng_body !== 'string' && !(feng_body instanceof FormData)) {
      feng_headers['Content-Type'] = 'application/json';
      feng_body = JSON.stringify(feng_body);
    }

    return fetch(feng_url, {
      method: feng_opts.method || 'GET',
      headers: feng_headers,
      body: feng_body
    })
      .then(function (feng_res) {
        return feng_res.json().catch(function () {
          throw new Error('服务器返回格式异常（HTTP ' + feng_res.status + '）');
        });
      })
      .then(function (feng_json) {
        console.log('[feng_request] ' + (feng_opts.method || 'GET') + ' ' + feng_url, feng_json);

        if (feng_json && feng_json.code === 401) {
          feng_clear_token();
          var feng_is_admin = window.location.pathname.indexOf('/admin/') !== -1;
          window.location.href = feng_is_admin
            ? '/admin/login.html'
            : '/login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
          throw new Error(feng_json.msg || '登录已过期，请重新登录');
        }

        if (!feng_json || feng_json.code !== 0) {
          throw new Error((feng_json && feng_json.msg) || '请求失败');
        }

        return feng_json.data;
      });
  }

  /* ---------------- 轻提示 ---------------- */
  var feng_toast_timer = null;

  function feng_toast(feng_msg, feng_type) {
    var feng_el = document.getElementById('feng_toast');
    if (!feng_el) {
      feng_el = document.createElement('div');
      feng_el.id = 'feng_toast';
      feng_el.className = 'feng_toast';
      feng_el.setAttribute('role', 'status');
      document.body.appendChild(feng_el);
    }

    feng_el.className = 'feng_toast' + (feng_type ? ' is_' + feng_type : '');
    feng_el.textContent = feng_msg;
    void feng_el.offsetWidth;
    feng_el.classList.add('is_show');

    clearTimeout(feng_toast_timer);
    feng_toast_timer = setTimeout(function () {
      feng_el.classList.remove('is_show');
    }, 2200);
  }

  /* ---------------- 工具方法 ---------------- */
  function feng_escape_html(feng_str) {
    return String(feng_str == null ? '' : feng_str).replace(/[&<>"']/g, function (feng_char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[feng_char];
    });
  }

  // 兼容 "2026-12-07 15:21:33" 与 ISO 时间，统一输出 yyyy-mm-dd HH:mm(:ss)
  function feng_format_date(feng_input, feng_with_seconds) {
    if (!feng_input) {
      return '';
    }
    var feng_text = String(feng_input);
    var feng_match = feng_text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (feng_match) {
      var feng_base = feng_match[1] + '-' + feng_match[2] + '-' + feng_match[3] +
        ' ' + feng_match[4] + ':' + feng_match[5];
      return feng_with_seconds && feng_match[6] ? feng_base + ':' + feng_match[6] : feng_base;
    }
    var feng_date = new Date(feng_text);
    if (isNaN(feng_date.getTime())) {
      return feng_text;
    }
    var feng_pad = function (feng_num) {
      return feng_num < 10 ? '0' + feng_num : String(feng_num);
    };
    var feng_result = feng_date.getFullYear() + '-' + feng_pad(feng_date.getMonth() + 1) + '-' +
      feng_pad(feng_date.getDate()) + ' ' + feng_pad(feng_date.getHours()) + ':' +
      feng_pad(feng_date.getMinutes());
    return feng_with_seconds ? feng_result + ':' + feng_pad(feng_date.getSeconds()) : feng_result;
  }

  function feng_get_param(feng_name) {
    var feng_search = window.location.search.replace(/^\?/, '');
    if (!feng_search) {
      return '';
    }
    var feng_parts = feng_search.split('&');
    for (var feng_i = 0; feng_i < feng_parts.length; feng_i += 1) {
      var feng_pair = feng_parts[feng_i].split('=');
      if (decodeURIComponent(feng_pair[0]) === feng_name) {
        return decodeURIComponent((feng_pair[1] || '').replace(/\+/g, ' '));
      }
    }
    return '';
  }

  // 生成 result / status / level 对应的徽标 class
  function feng_badge_html(feng_text, feng_key) {
    return '<span class="feng_badge feng_badge_' + feng_escape_html(feng_key) + '">' +
      feng_escape_html(feng_text) + '</span>';
  }

  /* ---------------- 分页器 ---------------- */
  function feng_render_pager(feng_container, feng_total, feng_page, feng_size, feng_on_change) {
    var feng_wrap = typeof feng_container === 'string'
      ? document.querySelector(feng_container)
      : feng_container;
    if (!feng_wrap) {
      return;
    }

    var feng_total_num = Number(feng_total) || 0;
    var feng_size_num = Number(feng_size) || 10;
    var feng_pages = Math.max(1, Math.ceil(feng_total_num / feng_size_num));
    var feng_current = Math.min(Math.max(1, Number(feng_page) || 1), feng_pages);
    var feng_start = Math.max(1, feng_current - 2);
    var feng_end = Math.min(feng_pages, feng_start + 4);
    feng_start = Math.max(1, feng_end - 4);

    var feng_html = '<span class="feng_pager_info">共 ' + feng_total_num + ' 条 · 第 ' +
      feng_current + ' / ' + feng_pages + ' 页</span><div class="feng_pager_btns">' +
      '<button type="button" class="feng_pager_btn" data-feng-page="' + (feng_current - 1) + '"' +
      (feng_current <= 1 ? ' disabled' : '') +
      '><i class="iconfont icon-fanhui"></i>上一页</button>';

    for (var feng_i = feng_start; feng_i <= feng_end; feng_i += 1) {
      feng_html += '<button type="button" class="feng_pager_btn' +
        (feng_i === feng_current ? ' is_active' : '') + '" data-feng-page="' + feng_i + '">' +
        feng_i + '</button>';
    }

    feng_html += '<button type="button" class="feng_pager_btn" data-feng-page="' + (feng_current + 1) + '"' +
      (feng_current >= feng_pages ? ' disabled' : '') +
      '>下一页<i class="iconfont icon-youjiantou"></i></button></div>';

    feng_wrap.className = 'feng_pager';
    feng_wrap.innerHTML = feng_html;

    var feng_btns = feng_wrap.querySelectorAll('[data-feng-page]');
    for (var feng_j = 0; feng_j < feng_btns.length; feng_j += 1) {
      feng_btns[feng_j].addEventListener('click', function () {
        if (this.disabled) {
          return;
        }
        var feng_target = parseInt(this.getAttribute('data-feng-page'), 10);
        if (!feng_target || feng_target === feng_current) {
          return;
        }
        if (typeof feng_on_change === 'function') {
          feng_on_change(feng_target);
        }
      });
    }
  }

  /* ---------------- 底部导航 ---------------- */
  var FENG_NAV_ICONS = {
    monitor: '<i class="iconfont icon-jiankong"></i>',
    records: '<i class="iconfont icon-bijijilu"></i>',
    devices: '<i class="iconfont icon-icon"></i>',
    alerts: '<i class="iconfont icon-gaojing"></i>',
    user: '<i class="iconfont icon-wode"></i>'
  };

  var FENG_NAV_ITEMS = [
    { key: 'index', label: '监控', href: 'index.html', icon: 'monitor' },
    { key: 'records', label: '记录', href: 'records.html', icon: 'records' },
    { key: 'devices', label: '设备', href: 'devices.html', icon: 'devices' },
    { key: 'alerts', label: '告警', href: 'alerts.html', icon: 'alerts' },
    { key: 'profile', label: '我的', href: 'profile.html', icon: 'user' }
  ];

  function feng_init_bottom_nav(feng_active) {
    var feng_nav = document.getElementById('feng_bottom_nav');
    if (!feng_nav) {
      feng_nav = document.createElement('nav');
      feng_nav.id = 'feng_bottom_nav';
      document.body.appendChild(feng_nav);
    }

    feng_nav.className = 'feng_bottom_nav';
    feng_nav.setAttribute('aria-label', '底部导航');
    feng_nav.innerHTML = FENG_NAV_ITEMS.map(function (feng_item) {
      var feng_is_active = feng_item.key === feng_active;
      return '<a class="feng_bottom_nav_item' + (feng_is_active ? ' is_active' : '') + '" href="' +
        feng_item.href + '"' + (feng_is_active ? ' aria-current="page"' : '') + '>' +
        '<span class="feng_bottom_nav_icon">' + FENG_NAV_ICONS[feng_item.icon] + '</span>' +
        '<span class="feng_bottom_nav_label">' + feng_item.label + '</span></a>';
    }).join('');
  }

  /* ---------------- 顶栏 ---------------- */
  function feng_init_topbar() {
    var feng_clock = document.getElementById('feng_clock');
    if (!feng_clock) {
      return;
    }
    var feng_update = function () {
      var feng_now = new Date();
      var feng_pad = function (feng_num) {
        return feng_num < 10 ? '0' + feng_num : String(feng_num);
      };
      feng_clock.innerHTML = '<i class="iconfont icon-shizhong"></i><b>' +
        feng_pad(feng_now.getHours()) + ':' +
        feng_pad(feng_now.getMinutes()) + ':' + feng_pad(feng_now.getSeconds()) + '</b> ' +
        feng_now.getFullYear() + '-' + feng_pad(feng_now.getMonth() + 1) + '-' +
        feng_pad(feng_now.getDate());
    };
    feng_update();
    setInterval(feng_update, 1000);
  }

  window.feng_request = feng_request;
  window.feng_get_token = feng_get_token;
  window.feng_set_token = feng_set_token;
  window.feng_get_user = feng_get_user;
  window.feng_set_user = feng_set_user;
  window.feng_clear_token = feng_clear_token;
  window.feng_toast = feng_toast;
  window.feng_escape_html = feng_escape_html;
  window.feng_format_date = feng_format_date;
  window.feng_get_param = feng_get_param;
  window.feng_badge_html = feng_badge_html;
  window.feng_render_pager = feng_render_pager;
  window.feng_init_bottom_nav = feng_init_bottom_nav;
  window.feng_init_topbar = feng_init_topbar;
})();
