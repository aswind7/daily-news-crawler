<div align="center">

# 📰 Daily News Crawler

简体中文 | [English](README.en.md)

**把分散的新闻，变成每天一份可推送的 AI 要闻简报。**

并行抓取 · 智能整理 · Bark 推送 · 定时运行

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-6366F1)
![Bark](https://img.shields.io/badge/Push-Bark-F97316)
![GitHub Actions](https://img.shields.io/badge/Schedule-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)

</div>

---

## ✨ 项目简介

每天打开多个网站看新闻，信息多、时间也容易花在筛选上。这个项目尝试把过程串起来：从多个来源抓取新闻，交给 AI 筛选和总结，再通过 Bark 推送到手机。

- 🌐 **多源聚合**：并行获取新闻，汇总到一份列表。
- 🤖 **AI 总结**：通过 OpenRouter 筛选时政、经济和国际新闻，并生成简要分析。
- 📱 **手机推送**：支持向一个或多个 Bark 设备发送简报。
- ⏰ **定时运行**：支持 GitHub Actions、本地常驻和 Vercel 定时入口。
- 🧩 **容错处理**：单个数据源抓取失败时，其他来源仍可继续执行。

> 新闻和 AI 生成的分析仅供参考，不构成投资建议。请自行核实重要信息，并遵守各数据源的使用条款。

## 🗺️ 工作流程

```mermaid
flowchart TD
    A["Start"] --> B["Fetch news"]
    B --> C{"News found?"}
    C -- Yes --> D["Format"]
    C -- No --> E["Stop"]
    D --> F["AI summary"]
    F --> G["Bark push"]
```

流程依次为：定时或手动触发 → 并行抓取新闻 → 检查是否获取到新闻 → 合并和格式化 → AI 总结 → Bark 推送。没有获取到新闻时，任务会记录错误并结束。

**目前接入主流程的数据源**：澎湃新闻、参考消息、华尔街见闻、金十数据、市场新闻、凤凰网。`sources/` 目录还有其他数据源代码，但尚未接入当前主流程。

### 简报长什么样？

AI 会尝试输出类似以下结构，具体内容和格式取决于模型生成结果：

```text
【重要新闻】
1. 新闻标题 [来源]
2. 新闻标题 [来源]
...

【对普通人的影响和投资机会】
结合新闻，对生活、工作和投资风险进行简要分析。
```

## 🚀 快速开始

### 1. 准备环境

- Node.js **18 或更高版本**
- 一个 OpenRouter API Key
- Bark App 中的设备 Key

### 2. 下载项目并安装依赖

```bash
git clone https://github.com/aswind7/daily-news-crawler.git
cd daily-news-crawler
npm install
```

### 3. 配置环境变量并运行

```bash
export OPENROUTER_API_KEY="你的 OpenRouter API Key"
export BARK_URLS="你的 Bark 设备 Key"
npm run once
```

成功后，程序会抓取新闻、生成摘要，并尝试推送到配置的 Bark 设备。

> 项目不会自动加载 `.env` 文件；`.env.example` 仅用于展示配置项。请使用终端环境变量或部署平台的密钥管理功能配置真实凭证。

## ⚙️ 配置说明

| 变量 | 是否必需 | 说明 |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | 是 | OpenRouter API Key，用于生成摘要 |
| `BARK_URLS` | 推送必需 | 一个或多个设备 Key，也可填写 Bark 官方服务的完整推送地址；多个值用英文逗号分隔 |
| `BARK_KEY` / `BARK_URL` | 可替代 | 单设备配置；未设置 `BARK_URLS` 时使用 |
| `CRON_SECRET` | Vercel 需要 | Vercel Cron 接口使用的鉴权密钥 |
| `WEIBO_COOKIE` | 否 | `sources/weibo.ts` 的可选配置；微博源不在当前主流程中 |

多设备示例：

```bash
export BARK_URLS="设备Key1,设备Key2"
```

不要把真实 Key、Cookie 或包含设备 Key 的 URL 提交到 Git。`.gitignore` 已忽略 `.env` 文件及其变体，并保留不含真实凭证的 `.env.example`。

## ⏰ 运行方式

| 方式 | 适用场景 | 如何运行 |
| --- | --- | --- |
| 单次运行 | 本地调试、手动生成简报 | `npm run once` |
| 本地常驻 | 在自己的机器上持续运行 | `npm start` |
| GitHub Actions | 不想一直开着电脑 | 配置 Secrets 后手动或定时运行 |
| Vercel | 使用 Serverless 定时入口 | 配置环境变量并部署；注意下方限制 |

本地常驻模式启动后会立即执行一次，之后每分钟执行；上一次任务尚未结束时会跳过当前轮次。请按数据源限制和实际需求控制请求频率。

### GitHub Actions

1. 打开仓库的 **Settings → Secrets and variables → Actions**。
2. 新建 `OPENROUTER_API_KEY` 和 `BARK_URLS` 两个 repository secrets。
3. 在 **Actions → Daily News Cron** 页面手动运行，或等待定时触发。

现有工作流也会在推送到 `main` 或 `master` 时触发。定时任务按 UTC `00:08`、`04:08`、`12:08` 执行，对应北京时间 **08:08、12:08、20:08**。GitHub Actions 实际触发时间可能有延迟。

### Vercel

配置 `OPENROUTER_API_KEY`、`BARK_URLS` 和 `CRON_SECRET`。`vercel.json` 当前设置为每分钟触发，实际可用频率和运行时长取决于 Vercel 套餐及配置。Cron 接口要求 `Authorization: Bearer <CRON_SECRET>`。

**当前限制：**接口先返回响应再异步执行；Serverless 环境可能在响应后停止执行，不能保证任务完成。生产使用前需要调整执行方式并验证平台限制。GitHub Actions 是当前更直接的定时运行选择。

## 📁 项目结构

```text
daily-news-crawler/
├── api/
│   └── cron.js             # Vercel 定时接口
├── src/
│   ├── news-sources.js     # 当前主流程使用的数据源
│   ├── ai.js               # OpenRouter 摘要
│   └── bark.js             # Bark 推送
├── sources/                # 其他数据源代码，未接入当前主流程
├── .github/workflows/      # GitHub Actions 定时工作流
├── .env.example            # 环境变量示例
├── index.js                # 单次任务入口
├── server.js               # 本地定时服务入口
└── vercel.json             # Vercel Cron 配置
```

## 💡 常见问题

**没有收到推送？** 检查 `OPENROUTER_API_KEY` 和 Bark 配置是否正确、数据源是否成功返回，以及运行日志中的 AI 和推送错误。GitHub Actions 需要在仓库 Secrets 中单独配置变量。

**为什么新闻数量或内容有变化？** 外部接口可能失效、限流或调整数据格式；AI 输出也可能变化。当前代码指定的 OpenRouter 模型是否可用及具体费用，以服务商实际情况为准。

**可以推送到多个设备吗？** 可以。将多个 Bark 设备 Key 或官方服务地址写入 `BARK_URLS`，使用英文逗号分隔。推送内容过长时会被截断。

## 📌 使用边界

- 项目依赖第三方新闻接口，其可用性和访问规则可能变化。
- 当前 Bark 推送支持官方服务地址或设备 Key，不支持任意自建服务地址。
- `sources/` 中的额外数据源依赖其他运行时环境，不能直接视为已经接入或可独立运行；公开发布前请核对第三方代码来源和许可证。
- AI 可能遗漏、误解或生成不准确的信息，重要内容请查阅原始来源。
