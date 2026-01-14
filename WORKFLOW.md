# 项目工作流程

本项目按“抓取 -> 总结 -> 推送”的链路运行，既可本地周期执行，也可在 Vercel 定时执行。

## 1. 准备与配置

- 安装依赖：`npm install`
- 配置环境变量：
  - `OPENROUTER_API_KEY`（可选，不设置则直接推送原始内容）
  - `BARK_URL` 或 `BARK_KEY`
- 本地运行或部署到 Vercel（推荐）

## 2. 定时触发方式

- 本地常驻服务：
  - `npm start` 或 `npm run dev`
  - 以 cronjob 服务器形式每分钟执行一次任务
- 单次执行：
  - `npm run once`
- 云端定时：
  - 部署到 Vercel 后由 `vercel.json` 的 `crons` 触发

## 3. 运行主流程

入口：
- 本地/常驻：`index.js`
- Vercel：`api/cron.js`

执行步骤：
1. 并行抓取热榜数据：
   - `src/zhihu.js`
   - `src/douban.js`
   - `src/v2ex.js`
2. 组合抓取结果，生成内容摘要：
   - `src/ai.js`（可选，基于 OpenRouter）
3. 推送到 Bark：
   - `src/bark.js`

## 4. 容错与统计

- 任一来源失败不会阻塞整体流程
- 记录执行次数、成功/失败次数
- 支持优雅退出（Ctrl+C）

## 5. 部署与时间调整

- 使用 `vercel deploy` 部署
- 如需修改执行时间，调整 `vercel.json` 中的 `crons`
