# M3 · 三端联调逐项自测与复核记录

**项目**　电竞联盟三端测试账号　**模块**　M3 三端联调　**窗口**　WB-01 常驻执行窗口
**全量轮基线**　`bbf8be88d2e00491d976b5f48673164fbde39664`　**全量复测时间**　2026-12-21 12:22～12:23（UTC+8）
**补证轮基线**　`59b27412c69d1474437a67902e859550158f1575`（`review/reject-m3.md`）　**补证时间**　2026-12-21 13:50～13:56（UTC+8）
**自测汇总**　全量 **37/37**（表 2～5 逐项 37 行，对应 `m3-run-results.json` 第 1～37 条断言）＋补证专项 **18/18**（表 6 逐项 18 行，对应 `m3-supplement-results.json` 第 1～18 条断言），合计 **55/55 通过、0 失败、0 跳过**；原始报错与运行日志只留本机工作文件夹 `电竞联盟三端测试账号-M3/`，公开记录仅放脱敏摘录与定位编号。

## 1. 运行方式与输入

- 全量轮隔离演示服务：在只读 `<STARTEAM_ROOT>` 执行 `STAR_DEMO_DIR=<工作文件夹>/demo-data-r19 STAR_DEMO_PORT=60909 node server.js --demo`；`GET /api/mode` 为 `{"demo":true}`，3197 既有服务未接管。定位编号：`logs/demo-server-r19.log`。
- 补证轮隔离演示服务：换全新空目录执行 `STAR_DEMO_DIR=<工作文件夹>/demo-data-r22 STAR_DEMO_PORT=60909 node server.js --demo`；`GET /api/mode` 为 `{"demo":true}`。定位编号：`logs/demo-server-r22.log`。
- 网页界面驱动：无头 Chrome + CDP `127.0.0.1:60908`，真实 DOM 点击与表单提交；全量轮定位编号 `m3-verify.cjs`、`logs/m3-verify-r19.log`；补证轮定位编号 `m3-supplement.cjs`、`logs/m3-supplement-r3.log`。
- 小程序界面驱动（仅全量轮）：微信开发者工具自动化端口 `127.0.0.1:60907`（测试 AppID `wxd9512033345d0ecd`），`miniprogram-automator` 连接真实模拟器并点击 WXML 元素；定位编号：`logs/wxdevtools-auto-r6.log`、`logs/mp-probe2-after-json.log`、`logs/mp-switch-probe.log`。
- 自动化确认弹窗：`wx.showModal` / `window.confirm` 由本地测试驱动自动确认（不修改业务代码）；该行为只影响本机自测脚本，不改变验收标准。
- 断言明细：全量轮 `m3-run-results.json`；补证轮 `m3-supplement-results.json`（含补证前后账目原始行与首登角色字段）。

## 2. C1 · 三端入口与独立登录退出（16 项，序号 1～16）

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | C1-0 | 隔离演示实例 `/api/mode` | `demo:true`，端口 60909 | `demo:true` | 通过 | `m3-run-results.json` #1 |
| 2 | C1-0 | 微信开发者工具自动化与测试 AppID | 测试号接入自动化 | `wxd9512033345d0ecd`，自动化端口 60907 可用 | 通过 | `logs/wxdevtools-auto-r6.log`、`m3-run-results.json` #2 |
| 3 | C1-1 | `/platform` 按手机号添加 A 店长 | 添加成功，无错误回显 | 成功，A=`142****1662` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #3 |
| 4 | C1-2 | 网页 A 手机号登录 | 管理端 `admin` | 管理端 `admin` | 通过 | `m3-run-results.json` #4 |
| 5 | C1-2 | 网页 A 授权 P 打手与 B 老板 | 2/2 授权成功 | `player`、`buyer` 均成功 | 通过 | `m3-run-results.json` #5 |
| 6 | C1-2 | 网页 A 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` #6 |
| 7 | C1-2 | 网页 P 手机号登录 | 打手端 `p` 加数字 | `p4`，P=`147****6950` | 通过 | `m3-run-results.json` #7 |
| 8 | C1-2 | 网页 P 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` #8 |
| 9 | C1-2 | 网页 B 手机号登录 | 老板端 `boss` | `boss`，B=`146****0409` | 通过 | `m3-run-results.json` #9 |
| 10 | C1-2 | 网页 B 退出登录 | 回到公开态 | `public` | 通过 | `m3-run-results.json` #10 |
| 11 | C1-2 | 小程序 A 手机号登录 | `admin` | `admin`（管理员） | 通过 | `m3-run-results.json` #11 |
| 12 | C1-2 | 小程序 A 退出登录 | `public` | `public` | 通过 | `m3-run-results.json` #12 |
| 13 | C1-2 | 小程序 P 手机号登录 | `p` 加数字 | `p4`（打手 · 队员4） | 通过 | `m3-run-results.json` #13 |
| 14 | C1-2 | 小程序 P 退出登录 | `public` | `public` | 通过 | `m3-run-results.json` #14 |
| 15 | C1-2 | 小程序 B 手机号登录 | `boss` | `boss`（老板 · 老板3） | 通过 | `m3-run-results.json` #15 |
| 16 | C1-2 | 小程序 B 退出登录 | `public` | `public` | 通过 | `m3-run-results.json` #16 |

