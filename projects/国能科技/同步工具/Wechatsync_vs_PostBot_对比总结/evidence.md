# Evidence

核对日期：2026-06-23

对比基线：
- `Wechatsync`：`wechatsync/Wechatsync` `v2`
- `PostBot`：`gitcoffee-os/postbot` `main`

说明：
- 这里记录的是“结论 -> 证据文件 -> 说明”。
- 结论尽量只写本轮真正引用到正文里的内容。
- 对于目录计数类结论，证据以对应目录和文件集合为准，数量是本轮按文件枚举得到。

| 结论 | 证据文件 | 说明 |
|---|---|---|
| `Wechatsync` 是跨平台文章同步工具，README 声称支持 `29+` 平台 | `Wechatsync/README.md` 第 7-10 行、第 33-39 行、第 52-87 行 | README 明确将项目定义为跨平台文章同步工具，并给出 29+ 平台表 |
| `Wechatsync` 的同步主链路是“浏览器本地登录态 + 平台 Web API + 本地直连” | `Wechatsync/README.md` 第 13-29 行 | README 明确写了“不经过任何第三方服务器”“使用浏览器已有 Cookie”“调用平台官方接口” |
| `Wechatsync` 默认草稿优先 | `Wechatsync/README.md` 第 21-22 行、第 37-38 行 | README 明确说明默认保存为草稿 |
| `Wechatsync` 能做网页提取、Markdown 导出、图片上传、CMS/博客出口 | `Wechatsync/README.md` 第 33-39 行、第 84-87 行 | 可直接验证到网页转 Markdown、图片自动上传、WordPress/Typecho、Hexo/Hugo 导出 |
| `Wechatsync` 不只是浏览器扩展，还提供 CLI、MCP、网页 SDK/桥接 | `Wechatsync/README.md` 第 91-190 行 | README 里分别有 CLI、Claude/Anthropic MCP、网页发起同步章节 |
| `Wechatsync` 的 monorepo 结构是 `extension + core + cli + mcp-server` | `Wechatsync/README.md` 第 194-203 行 | README 项目结构直接列出四个包 |
| `Wechatsync` 当前公开导出了 19 个平台适配器文件 | `Wechatsync/packages/core/src/adapters/platforms/index.ts` 第 1-23 行 | 该文件公开导出了 19 个适配器；这是代码层可直接数到的公开平台适配器数量 |
| `Wechatsync` 已把 MCP 做成正式接口，而不是只停在宣传层 | `Wechatsync/packages/mcp-server/README.md` 第 1-18 行、第 60-106 行、第 142-172 行 | 文档不仅写了用途，还写了工具列表、参数、远程桥接与安全建议 |
| `Wechatsync` 的 CLI 具备同步、查看平台、鉴权、提取文章等命令 | `Wechatsync/packages/cli/README.md` 第 20-70 行、第 72-89 行、第 101-142 行 | CLI 不是空壳，文档列出了实际命令、工作原理和远程桥接 |
| `PostBot` README 把项目定义为多平台内容同步分发工具，内容类型覆盖文章、笔记、动态、图片、视频、音频 | `PostBot/README.md` 第 4-9 行、第 48-68 行 | README 的产品定位明显比“纯文章分发”更宽 |
| `PostBot` README 强调本地登录态和本地化操作机制 | `PostBot/README.md` 第 57-58 行 | README 的安全说明强调复用浏览器本地登录态 |
| `PostBot` README 声称可通过插件、SDK、API、MCP、AI 智能体扩展 | `PostBot/README.md` 第 63-66 行 | 这部分更多是产品层声明，需要和代码结构结合看 |
| `PostBot` 主仓是浏览器扩展主应用，并带有插件系统 | `PostBot/src/plugins/index.ts` 第 17-25 行、第 32-75 行 | 插件列表、插件映射、注册流程在主仓可直接看到 |
| `PostBot` 存在插件注入机制，可把平台元数据、meta、publisher 注入主流程 | `PostBot/src/plugins/injector.ts` 第 24-80 行 | 这里能直接看到对 `platformMetas`、`platforms`、`metaInfoList`、`publisher` 的合并注入 |
| `PostBot` 的平台组织不是单一文章平台列表，而是统一的 `media` 层 | `PostBot/src/media/platform/index.ts` 第 16-33 行、第 33-215 行 | 同一文件里能看到平台元数据和不同内容类型入口的组织方式 |
| `PostBot` 当前主仓已包含文章、动态、视频、音频四类发布器 | `PostBot/src/media/publisher/platform/article/*.ts`、`moment/*.ts`、`video/*.ts`、`audio/*.ts` | 本轮枚举结果为 `article 11 / moment 11 / video 9 / audio 6`，说明多内容类型已经进入代码结构而不是只在 README 中出现 |
| `PostBot` 代码中固定依赖 `postbot.exmay.com` / `postar.exmay.com` | `PostBot/src/config/config.ts` 第 23-34 行 | 这两个域名和基础 API 前缀是写死在配置里的 |
| `PostBot` 初始化与运行会请求自有 API | `PostBot/src/api/index.ts` 第 28-62 行 | `initPostBot` 中会调用 `isLoginApi`、`listingApi`、`updateApi` |
| `PostBot` 存在平台 listing 接口调用 | `PostBot/src/api/media/platform.api.ts` 第 16-31 行 | 请求路径为 `${getPostBotBaseApi()}/postbot/media/meta/listing` |
| `PostBot` 存在 client update 接口调用 | `PostBot/src/api/media/client.api.ts` 第 16-31 行 | 请求路径为 `${getPostBotBaseApi()}/postbot/media/client/update` |

