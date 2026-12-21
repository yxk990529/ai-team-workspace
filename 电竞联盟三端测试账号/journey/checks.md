# M3 · 三端联调逐项自测与复核记录（WB-03 独立重交）

**项目**　电竞联盟三端测试账号　**模块**　M3 三端联调　**窗口**　WB-03 独立重新交付
**基线提交**　`47bd2b5bb3049b777186ee03ad578eb2c366a5cb`（main，`review/unlock-m3.md`）　**实测时间**　2026-12-21 14:45:36～14:46:38（UTC+8）
**自测汇总**　**41/41 项通过**，失败 0、跳过 0；表 1～4 共 41 行，与 `wb03-redelivery/round1/results/assertions.json` 断言 #1～#41 一一对应。原始日志与账目只留本机工作文件夹 `电竞联盟三端测试账号-M3/wb03-redelivery/`，公开记录仅放脱敏摘录与定位编号。

## 1. 运行方式与输入

- 隔离演示服务：在只读 `<STARTEAM_ROOT>` 执行 `STAR_DEMO_DIR=<工作文件夹>/wb03-redelivery/round1/db STAR_DEMO_PORT=60911 node server.js --demo`；`GET /api/mode` 为 `{"demo":true}`。定位编号：`round1/logs/demo-server.log`。
- 默认 3197 环境：被既有演示服务占用（PID 14080，启动于 08:44:22，非本窗口启动，数据目录非本轮隔离目录），按 A1 未接管、未写入、未重启；**默认 3197 直接运行验证状态为「未验证（端口被既有非隔离服务占用）」**，实际入口按 A1 记录为 `STAR_DEMO_PORT=60911`。
- 网页界面驱动：无头 Chrome + CDP `127.0.0.1:60912`，真实 DOM 点击与表单提交；定位编号：`scripts/wb03-verify.cjs`、`round1/logs/verify.log`。
- 小程序界面驱动：微信开发者工具 `2.02.2611301`，测试 AppID `wxd9512033345d0ecd`，CLI `auto --project <本机联调副本> --auto-port 60907` 打开；60907 被旧项目实例占用，工具自动分配自动化端口 `127.0.0.1:60908`，`miniprogram-automator` 连接真实模拟器并点击 WXML 元素；定位编号：`round1/logs/wxdevtools-auto.log`。
- 联调副本差异（仅本机副本 `wb03-redelivery/wxproj/`，源码与仓库未改）：与只读源码相比仅 3 处——`miniprogram/config.js` 的 `apiBase` 由 `http://127.0.0.1:3197` 改为 `http://127.0.0.1:60911`；新增 `miniprogram/pages/home/index.json`（DevTools 页面注册所需，只读源码缺少）；`project.config.json` 的 `appid` 由 `touristappid` 改为测试号 `wxd9512033345d0ecd`。
- 自动化确认弹窗：`wx.showModal` / `window.confirm` 由本地测试驱动自动确认，不修改业务代码。
- 断言与账目：`round1/results/assertions.json`（每项断言即时落盘，含时间戳）；`round1/results/snapshots.json`（T0、T-A、T1～T6 直接查询隔离库 `fees` / `clubs` 表的原始行）。

