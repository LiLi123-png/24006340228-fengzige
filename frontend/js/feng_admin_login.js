/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台登录脚本（校验管理员角色）
 */
(function () {
  'use strict';

  var feng_existing = feng_get_user();
  if (feng_existing && feng_existing.role === 'admin' && feng_get_token()) {
    window.location.href = 'dashboard.html';
    return;
  }

  var feng_form = document.getElementById('feng_admin_login_form');
  var feng_submit = document.getElementById('feng_admin_login_submit');

  if (!feng_form) {
    return;
  }

  feng_form.addEventListener('submit', function (feng_event) {
    feng_event.preventDefault();
    var feng_username = feng_form.elements.username.value.trim();
    var feng_password = feng_form.elements.password.value;

    if (!feng_username || !feng_password) {
      feng_toast('请输入管理员账号和密码', 'error');
      return;
    }

    feng_submit.disabled = true;
    feng_submit.textContent = '登录中…';

    feng_request('/api/user/login', {
      method: 'POST',
      body: { username: feng_username, password: feng_password }
    })
      .then(function (feng_data) {
        if (!feng_data.user || feng_data.user.role !== 'admin') {
          throw new Error('该账号不是管理员，无法进入后台');
        }
        feng_set_token(feng_data.token);
        feng_set_user(feng_data.user);
        feng_toast('登录成功', 'success');
        window.location.href = 'dashboard.html';
      })
      .catch(function (feng_err) {
        console.error('[feng_admin_login] 登录失败：', feng_err);
        feng_toast(feng_err.message || '登录失败', 'error');
        feng_submit.disabled = false;
        feng_submit.textContent = '进入后台';
      });
  });
})();
