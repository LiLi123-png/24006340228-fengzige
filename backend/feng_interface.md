# 接口文档（追加记录）

## GET /api/health

- HTTP 方法：GET
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "serverTime": "2026-11-30T07:58:00.000Z",
    "port": 9228,
    "database": true
  }
}
```

- 修改时间：2026-11-30 15:58

## POST /api/database/test

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "username": "root",
  "password": "062152qq"
}
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "database": "feng_fzg",
    "version": "8.0.30",
    "tableCount": 0
  }
}
```

- 失败响应（密码错误 / 库不存在等）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

- 失败响应（用户名为空）：

```json
{
  "code": 1,
  "msg": "请输入用户名",
  "data": null
}
```

- 修改时间：2026-11-30 16:21

## 2026-12-03 基础设施与业务接口（用户 / 内容 / 后台 / LLM）

统一响应格式：`{ "code": 0, "msg": "操作成功", "data": ... }`，code=0 成功、1 业务失败、400 参数错误、401 未登录或无权限、500 服务器内部错误。

### POST /api/user/register

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "username": "fzg_test",
  "password": "123456",
  "nickname": "测试用户"
}
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": { "id": 9, "username": "fzg_test", "nickname": "测试用户" }
}
```

- 失败响应：用户名格式错误 / 密码不足 6 位 / 用户名已存在，code=400 或 1
- 修改时间：2026-12-03 16:50

### POST /api/user/login

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "username": "fengzige", "password": "123456" }
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "fengzige",
      "nickname": "冯子格",
      "avatar": "/images/feng_avatar_01.jpg",
      "role": "admin"
    }
  }
}
```

- 失败响应：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`
- 修改时间：2026-12-03 16:50

### GET /api/user/profile

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <token>`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "id": 1,
    "username": "fengzige",
    "nickname": "冯子格",
    "avatar": "/images/feng_avatar_01.jpg",
    "role": "admin",
    "created_at": "2026-10-18T01:12:00.000Z"
  }
}
```

- 失败响应：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-03 16:50

### GET /api/user/favorites

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <token>`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    {
      "id": 7,
      "title": "三亚海棠湾看海指南：日出、沙滩与椰林",
      "cover_img": "/images/feng_sanya_beach.jpg",
      "summary": "住在海棠湾的五天……",
      "destination_name": "三亚",
      "tags": ["三亚", "海岛", "日出", "度假"],
      "created_at": "2026-11-30T13:05:00.000Z"
    }
  ]
}
```

- 修改时间：2026-12-03 16:50

### POST /api/user/favorite

- HTTP 方法：POST
- 请求参数：Header `Authorization: Bearer <token>`

```json
{ "travelog_id": 3 }
```

- 成功响应（重复收藏同样返回成功）：

```json
{ "code": 0, "msg": "收藏成功", "data": { "travelog_id": 3 } }
```

- 修改时间：2026-12-03 16:50

### DELETE /api/user/favorite/:travelogId

- HTTP 方法：DELETE
- 请求参数：路径参数 travelogId，例如 `/api/user/favorite/3`
- 成功响应：

```json
{ "code": 0, "msg": "已取消收藏", "data": { "travelog_id": 3 } }
```

- 修改时间：2026-12-03 16:50

### GET /api/destination/list

- HTTP 方法：GET
- 请求参数：无
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    {
      "id": 1,
      "name": "京都",
      "region": "日本关西",
      "cover_img": "/images/feng_kyoto_maple.jpg",
      "description": "千年古都，寺庙与老街交错……",
      "travelogue_count": 3
    }
  ]
}
```

- 修改时间：2026-12-03 16:50

### GET /api/travelog/list

- HTTP 方法：GET
- 请求参数：`page=1&size=10&destination_id=1&tag=赏枫`（destination_id、tag 可选）
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "total": 24,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 1,
        "title": "京都赏枫｜在岚山与东福寺遇见最浓的秋色",
        "summary": "从关西机场到岚山竹林……",
        "cover_img": "/images/feng_kyoto_maple.jpg",
        "destination_id": 1,
        "destination_name": "京都",
        "tags": ["京都", "赏枫", "关西", "秋日"],
        "author_id": 1,
        "author_name": "冯子格",
        "views": 2680,
        "likes": 342,
        "created_at": "2026-12-02T12:15:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### GET /api/travelog/detail

