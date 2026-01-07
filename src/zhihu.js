import axios from 'axios';

/**
 * 抓取知乎热榜
 * @returns {Promise<Array>} 热榜数据数组
 */
export async function fetchZhihuHot() {
  try {
    const response = await axios.get('https://www.zhihu.com/api/v3/feed/topstory/hot-list-web?limit=20&desktop=true', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Referer': 'https://www.zhihu.com/hot',
      },
      timeout: 10000,
    });

    if (response.data && response.data.data) {
      return response.data.data.map((item, index) => ({
        rank: index + 1,
        title: item.target?.title_area?.text || '未知标题',
        url: item.target?.link?.url || '',
        excerpt: item.target?.excerpt_area?.text || '',
        metrics: item.target?.metrics_area?.text || '',
        answer_count: item.feed_specific?.answer_count || 0,
      }));
    }

    return [];
  } catch (error) {
    console.error('抓取知乎热榜失败:', error.message);
    throw error;
  }
}

/**
 * 截断文本到指定长度
 * @param {string} text 原始文本
 * @param {number} maxLength 最大长度
 * @returns {string} 截断后的文本
 */
function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) {
    return text || '';
  }
  return text.substring(0, maxLength) + '...';
}

/**
 * 格式化热榜数据为文本
 * @param {Array} hotList 热榜数据
 * @param {number} topN 取前N条
 * @returns {string} 格式化后的文本
 */
export function formatHotList(hotList, topN = 10) {
  const topItems = hotList.slice(0, topN);
  return topItems.map((item, index) => {
    const metrics = item.metrics ? ` [${item.metrics}]` : '';
    // 限制摘要长度，避免内容过长
    const excerpt = item.excerpt ? `\n   ${truncateText(item.excerpt, 80)}` : '';
    return `${index + 1}. ${item.title}${metrics}${excerpt}`;
  }).join('\n\n');
}

