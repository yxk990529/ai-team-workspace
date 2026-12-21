# M3 派单、操作与交付记录 · 三方协作工作区

> 按 [M1 派单模板](../handoff/assignment.md) 与 [M1 交付模板](../handoff/delivery.md) 填写本轮 M3 真实交付，便于 Muse 用 [M2 审查表](../review/decision.md) 逐项定位文件、版本与自测证据。真实审查结论仅由 Muse 给出，WB-03 不代签；交付 SHA 在提交后回传并回填。

## 1. 共用字段（与 M1 / M2 一致）

| 字段 | 填写值 | 说明 |
| --- | --- | --- |
| 项目名 | 三方协作工作区 | 与 GitHub 项目目录同名 |
| 模块号 | M3 | 与 [PLAN.md](../PLAN.md) 第 3 节一致 |
| 窗口 | WB-03 | 仅在本模块白名单内操作 |
| 轮次 | 第 1 轮 | 首次交付，无返工；模拟演练另见 [checks.md](checks.md) 第 2 节 |
| 计划版本 | main@3982d9584af40badc93f5d2c33cb76dea7a936cf（[PLAN.md](../PLAN.md) blob 830ec6ae4961d3be8e5613fc9ece113ed45da89f；与 M1、M2 所依据计划一致） | 以 `三方协作工作区/PLAN.md` 当前版本为准 |
| 基线 SHA | `b2865b83e6db6e0d774a32fbb05af5d696058749` | 派单前实测 main HEAD（M2 合格交付提交） |
| 交付 SHA | `01894546302a248b73d51c59544071be98ea99ea`（M3 主交付提交；回填与推送复测追加提交另计，见 [checks.md](checks.md) 第 1、6 节回传清单） | 提交后实测回填；各次提交 SHA 均向 Muse 原样回传 |
| 验收项编号 | M3-1、M3-2、M3-3 | 按 [PLAN.md](../PLAN.md) 第 3 节 M3 验收清单顺序 |
| 证据位置 | `三方协作工作区/trial/quickstart.md`、`三方协作工作区/trial/run.md`、`三方协作工作区/trial/checks.md` | 指向可复核文件、日志与提交 |

## 2. 派单要素（按 `handoff/assignment.md` 第 2 节填写）

| 要素 | 填写值 | 约束 / 依据 |
| --- | --- | --- |
| 目标 | 为新加入的执行窗口写一页入门指南；把派单、操作步骤、自测和交接信息记在 `trial/run.md`，演练记录记在 `trial/checks.md` | [PLAN.md](../PLAN.md) 第 3 节 M3「任务」 |
| 输入及其版本 | 本轮 Muse 派单指令、[PLAN.md](../PLAN.md) blob `830ec6ae4961d3be8e5613fc9ece113ed45da89f` 第 2、3、4 节及共用字段；[派单模板](../handoff/assignment.md)、[交付模板](../handoff/delivery.md)、[巡检表](../review/patrol.md)、[审查表](../review/decision.md) 的 M1/M2 合格版本 | 用 M1 模板接收任务，M2 表格供 Muse 只读审查 |
| 依赖 | M1 合格交付 SHA `9232f5940fca37503f29ac48826e11938cbf9df0`；M2 合格交付 SHA `b2865b83e6db6e0d774a32fbb05af5d696058749`，两项均已通过 Muse 审查 | [PLAN.md](../PLAN.md) 第 1、3 节启动条件 |
| 输出路径（允许写入白名单） | `trial/quickstart.md`、`trial/run.md`、`trial/checks.md`（逐行相对 `三方协作工作区/`） | [PLAN.md](../PLAN.md) 第 3 节 M3 白名单 |
| 禁改范围 | 本项目 [PLAN.md](../PLAN.md)、`handoff/`、`review/`、仓库根目录文件、`.github/`、其他项目目录及任何未列出路径 | 任一越界立即打回，即使后续已撤销 |
| 逐项验收方法 | 见第 3 节（M3-1 ~ M3-3） | 每项写清怎么查、查哪里、什么算通过 |
| 日志位置 | `三方协作工作区/trial/checks.md` | 自测、报错与复测均追加在此；报错原样保留 |
| 提交格式 | `[三方协作工作区][模块号 模块名] 完成内容` | [PLAN.md](../PLAN.md) 第 4.2 节 |
| 回传清单 | 基线 SHA、本窗口各次提交 SHA、变更文件、逐项自测结果、日志位置 | 见 [checks.md](checks.md) 第 6 节；合格由 Muse 送 Codex 终审 |

