import { fetchZhihuHot, formatHotList } from './src/zhihu.js';
import { fetchDoubanHot, formatDoubanList } from './src/douban.js';
import { fetchV2exHot, formatV2exList } from './src/v2ex.js';
import { summarizeWithAI } from './src/ai.js';
import { pushToBark } from './src/bark.js';

/**
 * 抓取所有数据源的热榜
 * @returns {Promise<Object>} 包含各数据源热榜的对象
 */
async function fetchAllSources() {
  const results = {
    zhihu: [],
    douban: [],
    v2ex: [],
  };

  // 并行抓取所有数据源
  const promises = [
    fetchZhihuHot().then(data => {
      results.zhihu = data;
      console.log(`✓ 知乎: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 知乎抓取失败:', err.message);
    }),
    fetchDoubanHot().then(data => {
      results.douban = data;
      console.log(`✓ 豆瓣: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 豆瓣抓取失败:', err.message);
    }),
    fetchV2exHot().then(data => {
      results.v2ex = data;
      console.log(`✓ V2EX: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ V2EX抓取失败:', err.message);
    }),
  ];

  await Promise.allSettled(promises);
  return results;
}

/**
 * 格式化所有数据源的内容
 * @param {Object} sources 数据源对象
 * @param {number} topN 每个数据源取前N条
 * @returns {string} 格式化后的文本
 */
function formatAllSources(sources, topN = 10) {
  const parts = [];

  if (sources.zhihu.length > 0) {
    parts.push('📊 知乎热榜:');
    parts.push(formatHotList(sources.zhihu, topN));
  }

  if (sources.douban.length > 0) {
    parts.push('\n🎬 豆瓣电影热榜:');
    parts.push(formatDoubanList(sources.douban, topN));
  }

  if (sources.v2ex.length > 0) {
    parts.push('\n💻 V2EX热门:');
    parts.push(formatV2exList(sources.v2ex, topN));
  }

  return parts.join('\n\n');
}

/**
 * 主函数：抓取多数据源热榜 -> AI总结 -> 推送到Bark
 */
async function main() {
  try {
    console.log('开始抓取热榜数据...');
    
    // 1. 抓取所有数据源
    const sources = await fetchAllSources();
    
    const totalCount = sources.zhihu.length + sources.douban.length + sources.v2ex.length;
    console.log(`总共抓取 ${totalCount} 条数据`);

    if (totalCount === 0) {
      throw new Error('未获取到任何热榜数据');
    }

    // 2. 格式化热榜数据（每个数据源取5条，减少内容长度）
    const formattedContent = formatAllSources(sources, 5);
    console.log(`热榜数据格式化完成，内容长度: ${formattedContent.length} 字符`);

    // 3. AI总结
    const openaiKey = process.env.OPENAI_API_KEY;
    let summary;
    
    if (!openaiKey) {
      console.warn('未设置 OPENAI_API_KEY，跳过AI总结，直接推送原始内容');
      summary = formattedContent;
    } else {
      console.log('开始AI总结...');
      summary = await summarizeWithAI(formattedContent, openaiKey);
      console.log('AI总结完成');
    }

    // 4. 推送到Bark
    const barkUrl = 'https://api.day.app/YOUR_BARK_KEY';

    console.log('开始推送到Bark...');
    const date = new Date().toLocaleDateString('zh-CN');
    const sourceNames = [];
    if (sources.zhihu.length > 0) sourceNames.push('知乎');
    if (sources.douban.length > 0) sourceNames.push('豆瓣');
    if (sources.v2ex.length > 0) sourceNames.push('V2EX');
    const title = `每日热榜 ${date} (${sourceNames.join('、')})`;
    
    await pushToBark(title, summary, barkUrl);
    console.log('任务完成！');
  } catch (error) {
    console.error('执行失败:', error.message);
    throw error;
  }
}

// 如果直接运行此文件，执行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export default main;

