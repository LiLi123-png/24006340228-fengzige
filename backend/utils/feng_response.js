/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一响应工具，所有接口返回 { code, msg, data }
 */

// 成功响应：code 固定为 0
function feng_ok(res, data, msg) {
  res.json({
    code: 0,
    msg: msg || '操作成功',
    data: data === undefined ? null : data
  });
}

// 失败响应：code 非 0，如 1 业务失败、400 参数错误、401 未登录、403 无权限
function feng_fail(res, code, msg, data) {
  res.json({
    code: code,
    msg: msg || '操作失败',
    data: data === undefined ? null : data
  });
}

// 异步控制器包装：捕获 Promise 异常并交给全局错误处理中间件
function feng_handle(feng_handler) {
  return function (req, res, next) {
    Promise.resolve(feng_handler(req, res, next)).catch(next);
  };
}

module.exports = { feng_ok, feng_fail, feng_handle };
