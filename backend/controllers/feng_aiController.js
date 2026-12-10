/**
 * 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型能力控制器，根据检测记录调用 LLM 生成智能检测分析与处置建议
 */
const feng_pool = require('../config/feng_db');
const { feng_ok, feng_fail } = require('../utils/feng_response');

const feng_result_labels = {
  normal: '正常',
  speeding: '超速',
  oversize: '车型超限',
  abnormal: '数据异常'
};

// 拼接发送给大模型的检测信息
function feng_build_prompt(feng_record, feng_device, feng_alerts) {
  const feng_alert_text = feng_alerts.length > 0
    ? feng_alerts.map(function (feng_alert) {
        return feng_alert.type + '（' + feng_alert.level + '）：' + (feng_alert.content || '');
      }).join('；')
    : '无关联告警';

  return '你是一名智能交通与雷达检测领域的工程师，请根据以下车辆检测数据输出中文分析。\n' +
    '车牌号：' + feng_record.plate_no + '\n' +
    '车型：' + (feng_record.vehicle_type || '未知') + '，车道：' + (feng_record.lane || '未知') + '\n' +
    '检测时间：' + feng_record.detect_time + '\n' +
    '雷达设备：' + ((feng_device && feng_device.name) || '未知') +
    '（' + ((feng_device && feng_device.location) || '未知位置') + '）\n' +
    '车速：' + feng_record.speed + ' km/h，距离：' + feng_record.distance + ' m，' +
    '角度：' + feng_record.angle + '°，置信度：' + feng_record.confidence + '%\n' +
    '检测结果：' + (feng_result_labels[feng_record.result] || feng_record.result) + '\n' +
    '关联告警：' + feng_alert_text + '\n\n' +
    '请严格按以下三点输出，总字数 180-280 字，不要使用 Markdown 标记：\n' +
    '1. 检测结论：说明本次检测是否正常及主要依据；\n' +
    '2. 风险分析：指出可能的风险点（结合车速、距离、角度、置信度）；\n' +
    '3. 处置建议：给出 1-3 条可执行的建议。';
}

async function feng_ai_analyze(req, res) {
  const feng_body = req.body || {};
  const feng_record_id = parseInt(feng_body.record_id, 10);
  if (!Number.isInteger(feng_record_id) || feng_record_id <= 0) {
    feng_fail(res, 400, 'record_id 参数错误');
    return;
  }

  const feng_api_key = process.env.SILICONFLOW_API_KEY;
  if (!feng_api_key) {
    feng_fail(res, 1, '未配置大模型 API Key，请在 backend/.env 中设置 SILICONFLOW_API_KEY');
    return;
  }

  const [feng_record_rows] = await feng_pool.query(
    "SELECT r.id, r.plate_no, r.vehicle_type, r.lane, r.speed, r.distance, r.angle, r.confidence, " +
      "r.result, DATE_FORMAT(r.detect_time, '%Y-%m-%d %H:%i:%s') AS detect_time " +
      'FROM feng_detection_records r WHERE r.id = ? LIMIT 1',
    [feng_record_id]
  );
  if (feng_record_rows.length === 0) {
    feng_fail(res, 1, '检测记录不存在');
    return;
  }

  const [feng_device_rows] = await feng_pool.query(
    'SELECT id, name, location FROM feng_radar_devices WHERE id = ' +
      '(SELECT device_id FROM feng_detection_records WHERE id = ?) LIMIT 1',
    [feng_record_id]
  );
  const [feng_alert_rows] = await feng_pool.query(
    "SELECT level, type, content FROM feng_alerts WHERE record_id = ? ORDER BY created_at DESC LIMIT 5",
    [feng_record_id]
  );

  const feng_record = feng_record_rows[0];
  const feng_prompt = feng_build_prompt(
    feng_record,
    feng_device_rows[0] || null,
    feng_alert_rows
  );

  const feng_base_url = String(process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1')
    .replace(/\/+$/, '');
  const feng_api_url = /\/chat\/completions$/.test(feng_base_url)
    ? feng_base_url
    : feng_base_url + '/chat/completions';
  const feng_model = process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

  const feng_controller = new AbortController();
  const feng_timer = setTimeout(function () {
    feng_controller.abort();
  }, 45000);

  try {
    const feng_response = await fetch(feng_api_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + feng_api_key
      },
      body: JSON.stringify({
        model: feng_model,
        messages: [
          { role: 'system', content: '你是专业的雷达车辆检测分析助手，回答准确、简洁、可执行。' },
          { role: 'user', content: feng_prompt }
        ],
        temperature: 0.4,
        max_tokens: 700
      }),
      signal: feng_controller.signal
    });

    const feng_payload = await feng_response.json().catch(function () {
      return {};
    });
    if (!feng_response.ok) {
      const feng_message = (feng_payload.error && feng_payload.error.message) ||
        ('大模型接口返回 HTTP ' + feng_response.status);
      console.error('[feng_ai] 大模型调用失败：', feng_message);
      feng_fail(res, 1, '大模型调用失败：' + feng_message);
      return;
    }

    const feng_analysis = feng_payload.choices && feng_payload.choices[0] &&
      feng_payload.choices[0].message && feng_payload.choices[0].message.content
      ? String(feng_payload.choices[0].message.content).trim()
      : '';
    if (!feng_analysis) {
      feng_fail(res, 1, '大模型未返回有效内容');
      return;
    }

    feng_ok(res, {
      record_id: feng_record_id,
      plate_no: feng_record.plate_no,
      model: feng_model,
      analysis: feng_analysis
    }, '分析完成');
  } catch (feng_err) {
    const feng_reason = feng_err.name === 'AbortError' ? '请求超时（45 秒）' : feng_err.message;
    console.error('[feng_ai] 调用异常：', feng_reason);
    feng_fail(res, 1, '大模型调用异常：' + feng_reason);
  } finally {
    clearTimeout(feng_timer);
  }
}

module.exports = { feng_ai_analyze };
