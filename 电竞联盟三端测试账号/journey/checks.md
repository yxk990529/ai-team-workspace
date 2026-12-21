# M3 · 三端联调逐项自测与复核记录

**项目**　电竞联盟三端测试账号　**模块**　M3 三端联调　**窗口**　WB-01 常驻执行窗口
**基线提交**　`bbf8be88d2e00491d976b5f48673164fbde39664`　**最终复测时间**　2026-12-21 12:22～12:23（UTC+8）
**自测汇总**　37/37 通过、0 失败、0 跳过；原始报错与运行日志只留本机工作文件夹 `电竞联盟三端测试账号-M3/`，公开记录仅放脱敏摘录与定位编号。

## 1. 运行方式与输入

- 隔离演示服务：在只读 `<STARTEAM_ROOT>` 执行 `STAR_DEMO_DIR=<工作文件夹>/demo-data-r19 STAR_DEMO_PORT=60909 node server.js --demo`；`GET /api/mode` 为 `{"demo":true}`，3197 既有服务未接管。定位编号：`logs/demo-server-r19.log`。
- 网页界面驱动：无头 Chrome + CDP `127.0.0.1:60908`，真实 DOM 点击与表单提交；定位编号：`m3-verify.cjs`、`logs/m3-verify-r19.log`。
- 小程序界面驱动：微信开发者工具自动化端口 `127.0.0.1:60907`（测试 AppID `wxd9512033345d0ecd`），`miniprogram-automator` 连接真实模拟器并点击 WXML 元素；定位编号：`logs/wxdevtools-auto-r6.log`、`logs/mp-probe2-after-json.log`、`logs/mp-switch-probe.log`。
- 自动化确认弹窗：`wx.showModal` 由本地测试驱动自动确认（不修改业务代码）；该行为只影响本机自测脚本，不改变验收标准。
- 最终一轮断言明细（含脱敏号码、事件轨迹、分成数值）：`m3-run-results.json`。

## 2. C1 · 三端入口与独立登录退出（14 项）

