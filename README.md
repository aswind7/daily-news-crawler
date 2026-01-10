# 每日热榜抓取与AI总结推送

自动抓取多个平台热榜，使用AI总结，并推送到Bark。

## 功能

- 📊 抓取知乎热榜（前10条）
- 🎬 抓取豆瓣电影热榜（前10条）
- 💻 抓取V2EX热门话题（前10条）
- 🤖 使用OpenAI API进行智能总结
- 📱 推送到Bark设备

## 部署到Vercel

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

在Vercel项目设置中添加以下环境变量：

- `OPENROUTER_API_KEY`: OpenRouter API密钥（可选，如果不设置则使用默认key，或直接推送原始内容）
- `BARK_URL` 或 `BARK_KEY`: Bark推送URL或设备key

**Bark配置说明：**
- 方式1：直接提供设备key（推荐）
  ```
  BARK_KEY=YOUR_BARK_KEY
  ```
- 方式2：提供完整URL
  ```
  BARK_URL=https://api.day.app/YOUR_BARK_KEY
  ```
- 获取Bark设备key：在Bark App中打开，复制设备key

### 3. 部署

```bash
vercel deploy
```

### 4. 配置Cron任务

项目已配置 `vercel.json`，默认每天上午9点执行。如需修改时间，编辑 `vercel.json` 中的 `crons` 配置。

Cron表达式格式：`分钟 小时 日 月 星期`

示例：
- `0 9 * * *` - 每天上午9点
- `0 */6 * * *` - 每6小时
- `0 9,21 * * *` - 每天上午9点和晚上9点

## 运行方式

### 方式1：Cronjob 服务器（推荐）

启动一个持续运行的服务器，每分钟自动执行一次任务：

```bash
# 设置环境变量
export OPENROUTER_API_KEY=your-key

# 启动 cronjob 服务器（每分钟执行一次）
npm start
# 或
npm run dev
```

服务器会：
- 每分钟自动执行一次任务
- 每次执行的成功和失败不影响后续执行
- 记录执行统计信息（总次数、成功次数、失败次数）
- 支持优雅退出（Ctrl+C）

### 方式2：单次执行

只执行一次任务：

```bash
npm run once
```

### 方式3：Vercel Cron（云端部署）

部署到 Vercel 后，会自动配置每分钟执行一次的 Cron 任务。

## 项目结构

```
.
├── api/
│   └── cron.js          # Vercel Serverless Function入口
├── src/
│   ├── zhihu.js         # 知乎热榜抓取
│   ├── douban.js        # 豆瓣电影热榜抓取
│   ├── v2ex.js          # V2EX热门话题抓取
│   ├── ai.js            # AI总结功能
│   └── bark.js          # Bark推送功能
├── index.js             # 主程序入口
├── vercel.json          # Vercel配置
└── package.json         # 项目配置
```

## 注意事项

1. 各平台API可能会限制请求频率，建议不要过于频繁调用
2. 如果某个数据源抓取失败，程序会继续执行其他数据源
3. AI总结使用OpenRouter的免费模型 `mistralai/devstral-2512:free`（可选，不设置则直接推送原始内容）
4. Bark推送需要先在Bark App中获取设备key
5. Vercel免费版Cron任务有执行时间限制（10秒），如需更长时间请升级

## License

MIT