网页与小程序三端共 6 组登录退出（每组登录、退出各 1 条断言，共 12 条），角色互不串号；未发生旧会话残留。

## 3. C2 · 同单流转（13 项，序号 17～29，含 C3-1 待验阶段流水检查）

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 17 | C2-前置 | B 网页登录 | `boss` | `boss` | 通过 | `m3-run-results.json` #17 |
| 18 | C2-前置 | A 管理端查询成员 | `admin` 且可查成员 | `admin` | 通过 | `m3-run-results.json` #18 |
| 19 | C2-前置 | A 授权 P 的打手编号 | 返回打手编号 | `p4` | 通过 | `m3-run-results.json` #19 |
| 20 | C2-1 | B 网页下单生成订单 | `pending`，总额 9900 分，指定 `p4` | `STAR-20261221009`，`pending`，9900 分，`p4` | 通过 | `m3-run-results.json` #20、`run.md` 第 3 节 |
| 21 | C2-前置 | P 小程序登录 | `p4` | `p4`（打手 · 队员4） | 通过 | `m3-run-results.json` #21 |
| 22 | C2-前置 | P 小程序开启接单 | `online=true` | `true` | 通过 | `m3-run-results.json` #22 |
| 23 | C2-2 | P 小程序接单 | `pending → active`，双端一致 | 小程序 `active`、网页 `active` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #23 |
| 24 | C2-3 | P 小程序第 1 次提交完单 | `active → review`，双端一致 | 双端 `review` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #24 |
| 25 | C3-1 | 退回与待验阶段新增佣金流水 | 0 条 | 0 条 | 通过 | `m3-run-results.json` #25 |
| 26 | C2-4a | B 网页退回表单提交 | 提交成功 | `status=active` | 通过 | `m3-run-results.json` #26 |
| 27 | C2-4 | B 网页退回后双端一致 | `review → active` | 网页 `active`、小程序 `active` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #27 |
| 28 | C2-5 | P 小程序第 2 次提交完单 | `active → review` | 小程序 `review` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #28 |
| 29 | C2-6 | B 网页验收确认 | `review → done`，双端一致 | 网页 `done`、小程序 `done` | 通过 | `logs/m3-verify-r19.log`、`m3-run-results.json` #29 |

每步均记录操作者、界面、时间、预期与实际，见 `run.md` 第 3 节；刷新后各端状态一致。C3-1 在全量流程的第 1 次提交完单后断言，故按断言顺序列于本表序号 25。

## 4. C3 · 分账与取消单（4 项，序号 30～33）

| 序号 | 编号 | 检查项 | 预期 | 实际（分） | 差额 | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | ---: | --- | --- |
| 30 | C3-2 | A 网页管理端登录刷新核对 | `admin` | `admin` | — | 通过 | `m3-run-results.json` #30 |
| 31 | C3-3 | 平台 + 俱乐部 + 打手 = 订单总额 | 9900 | 495 + 1485 + 7920 = 9900 | **0** | 通过 | `m3-run-results.json` #31、`run.md` 第 4 节 |
| 32 | C3-4 | 主订单验收后仅新增 1 条佣金流水 | 1 条 | 1 条 | 0 | 通过 | `m3-run-results.json` #32 |
| 33 | C3-5 | 取消单 `STAR-20261221010` 无佣金流水 | 0 条 | 0 条，状态 `canceled` | 0 | 通过 | `m3-run-results.json` #33 |

对账表与差额表见 `run.md` 第 4 节；平台、俱乐部、打手三项之和精确到分，差额为 0 分。C3-1（待验阶段 0 条）列于表 3 序号 25。

## 5. C4 · 小程序切店与回查（4 项，序号 34～37）