## 3. 逐项验收方法与证据定位（按 `handoff/assignment.md` 第 3 节）

| 验收项编号 | 验收要求（引自 [PLAN.md](../PLAN.md) 第 3 节 M3） | 核验方法 | 通过判据 | 证据位置 |
| --- | --- | --- | --- | --- |
| M3-1 | 按指南可找到最新版计划、领取指令的窗口、允许修改的路径、提交格式、报错保留方式和被打回后的处理步骤；所有相对链接均可打开 | 逐条读 [quickstart.md](quickstart.md) 第 1~6 节，检查六项是否齐备；按第 7 节链接核对表逐个打开相对链接 | 六项均有明确位置与做法；全部相对链接指向真实存在文件 | `trial/quickstart.md` 第 1~7 节；`trial/checks.md` 第 3、4 节 |
| M3-2 | Muse 用 M2 表格独立检查这次真实交付，能从按 M1 模板填写的 M3 交付记录逐项定位到文件、版本和自测证据 | 按 [审查表](../review/decision.md) 第 2 节顺序，核对本文件第 1、2、5、6 节与 [checks.md](checks.md) 第 1、3、4、6 节及提交文件清单 | M3-1 ~ M3-3 每项均可定位到实际文件、基线/交付 SHA 与自测证据行；文件范围合规；Muse 独立审查结论留空待填 | 本文件第 1~9 节；`trial/checks.md` 第 1、3、4、6 节 |
| M3-3 | 用标注为「模拟」的缺证据案例演练打回与复审，保留原问题、补充内容和复核结果；模拟结论不计入真实进度 | 读 [checks.md](checks.md) 第 2 节，核对模拟标注、原问题条款与描述、补充内容、复审关联及复核结果 | 明确标注「模拟 / 不计入真实进度」，原问题、补充内容、复核结果三段齐全，且关联上一轮 SHA；未实际改动越界或样例外路径 | `trial/checks.md` 第 2.1~2.3 节 |

## 4. 操作步骤（执行流水）

| 步骤 | 动作 | 实测结果 / 证据 |
| --- | --- | --- |
| 1 | 读取 [PLAN.md](../PLAN.md) 第 3 节 M3 白名单与验收标准，确认依赖 M1、M2 合格交付 SHA | `PLAN.md` blob `830ec6ae4961d3be8e5613fc9ece113ed45da89f`；M1 `9232f5940fca37503f29ac48826e11938cbf9df0`、M2 `b2865b83e6db6e0d774a32fbb05af5d696058749` |
| 2 | 本地 `D:\AI合体\workbuddy-workspace` 执行 `git pull` 与 `git status --short` | `Already up to date.`；工作区干净；main HEAD `b2865b83e6db6e0d774a32fbb05af5d696058749` |
| 3 | 按 M1 模板填写本文件第 1~3 节，写 [quickstart.md](quickstart.md) 与 [checks.md](checks.md) | 仅新增 `三方协作工作区/trial/` 下三个白名单文件 |
| 4 | 逐条自测 M3-1 ~ M3-3、核对相对链接与文件范围 | 结果见 [checks.md](checks.md) 第 3~5 节 |
| 5 | 提交并推送 `main`，回填交付 SHA 后追加复测推送 | 提交 SHA 与推送结果见 [checks.md](checks.md) 第 1、4、6 节 |
| 6 | 向 Muse 回传基线 SHA、各次提交 SHA、变更文件、逐项自测结果和日志位置 | [checks.md](checks.md) 第 6 节 |

## 5. 交付文件清单（按 `handoff/delivery.md` 第 2 节）

