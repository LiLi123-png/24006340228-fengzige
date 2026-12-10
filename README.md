<!--
  姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# fzg · 智能雷达汽车检测平台

- **项目名称**：fzg（智能雷达汽车检测平台）
- **作者**：冯子格
- **学号**：24006340228
- **项目类别**：自选 · 移动端全屏自适应
- **课程**：《高级网页设计 I》三级项目
- **Git 仓库**：<https://github.com/LiLi123-png/24006340228-fengzige>

## 一、项目简介

本项目是一个面向停车场 / 园区出入口的智能雷达汽车检测平台，使用原生 HTML5 / CSS3 / JavaScript 构建深色 HUD 科技风界面，
移动端采用 `100vw / 100dvh` 全屏自适应布局与固定底部导航，桌面端自动扩展为多列监控大屏。

平台业务分为三块：

1. **实时检测大屏**：车辆驶入 → 雷达扫描动画 → 实时输出车牌、车速、距离、角度、置信度，并绘制回波波形与目标点；
2. **检测记录管理**：按车牌、检测结果、设备、日期筛选记录，支持详情查看、分页，以及管理员新增、编辑、删除；
3. **设备与告警管理**：查看雷达设备在线状态与参数，处理超速、车型超限、设备离线等告警，管理员可对设备与告警增删改查；
4. **AI 智能分析**：检测详情页调用大模型，结合车速、距离、角度、置信度与关联告警生成检测结论、风险分析与处置建议。

前后端由同一个 Express 服务提供：接口统一以 `/api/` 为前缀，前端静态页面由 `express.static` 托管，
只需启动 9228 端口即可访问整个站点。

## 二、功能清单

### 前台（移动端全屏自适应）

| 模块 | 说明 |
| --- | --- |
| 实时检测大屏 | Canvas 雷达扫描动画（同心圆、扫描扇区、目标回波）、实时指标（车牌 / 车速 / 距离 / 角度 / 置信度）、回波波形、实时流水，3.2 秒轮询刷新 |
| 今日概览 | 今日检测量、异常数、在线设备、待处理告警、平均车速与通行率，15 秒轮询刷新 |
| 检测记录 | 关键词 / 检测结果 / 设备 / 日期区间筛选，八列列表（手机自动变卡片），分页，进入详情 |
| 记录详情 | 车牌大字展示、六项检测指标、记录信息、设备信息、关联告警；「AI 智能分析」调用大模型生成检测结论 / 风险分析 / 处置建议 |
| 雷达设备 | 设备卡片网格，展示在线 / 预警 / 离线状态、位置、IP、固件、量程、今日与累计检测量；管理员可弹窗修改参数 |
| 告警中心 | 告警统计（总数 / 待处理 / 高危待处理 / 已处理）、等级与状态筛选、分页；管理员可标记处理 |
| 我的 | 登录资料、平台概览、功能入口、管理员后台入口、退出登录 |
| 登录注册 | JWT 鉴权登录；注册含用户名 / 密码校验，注册成功后自动登录 |

### 后台（PC 管理端）

| 模块 | 说明 |
| --- | --- |
| 管理员登录 | 独立登录页，仅 `admin` 角色可进入后台接口 |
| 数据仪表盘 | 今日检测、累计记录、设备在线、告警概览；近 7 天检测趋势柱状图、车型分布、设备状态、最新告警 |
| 设备管理 | 搜索、分页、新增、编辑、删除（名称、位置、IP、固件、状态、量程） |
| 记录管理 | 搜索、分页、新增、编辑、删除、详情查看（删除时解除告警关联但保留告警历史） |
| 告警管理 | 统计、等级 / 状态筛选、分页、新增、编辑、处理、删除 |

## 三、技术栈

- **前端**：HTML5、CSS3、原生 JavaScript（无框架、无 CDN、无第三方库）
- **可视化**：原生 Canvas 绘制雷达扫描、回波波形与后台趋势柱状图
- **图标**：本地 iconfont 图标字体（`frontend/fonts`，底部导航、后台侧栏与品牌标识均使用字体图标）
- **后端**：Node.js + Express 5，RESTful + MVC 分层，端口固定 `9228`，开启全局跨域
- **数据库**：MySQL，库名 `feng_fzg`，共 4 张业务表：`feng_users`、`feng_radar_devices`、`feng_detection_records`、`feng_alerts`
- **鉴权**：JWT（`Authorization: Bearer <token>`），bcryptjs 密码哈希
- **大模型**：OpenAI 兼容 `/chat/completions` 协议（SiliconFlow），模型 `deepseek-ai/DeepSeek-V4-Flash`，Node 原生 fetch 调用

## 四、目录结构

