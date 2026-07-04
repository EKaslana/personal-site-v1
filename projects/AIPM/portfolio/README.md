# Portfolio Master

这是 `AIPM` 工作区里的个人总作品集母目录。

## 目标

- 把分散在 `outputs/`、`resumes/`、既有 Obsidian 项目档案里的内容，收束成一套可长期维护的本地作品集资产。
- 区分“项目档案层”和“求职表达层”。
- 让本地页面、案例文档、导出物和后续岗位变体有稳定落点。

## 目录

- `00_strategy.md`：总作品集策略与边界
- `01_sources/`：来源映射、Obsidian 引用索引、项目状态矩阵
- `02_docs/`：案例正文、证据规则、候选缺口
- `03_pages/`：本地展示页面与静态资产
- `04_data/`：页面内容数据与版本变体
- `05_exports/`：导出 PDF 与截图
- `99_working/`：草稿、待确认、下一步

## 使用顺序

1. 先看 `00_strategy.md` 明确展示边界。
2. 在 `02_docs/` 中维护案例正文和候选判断。
3. 在 `04_data/site-content.json` 中同步页面需要的已验证内容。
4. 打开 `03_pages/index.html` 预览页面。
5. 需要进入 Obsidian candidate 层时，运行：

```bash
node /Users/xuyiran/Desktop/project/01_代码项目/90_公共模板与脚本/scripts/update-portfolio.mjs
```

## 联动边界

- `portfolio-master/` 是本地表达层，不直接等同于一个正式作品条目。
- 首轮只要求它能被 Obsidian 自动发现为 candidate。
- 是否正式入库，应按具体项目逐个判断，而不是把整个母目录写进 `作品来源清单.json`。

## 打开方式

- 页面预览：直接打开 [index.html](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/AIPM/portfolio-master/03_pages/index.html)
- 页面样式：查看 [base.css](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/AIPM/portfolio-master/03_pages/assets/base.css)
- 主数据源：查看 [site-content.json](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/AIPM/portfolio-master/04_data/site-content.json)
