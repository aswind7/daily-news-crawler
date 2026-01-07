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

- `OPENAI_API_KEY`: OpenAI API密钥（可选，如果不设置则直接推送原始内容）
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

## 本地测试

```bash
# 设置环境变量
export OPENAI_API_KEY=your-key
export BARK_URL=your-bark-url

# 运行
npm start
```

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
3. OpenAI API需要付费，注意使用量（可选，不设置则直接推送原始内容）
4. Bark推送需要先在Bark App中获取设备key
5. Vercel免费版Cron任务有执行时间限制（10秒），如需更长时间请升级

## License

MIT