| 序号 | 编号 | 检查项 | 预期 | 实际 | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| 34 | C4-1 | 切到 `ace` 后清除 star 登录态 | `role=public`，店名非「星跃电竞」 | `public`，「巅峰陪练」 | 通过 | `logs/mp-switch-probe.log`、`m3-run-results.json` #34 |
| 35 | C4-2 | `ace` 价目表与分享链接店铺编号 | `club=ace` | `/pages/prices/index?club=ace`，店名「巅峰陪练」 | 通过 | `m3-run-results.json` #35 |
| 36 | C4-3 | 回 `star` 重新登录 B | `boss` | `boss`（老板 · 老板3） | 通过 | `m3-run-results.json` #36 |
| 37 | C4-4 | 原单在 star 可查 | `STAR-20261221009` 为 `done` | 命中 `done` | 通过 | `m3-run-results.json` #37 |

**全量轮计数核对**　表 2（16 行）＋表 3（13 行）＋表 4（4 行）＋表 5（4 行）＝ **37 行**，与 `m3-run-results.json` 37 条断言一一对应。上一版表格仅 31 行、总数写 37，差 6 行，原因与修正见第 6.3 节。

## 6. M3 补证专项（18 项，序号 S1～S18，基线 `59b2741`）

**触发依据**　`review/reject-m3.md`：只补三项，不重跑全流程。本轮用全新空库 `demo-data-r22`、隔离端口 60909、无头 Chrome CDP 60908，经网页真实界面重走一张同单（B 未授权号码首登 → 下单 → P 接单/完单 → B 退回 → P 重提 → B 确认 → 重复确认复测）。

| 序号 | 编号 | 检查项 | 预期 | 实际（脱敏） | 结果 | 证据定位 |
| ---: | --- | --- | --- | --- | --- | --- |
| S1 | S0 | 隔离演示实例 `/api/mode` | `demo:true`，端口 60909 | `demo:true` | 通过 | `m3-supplement-results.json` #1 |
| S2 | S1 | 平台后台按手机号添加 A 店长 | 添加成功 | 成功，A=`143****6647` | 通过 | #2 |
| S3 | S1 | 网页 A 手机号登录 | 管理端 `admin` | 管理端 `admin` | 通过 | #3 |
| S4 | S1 | 网页 A 仅授权 P 为打手（不授权 B） | 授权成功 | `player` 成功 | 通过 | #4 |
| S5 | S2 | 首登前 B 未被预授权 | 成员中无 B | 成员 2 人（`player`、`admin`），`hasB=false` | 通过 | #5 |
| S6 | S2 | B 未授权号码首登默认老板 | 登录后角色为老板 | 角色按钮显示「老板端」，`stateRole=boss`，管理端「账号管理」按钮不可见 | 通过 | #6、`logs/s2-b-first-login.png` |
| S7 | S3 | A 授权 P 的打手编号 | 返回打手编号 | `p4` | 通过 | #7 |
| S8 | S3 | B 网页下单生成订单 | `pending`，9900 分，指定 `p4` | `STAR-20261221009`，`pending`，9900 分，`p4` | 通过 | #8 |
| S9 | S3 | P 网页手机号登录 | `p` 加数字 | `p4` | 通过 | #9 |
| S10 | S3 | P 网页开启接单 | `online=true` | `true` | 通过 | #10 |
| S11 | S3 | P 网页接单 | `pending → active` | `active`，`playerId=p4` | 通过 | #11 |
| S12 | S3 | P 网页第 1 次提交完单 | `active → review` | `review` | 通过 | #12 |
| S13 | S3 | B 网页退回 | `review → active` | `active` | 通过 | #13 |
| S14 | S3 | P 网页第 2 次提交完单 | `active → review` | `review` | 通过 | #14 |
| S15 | S4 | 验收前该单佣金流水 | 0 条 | 0 条 | 通过 | #15 |
| S16 | S4 | 首次确认后该单佣金流水 | 1 条，状态 `done` | 1 条，`done`，9900 = 495 + 1485 + 7920 | 通过 | #16 |
| S17 | S4 | 已完成订单再点确认 | 不再提供确认按钮 | 确认按钮不可见，状态保持 `done` | 通过 | #17 |
| S18 | S4 | 同一单重复提交确认 | 被拒绝，不重复入账、金额不变 | HTTP 400「订单状态已变化，请刷新后重试」；流水仍 1 条，金额不变 | 通过 | #18 |

### 6.1 补证①：同一单重复确认/重复提交不重复入账（C3）

**订单**　`STAR-20261221009`　**操作**　B 网页「我的订单 → 刷新 → 确认完成」；表单在同一页面连续提交 2 次，随后刷新订单页再次查找确认按钮，并重放同一确认接口一次。

