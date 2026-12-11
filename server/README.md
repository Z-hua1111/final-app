# 星栖 · 后端服务（xingqi-server）

流浪动物救助领养 APP「星栖」的后端，配套前端工程 `../final-app-main`（uni-app）。

## 技术栈

| 项 | 版本 |
|---|---|
| JDK | 25（工程按 Java 21 编译，`--release 21`） |
| Spring Boot | 3.5.6 |
| MyBatis-Plus | 3.5.12 |
| MySQL | 8.0.43 |
| 构建 | Maven（IDEA 自带即可） |

## 目录结构

```
xingqi-server
├── pom.xml
└── src/main
    ├── java/com/xingqi
    │   ├── XingqiApplication.java      启动类
    │   ├── common/                     Result 统一返回、全局异常处理
    │   ├── config/WebConfig.java       跨域配置
    │   ├── entity/                     实体类
    │   ├── mapper/                     Mapper（继承 BaseMapper）
    │   └── controller/                 业务控制器，含图片上传
    └── resources
        ├── application.yml             端口、数据源、上传大小限制
        └── db/                         schema.sql 与增量 SQL 脚本
```

## 启动步骤

1. 打开 IDEA → `File → Open` → 选择 `D:\github111\xingqi-server` 这个文件夹（不是里面的 pom.xml）。
2. 等右下角 Maven 依赖下载完（第一次约 1–3 分钟）。
3. 确认 `Project Structure → SDK` 选的是 JDK 25（IDEA 一般会自动识别）。
4. 打开 `XingqiApplication.java`，点左边绿色三角运行。
5. 浏览器访问 `http://localhost:8080/api/ping`，看到下面这行就说明成功：

```json
{"code":0,"msg":"ok","data":{"service":"xingqi-server","db":"connected","animalCount":5}}
```

> `db` 显示 `connected` 才代表数据库连上了；如果显示 `error:...`，检查 MySQL 服务是否启动、密码是不是 `123456`。

## 数据库

已自动建好，无需手动执行。如需重建：

```bash
mysql -uroot -p123456 < src/main/resources/db/schema.sql
```

库名 `xingqi`，共 7 张表：`user`、`animal`、`application`、`point`、`article`、`course`、`favorite`。

> 旧库升级：如果 `point` 表还没有 `photos` 字段，执行 `src/main/resources/db/v3-point-photos.sql` 即可；新建库导入 `schema.sql` 时已包含该字段。

初始账号：

| 手机号 | 密码 | 角色 |
|---|---|---|
| 13800000001 | 123456 | 普通用户 |
| 13800000002 | 123456 | 救助站 |

## 接口清单

统一返回结构 `{ code, msg, data }`，`code = 0` 为成功。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/ping` | 健康检查（含数据库状态） |
| POST | `/api/upload` | 现场图片上传，文件保存到后端运行目录 `uploads/`，返回 `/uploads/xxx.jpg` |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录，返回 token + 用户信息 |
| GET | `/api/animals?status=0` | 动物列表，可按状态筛选 |
| GET | `/api/animals/{id}` | 动物详情 |
| POST | `/api/applications` | 提交领养申请 |
| GET | `/api/applications/mine?userId=1` | 我的申请 |
| GET | `/api/points?type=feed` | 地图点位，可按类型筛选 |
| POST | `/api/points` | 上报新点位 |
| GET | `/api/articles` | 文章列表（不含正文） |
| GET | `/api/articles/{id}` | 文章详情（含正文） |
| GET | `/api/courses` | 课程列表 |
| GET | `/api/courses/{id}` | 课程详情 |

### 请求示例

登录：

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"13800000001\",\"password\":\"123456\"}"
```

提交领养申请：

```bash
curl -X POST http://localhost:8080/api/applications \
  -H "Content-Type: application/json" \
  -d "{\"animalId\":1,\"userId\":1,\"name\":\"张三\",\"phone\":\"13900000000\",\"reason\":\"家里有院子\"}"
```

## 前端对接

`final-app-main` 里的 `store/index.js` 目前全是本地假数据。对接时：

1. 新建 `utils/request.js`，封装 `uni.request`，`baseURL` 填 `http://10.33.201.30:8080`（本机 H5 调试可用 `http://localhost:8080`）。
2. 把 `home`、`map`、`adopt`、`mine` 四个页面里读 `store` 数组的地方换成接口请求。
3. 手机真机调试时，手机与电脑必须在同一 WiFi，且 Windows 防火墙放行 8080 端口。

## 已知待办

- [ ] 密码目前明文存储，正式交付前应改为 BCrypt 加密
- [ ] token 只做了 UUID 生成，未做校验拦截（结课演示够用）
- [ ] 科普封面、认证证明材料还未走文件上传；上报表单现场照片已通过 `/api/upload` 保存到后端 `uploads/` 目录
- [ ] 收藏表已建，接口未写

## 前端对接状态（已接入）

`final-app-main` 新增了 4 个文件：

| 文件 | 作用 |
|---|---|
| `utils/config.js` | 后端地址，换网络后改这里一行 |
| `utils/request.js` | `uni.request` 的 Promise 封装，统一解包 `{code,msg,data}` |
| `utils/adapt.js` | 接口数据 → 页面数据，把 `species/intro` 映射成 `type/desc`，把 `status` 数字映射成中文 |
| `utils/api.js` | 所有业务接口函数 |

已改造的页面：

- `App.vue` — `onLaunch` 调 `restoreLogin()` + `syncStore()`
- `pages/home/home.vue` — 紧急求助、附近待领养来自 `/api/animals`
- `pages/adopt/adopt.vue` — 待领养列表来自 `/api/animals`
- `pages/map/map.vue` — 地图点位来自 `/api/points`
- `pages/login/login.vue` — 真实调用 `/api/auth/login`、`/api/auth/register`，登录态存本地并自动恢复
- `pages/animal/animal.vue` — 点「申请领养」先校验登录
- `pages/quiz/quiz.vue` — 问卷提交时 `POST /api/applications`，答案拼成申请理由入库
- `pages/mine/mine.vue` — 显示登录昵称、我的申请数量、退出登录

**演示账号**：`13800000001 / 123456`（登录页已预填）

**兜底机制**：任何请求失败都会 `catch` 住并保留 `store/index.js` 里的本地演示数据，所以后端没开时界面照样能用，只是数据是写死的。

页面用 `console.warn('[星栖] 后端未连接，使用本地演示数据')` 提示，控制台看到这行说明没连上。

## 物资互助（新增）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/supplies?kind=need | 物资求助列表（kind=donate 查捐赠） |
| POST | /api/supplies | 发布物资，body 含 kind/title/qty/loc/intro/who/userId |
| PUT | /api/supplies/{id}/claim | 对接，状态改为「已对接」 |

## 我的上报（新增）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/points/mine?userId= | 按用户查上报过的点位，新的在前 |

> 上报时前端会把 `userId` 一起提交，否则记录不归属任何人，我的上报查不到。