## 2. C1 · 三端入口与独立登录退出（17 项，断言 #1～#17）

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | C1-0 | 隔离演示实例 `/api/mode`（替代入口 60911） | `demo:true` | `demo:true`，端口 60911 | 通过 | `round1/results/assertions.json` #1、`round1/logs/demo-server.log` |
| 2 | C1-0 | 微信开发者工具自动化与测试 AppID | 测试号接入自动化 | AppID `wxd9512033345d0ecd`，自动化 ws `127.0.0.1:60908` | 通过 | #2、`round1/logs/wxdevtools-auto.log` |
| 3 | C1-1 | `/platform` 按手机号添加 A 店长 | 添加成功，无错误回显 | 成功，A=`166****8454` | 通过 | #3 |
| 4 | C1-2 | 网页 A 手机号登录 | 管理端 `admin` | 管理端 `admin`，角色按钮「管理端」 | 通过 | #4 |
| 5 | C1-2 | 网页 A 仅授权 P 为打手（不授权 B） | 授权成功，不提前授权 B | 成功，成员 2 人，`hasB=false` | 通过 | #5 |
| 6 | C1-2 | 首登前成员列表不含 B | 成员不含 B | 2 人（`admin`、`player`），`hasB=false` | 通过 | #6 |
| 7 | C1-2 | 网页 A 退出登录 | 回到公开态 | `public` | 通过 | #7 |
| 8 | C1-2 | 网页 P 手机号登录 | 打手端 `p` 加数字 | `p4`，P=`186****8065` | 通过 | #8 |
| 9 | C1-2 | 网页 P 退出登录 | 回到公开态 | `public` | 通过 | #9 |
| 10 | C1-2 | 网页 B 未授权号码首登默认老板 | 老板端 `boss`，无管理端「账号管理」 | 角色按钮「老板端」，`state.role=boss`，`accountsBtnVisible=false` | 通过 | #10 |
| 11 | C1-2 | 网页 B 退出登录 | 回到公开态 | `public` | 通过 | #11 |
| 12 | C1-2 | 小程序 A 手机号登录 | `admin` | `admin`（管理员） | 通过 | #12 |
| 13 | C1-2 | 小程序 A 退出登录 | `public` | `public` | 通过 | #13 |
| 14 | C1-2 | 小程序 P 手机号登录 | `p` 加数字 | `p4`（打手 · 队员4） | 通过 | #14 |
| 15 | C1-2 | 小程序 P 退出登录 | `public` | `public` | 通过 | #15 |
| 16 | C1-2 | 小程序 B 手机号登录 | `boss` | `boss`（老板 · 老板3） | 通过 | #16 |
| 17 | C1-2 | 小程序 B 退出登录 | `public` | `public` | 通过 | #17 |

网页与小程序共 6 组登录退出（A/P/B 各网页、小程序一组），角色互不串号，未发生旧会话残留；B 未授权号码在两端首登均为默认老板。

## 3. C2 · 同单流转（11 项，断言 #18～#25、#27、#29、#31）

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 18 | C2-前置 | B 网页登录 | `boss` | `boss` | 通过 | #18 |
| 19 | C2-前置 | A 管理端登录并查询成员 | `admin` | `admin` | 通过 | #19 |
| 20 | C2-前置 | A 授权 P 的打手编号 | 返回打手编号 | `p4` | 通过 | #20 |
| 21 | C2-1 | B 网页下单（下单时未指定打手） | `pending`，总额 9900，`playerId` 空，首事件「老板下单，等待抢单」 | `STAR-20261221009`，`pending`，9900 分，`playerId=""`，表单选中「不指定 · 大厅抢单」，首事件「老板下单，等待抢单」 | 通过 | #21、`round1/results/snapshots.json` T0 |
| 22 | C2-前置 | P 小程序登录 | `p` 加数字 | `p4`（打手 · 队员4） | 通过 | #22 |
| 23 | C2-前置 | P 小程序开启接单 | `online=true` | `true` | 通过 | #23 |
| 24 | C2-2 | P 小程序抢单大厅接单 | `pending → active`，最终接单人 `p4`，双端一致 | 小程序 `active`、网页 `active`，`playerId=p4`，事件「队员4已接单，服务开始」 | 通过 | #24、`snapshots.json` T-A |
| 25 | C2-3 | P 小程序第 1 次提交完单 | `active → review`，双端一致 | 双端 `review` | 通过 | #25 |
| 27 | C2-4 | B 网页退回后双端一致 | `review → active` | 网页 `active`、小程序 `active` | 通过 | #27、`snapshots.json` T2 |
| 29 | C2-5 | P 小程序第 2 次提交完单 | `active → review`，双端一致 | 双端 `review` | 通过 | #29 |
| 31 | C2-6 | B 网页验收确认 | `review → done`，双端一致 | 网页 `done`、小程序 `done` | 通过 | #31 |