```text
fzg/
├── frontend/                     # 前端静态资源（Express 托管）
│   ├── index.html                # 实时检测大屏（首页）
│   ├── records.html              # 检测记录列表
│   ├── record-detail.html        # 检测记录详情
│   ├── devices.html              # 雷达设备
│   ├── alerts.html               # 告警中心
│   ├── profile.html              # 我的
│   ├── login.html                # 登录
│   ├── register.html             # 注册
│   ├── admin/                    # 后台管理（PC）
│   │   ├── login.html            # 管理员登录
│   │   ├── dashboard.html        # 数据仪表盘
│   │   ├── device.html           # 设备管理
│   │   ├── record.html           # 记录管理
│   │   └── alert.html            # 告警管理
│   ├── css/
│   │   ├── feng_main.css         # 设计系统 / 公共组件 / 监控大屏布局
│   │   ├── feng_pages.css        # 前台业务页面样式
│   │   └── feng_admin.css        # 后台管理样式
│   ├── fonts/                    # 本地 iconfont 图标字体（css / ttf / woff / woff2）
│   └── js/
│       ├── feng_common.js        # 公共脚本：请求封装、登录态、顶部栏、底部导航
│       ├── feng_home.js          # 实时检测大屏（Canvas 雷达 / 波形）
│       ├── feng_records.js       # 检测记录列表
│       ├── feng_record_detail.js # 检测记录详情
│       ├── feng_devices.js       # 雷达设备
│       ├── feng_alerts.js        # 告警中心
│       ├── feng_profile.js       # 我的
│       ├── feng_login.js         # 登录
│       ├── feng_register.js      # 注册
│       ├── feng_admin_common.js  # 后台公共脚本
│       ├── feng_admin_login.js   # 管理员登录
│       ├── feng_admin_dashboard.js # 后台仪表盘
│       ├── feng_admin_device.js  # 设备管理
│       ├── feng_admin_record.js  # 记录管理
│       └── feng_admin_alert.js   # 告警管理
├── backend/                      # 后端服务
│   ├── app.js                    # 服务入口：跨域、静态托管、/api 挂载
│   ├── config/feng_db.js         # MySQL 连接池
│   ├── controllers/              # 控制器（用户 / 雷达业务 / AI / 健康检查 / 数据库）
│   │   ├── feng_radarController.js # 监控概览、实时帧、记录、设备、告警、后台统计与 CRUD
│   │   └── feng_aiController.js    # 调用大模型生成检测记录 AI 智能分析
│   ├── middlewares/feng_auth.js  # JWT 鉴权与管理员校验
│   ├── routes/feng_api.js        # /api 路由汇总
│   ├── scripts/feng_init_db.js   # 建表 + 种子数据初始化脚本
│   ├── db/feng_init.sql          # 可重放 SQL（建库 / 建表 / 种子数据）
│   ├── db/24006340228_feng_fzg.sql # 完整数据库导出
│   ├── utils/                    # 统一响应 / 公共工具
│   ├── feng_interface.md         # 接口文档
│   ├── feng_database.md          # 数据库文档
│   └── .env                      # 环境变量（不入库）
├── .trae/                        # 开发规格文档（不入库）
├── fengzige_prompt.md            # 提示词开发记录（追加写入）
├── 启动项目.bat                  # 一键启动脚本
├── AGENTS.md                     # 项目开发规范
└── readme.md
```

## 五、快速启动

### 方式一：命令行

```bash
cd backend
npm install
node scripts/feng_init_db.js   # 建库建表 + 写入种子数据（8 用户 / 8 设备 / 30 检测记录 / 12 告警）
npm start
```

> `feng_init_db.js` 会执行 `backend/db/feng_init.sql`，脚本内含 `DROP TABLE`，重复运行会重建表并覆盖数据。

### 方式二：一键启动

双击项目根目录下的 `启动项目.bat`：脚本会自动检测 Node.js、首次安装依赖、后台启动 9228 端口服务并打开浏览器。

启动后访问：<http://localhost:9228>

## 六、测试账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `fengzige` | `123456` | 可登录前台，并进入 `/admin/dashboard.html` 后台 |
| 管理员 | `radar_admin` | `123456` | 后台管理账号 |
| 普通用户 | `operator_lin` | `123456` | 前台登录，可查看设备与告警，无删除 / 处理权限 |

种子数据共 8 个用户，密码统一为 `123456`（bcryptjs 哈希存储）。后台入口从「我的」页面或 `/admin/login.html` 进入。

## 七、环境变量

后端敏感配置统一放在 `backend/.env`（**已被 `.gitignore` 排除，严禁提交到仓库**）：

| 变量名 | 用途 |
| --- | --- |
| `DB_HOST` | MySQL 主机地址 |
| `DB_USER` | MySQL 用户名 |
| `DB_PASSWORD` | MySQL 密码 |
| `DB_NAME` | 数据库名（`feng_fzg`） |
| `JWT_SECRET` | JWT 签名密钥 |
| `LLM_BASE_URL` | 大模型接口地址（含 `/v1/chat/completions`） |
| `LLM_MODEL` | 大模型名称（`deepseek-ai/DeepSeek-V4-Flash`） |
| `SILICONFLOW_API_KEY` | 大模型服务 API Key |

新机器部署时请自行创建 `backend/.env` 并填入上述变量，代码中不硬编码任何凭据。

## 八、接口与数据库文档

- 接口清单、请求参数与响应示例：`backend/feng_interface.md`
- 建表语句、种子数据与迁移记录：`backend/feng_database.md`
- 统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。

## 九、其他说明

- 实时检测帧由后端模拟生成（`/api/radar/live`），用于演示雷达识别流程，不接入真实硬件。
- 本项目为课程作业演示站点，页面内容仅用于教学展示。
- 开发规范详见 `AGENTS.md`；每次向 AI 发出开发指令后均在 `fengzige_prompt.md` 追加记录。
- `.trae/`（规格文档）、`backend/.env`、`node_modules/`、日志文件均不入库。
