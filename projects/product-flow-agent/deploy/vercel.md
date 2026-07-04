# Vercel 部署

## 适用场景

- 这是一个 Next.js 项目
- 适合直接部署到 Vercel

## 最低准备

- 根目录存在 `package.json`
- 生产环境变量中配置 `DEEPSEEK_API_KEY`（如需真实调用）
- 确认 `.env` 不进入仓库

## 建议

- 先以 mock / fallback 模式验证页面
- 再接入正式 API 环境变量