说明：下单时 B 表单「接单方式」实际选中「不指定 · 大厅抢单」（可选在线种子打手 `p1`、`p2`；P 当时未登录/未在线），订单首条事件为「老板下单，等待抢单」；P 随后在小程序抢单大厅接单，成为最终接单人 `p4`（第二条事件「队员4已接单，服务开始」）。详见 `run.md` 第 3 节。

## 4. C3 · 分账、流水与重复确认（9 项，断言 #26、#28、#30、#32～#37）

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 26 | C3-1 | 待验阶段该单佣金流水 | 0 条 | 隔离库 0 条、平台 0 条，状态 `review` | 通过 | #26、`snapshots.json` T1 |
| 28 | C3-2 | 退回后即时该单佣金流水 | 0 条 | 隔离库 0 条、平台 0 条，状态 `active` | 通过 | #28、`snapshots.json` T2 |
| 30 | C3-3 | 重提待验阶段该单佣金流水 | 0 条 | 隔离库 0 条、平台 0 条，状态 `review` | 通过 | #30、`snapshots.json` T3 |
| 32 | C3-4 | 首次确认后仅新增一条该单佣金流水 | 1 条，金额 495 / 1485 / 7920 | 隔离库 1 条、平台 1 条；`fees` 行 `total 9900 / rate 15 / cut 1485 / income 7920 / platformFee 495 / platformBps 500` | 通过 | #32、`snapshots.json` T4 |
| 33 | C3-5 | A 管理端刷新核对与分账 | 订单 `done`，三项之和等于总额，差额 0 分 | `admin`，`done`，9900 = 495 + 1485 + 7920，差额 0 分 | 通过 | #33 |
| 34 | C3-6 | 已完成订单无确认入口 | 不再提供确认按钮 | `[data-act="confirm"][data-id]` 不存在（`stillHasBtn=false`） | 通过 | #34 |
| 35 | C3-7 | 重放确认接口被拒 | 被拒绝，不重复入账 | HTTP 400「订单状态已变化，请刷新后重试」（当前版本 v11） | 通过 | #35 |
| 36 | C3-8 | 重复确认后流水数与金额不变 | 仍 1 条，字段逐项相等 | 隔离库 1 条、平台 1 条，`sameAmount=true` | 通过 | #36、`snapshots.json` T5 |
| 37 | C3-9 | 待接单后取消无佣金流水 | 0 条，状态 `canceled` | `STAR-20261221010`，`canceled`，隔离库 0 条、平台 0 条 | 通过 | #37、`snapshots.json` T6 |

**同单账目对照（隔离库 `fees` 表原始行，单位：分）**

| 阶段 | 快照 | 状态 | 该单流水数 | 总额 | 平台 | 俱乐部 | 打手 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 下单后 | T0 | `pending` | 0 | 9900 | — | — | — |
| 接单后 | T-A | `active` | 0 | 9900 | — | — | — |
| 首次待验 | T1 | `review` | 0 | 9900 | — | — | — |
| 退回后即时 | T2 | `active` | 0 | 9900 | — | — | — |
| 重提待验 | T3 | `review` | 0 | 9900 | — | — | — |
| 首次确认后 | T4 | `done` | 1 | 9900 | 495 | 1485 | 7920 |
| 重复确认后 | T5 | `done` | 1 | 9900 | 495 | 1485 | 7920 |

## 5. C4 · 小程序切店与回查（4 项，断言 #38～#41）

| 序号 | 编号 | 检查项 | 预期 | 实际 | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 38 | C4-1 | 切到 `ace` 后清除 star 登录态 | `role=public`，无 star 成员信息，店名非「星跃电竞」 | `public`，`hasMe=false`，「巅峰陪练」 | 通过 | #38 |
| 39 | C4-2 | `ace` 价目表与分享链接店铺编号 | `club=ace` | `pages/prices/index`，店名「巅峰陪练」，分享路径 `/pages/prices/index?club=ace` | 通过 | #39 |
| 40 | C4-3 | 回 `star` 重新登录 B | `boss` | `boss`（老板 · 老板3） | 通过 | #40 |
| 41 | C4-4 | 原单在 star 可查 | `STAR-20261221009` 为 `done` | 命中 `done`（订单列表可见 2 单） | 通过 | #41 |