## 计数补充

### Wechatsync 公开适配器计数

依据文件：
- `Wechatsync/packages/core/src/adapters/platforms/index.ts`

本轮按导出项可直接数到：
- `DoubanAdapter`
- `XueqiuAdapter`
- `SohuAdapter`
- `WoshipmAdapter`
- `ZhihuAdapter`
- `JuejinAdapter`
- `CSDNAdapter`
- `WeiboAdapter`
- `BilibiliAdapter`
- `BaijiahaoAdapter`
- `YuqueAdapter`
- `WeixinAdapter`
- `Cto51Adapter`
- `ImoocAdapter`
- `OschinaAdapter`
- `SegmentfaultAdapter`
- `CnblogsAdapter`
- `ZipDownloadAdapter`
- `EastmoneyAdapter`

合计：19 个公开适配器。

### PostBot 发布器计数

依据目录：
- `PostBot/src/media/publisher/platform/article/`
- `PostBot/src/media/publisher/platform/moment/`
- `PostBot/src/media/publisher/platform/video/`
- `PostBot/src/media/publisher/platform/audio/`

本轮枚举结果：

`article` 11 个
- `baijiahao.publisher.ts`
- `bilibili.publisher.ts`
- `douban.publisher.ts`
- `douyin.publisher.ts`
- `jianshu.publisher.ts`
- `qqOm.publisher.ts`
- `toutiao.publisher.ts`
- `weibo.publisher.ts`
- `weixin.publisher.ts`
- `zhihu.publisher.ts`
- `zsxq.publisher.ts`

`moment` 11 个
- `baijiahao.publisher.ts`
- `douban.publisher.ts`
- `douyin.publisher.ts`
- `kuaishou.publisher.ts`
- `toutiao.publisher.ts`
- `weibo.publisher.ts`
- `weixin.publisher.ts`
- `weixinChannels.publisher.ts`
- `xiaohongshu.publisher.ts`
- `zhihu.publisher.ts`
- `zsxq.publisher.ts`

`video` 9 个
- `bilibili.publisher.ts`
- `douyin.publisher.ts`
- `kuaishou.publisher.ts`
- `qqOm.publisher.ts`
- `toutiao.publisher.ts`
- `weibo.publisher.ts`
- `weixinChannels.publisher.ts`
- `xiaohongshu.publisher.ts`
- `zhihu.publisher.ts`

`audio` 6 个
- `lizhi.publisher.ts`
- `music163.publisher.ts`
- `qingting.publisher.ts`
- `qqmusic.publisher.ts`
- `xiaoyuzhoufm.publisher.ts`
- `ximalaya.publisher.ts`

## 选型判断如何落到正文

- 当正文说 `Wechatsync` “偏文章分发、CLI/MCP 友好、local-first”，依据来自它的 README、CLI README、MCP README 与适配器导出文件。
- 当正文说 `PostBot` “偏内容运营工作台、内容类型更宽、对自有服务耦合更高”，依据来自它的 README、插件系统、发布器目录、配置文件与 API 调用文件。
- 这两条判断都不是单一文件得出的，而是多个证据共同支撑后的综合结论。
