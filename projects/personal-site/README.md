# personal-intro-site

修仙风个人品牌站首版，包含：

- `index.html`：首页
- `about.html`：关于我
- `works.html`：作品页
- `admin.html`：可视化编辑后台

## 当前特点

- 原生 HTML / CSS / JavaScript，无需后端即可运行
- 页面内容由 `site-data.js` 默认数据驱动
- 后台编辑会把修改保存到浏览器 `localStorage`
- 支持从后台导入 / 导出 JSON，方便后续继续补内容
- 现已新增 `video-lab.html`，可通过本地代理接入智谱 `CogVideoX-3` 真实视频生成
- 首页已接入“开场视频最后一帧 -> 主页首屏”的承接层，并改为使用 2026-06-14 新背景作为主氛围底图

## 打开方式

### 方式 1：直接打开

直接双击以下任一文件即可：

- `index.html`
- `about.html`
- `works.html`
- `admin.html`

说明：

- `index.html`、`about.html`、`works.html`、`admin.html` 现已改为普通脚本加载，支持 `file://` 直接打开
- `video-lab.html` 页面本身可以直开查看静态界面，但真实视频生成仍必须走下面的本地服务方式

如果你之前在后台保存过旧内容、浏览器里残留了旧 `localStorage` 数据，页面看起来异常时可直接使用：

- `file:///Users/xuyiran/Desktop/project/01_代码项目/03_孵化中/personal-intro-site/index.html?reset=1`

作用：

- 清空站点本地内容缓存
- 清空主题缓存
- 清空首页开场承接层状态
- 自动回到干净的默认首页

### 方式 2：本地静态服务

```bash
npm run dev
```

然后访问：

- `http://localhost:4173/index.html`
- `http://localhost:4173/admin.html`
- `http://localhost:4173/video-lab.html`

## 视频生成配置（CogVideoX-3）

`video-lab.html` 通过本地 Node 代理调用智谱视频接口，避免把密钥暴露到浏览器。

可选环境变量：

```env
ZAI_API_KEY=你的智谱 API Key
ZHIPU_VIDEO_MODEL=cogvideox-3
PORT=4173
```

说明：

- 代理接口为 `POST /api/generate-video` 与 `GET /api/generate-video?taskId=...`
- 当前 MVP 只开放文生视频，支持 `1280x720`、`720x1280`、`1024x1024` 与 `5 / 10` 秒
- 默认使用 `quality` 模式与 `30fps`
- 页面不会默认触发真实生成，只有点击“生成视频”才会消耗智谱额度

## 后台说明

在 `admin.html` 中可以：

- 编辑品牌基础信息
- 编辑首页 / 关于我 / 作品页文案
- 增删作品、时间轴、技能、联系方式
- 实时预览三个页面
- 导入 / 导出整站 JSON
- 恢复默认内容

## 素材结构 / AI 设计参考

当前项目把“原始母本”和“项目运行副本”分开维护，避免页面直接依赖知识库原始路径。

- `assets/AI生成_个人主页开场特效/`
  - 项目内副本，用于开场分镜原型与 `video-lab.html` 展示。
- `assets/AI生成_个人主页UI/`
  - 项目内副本，用于 `video-lab.html` 的 UI 设计稿展示，以及后续页面迭代时的高保真视觉参考。
- `/Users/xuyiran/Desktop/project/02_知识库/05_图片与视频素材库/01_图片/01_原始图片/AI生成_个人主页UI/`
  - 权威母本目录，保留 AI 原始图片与知识库说明，不直接作为网页运行资源路径。

维护约定：

- 新增 AI UI 稿时，先落到知识库母本目录，再按项目实际需要复制到 `assets/AI生成_个人主页UI/`。
- 项目副本内的 AI UI 图片统一使用 `版本名_风格_用途_日期` 命名，便于页面引用与素材追踪。
- 项目页面只引用 `personal-intro-site/assets/` 下的副本，避免跨目录直接加载知识库原图。
- 每次新增或替换项目副本后，同步更新对应素材目录的 `README.md`，写清页面用途与来源关系。

## 主要文件

- `site.css`：站点视觉系统与页面样式
- `site.js`：前台页面渲染与交互
- `video-lab.js`：视频实验页交互
- `site-data.js`：默认数据、本地存储、导入导出
- `server.mjs`：本地静态站与视频 API 代理
- `admin.css`：后台布局与表单样式
- `admin.js`：后台编辑逻辑