## 6. 计数核对

- C1 表 17 行（#1～#17）＋ C2 表 11 行（#18～#25、#27、#29、#31）＋ C3 表 9 行（#26、#28、#30、#32～#37）＋ C4 表 4 行（#38～#41）＝ **41 行**，与 `round1/results/assertions.json` 的 41 条断言一一对应，无合并计数、无跨表重复。
- 断言按执行顺序落盘，C3-1/C3-2/C3-3 在流程中与 C2 步骤交错，故表中「序号」沿用断言编号、按验收组分别归表，编号合计连续覆盖 1～41。

## 7. 证据来源与目录（按库、窗口、轮次）

**本轮（WB-03 · 库 `round1` · 轮次 `round1`）**，根目录 `电竞联盟三端测试账号-M3/wb03-redelivery/`：

| 证据项 | 路径 | 来源与性质 |
| --- | --- | --- |
| 隔离演示库 | `round1/db/demo.sqlite` | 端口 60911 在全新空目录启动时创建；本轮唯一写入库；原始 |
| 原始账目与事件快照 | `round1/results/snapshots.json` | 脚本在 T0、T-A、T1～T6 直接 `SELECT fees WHERE id=?` 与 `SELECT data FROM clubs WHERE id='star'`，运行时即时落盘；原始行，非重建 |
| 断言明细 | `round1/results/assertions.json` | 脚本每完成一项断言即时重写，含 `at` 时间戳；原始 |
| 运行日志 | `round1/logs/verify.log`、`round1/logs/run.log`、`round1/logs/demo-server.log`、`round1/logs/chrome.log`、`round1/logs/wxdevtools-auto.log` | 进程原始输出，未改动 |
| 驱动脚本 | `scripts/wb03-verify.cjs` | 本轮编写的网页 CDP + 小程序 automator 驱动 |
| 联调副本 | `wxproj/` | 只读源码的本地副本，差异仅第 1 节所列 3 处 |
| 本机号码 | `round1/phones.local.json` | 仅本机，不入库 |

**历史轮次（保留，未改动，不作本轮原始依据）**：

| 历史证据 | 路径 | 说明 |
| --- | --- | --- |
| 全量轮库与日志 | `demo-data-r19/`、`logs/m3-verify-r19.log`、`m3-verify.cjs`、`m3-run-results.json` | 原交付 `920d3929`（WB-01 署名，终审按越界打回）的原始产物，保留 |
| 补证轮库与日志 | `demo-data-r22/`、`logs/m3-supplement-r3.log` | 原补证 `3e7664cd`（WB-01 署名）的原始产物，保留 |
| 重建的补证明细 | `m3-supplement-results.json`、`tools/rebuild-supplement.py` | 由 r3 日志重建、部分账目字段为固定值，**不是原始账目**，本轮不引用 |
| 并发复测说明 | `supplement-crosscheck.local.md` | 记载补证脚本/结果/部分日志曾被覆盖及交叉复测 23/23 结果 |

## 8. 异常与复测轨迹

- 本轮首次运行即 **41/41 通过**（`round1/logs/verify.log` 末行 `SUMMARY 41/41 passed`），无失败、无重跑，未产生需要换库重测的现场。
- 本轮运行中出现的脚本适配（不涉及产品缺陷，仅本机自测脚本与副本配置）：① 新项目打开时 60907 被旧实例占用，DevTools 自动分配 60908，脚本按实际端口连接；② 小程序自动化首次 `currentPage()` 在编译完成前报空，等待重试后正常；③ 联调副本按第 1 节补 `pages/home/index.json` 与端口配置。以上均不改变业务流程与验收口径。

## 9. 禁改核对

本次提交仅修改 `电竞联盟三端测试账号/journey/run.md` 与 `电竞联盟三端测试账号/journey/checks.md`（M3 白名单）；未修改 `PLAN.md`、源码、既有数据库、历史证据、其他项目目录、仓库根文件、`.github/` 或其他窗口文件；未提交真实手机号、验证码、令牌、密钥、数据库或未脱敏截图。M3 真实审查结论由 Muse 给出，本窗口不代签。
