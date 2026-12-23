import { fetchAllNewsSources } from './src/news-sources.js';
import { summarizeWithAI } from './src/ai.js';
import { pushToBark } from './src/bark.js';

/**
 * 格式化新闻列表为文本（用于AI总结）
 * @param {Array} newsList 新闻列表
 * @returns {string} 格式化后的文本
 */
function formatNewsForAI(newsList) {
  return newsList.map((item, index) => {
    return `${index + 1}. ${item.title} [${item.source}]`;
  }).join('\n');
}

/**
 * 主函数：抓取多数据源新闻 -> AI总结（筛选时政经济国际） -> 推送到Bark
 */
async function main() {
  try {
    console.log('开始抓取新闻数据...');
    
    // 1. 抓取所有新闻源
    const allNews = await fetchAllNewsSources();
    
    console.log(`总共抓取 ${allNews.length} 条新闻`);

    if (allNews.length === 0) {
      throw new Error('未获取到任何新闻数据');
    }

    // 2. 格式化新闻数据（用于AI总结）
    const formattedContent = formatNewsForAI(allNews);
    console.log(`新闻数据格式化完成，内容长度: ${formattedContent.length} 字符`);

    // 3. AI总结（筛选时政、经济、国际形势相关内容，输出最重要的20条）
    const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
    let summary;
    
    if (!openrouterKey) {
      console.warn('未设置 OPENROUTER_API_KEY，跳过AI总结');
      throw new Error('需要 OPENROUTER_API_KEY 进行AI总结');
    } else {
      console.log('开始AI总结（使用OpenRouter，筛选时政经济国际新闻）...');
      summary = await summarizeWithAI(formattedContent, openrouterKey);
      console.log(`AI总结完成，总结长度: ${summary.length} 字符`);
    }

    // 4. 推送到我的Bark
    const barkUrls = (process.env.BARK_URLS || process.env.BARK_URL || process.env.BARK_KEY || '')
      .split(',').map(value => value.trim()).filter(Boolean);
    if (!barkUrls.length) throw new Error('需要设置 BARK_URLS、BARK_URL 或 BARK_KEY');

    console.log('开始推送到Bark...');
    const now = new Date();
    const timeZone = 'Asia/Shanghai';
    const date = now.toLocaleDateString('zh-CN', { timeZone });
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekdays[new Date(now.toLocaleString('en-US', { timeZone })).getDay()];
    const time = now.toLocaleTimeString('zh-CN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const title = `每日要闻 ${date} 星期${weekday} ${time}`;
    
    // 推送失败不影响后续执行，只记录日志
    const pushResults = await Promise.all(
      barkUrls.map(async (url) => {
        const success = await pushToBark(title, summary, url);
        return { url, success };
      })
    );
    const allSuccess = pushResults.every((result) => result.success);
    if (allSuccess) {
      console.log('任务完成！');
    } else {
      console.warn('任务完成，但Bark推送失败（已重试多次）');
      // 不抛出错误，让程序继续运行
    }
  } catch (error) {
    console.error('执行失败:', error.message);
    // 对于非关键错误，不抛出异常，让cronjob继续运行
    if (error.message.includes('OPENROUTER_API_KEY') || error.message.includes('BARK_URL') || error.message.includes('未获取到任何新闻数据')) {
      throw error; // 关键错误才抛出
    } else {
      console.error('非关键错误，继续运行:', error.message);
    }
  }
}

// 如果直接运行此文件，执行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}

export default main;
