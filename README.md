# 星栖 · 流浪动物救助领养平台

软件工程结课作业项目。uni-app 前端 + SpringBoot 后端 + MySQL，覆盖「发现—救助—领养—回访」全链路。

## 目录结构

```
final-app/
├── pages/            前端页面（uni-app + Vue3）
├── components/       公共组件
├── static/           静态资源（tabbar、快捷入口图标、动物图片）
├── store/            前端数据层（含本地演示数据兜底）
├── utils/
│   ├── config.js     后端地址 BASE_URL
│   ├── request.js    uni.request 的 Promise 封装
│   ├── api.js        接口调用清单
│   └── adapt.js      后端字段 → 页面数据结构的适配层
├── server/           SpringBoot 后端
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/xingqi/   controller / entity / mapper / common / config
│       └── resources/
│           ├── application.yml
│           └── db/schema.sql  建库脚本 + 初始数据
└── docs/             功能测试指南（Markdown / Word）
```

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | uni-app（Vue3 选项式）、HBuilderX |
| 后端 | Spring Boot 3.5.6、MyBatis-Plus 3.5.12、JDK 21+ |
| 数据库 | MySQL 8.0，库名 `xingqi`，8 张表 |

## 本地运行

**1. 建库**

```bash
mysql -uroot -p --default-character-set=utf8mb4 -e "source server/src/main/resources/db/schema.sql"
```

**2. 启动后端**

改 `server/src/main/resources/application.yml` 里的数据库账号密码，然后：

```bash
cd server
mvn spring-boot:run
```

看到 `http://localhost:8080/api/ping` 返回 `{"code":0,...}` 即成功。

**3. 启动前端**

用 HBuilderX 打开项目根目录，把 `utils/config.js` 中的 `BASE_URL` 改成后端地址（本机调试写 `http://localhost:8080`，真机调试写电脑局域网 IP）。

运行到浏览器 / 微信开发者工具 / 手机基座即可。

> 后端未启动时，前端会自动回落到 `store/index.js` 里的演示数据，界面仍可正常浏览，但登录、申请、上报等写操作会失败。

## 演示账号

| 手机号 / 账号 | 密码 | 身份 |
| --- | --- | --- |
| 13800000001 | 123456 | 普通用户 |
| 13800000002 | 123456 | 救助站账号 |
| admin | 123456 | 管理员（前端演示，不走后端登录） |

## 功能模块

- **登录注册**：手机号 + 密码，登录态本地持久化
- **首页**：统计卡片、轮播、待领养推荐、救助动态
- **领养**：按状态筛选（待领养 / 医疗中 / TNR 完成 / 已放归 / 已领养），动物数字档案（性格、毛色、时间线）
- **领养申请**：预审问卷落库，仅「待领养」状态可提交，防重复申请
- **地图**：救助点位聚合展示，支持一键上报新点位
- **物资互助**：求助 / 捐赠发布、列表筛选、对接状态流转（待对接 → 已对接）
- **收藏**：收藏与取消，绑定账号
- **科普**：文章与课程详情
- **我的**：我的申请、我的上报、我的收藏、认证入口
- **搜索**：按动物档案、救助点位、物资互助、科普文章和课程分组检索
- **回访打卡**：领养后 1 周 / 1 月 / 3 月回访记录页面
- **管理后台（演示）**：运营概览、用户列表、待办审核、内容管理和操作日志；审核操作仅在前端演示数据中生效

## 接口一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/ping` | 健康检查 |
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册 |
| GET | `/api/animals?status=` | 动物列表 |
| GET | `/api/animals/{id}` | 动物详情 |
| POST | `/api/applications` | 提交领养申请 |
| GET | `/api/applications/mine?userId=` | 我的申请 |
| GET | `/api/points?type=` | 救助点位 |
| POST | `/api/points` | 上报点位 |
| GET | `/api/points/mine?userId=` | 我的上报 |
| GET | `/api/articles` / `/api/articles/{id}` | 科普文章 |
| GET | `/api/courses` / `/api/courses/{id}` | 科普课程 |
| GET | `/api/favorites/mine?userId=` | 我的收藏 |
| POST | `/api/favorites` | 添加收藏 |
| DELETE | `/api/favorites?userId=&animalId=` | 取消收藏 |
| GET | `/api/supplies?kind=need\|donate` | 物资列表 |
| POST | `/api/supplies` | 发布物资 |
| PUT | `/api/supplies/{id}/claim` | 标记已对接 |

## 文档

功能测试指南见 `docs/`：

- `星栖-功能测试指南.md`
- `星栖 App 功能测试指南.docx`

## 待完善

- **管理员后台落库**：管理工作台前端已完成；审核通过 / 驳回、认证审核、统计数据尚未写入后端数据库，管理员身份也未接入后端权限校验。
- **短信验证码与找回密码**：登录页有验证码登录演示，但未接入短信服务；注册验证码校验、找回密码流程尚未实现。
- **消息推送与回访提醒**：消息列表和回访打卡页面已完成；尚未接入系统推送、短信提醒或到期自动提醒。
- **图片上传范围**：上报表单的现场照片已接入后端文件上传，最多 6 张，支持预览和删除；科普封面、认证证明材料仍为演示占位。
