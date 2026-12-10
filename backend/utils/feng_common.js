/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：业务控制器共用的小工具（分页、LIKE 转义、数值区间限制）
 */

// 解析分页参数，page 从 1 开始，size 限制 1-100
function feng_parse_page(feng_query) {
  let feng_page = parseInt(feng_query.page, 10);
  let feng_size = parseInt(feng_query.size, 10);
  if (!Number.isInteger(feng_page) || feng_page < 1) {
    feng_page = 1;
  }
  if (!Number.isInteger(feng_size) || feng_size < 1) {
    feng_size = 10;
  }
  if (feng_size > 100) {
    feng_size = 100;
  }
  return { page: feng_page, size: feng_size, offset: (feng_page - 1) * feng_size };
}

// 转义 LIKE 通配符，避免用户输入 % 或 _ 影响匹配
function feng_escape_like(feng_kw) {
  return String(feng_kw).replace(/[\\%_]/g, function (feng_char) {
    return '\\' + feng_char;
  });
}

// 将数字限制在指定区间内，非法值返回默认值
function feng_clamp_number(feng_value, feng_min, feng_max, feng_default) {
  const feng_num = Number(feng_value);
  if (!Number.isFinite(feng_num)) {
    return feng_default;
  }
  return Math.min(feng_max, Math.max(feng_min, feng_num));
}

module.exports = {
  feng_parse_page,
  feng_escape_like,
  feng_clamp_number
};
