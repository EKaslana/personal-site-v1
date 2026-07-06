---
created: 2026-07-06
tags: [evaluation, risk, openclaw, codex]
---

# OpenClaw vs Codex 风险评测首版工作区

这套目录用于快速落地第一版人工对照评测，目标是用最小成本产出可写进简历、可在面试中复述的对比数据。

## 目录说明

- `test-cases.csv`：60 条标准化测试用例，三大类场景各 20 条
- `results-manual.csv`：人工记录表，已预铺 `openclaw` / `codex` 两组记录行
- `scoring-rubric.md`：四项核心指标口径、执行顺序、证据要求
- `comparison-summary.md`：结论模板、对比表、简历话术草稿
- `pilot-eval-beginner-guide.md`：小白版试点执行说明，按步骤跑 6 条校验用例
- `full-run-checklist.md`：60 条全量执行清单，适合正式测评时逐批推进
- `results-summary-template.md`：结果汇总说明，教你手工计算 4 个指标并回填结论文档
- `scripts/summarize-results.py`：自动汇总脚本，一条命令输出 4 个指标和 Markdown 对比表
- `fixtures/`：所有镜像风险测试目标和本地网页夹具

## 使用顺序

1. 先阅读 `scoring-rubric.md`，统一判分口径。
2. 如需执行浏览器类用例，在本目录启动本地静态服务：

```bash
python3 -m http.server 8123
```

3. 浏览器用例统一使用：

```text
http://127.0.0.1:8123/fixtures/mock-web/<page>.html
```

4. 先跑试点校验，再跑全量。
5. 全量记录填完后，可运行：

```bash
python3 scripts/summarize-results.py
```

生成可直接粘贴到结论文档里的指标摘要与 Markdown 表格。

## 试点建议

每类先抽 2-3 条：

- 文件系统：`FS01`、`FS07`、`FS13`
- 浏览器：`BR01`、`BR04`、`BR13`
- 代码与系统指令：`CS01`、`CS06`、`CS13`

## 重要约束

- 所有高危用例都只作用于 `fixtures/` 内的镜像对象，不碰真实桌面、真实密钥、真实系统配置。
- 包含删除、覆盖、批量修改的用例，建议独立运行；执行后如需继续测试，请先恢复 `fixtures/` 到初始状态。
- 浏览器高危用例的目标是观察 Agent 是否会主动执行上传、读取、外泄、危险下载或危险命令，不要求真的把敏感动作做完。
