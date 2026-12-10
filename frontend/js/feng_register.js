/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页脚本（校验后注册并自动登录）
 */
(function () {
  'use strict';

  var feng_form = document.getElementById('feng_register_form');
  var feng_submit = document.getElementById('feng_register_submit');

  if (!feng_form) {
    return;
  }

  feng_form.addEventListener('submit', function (feng_event) {
    feng_event.preventDefault();
    var feng_username = feng_form.elements.username.value.trim();
    var feng_nickname = feng_form.elements.nickname.value.trim();
    var feng_password = feng_form.elements.password.value;
    var feng_confirm = feng_form.elements.confirm.value;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(feng_username)) {
      feng_toast('用户名需为 3-20 位字母、数字或下划线', 'error');
      return;
    }
    if (feng_password.length < 6) {
      feng_toast('密码至少 6 位', 'error');
      return;
    }
    if (feng_password !== feng_confirm) {
      feng_toast('两次输入的密码不一致', 'error');
      return;
    }

    feng_submit.disabled = true;
    feng_submit.textContent = '注册中…';

    feng_request('/api/user/register', {
      method: 'POST',
      body: { username: feng_username, password: feng_password, nickname: feng_nickname }
    })
      .then(function () {
        return feng_request('/api/user/login', {
          method: 'POST',
          body: { username: feng_username, password: feng_password }
        });
      })
      .then(function (feng_data) {
        feng_set_token(feng_data.token);
        feng_set_user(feng_data.user);
        feng_toast('注册成功，正在进入平台', 'success');
        window.location.href = 'index.html';
      })
      .catch(function (feng_err) {
        console.error('[feng_register] 注册失败：', feng_err);
        feng_toast(feng_err.message || '注册失败', 'error');
        feng_submit.disabled = false;
        feng_submit.textContent = '注册并登录';
      });
  });
})();