| 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| --- | --- | --- | --- | --- | --- |
| C1-0 | 隔离演示实例 `/api/mode` | `demo:true`，端口 60909 | `demo:true` | 通过 | `logs/m3-verify-r19.log` |
| C1-0 | 微信开发者工具自动化与测试 AppID | 测试号接入自动化 | `wxd9512033345d0ecd`，自动化端口 60907 可用 | 通过 | `logs/wxdevtools-auto-r6.log` |
| C1-1 | `/platform` 按手机号添加 A 店长 | 添加成功，无错误回显 | 成功，A=`142****1662` | 通过 | `logs/m3-verify-r19.log` |
| C1-2 | 网页 A 手机号登录 | 管理端 `admin` | `admin`（管理端） | 通过 | `m3-run-results.json` |
| C1-2 | 网页 A 授权 P 打手与 B 老板 | 2/2 授权成功 | `player`、`buyer` 均成功 | 通过 | `m3-run-results.json` |
| C1-2 | 网页 A 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` |
| C1-2 | 网页 P 手机号登录 | 打手端 `p` 加数字 | `p4`，P=`147****6950` | 通过 | `m3-run-results.json` |
| C1-2 | 网页 P 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` |
| C1-2 | 网页 B 手机号登录 | 老板端 `boss` | `boss`，B=`146****0409` | 通过 | `m3-run-results.json` |
| C1-2 | 网页 B 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` |
| C1-2 | 小程序 A 手机号登录 / 退出 | `admin` / `public` | `admin`（管理员）→ `public` | 通过 | `m3-run-results.json` |
| C1-2 | 小程序 P 手机号登录 / 退出 | `p4` / `public` | `p4`（队员4）→ `public` | 通过 | `m3-run-results.json` |
| C1-2 | 小程序 B 手机号登录 / 退出 | `boss` / `public` | `boss`（老板3）→ `public` | 通过 | `m3-run-results.json` |

网页与小程序三端共 6 组登录退出，角色互不串号；未发生旧会话残留。

## 3. C2 · 同单流转（9 项）

| 编号 | 检查项 | 预期 | 实际 | 结果 | 证据定位 |
| --- | --- | --- | --- | --- | --- |
| C2-前置 | B 网页登录、A 管理端成员查询 | `boss` / `admin` 且可查 P=`p4` | 符合 | 通过 | `m3-run-results.json` |
| C2-1 | B 网页下单生成 `STAR-20261221009` | `pending`，总额 9900 分，指定 `p4` | 符合 | 通过 | `m3-run-results.json`、`run.md` 第 3 节 |
| C2-前置 | P 小程序登录并开启接单 | `p4`，`online=true` | 符合 | 通过 | `m3-run-results.json` |
| C2-2 | P 小程序接单 | `pending → active`，双端一致 | 小程序 `active`、网页 `active` | 通过 | `logs/m3-verify-r19.log` |
| C2-3 | P 小程序第 1 次提交完单 | `active → review`，双端一致 | 双端 `review`，佣金流水 0 条 | 通过 | `logs/m3-verify-r19.log` |
| C2-4a | B 网页退回表单提交 | 提交成功 | `status=active` | 通过 | `m3-run-results.json` |
| C2-4 | B 网页退回后双端一致 | `review → active` | 网页 `active`、小程序 `active` | 通过 | `logs/m3-verify-r19.log` |
| C2-5 | P 小程序第 2 次提交完单 | `active → review` | 小程序 `review` | 通过 | `logs/m3-verify-r19.log` |
| C2-6 | B 网页验收确认 | `review → done`，双端一致 | 网页 `done`、小程序 `done` | 通过 | `logs/m3-verify-r19.log` |

每步均记录操作者、界面、时间、预期与实际，见 `run.md` 第 3 节；刷新后各端状态一致。

## 4. C3 · 分账与取消单（4 项）

| 编号 | 检查项 | 预期 | 实际（分） | 差额 | 结果 | 证据定位 |
| --- | --- | --- | --- | ---: | --- | --- |
| C3-1 | 退回与待验阶段新增佣金流水 | 0 条 | 0 条 | 0 | 通过 | `logs/m3-verify-r19.log` |
| C3-2 | A 网页管理端登录刷新核对 | `admin` | `admin` | — | 通过 | `m3-run-results.json` |
| C3-3 | 平台 + 俱乐部 + 打手 = 订单总额 | 9900 | 495 + 1485 + 7920 = 9900 | **0** | 通过 | `run.md` 第 4 节 |
| C3-4 | 主订单验收后仅新增 1 条佣金流水 | 1 条 | 1 条 | 0 | 通过 | `logs/m3-verify-r19.log` |
| C3-5 | 取消单 `STAR-20261221010` 无佣金流水 | 0 条 | 0 条，状态 `canceled` | 0 | 通过 | `logs/m3-verify-r19.log` |

对账表与差额表见 `run.md` 第 4 节；平台、俱乐部、打手三项之和精确到分，差额为 0 分。

## 5. C4 · 小程序切店与回查（4 项）

| 编号 | 检查项 | 预期 | 实际 | 结果 | 证据定位 |
| --- | --- | --- | --- | --- | --- |
| C4-1 | 切到 `ace` 后清除 star 登录态 | `role=public`，店名非「星跃电竞」 | `public`，「巅峰陪练」 | 通过 | `logs/mp-switch-probe.log`、`logs/m3-verify-r19.log` |
| C4-2 | `ace` 价目表与分享链接店铺编号 | `club=ace` | `/pages/prices/index?club=ace`，店名「巅峰陪练」 | 通过 | `logs/m3-verify-r19.log` |
| C4-3 | 回 `star` 重新登录 B | `boss` | `boss`（老板3） | 通过 | `m3-run-results.json` |
| C4-4 | 原单在 star 可查 | `STAR-20261221009` 为 `done` | 命中 `done` | 通过 | `m3-run-results.json` |

## 6. 异常、脱敏摘录与复测轨迹

前置失败均留在本地工作文件夹，未提交半成品；以下仅列脱敏摘录、定位编号与处置，不含报错原文与凭据。

| 定位编号 | 阶段 | 脱敏摘录 | 处置与复测 |
| --- | --- | --- | --- |
| `logs/wxdevtools-auto-r4.log` | 首次 M3（11:20 轮） | `APPID_ERROR` — `touristappid` 不存在此 AppID，开发者工具界面无法开启 | 等待解锁；yuan 提供测试号 AppID 后配置本机联调副本，复测通过 |
| `logs/mp-probe8.log` | 本轮 11:59 | `[页面 json 文件缺失] 页面 [pages/home/index] 缺少 json 文件，无法注册为页面` | 仅在本机联调副本补 `pages/home/index.json`；热编译后页面正常注册，见 `logs/mp-probe2-after-json.log` |
| `logs/mp-logout-err.log` | 本轮 12:03 | 模拟弹窗回调抛出空 `Error`，退出登录未生效 | 改用结果对象方式自动确认 `wx.showModal`，6 组退出登录复测全通过，见 `logs/mp-logout-mockobj.log` |
| `logs/m3-verify-r3.log` ～ `logs/m3-verify-r18.log` | 本轮逐项调试 | 驱动选择器/状态刷新/平台流水口径待修正，均未进入仓库 | 每轮换新空演示目录复测；最终 `logs/m3-verify-r19.log` 37/37 通过 |

**禁改核对**　本次提交仅新增 `电竞联盟三端测试账号/journey/run.md` 与 `电竞联盟三端测试账号/journey/checks.md`，未修改 PLAN.md、其他项目目录、仓库根文件、`.github/` 或其他窗口文件；无真实手机号、验证码、令牌、密钥、数据库或未脱敏截图入库。
