---
created: 2026-07-14
tags: [design-system, portfolio, ink-style, frontend]
---

# Ink Portfolio Style Blueprint

这份文档用于复现当前 `personal-site` 的核心视觉风格。目标不是 1:1 复制页面结构，而是保留这套网站的气质、材质感与交互语言。

## 1. 风格关键词

- 水墨山水 + 留白
- 冷青灰底色 + 金色点缀
- 书法标题 + 规整英文小字
- 画面轻雾、纸感、淡光晕
- 点击后有记忆点，而不是高频炫技
- 动效以“扩散、浮现、卷动、留痕”为主，不做硬科技感弹跳

---

## 2. 背景系统

### 2.1 视觉原则

- 整体不是纯白背景，而是非常浅的青灰纸面
- 底图使用一张高亮、偏雾化的水墨山水图
- 上层再叠一层液态流动纹理，让背景有“活着”的感觉
- 背景始终低对比，不抢正文

### 2.2 当前实现

主要文件：

- [src/components/ink-background.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/ink-background.tsx)
- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)

核心做法：

- 固定全屏背景层 `fixed inset-0 z-0`
- 底图：`/site-assets/ink-landscape.jpg`
- 叠层：
  - 山水图 `opacity-66`
  - 上层浅灰渐变遮罩
  - `LiquidEther` 流体层，`mix-blend-multiply`
  - 顶部径向白光

### 2.3 复现规则

- 背景图一定要“亮、雾、远景感强”，不能是高饱和写实图
- 流体层透明度控制在 `0.2 ~ 0.38`
- 页面底色永远先定为淡灰青，不要直接白底
- 所有内容层要压在 `z-10` 以上，背景只做气氛

---

## 3. 色彩系统

主要变量在：

- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)

当前核心色：

- 背景底色：`--background: #edf0ed`
- 主墨色：`--ink-950: #14232d`
- 次墨色：`--ink-900: #1d2d39`
- 中墨蓝灰：`--ink-800: #2d4254`
- 浅墨蓝灰：`--ink-700: #436074`
- 金色：`--gold: #b49a63`
- 深金色：`--gold-deep: #907746`
- 线条：`--line`, `--line-strong`

复现时的配色关系：

- 大标题：`ink-950` 或 `ink-900`
- 正文：`ink-800`，透明度 `0.78 ~ 0.86`
- 英文标签、章节眉：`gold-deep`
- 分割线和细节：`gold`、`line`
- 大面积背景高光：白色 + 低透明度

不要做的事：

- 不要用纯黑 `#000`
- 不要用高饱和金色
- 不要让蓝色直接变成科技蓝

---

## 4. 字体系统

主要文件：

- [src/app/layout.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/layout.tsx)

当前字体分工：

- 品牌/中文主标题/正文标题：`Tsanger Zhouke Zhengda Bangshu`
  - 变量名：`--font-brand`
- 开场 Hero 大标题：`Zhi Mang Xing`
  - 变量名：`--font-display`

### 4.1 复现规则

- 如果是“章节主标题 / 卡片标题 / 作品标题”，优先用 `font-heading`
- 如果是“首页第一视觉的大字”，才用 `font-display`
- 英文小标签一律走：
  - `uppercase`
  - 大字距 `tracking-[0.34em] ~ tracking-[0.42em]`
  - 金色或深金色

### 4.2 典型组合

- 水墨主标题：
  - 大字号
  - 深墨色
  - 行高紧
- 英文眉题：
  - 很小
  - 高字距
  - 金色
- 正文：
  - 墨蓝灰
  - 较高行高
  - 轻透明度

---

## 5. 左侧目录系统

主要文件：

- [src/components/ink-sidebar.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/ink-sidebar.tsx)
- [src/components/site-experience.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/site-experience.tsx)
- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)

### 5.1 视觉特征

- 目录不是卡片栏，而是几行悬浮在左侧中部的文字
- 每项左边有一根水平线
- 有序号、中文标题、英文副标题
- 鼠标接近时，标题和线条联动变化

### 5.2 当前交互逻辑

- 首屏 Hero 时不显示目录
- 滚动超过 Hero 的 `50%` 后，目录直接出现
- 返回阈值上方时，目录直接消失
- 当前版本已经去掉了渐进淡入

### 5.3 复现规则

- 目录必须看起来像“版式的一部分”，不是独立导航组件
- 目录的 hover 反馈应该是“靠近后被激活”，不是普通按钮 hover
- 目录行距要大，给足留白
- 线条应细且长，颜色偏灰蓝

---

## 6. 水墨卡片框与文字

主要文件：

- [src/components/about-card-grid.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/about-card-grid.tsx)
- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)
- [public/site-assets/about-ink-frame-soft.png](/Users/xuyiran/.openclaw/workspace/projects/personal-site/public/site-assets/about-ink-frame-soft.png)

### 6.1 当前效果

- 使用抠好的透明水墨框作为卡片主轮廓
- 框本身被横向轻微拉伸 `scaleX(1.16)`
- 文字不居中，而是落在水墨框左下区域
- 外层有浅纸雾和程序化发光边缘

### 6.2 关键样式

- 墨框图片透明度：约 `0.58`
- 外围发光：
  - 跟随鼠标位置
  - 用 `mask-image: radial-gradient(...)`
  - 光色混合金色与冷灰蓝
- 文字块整体位移：
  - `translate3d(-0.65rem, -2.35rem, 0)`

