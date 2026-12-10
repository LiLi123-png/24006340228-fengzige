/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页脚本
 */
(function () {
  'use strict';

  var feng_form = document.getElementById('feng_login_form');
  var feng_submit = document.getElementById('feng_login_submit');

  if (!feng_form) {
    return;
  }

  feng_form.addEventListener('submit', function (feng_event) {
    feng_event.preventDefault();
    var feng_username = feng_form.elements.username.value.trim();
    var feng_password = feng_form.elements.password.value;

    if (!feng_username || !feng_password) {
      feng_toast('请输入用户名和密码', 'error');
      return;
    }

    feng_submit.disabled = true;
    feng_submit.textContent = '登录中…';

    feng_request('/api/user/login', {
      method: 'POST',
      body: { username: feng_username, password: feng_password }
    })
      .then(function (feng_data) {
        feng_set_token(feng_data.token);
        feng_set_user(feng_data.user);
        feng_toast('登录成功', 'success');
        var feng_redirect = feng_get_param('redirect');
        window.location.href = feng_redirect || 'index.html';
      })
      .catch(function (feng_err) {
        console.error('[feng_login] 登录失败：', feng_err);
        feng_toast(feng_err.message || '登录失败', 'error');
        feng_submit.disabled = false;
        feng_submit.textContent = '登录';
      });
  });
})();