| 阶段 | 操作 | 该单佣金流水数 | 总额（分） | 平台（分） | 俱乐部（分） | 打手（分） |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 验收前 | 订单处于 `review` | 0 | — | — | — | — |
| 首次确认后 | 网页确认完成（连续提交 2 次） | 1 | 9900 | 495 | 1485 | 7920 |
| 重复提交后 | 刷新后确认按钮不可见；重放 `POST /api/action` `confirm` 返回 HTTP 400 | 1 | 9900 | 495 | 1485 | 7920 |
| 前后差额 | — | **0** | **0** | **0** | **0** | **0** |

结论：同一订单首次验收生成 1 条佣金流水；重复点击不再出现确认入口，重复提交被服务端以「订单状态已变化，请刷新后重试」拒绝，账目条数与金额均不变。原始前后流水行见 `m3-supplement-results.json` 的 `evidence.repeatConfirm`。

### 6.2 补证②：B 未授权号码首次登录默认老板

| 观察点 | 首登前 | 首登后 |
| --- | --- | --- |
| B 手机号是否在成员列表 | 否（成员 2 人：`player`、`admin`） | — |
| 页面角色按钮文字 | — | 「老板端」 |
| 状态角色 `state.role` | — | `boss` |
| 管理端专属「账号管理」按钮 | — | 不可见 |
| 结论 | — | 未授权号码首次在 star 验证登录即默认老板，不能进入店长管理 |

脱敏界面截图留存本机 `logs/s2-b-first-login.png`（不入库）。

### 6.3 补证③：自测计数口径对齐

- 现口径：全量轮表 2～5 共 **37 行**，逐行标注 `m3-run-results.json` 断言序号 1～37，一一对应；补证轮表 6 共 **18 行**，对应 `m3-supplement-results.json` 断言 1～18。两轮合计 55 项，全部通过。
- 上一版差异说明：上一版表格 31 行而总数写 37，差 6 行，系 7 处合并计数与 1 处跨表重复展示：小程序 A/P/B 登录与退出各并为 1 行（少 3 行）；C2 前置 B 登录 / A 查询 / 打手编号 3 条并为 1 行（少 2 行）；C2 前置 P 登录 / 开启接单 2 条并为 1 行（少 1 行）；C2-4a 表单提交与 C2-4 双端一致 2 条并为 1 行（少 1 行）；C3-1 已在 C2 流程中断言，却在 C3 表重复展示 1 行（多 1 行）。3＋2＋1＋1−1＝6。本版已全部拆开逐条列示，不再合并计数。

## 7. 异常、脱敏摘录与复测轨迹

前置失败均留在本地工作文件夹，未提交半成品；以下仅列脱敏摘录、定位编号与处置，不含报错原文与凭据。

| 定位编号 | 阶段 | 脱敏摘录 | 处置与复测 |
| --- | --- | --- | --- |
| `logs/wxdevtools-auto-r4.log` | 首次 M3（11:20 轮） | `APPID_ERROR` — `touristappid` 不存在此 AppID，开发者工具界面无法开启 | 等待解锁；yuan 提供测试号 AppID 后配置本机联调副本，复测通过 |
| `logs/mp-probe8.log` | 全量轮 11:59 | `[页面 json 文件缺失] 页面 [pages/home/index] 缺少 json 文件，无法注册为页面` | 仅在本机联调副本补 `pages/home/index.json`；热编译后页面正常注册，见 `logs/mp-probe2-after-json.log` |
| `logs/mp-logout-err.log` | 全量轮 12:03 | 模拟弹窗回调抛出空 `Error`，退出登录未生效 | 改用结果对象方式自动确认 `wx.showModal`，6 组退出登录复测全通过，见 `logs/mp-logout-mockobj.log` |
| `logs/m3-verify-r3.log` ～ `logs/m3-verify-r18.log` | 全量轮逐项调试 | 驱动选择器/状态刷新/平台流水口径待修正，均未进入仓库 | 每轮换新空演示目录复测；最终 `logs/m3-verify-r19.log` 37/37 通过 |
| `logs/m3-supplement-r1.log`、`logs/m3-supplement-r2.log` | 补证轮 13:51～13:53 | 网页 P 端自测脚本误在「我的订单」找接单按钮（指定单需在抢单大厅接单；P 默认未开启接单） | 修正脚本为先在抢单大厅点「开启接单」再「立即抢单」；换新空库 `demo-data-r22` 复测，`logs/m3-supplement-r3.log` 18/18 通过 |

**禁改核对**　本次补证提交仅修改 `电竞联盟三端测试账号/journey/run.md` 与 `电竞联盟三端测试账号/journey/checks.md`，未修改 PLAN.md、其他项目目录、仓库根文件、`.github/` 或其他窗口文件；无真实手机号、验证码、令牌、密钥、数据库或未脱敏截图入库。
