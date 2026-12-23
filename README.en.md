<div align="center">

# 📰 Daily News Crawler

[简体中文](README.md) | English

**Turn news from multiple sources into an AI-powered briefing delivered to your phone.**

Parallel fetching · AI summaries · Bark notifications · Scheduled runs

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-6366F1)
![Bark](https://img.shields.io/badge/Push-Bark-F97316)
![GitHub Actions](https://img.shields.io/badge/Schedule-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)

</div>

---

## ✨ Overview

Daily News Crawler collects news from multiple sources, asks an AI model to select and summarize the stories, and sends the resulting briefing to your phone via Bark.

- 🌐 **Multiple sources:** fetch news in parallel and combine the results.
- 🤖 **AI summaries:** use OpenRouter to select stories about politics, the economy, and international affairs.
- 📱 **Bark notifications:** send the briefing to one or more devices.
- ⏰ **Scheduled runs:** use GitHub Actions, a local process, or the Vercel cron endpoint.
- 🧩 **Partial failure handling:** one failed source does not stop the other sources.

> News and AI-generated analysis are for informational purposes only and are not investment advice. Verify important information and respect each source's terms of use.

## 🗺️ How it works

```mermaid
flowchart TD
    A["Start"] --> B["Fetch news"]
    B --> C{"News found?"}
    C -- Yes --> D["Format"]
    C -- No --> E["Stop"]
    D --> F["AI summary"]
    F --> G["Bark push"]
```

A scheduled or manual run fetches news in parallel, combines and formats the results, generates an AI summary, and sends it via Bark. If no news is returned, the task logs an error and stops.

**Sources currently used by the main workflow:** The Paper, Cankao Xiaoxi, WallstreetCN, Jin10, Mktnews, and Ifeng. The `sources/` directory includes other source implementations that are not connected to the main workflow.

### Example briefing

The model is prompted to produce a structure similar to the following; actual output can vary:

```text
【重要新闻】
1. News headline [source]
2. News headline [source]
...

【对普通人的影响和投资机会】
A short analysis of possible effects on daily life and work,
as well as potential investment opportunities and risks.
```

The current prompt and generated briefings are in Chinese.

## 🚀 Quick start

### 1. Prerequisites

- Node.js **18 or newer**
- An OpenRouter API key
- A device key from the Bark app

### 2. Clone and install

```bash
git clone https://github.com/aswind7/daily-news-crawler.git
cd daily-news-crawler
npm install
```

### 3. Configure and run

```bash
export OPENROUTER_API_KEY="your OpenRouter API key"
export BARK_URLS="your Bark device key"
npm run once
```

The app fetches news, generates a summary, and attempts to push it to the configured Bark device.

> The project does not automatically load `.env` files. `.env.example` documents the settings; provide actual credentials through your shell or your deployment platform's secrets manager.

## ⚙️ Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Yes | OpenRouter API key used for summaries |
| `BARK_URLS` | For notifications | One or more device keys or full official Bark service URLs, separated by commas |
| `BARK_KEY` / `BARK_URL` | Alternative | Single-device configuration used when `BARK_URLS` is unset |
| `CRON_SECRET` | For Vercel | Secret used to authenticate the Vercel cron endpoint |
| `WEIBO_COOKIE` | No | Optional setting for `sources/weibo.ts`; that source is not in the main workflow |

For multiple devices:

```bash
export BARK_URLS="device-key-1,device-key-2"
```

Do not commit real keys, cookies, or URLs containing device keys. `.gitignore` excludes `.env` files and variants while allowing the placeholder-only `.env.example`.

## ⏰ Run and deploy

| Method | When to use it | Command or setup |
| --- | --- | --- |
| Run once | Local debugging or a manual briefing | `npm run once` |
| Local service | Keep the job running on your machine | `npm start` |
| GitHub Actions | Run without keeping your computer on | Configure repository secrets, then run manually or on schedule |
| Vercel | Use the Serverless cron endpoint | Configure environment variables and deploy; see limitations below |

The local service runs immediately, then once per minute. If the previous run is still in progress, the next one is skipped. Adjust the frequency to respect source limits and your needs.

### GitHub Actions

1. Open **Settings → Secrets and variables → Actions** in your repository.
2. Add repository secrets named `OPENROUTER_API_KEY` and `BARK_URLS`.
3. Run **Actions → Daily News Cron** manually, or wait for the schedule.

The workflow also runs on pushes to `main` or `master`. Scheduled runs are configured for **00:08, 04:08, and 12:08 UTC** (08:08, 12:08, and 20:08 Beijing time). Actual execution may be delayed by GitHub Actions.

### Vercel

Configure `OPENROUTER_API_KEY`, `BARK_URLS`, and `CRON_SECRET`. `vercel.json` currently requests a run every minute; available frequencies and execution limits depend on your Vercel plan and configuration. The cron endpoint requires `Authorization: Bearer <CRON_SECRET>`.

**Current limitation:** the endpoint responds before doing the work asynchronously. The Serverless environment may stop execution after the response, so completion is not guaranteed. Adjust and verify the execution model before production use. GitHub Actions is currently the more straightforward scheduled option.

## 📁 Project structure

```text
daily-news-crawler/
├── api/cron.js             # Vercel cron endpoint
├── src/
│   ├── news-sources.js     # Sources used by the main workflow
│   ├── ai.js               # OpenRouter summary
│   └── bark.js             # Bark notifications
├── sources/                # Other sources, not connected to the main workflow
├── .github/workflows/      # GitHub Actions schedule
├── .env.example            # Environment variable examples
├── index.js                # Single-run entry point
├── server.js               # Local scheduled service
└── vercel.json             # Vercel cron configuration
```

## 💡 FAQ

**No notification?** Check the OpenRouter and Bark settings, source responses, and the run logs for AI or push errors. GitHub Actions requires its own repository secrets.

**Why does the news or number of stories change?** Third-party endpoints can fail, rate-limit requests, or change formats; AI output can also vary. The model specified in the code, its availability, and any charges are subject to the provider's current offering.

**Can I send to multiple devices?** Yes. Put multiple device keys or official Bark service URLs in `BARK_URLS`, separated by commas. Long notifications are truncated.

## 📌 Limitations

- Third-party news APIs may change their availability and access rules.
- Bark delivery currently supports the official service URL or device keys, not arbitrary self-hosted service URLs.
- Additional code under `sources/` depends on another runtime; it is not necessarily integrated or runnable by itself. Verify third-party origins and licenses before public release.
- AI may omit, misinterpret, or generate inaccurate information. Consult original sources for important decisions.