| 文件路径（相对 `三方协作工作区/`） | 变更类型 | 对应验收项编号 | 对应提交 SHA | 自测证据位置 |
| --- | --- | --- | --- | --- |
| `trial/quickstart.md` | 新增 | M3-1 | `01894546302a248b73d51c59544071be98ea99ea` | `trial/checks.md` 第 3 节 M3-1、第 4 节 |
| `trial/run.md` | 新增 | M3-2 | `01894546302a248b73d51c59544071be98ea99ea`（回填提交另计，见 [checks.md](checks.md) 第 6 节） | `trial/checks.md` 第 3 节 M3-2、第 4 节 |
| `trial/checks.md` | 新增 | M3-3 | `01894546302a248b73d51c59544071be98ea99ea`（回填提交另计，见 [checks.md](checks.md) 第 6 节） | `trial/checks.md` 第 2、3、4 节 |

> 只列出本模块白名单内文件；白名单外变更一律不得出现在本表，出现即视为越界。

## 6. 逐项自测对照（按 `handoff/delivery.md` 第 3 节，逐条对应派单验收项）

| 验收项编号 | 派单验收要求 | 实际文件 / 位置 | 自测方法与证据 | 结果（WB-03 自测） | 未通过原因及对应条款 |
| --- | --- | --- | --- | --- | --- |
| M3-1 | 六项可找到且所有相对链接可打开 | `trial/quickstart.md` 第 1~7 节 | 逐节核对最新版计划、派单窗口、白名单、提交格式、报错保留、打回处理；按第 7 节逐个打开 7 条相对链接；见 `trial/checks.md` 第 3、4 节 | 自测通过（真实审查结论待 Muse 独立给出） | 无 |
| M3-2 | 从按 M1 模板填写的 M3 交付记录逐项定位文件、版本与自测证据 | 本文件第 1~9 节；`trial/checks.md` 第 1、3、4、6 节 | 共用字段与 [handoff/assignment.md](../handoff/assignment.md) 第 1 节逐项比对；按 [review/decision.md](../review/decision.md) 第 2 节自查文件范围、逐项证据与版本追溯；见 `trial/checks.md` 第 3、4 节 | 自测通过（真实审查结论待 Muse 独立给出） | 无 |
| M3-3 | 标注「模拟」的缺证据案例演练打回与复审，保留原问题、补充内容与复核结果 | `trial/checks.md` 第 2.1~2.3 节 | 核对模拟标注、M2 审查表口径、原问题条款与复现步骤、补充内容清单、复审关联与复核结果；见 `trial/checks.md` 第 3、4 节 | 自测通过（真实审查结论待 Muse 独立给出） | 无 |

## 7. 未解决问题清单

| 序号 | 问题描述 | 对应验收项编号 | 当前状态 | 证据位置 |
| --- | --- | --- | --- | --- |
| 1 | 无 | 无 | 已解决（无未解决问题） | `trial/checks.md` 第 3、5 节 |

## 8. 返工与版本追溯（保留历次记录）

| 轮次 | 返工前交付 SHA | 返工后交付 SHA | 触发问题（Muse 打回条款与位置） | 修复内容 | 复测结果 |
| --- | --- | --- | --- | --- | --- |
| 首次交付，无返工 | 无 | `01894546302a248b73d51c59544071be98ea99ea`（回填提交另计，见 `trial/checks.md` 第 1、6 节） | 无 | 无 | 见 `trial/checks.md` 第 4 节 |

> 模拟案例中的「第一轮缺证据 → 退回补齐 → 复审」仅为演练，见 `trial/checks.md` 第 2 节，不计入本表真实轮次与进度。

## 9. 提交与回传核对

| 检查项 | 结果 |
| --- | --- |
| 提交信息符合 `[三方协作工作区][模块号 模块名] 完成内容` | 通过，提交信息见 `trial/checks.md` 第 1、4、6 节 |
| 仅变更本模块白名单文件 | 通过，`trial/checks.md` 第 4、5 节 |
| 报错与复测已记入本模块 `checks.md` | 通过，`trial/checks.md` 第 4 节（无报错时写明已查检查项与结果） |
| 已向 Muse 回传基线 SHA、各次提交 SHA、变更文件、逐项自测结果与日志位置 | 通过，`trial/checks.md` 第 6 节 |
| 真实审查结论由 Muse 给出，WB-03 不代签 | 通过，本文件第 6 节仅记录 WB-03 自测结果 |