### 6.3 复现规则

- 水墨框不能太黑，否则文字会被压住
- 文字与墨框的关系，不是“居中摆进去”，而是“像题签一样压在角落”
- 发光边缘必须克制，只做局部，不做整卡霓虹
- 如果更换墨框素材，仍然保留：
  - 左下角文字块
  - 浅纸雾底
  - 局部发光响应

---

## 7. 作品集作品标题

主要文件：

- [src/components/circular-gallery.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/circular-gallery.tsx)

### 7.1 当前效果

- 作品图下方标题不是 DOM，而是 canvas 文字纹理
- 当前已改成：
  - 使用品牌标题字体
  - 颜色使用较浅的墨蓝灰 `#2d4254`
  - 字号 `30px`

### 7.2 复现规则

- 作品标题要和“个人介绍卡片大标题”同一气质
- 即使是 WebGL 里的文字，也不要出现另一套完全不同的字体系统
- 如果别的网站也用 canvas / WebGL 文字，优先从 CSS 变量读字体，而不是写死浏览器默认字体

---

## 8. 猫爪点击留痕

主要文件：

- [src/components/cat-paw-click-field.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/cat-paw-click-field.tsx)
- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)
- [public/site-assets/cat-paw-print.png](/Users/xuyiran/.openclaw/workspace/projects/personal-site/public/site-assets/cat-paw-print.png)

### 8.1 当前效果

- 用户点击页面时，会短暂留下猫爪印
- 爪印有轻微随机旋转、缩放和上浮
- 生命周期短，不影响正常阅读

### 8.2 当前参数

- 生命周期：`820ms`
- 最多同时保留：`10`
- 点击与按下距离阈值：`10px`
- 混合模式：`mix-blend-mode: multiply`
- 动画：`cat-paw-rise`

### 8.3 复现规则

- 这种留痕效果适合“情绪加分”，不能高频堆叠
- 必须是轻、快、会消失的痕迹
- 图像素材要偏手作感，不要用卡通拟物 PNG

---

## 9. 墨渍扩散与联系方式揭示

主要文件：

- [src/components/contact-reveal.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/contact-reveal.tsx)
- [src/app/globals.css](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/app/globals.css)
- [public/site-assets/wechat-ink-cloud.png](/Users/xuyiran/.openclaw/workspace/projects/personal-site/public/site-assets/wechat-ink-cloud.png)

### 9.1 当前效果

- 鼠标移入时，墨云内部文字显现
- 点击墨云时触发扩散，并同时复制微信号
- 扩散不是粒子爆炸，而是墨层的模糊、位移和透明度变化

### 9.2 结构层次

- `wechat-cloud__body`
- `wechat-cloud__mist--back`
- `wechat-cloud__core`
- `wechat-cloud__mist--front`
- `wechat-cloud__text`

### 9.3 复现规则

- 墨渍扩散要像“散开”而不是“炸开”
- 文本显现必须比墨层变化稍慢一点，形成揭示感
- 扩散和复制要绑定成一个记忆动作，而不是两个分离按钮

---

## 10. Hero 视频与首屏原则

主要文件：

- [src/components/ink-hero.tsx](/Users/xuyiran/.openclaw/workspace/projects/personal-site/src/components/ink-hero.tsx)

当前原则：

- 首屏由视频完整占据
- 左侧目录不干扰首屏
- 视频上叠两层遮罩：
  - 横向亮度渐变
  - 顶部径向高光 + 底部压暗
- 首屏标题为“书法大字 + 留白说明 + 两个轻按钮”

复现时要点：

- 首屏必须先讲气质，再讲信息
- 视频只是气氛底，不是主信息载体
- 文本始终要有足够留白和遮罩保护

---

## 11. 动效语言总规则

当前站点的动效不是“科技 UI 动效”，而是“材质动效”。

建议统一遵守：

- 优先用：
  - 雾化
  - 扩散
  - 留痕
  - 轻微上浮
  - 缓慢跟随
- 避免用：
  - 过强弹簧
  - 高频闪烁
  - 霓虹描边
  - 机械缩放

推荐时长：

- 小交互：`220ms ~ 360ms`
- 材质变换：`650ms ~ 900ms`
- 场景首屏进入：`1.0s ~ 1.1s`

---

## 12. 新网站复现清单

如果你以后要在别的网站复现这套风格，最少保留下面 8 条：

1. 浅青灰底色 + 亮雾山水背景
2. 深墨色标题 + 金色英文眉题
3. 中文主标题使用同一品牌书法字体
4. 左侧浮动目录使用细线 + 接近联动
5. 水墨框卡片使用透明 PNG，不要硬画边框
6. 所有发光效果都只做局部、低强度
7. 点击类彩蛋用“留痕”逻辑，而不是普通波纹
8. 联系方式揭示要和一个有记忆点的材质动效绑定

---

## 13. 最关键的复现心法

这套风格真正成立，不是因为“用了水墨素材”，而是因为以下关系始终一致：

- 背景是山水与雾，前景是留白与题字
- 颜色是冷墨 + 温金，而不是黑白对撞
- 动效是材质反应，而不是控件反馈
- 信息结构保持克制，不把每个区块做成标准卡片 UI
- 每个互动都像“长卷中的一个动作”，而不是网站组件库里的默认反馈

如果以后你要改别的网站，只要还能保住这五条，风格基本就不会跑偏。