- HTTP 方法：GET
- 请求参数：`id=1`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "id": 1,
    "title": "京都赏枫｜在岚山与东福寺遇见最浓的秋色",
    "summary": "从关西机场到岚山竹林……",
    "content": "Day1 抵达京都……",
    "cover_img": "/images/feng_kyoto_maple.jpg",
    "destination_id": 1,
    "destination": { "id": 1, "name": "京都", "region": "日本关西" },
    "tags": ["京都", "赏枫", "关西", "秋日"],
    "author_id": 1,
    "author": { "id": 1, "nickname": "冯子格", "avatar": "/images/feng_avatar_01.jpg" },
    "views": 2681,
    "likes": 342,
    "created_at": "2026-12-02T12:15:00.000Z"
  }
}
```

- 说明：每次请求把 views +1，返回值为自增后的浏览量
- 修改时间：2026-12-03 16:50

### GET /api/travelog/search

- HTTP 方法：GET
- 请求参数：`kw=京都&page=1&size=10`，匹配 title / summary / tags / content
- 成功响应：结构同 GET /api/travelog/list
- 修改时间：2026-12-03 16:50

### GET /api/travelog/tags

- HTTP 方法：GET
- 请求参数：无
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    { "tag": "攻略", "count": 4 },
    { "tag": "京都", "count": 3 }
  ]
}
```

- 修改时间：2026-12-03 16:50

### GET /api/admin/travelog

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <管理员token>`；`kw=&page=1&size=10`
- 成功响应：结构同 GET /api/travelog/list
- 修改时间：2026-12-03 16:50

### POST /api/admin/travelog

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "title": "测试游记｜接口联调专用",
  "summary": "用于验证后台新增接口",
  "content": "这是一条用于接口联调的测试游记正文。",
  "cover_img": "/images/feng_test.jpg",
  "destination_id": 1,
  "tags": "测试,联调",
  "author_id": 1,
  "views": 0,
  "likes": 0
}
```

- 成功响应：`{ "code": 0, "msg": "新增成功", "data": { "id": 25 } }`
- 说明：新增后自动同步 feng_destinations.travelogue_count
- 修改时间：2026-12-03 16:50

### PUT /api/admin/travelog/:id

- HTTP 方法：PUT
- 请求参数：路径参数 id；JSON 字段同上，可只传需要修改的字段

```json
{ "title": "测试游记｜已编辑", "summary": "编辑后的摘要", "destination_id": 2, "tags": "测试,编辑" }
```

- 成功响应：`{ "code": 0, "msg": "修改成功", "data": { "id": 25 } }`
- 说明：修改后同步原目的地与新目的地的游记数量
- 修改时间：2026-12-03 16:50

### DELETE /api/admin/travelog/:id

- HTTP 方法：DELETE
- 请求参数：路径参数 id
- 成功响应：`{ "code": 0, "msg": "删除成功", "data": { "id": 25 } }`
- 说明：同时清除该游记的收藏记录并同步目的地游记数量
- 修改时间：2026-12-03 16:50

### GET /api/admin/destination

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <管理员token>`；`kw=&page=1&size=10`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 8,
        "name": "厦门",
        "region": "福建",
        "cover_img": "/images/feng_xiamen_island.jpg",
        "description": "海岛城市，环岛路、鼓浪屿和老街小吃……",
        "travelogue_count": 3,
        "created_at": "2026-10-25T02:35:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### POST /api/admin/destination

- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "name": "测试目的地",
  "region": "测试地区",
  "cover_img": "/images/feng_test.jpg",
  "description": "接口联调测试目的地"
}
```

- 成功响应：`{ "code": 0, "msg": "新增成功", "data": { "id": 9 } }`
- 修改时间：2026-12-03 16:50

### PUT /api/admin/destination/:id

- HTTP 方法：PUT
- 请求参数：路径参数 id；JSON 字段 name / region / cover_img / description 可部分传入

```json
{ "name": "测试目的地改", "description": "已修改" }
```

