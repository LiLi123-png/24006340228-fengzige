/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：我的页面脚本（账号信息、平台概览、管理员入口、退出登录）
 */
(function () {
  'use strict';

  feng_init_bottom_nav('profile');
  feng_init_topbar();

  var feng_token = feng_get_token();
  var feng_user = feng_get_user();
  var feng_avatar_el = document.getElementById('feng_profile_avatar');
  var feng_name_el = document.getElementById('feng_profile_name');
  var feng_desc_el = document.getElementById('feng_profile_desc');
  var feng_actions_el = document.getElementById('feng_profile_actions');
  var feng_admin_link = document.getElementById('feng_profile_admin_link');

  function feng_render_guest() {
    if (feng_avatar_el) {
      feng_avatar_el.textContent = '访';
    }
    if (feng_name_el) {
      feng_name_el.textContent = '访客';
    }
    if (feng_desc_el) {
      feng_desc_el.textContent = '当前未登录，登录后可进入后台管理（管理员账号）';
    }
    if (feng_actions_el) {
      feng_actions_el.innerHTML =
        '<a class="feng_btn feng_btn_primary" href="login.html">登录</a>' +
        '<a class="feng_btn feng_btn_ghost" href="register.html">注册</a>';
    }
    if (feng_admin_link) {
      feng_admin_link.style.display = 'none';
    }
  }

  function feng_render_user(feng_profile) {
    var feng_nickname = feng_profile.nickname || feng_profile.username || '用户';
    if (feng_avatar_el) {
      feng_avatar_el.textContent = String(feng_nickname).slice(0, 1);
    }
    if (feng_name_el) {
      feng_name_el.textContent = feng_nickname;
    }
    if (feng_desc_el) {
      feng_desc_el.textContent = '账号 ' + feng_profile.username + ' · ' +
        (feng_profile.role === 'admin' ? '管理员' : '普通用户') + ' · 注册于 ' +
        feng_format_date(feng_profile.created_at);
    }
    if (feng_actions_el) {
      feng_actions_el.innerHTML =
        '<button class="feng_btn feng_btn_danger" type="button" id="feng_profile_logout">' +
        '<i class="iconfont icon-tuichudenglu"></i>退出登录</button>';
      var feng_logout = document.getElementById('feng_profile_logout');
      if (feng_logout) {
        feng_logout.addEventListener('click', function () {
          if (window.confirm('确定退出登录吗？')) {
            feng_clear_token();
            feng_toast('已退出登录', 'success');
            feng_render_guest();
            setTimeout(function () {
              window.location.reload();
            }, 500);
          }
        });
      }
    }
    if (feng_admin_link && feng_profile.role === 'admin') {
      feng_admin_link.style.display = 'flex';
    }
  }

  if (feng_token) {
    feng_request('/api/user/profile')
      .then(feng_render_user)
      .catch(function (feng_err) {
        console.error('[feng_profile] 加载用户资料失败：', feng_err);
        feng_render_guest();
      });
  } else {
    feng_render_guest();
  }

  // 平台概览
  feng_request('/api/radar/overview')
    .then(function (feng_data) {
      var feng_today = document.getElementById('feng_profile_today');
      var feng_abnormal = document.getElementById('feng_profile_abnormal');
      var feng_online = document.getElementById('feng_profile_online');
      var feng_pending = document.getElementById('feng_profile_pending');
      if (feng_today) {
        feng_today.innerHTML = feng_data.today_count + '<small>辆</small>';
      }
      if (feng_abnormal) {
        feng_abnormal.innerHTML = feng_data.today_abnormal + '<small>辆</small>';
      }
      if (feng_online) {
        feng_online.innerHTML = feng_data.online_devices + '<small>/' + feng_data.total_devices + ' 台</small>';
      }
      if (feng_pending) {
        feng_pending.innerHTML = feng_data.pending_alerts + '<small>条</small>';
      }
    })
    .catch(function (feng_err) {
      console.error('[feng_profile] 加载平台概览失败：', feng_err);
    });
})();
