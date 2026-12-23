# Daily News Crawler

自动抓取多家新闻源，通过 OpenRouter 生成要闻摘要，再推送到 Bark。适合搭建个人新闻简报，也可以作为新闻聚合和 AI 应用的实践项目。

> 新闻及 AI 生成的分析仅供参考，不构成投资建议。第三方数据源可能变化或限制请求，请遵守其使用条款。

## 工作流程

新闻源 → 并行抓取 → AI 筛选和总结 → Bark 推送

当前主流程使用澎湃新闻、参考消息、华尔街见闻、金十数据、市场新闻和凤凰网。单个来源失败不会阻塞其他来源；如果没有抓到新闻，任务会失败。

## 快速开始

**环境要求：** Node.js 18 或更高版本，以及 OpenRouter API Key 和 Bark 设备 Key。

```bash
git clone https://github.com/aswind7/daily-news-crawler.git
cd daily-news-crawler
npm install
export OPENROUTER_API_KEY="你的 OpenRouter API Key"
export BARK_URLS="你的 Bark 设备 Key"
npm run once
```

`BARK_URLS` 支持多个设备，以英文逗号分隔，也支持 Bark 官方服务的完整推送地址。仅需一个设备时也可以使用 `BARK_KEY` 或 `BARK_URL`。这些变量由系统环境或部署平台提供；项目不会自动加载 `.env` 文件。

| 环境变量 | 用途 |
| --- | --- |
| `OPENROUTER_API_KEY` | 必填，OpenRouter API Key |
| `BARK_URLS` | 推荐，多个 Bark 设备 Key 或官方服务地址，英文逗号分隔 |
| `BARK_KEY` / `BARK_URL` | 单设备配置；未设置 `BARK_URLS` 时使用 |
| `CRON_SECRET` | Vercel 定时接口鉴权所需的随机密钥 |
| `WEIBO_COOKIE` | 可选，`sources/weibo.ts` 使用；该目录不是当前主流程的一部分 |

`.env.example` 仅列出配置项，不包含真实凭证。不要把密钥、Cookie 或包含设备 Key 的地址提交到仓库。

## 运行与部署

### 本地运行

- `npm run once`：执行一次。
- `npm start`：立即执行一次，之后每分钟执行；上次未结束时跳过本次。

运行前需在当前终端设置上述环境变量。根据数据源的限制和自身需要调整频率，避免请求过于频繁。

### GitHub Actions

在仓库 **Settings → Secrets and variables → Actions** 中设置 `OPENROUTER_API_KEY` 和 `BARK_URLS`。工作流支持手动触发、推送到主分支时触发，以及按 UTC 时间 `00:08`、`04:08`、`12:08` 定时执行（北京时间分别为 `08:08`、`12:08`、`20:08`）。

### Vercel

配置 `OPENROUTER_API_KEY`、`BARK_URLS` 和 `CRON_SECRET` 环境变量。`vercel.json` 当前设置为每分钟触发；实际可用频率和运行时长取决于 Vercel 套餐及配置。Cron 接口要求 `Authorization: Bearer <CRON_SECRET>`。

当前接口先返回响应再异步执行，Serverless 环境可能在响应后停止执行，**不能保证任务完成**。生产使用前建议调整执行方式并验证平台限制；GitHub Actions 是更直接的定时运行方式。

## 项目结构

```text
api/cron.js          Vercel 定时接口
src/news-sources.js  当前主流程的数据源
src/ai.js            OpenRouter 摘要
src/bark.js          Bark 推送
index.js             单次执行入口
server.js            本地定时入口
sources/             其他数据源代码，未接入当前主流程
```

## 使用说明

- 默认使用代码中指定的 OpenRouter 模型，模型可用性及费用以服务商实际情况为准。
- 仅请求 Bark 官方服务地址或设备 Key；推送内容过长时会截断。
- 各新闻平台可能调整接口、增加访问限制或更改数据使用规则。
- `sources/` 中的代码依赖其他运行时环境，不能直接视为已经接入或可独立运行。公开发布前请核对第三方代码来源和许可证。