- 成功响应：`{ "code": 0, "msg": "修改成功", "data": { "id": 9 } }`
- 修改时间：2026-12-03 16:50

### DELETE /api/admin/destination/:id

- HTTP 方法：DELETE
- 请求参数：路径参数 id
- 成功响应：`{ "code": 0, "msg": "删除成功", "data": { "id": 9 } }`
- 修改时间：2026-12-03 16:50

### GET /api/admin/user

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <管理员token>`；`kw=&page=1&size=10`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 1,
        "username": "fengzige",
        "nickname": "冯子格",
        "avatar": "/images/feng_avatar_01.jpg",
        "role": "admin",
        "status": 1,
        "created_at": "2026-10-18T01:12:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### PUT /api/admin/user/:id/status

- HTTP 方法：PUT
- 请求参数：路径参数 id；JSON `{ "status": 0 }`（0 禁用、1 启用），不允许修改自己的状态
- 成功响应：`{ "code": 0, "msg": "已禁用", "data": { "id": 9, "status": 0 } }`
- 修改时间：2026-12-03 16:50

### GET /api/admin/stat/overview

- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <管理员token>`
- 成功响应：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "kpi": { "travelogCount": 24, "destinationCount": 8, "userCount": 8, "favoriteCount": 12 },
    "destination_dist": [
      { "name": "京都", "value": 3 },
      { "name": "成都", "value": 3 }
    ],
    "recent_7d": [
      { "date": "2026-11-27", "count": 1 },
      { "date": "2026-11-28", "count": 2 },
      { "date": "2026-11-29", "count": 2 },
      { "date": "2026-11-30", "count": 2 },
      { "date": "2026-12-01", "count": 1 },
      { "date": "2026-12-02", "count": 2 },
      { "date": "2026-12-03", "count": 1 }
    ]
  }
}
```

- 说明：全部为真实 SQL 聚合，最近 7 天按日补零
- 修改时间：2026-12-03 16:50

### POST /api/ai/plan

- HTTP 方法：POST
- 请求参数（JSON，公开接口无需 token）：

```json
{
  "destination": "京都",
  "days": 2,
  "budget": "中",
  "tags": "赏枫,摄影",
  "season": "秋"
}
```

- 成功响应（模型返回经解析后的结构化 JSON）：

```json
{
  "code": 0,
  "msg": "行程规划生成成功",
  "data": {
    "summary": "京都两日赏枫摄影之旅……",
    "days": [
      {
        "day": 1,
        "theme": "经典红叶与古都韵律",
        "morning": "清晨前往东福寺……",
        "afternoon": "午餐后游览清水寺……",
        "evening": "晚上前往高台寺观赏夜间特别拜观……",
        "tips": "东福寺与清水寺早去人少……"
      }
    ],
    "budget_note": "中档预算，约人均1500-2500元人民币……"
  }
}
```

- 失败响应（模型返回非法内容或服务异常）：

```json
{
  "code": 1,
  "msg": "AI 返回内容无法解析为 JSON：【模型返回摘要】",
  "data": null
}
```

- 说明：超时 60 秒；请求头 Authorization 使用 .env 中的 SILICONFLOW_API_KEY，模型由 LLM_MODEL 指定
- 修改时间：2026-12-03 16:52


---

## 2026-12-07 16:05 · 智能雷达汽车检测平台接口（整体替换）

说明：原游记 / 目的地 / 收藏 / AI 行程 / 后台游记管理接口全部下线，本节接口为当前有效接口。
统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功，非 0 表示失败。
除登录、注册、公开查询接口外，需在请求头携带 `Authorization: Bearer <token>`；`/api/admin/*` 需 `role = admin`。

### 1. 服务健康检查（沿用）

- 接口路径：`/api/health`
- HTTP 方法：GET
- 请求参数：无
- 响应格式：

```json
{ "code": 0, "msg": "服务运行正常", "data": { "serverTime": "2026-12-07T08:01:38.485Z", "port": 9228, "database": true } }
```

- 修改时间：2026-12-07 16:05（数据库连通状态随雷达库变更）

### 2. 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "username": "operator_test", "password": "123456", "nickname": "测试值守" }
```

- 校验规则：用户名 3-20 位字母/数字/下划线，密码不少于 6 位，密码 bcryptjs 哈希入库
- 响应格式（成功）：

```json
{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "operator_test", "nickname": "测试值守", "role": "user" } }
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "用户名已存在", "data": null }
```

- 修改时间：2026-12-07 15:20

### 3. 用户登录

- 接口路径：`/api/user/login`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "username": "fengzige", "password": "123456" }
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "username": "fengzige", "nickname": "冯子格", "role": "admin", "avatar": "" }
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "用户名或密码错误", "data": null }
```

- 修改时间：2026-12-07 15:20

### 4. 当前用户资料

- 接口路径：`/api/user/profile`
- HTTP 方法：GET
- 请求参数：无（Header 携带 token）
- 响应格式：

```json
{ "code": 0, "msg": "操作成功", "data": { "id": 1, "username": "fengzige", "nickname": "冯子格", "role": "admin", "avatar": "", "created_at": "2026-10-18 09:12:00" } }
```

- 修改时间：2026-12-07 15:20（移除收藏数量字段）

### 5. 监控大屏概览

- 接口路径：`/api/radar/overview`
- HTTP 方法：GET
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "today_count": 15,
    "today_abnormal": 5,
    "avg_speed": 24.1,
    "pass_rate": 66.7,
    "total_devices": 8,
    "online_devices": 5,
    "warning_devices": 2,
    "pending_alerts": 8,
    "high_pending": 3,
    "hourly": [{ "hour": 0, "count": 0 }, { "hour": 8, "count": 2 }],
    "devices": [{ "id": 1, "device_no": "RADAR-A01", "name": "东门入口 1 号雷达", "status": "online", "status_label": "在线", "pending_alerts": 0, "today_count": 4 }],
    "recent_records": [{ "id": 15, "record_no": "RD20261207015", "plate_no": "京Q9S1W8", "speed": 27.3, "result": "normal", "result_label": "正常", "detect_time": "2026-12-07 15:21:33" }]
  }
}
```

- 修改时间：2026-12-07 15:30

### 6. 实时检测帧（模拟）

- 接口路径：`/api/radar/live`
- HTTP 方法：GET
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "frame_time": "2026-12-07T08:01:40.120Z",
    "device_no": "RADAR-A01",
    "device_name": "东门入口 1 号雷达",
    "device_location": "东门入口 1 号车道",
    "plate_no": "京A8K2F9",
    "vehicle_type": "轿车",
    "lane": "1 号车道",
    "speed": 24.6,
    "distance": 12.4,
    "angle": -2.1,
    "confidence": 98.6,
    "result": "normal",
    "result_label": "正常",
    "waveform": [0.512, 0.486, 0.501],
    "targets": [{ "angle": 12.5, "distance": 8.3, "strength": 0.72 }]
  }
}
```

- 说明：`waveform` 固定 72 个 0-1 之间浮点数；`targets` 为 3-6 个雷达目标点
- 修改时间：2026-12-07 15:30

### 7. 检测记录列表

- 接口路径：`/api/record/list`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| page | 否 | 页码，从 1 开始 | 1 |
| size | 否 | 每页数量，默认 10，最大 100 | 10 |
| kw | 否 | 车牌号 / 记录编号模糊搜索 | 京A |
| result | 否 | normal / speeding / oversize / abnormal | speeding |
| device_id | 否 | 设备 ID | 2 |
| start | 否 | 开始日期 YYYY-MM-DD | 2026-12-01 |
| end | 否 | 结束日期 YYYY-MM-DD | 2026-12-07 |

- 请求示例：`/api/record/list?page=1&size=3&result=speeding`
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "total": 6,
    "page": 1,
    "size": 3,
    "list": [
      {
        "id": 12,
        "record_no": "RD20261207012",
        "device_id": 2,
        "device_no": "RADAR-A02",
        "device_name": "东门入口 2 号雷达",
        "device_location": "东门入口 2 号车道",
        "plate_no": "京L6Y4U1",
        "vehicle_type": "轿车",
        "lane": "2 号车道",
        "speed": 31.6,
        "distance": 14.2,
        "angle": 0.9,
        "confidence": 96.9,
        "result": "speeding",
        "result_label": "超速",
        "detect_time": "2026-12-07 13:18:44"
      }
    ]
  }
}
```

- 修改时间：2026-12-07 15:35

### 8. 检测记录详情

- 接口路径：`/api/record/detail`
- HTTP 方法：GET
- 请求参数：`id`（记录 ID，必填），示例：`/api/record/detail?id=1`
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "record": { "id": 1, "record_no": "RD20261207001", "plate_no": "京A8K2F9", "speed": 24.6, "result": "normal", "result_label": "正常" },
    "device": { "id": 1, "device_no": "RADAR-A01", "name": "东门入口 1 号雷达", "status": "online", "status_label": "在线" },
    "alerts": []
  }
}
```

- 响应格式（失败）：

```json
{ "code": 1, "msg": "检测记录不存在", "data": null }
```

- 修改时间：2026-12-07 15:35

### 9. 雷达设备列表

- 接口路径：`/api/device/list`
- HTTP 方法：GET
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    {
      "id": 1,
      "device_no": "RADAR-A01",
      "name": "东门入口 1 号雷达",
      "location": "东门入口 1 号车道",
      "ip": "192.168.10.101",
      "firmware": "v2.4.1",
      "status": "online",
      "status_label": "在线",
      "range_max": 40,
      "detect_count": 5824,
      "last_heartbeat": "2026-12-07 15:42:10",
      "created_at": "2026-09-12 09:00:00",
      "pending_alerts": 0,
      "today_count": 4
    }
  ]
}
```

- 修改时间：2026-12-07 15:40

### 10. 雷达设备详情

- 接口路径：`/api/device/detail`
- HTTP 方法：GET
- 请求参数：`id`（设备 ID，必填），示例：`/api/device/detail?id=1`
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "device": { "id": 1, "device_no": "RADAR-A01", "name": "东门入口 1 号雷达", "status": "online" },
    "recent_records": [{ "id": 15, "plate_no": "京Q9S1W8", "speed": 27.3, "result_label": "正常" }],
    "recent_alerts": [{ "id": 6, "alert_no": "ALT20261207006", "level": "low", "level_label": "低危", "status": "pending" }]
  }
}
```

- 修改时间：2026-12-07 15:40

### 11. 告警列表

- 接口路径：`/api/alert/list`
- HTTP 方法：GET
- 请求参数（Query）：

| 参数 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| page | 否 | 页码，默认 1 | 1 |
| size | 否 | 每页数量，默认 10 | 3 |
| level | 否 | high / medium / low | high |
| status | 否 | pending / handled | pending |
| kw | 否 | 类型 / 内容 / 告警编号 / 车牌模糊搜索 | 超速 |

- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "total": 3,
    "page": 1,
    "size": 3,
    "stat": { "total_count": 12, "pending_count": 8, "high_pending": 3, "handled_count": 4 },
    "list": [
      {
        "id": 1,
        "alert_no": "ALT20261207001",
        "device_id": 4,
        "device_no": "RADAR-B02",
        "device_name": "西门出口 2 号雷达",
        "device_location": "西门出口 2 号车道",
        "record_id": 7,
        "plate_no": "冀F4J6V8",
        "level": "high",
        "level_label": "高危",
        "type": "超速告警",
        "content": "车辆 冀F4J6V8 实测 35.2 km/h，超过 2 号车道 30 km/h 限速。",
        "status": "pending",
        "status_label": "待处理",
        "handler_name": null,
        "handled_at": null,
        "created_at": "2026-12-07 10:03:28"
      }
    ]
  }
}
```

- 修改时间：2026-12-07 15:45

### 12. 后台统计概览（管理员）

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：GET
- 请求参数：无（需管理员 token）
- 响应格式：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "today_count": 15,
    "today_abnormal": 5,
    "total_records": 30,
    "total_plates": 30,
    "total_devices": 8,
    "online_devices": 5,
    "total_alerts": 12,
    "pending_alerts": 8,
    "vehicle_types": [{ "name": "轿车", "count": 10 }],
    "result_types": [{ "name": "正常", "key": "normal", "count": 20 }],
    "trend": [{ "day": "12-01", "count": 0 }, { "day": "12-07", "count": 15 }],
    "recent_alerts": [],
    "devices": []
  }
}
```

- 未授权响应：HTTP 401，`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 修改时间：2026-12-07 15:50

### 13. 修改雷达设备（管理员）

- 接口路径：`/api/admin/device/:id`
- HTTP 方法：PUT
- 请求参数（JSON，仅传需要修改的字段）：

```json
{ "name": "东门入口 1 号雷达", "location": "东门入口 1 号车道", "ip": "192.168.10.101", "firmware": "v2.4.2", "status": "online", "range_max": 45 }
```

- 响应格式：

```json
{ "code": 0, "msg": "修改成功", "data": { "id": 1 } }
```

- 失败示例：`{ "code": 400, "msg": "status 参数错误", "data": null }`
- 修改时间：2026-12-07 15:50

### 14. 删除检测记录（管理员）

- 接口路径：`/api/admin/record/:id`
- HTTP 方法：DELETE
- 请求参数：路径参数 `id`，示例：`/api/admin/record/30`
- 说明：删除前将关联告警的 `record_id` 置空，保留告警历史
- 响应格式：

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 30 } }
```

- 修改时间：2026-12-07 15:50

### 15. 处理告警（管理员）

- 接口路径：`/api/admin/alert/:id/handle`
- HTTP 方法：PUT
- 请求参数：路径参数 `id`，无需请求体
- 说明：将告警置为 `handled`，写入处理人（当前登录管理员）与处理时间
- 响应格式：

```json
{ "code": 0, "msg": "告警已处理", "data": { "id": 1 } }
```

- 重复处理：`{ "code": 1, "msg": "该告警已处理", "data": null }`
- 修改时间：2026-12-07 15:55

### 16. AI 智能分析检测记录（需登录）

- 接口路径：`/api/ai/analyze`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "record_id": 1 }
```

- 说明：后端读取检测记录、所属设备与关联告警，调用大模型（环境变量 `LLM_BASE_URL`、`LLM_MODEL`、`SILICONFLOW_API_KEY`，OpenAI 兼容 `/chat/completions` 协议），返回「检测结论 / 风险分析 / 处置建议」三段中文分析
- 响应格式：

```json
{
  "code": 0,
  "msg": "分析完成",
  "data": {
    "record_id": 1,
    "plate_no": "京A8K2F9",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "analysis": "检测结论：……风险分析：……处置建议：……"
  }
}
```

- 失败示例：`{ "code": 1, "msg": "大模型服务未配置 API Key", "data": null }`（超时、接口异常同样返回 code=1）
- 修改时间：2026-12-10 15:20

### 17. 后台设备列表（管理员，支持搜索与分页）

- 接口路径：`/api/admin/device/list`
- HTTP 方法：GET
- 请求参数（Query）：`page`（默认 1）、`size`（默认 10，最大 100）、`kw`（设备编号/名称/位置模糊搜索）、`status`（online/warning/offline）
- 请求示例：`/api/admin/device/list?page=1&size=10&kw=RADAR&status=online`
- 响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "stat": { "total_count": 8, "online_count": 5, "warning_count": 2, "offline_count": 1 },
    "list": [
      {
        "id": 1, "device_no": "RADAR-A01", "name": "东门入口 1 号雷达",
        "location": "东门入口 1 号车道", "ip": "192.168.10.101", "firmware": "v2.4.1",
        "status": "online", "status_label": "在线", "range_max": 40,
        "detect_count": 5824, "last_heartbeat": "2026-12-07 15:42:10",
        "pending_alerts": 0, "today_count": 0
      }
    ]
  }
}
```

- 修改时间：2026-12-10 15:20

### 18. 新增雷达设备（管理员）

- 接口路径：`/api/admin/device`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "device_no": "RADAR-E01",
  "name": "东门新增雷达",
  "location": "东门入口 3 号车道",
  "ip": "192.168.10.103",
  "firmware": "v2.4.1",
  "status": "online",
  "range_max": 40
}
```

- 说明：`device_no` 需为 3-32 位字母、数字或短横线且唯一；`range_max` 限制在 1-200
- 响应格式：

```json
{ "code": 0, "msg": "设备新增成功", "data": { "id": 9 } }
```

- 失败示例：`{ "code": 1, "msg": "设备编号已存在", "data": null }`
- 修改时间：2026-12-10 15:20

### 19. 删除雷达设备（管理员）

- 接口路径：`/api/admin/device/:id`
- HTTP 方法：DELETE
- 请求参数：路径参数 `id`，示例：`/api/admin/device/9`
- 说明：设备下存在检测记录或告警时拒绝删除
- 响应格式：

```json
{ "code": 0, "msg": "设备已删除", "data": { "id": 9 } }
```

- 失败示例：`{ "code": 1, "msg": "该设备下存在检测记录，请先删除记录后再删除设备", "data": null }`
- 修改时间：2026-12-10 15:20

### 20. 新增检测记录（管理员）

- 接口路径：`/api/admin/record`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "device_id": 1,
  "plate_no": "京A8K2F9",
  "vehicle_type": "小型轿车",
  "lane": "1号车道",
  "speed": 62.5,
  "distance": 18.4,
  "angle": 3.2,
  "confidence": 96.8,
  "result": "normal",
  "detect_time": "2026-12-10 14:30"
}
```

- 说明：`record_no` 由后端自动生成；`detect_time` 可省略（默认当前时间）；成功后对应设备 `detect_count` 加 1
- 响应格式：

```json
{ "code": 0, "msg": "检测记录新增成功", "data": { "id": 31, "record_no": "R2026121014300012" } }
```

- 失败示例：`{ "code": 400, "msg": "请选择检测设备", "data": null }`
- 修改时间：2026-12-10 15:20

### 21. 修改检测记录（管理员）

- 接口路径：`/api/admin/record/:id`
- HTTP 方法：PUT
- 请求参数（JSON，仅传需要修改的字段）：

```json
{ "plate_no": "京A8K2F9", "speed": 70, "result": "speeding" }
```

- 说明：支持 `plate_no`、`vehicle_type`、`lane`、`device_id`、`speed`、`distance`、`angle`、`confidence`、`result`、`detect_time`
- 响应格式：

```json
{ "code": 0, "msg": "记录已更新", "data": { "id": 1 } }
```

- 失败示例：`{ "code": 400, "msg": "result 参数错误", "data": null }`
- 修改时间：2026-12-10 15:20

### 22. 新增告警（管理员）

- 接口路径：`/api/admin/alert`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{
  "device_id": 1,
  "record_id": 1,
  "level": "high",
  "type": "超速告警",
  "content": "车辆京A8K2F9 车速 96 km/h，超过路段限速 60 km/h。",
  "status": "pending"
}
```

- 说明：`record_id` 可省略或传空字符串；`status` 默认 `pending`，为 `handled` 时自动写入处理人（当前管理员）与处理时间
- 响应格式：

```json
{ "code": 0, "msg": "告警新增成功", "data": { "id": 13, "alert_no": "A2026121014300034" } }
```

- 修改时间：2026-12-10 15:20

### 23. 修改告警（管理员）

- 接口路径：`/api/admin/alert/:id`
- HTTP 方法：PUT
- 请求参数（JSON，仅传需要修改的字段）：

```json
{ "level": "high", "content": "已联系车主核实，等待反馈。", "status": "handled" }
```

- 说明：`status` 改为 `handled` 时写入处理人与处理时间；改回 `pending` 时清空
- 响应格式：

```json
{ "code": 0, "msg": "告警已更新", "data": { "id": 13 } }
```

- 修改时间：2026-12-10 15:20

### 24. 删除告警（管理员）

- 接口路径：`/api/admin/alert/:id`
- HTTP 方法：DELETE
- 请求参数：路径参数 `id`，示例：`/api/admin/alert/13`
- 响应格式：

```json
{ "code": 0, "msg": "告警已删除", "data": { "id": 13 } }
```

- 失败示例：`{ "code": 1, "msg": "告警记录不存在", "data": null }`
- 修改时间：2026-12-10 15:20

