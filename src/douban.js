import axios from 'axios';

/**
 * 抓取豆瓣电影热榜
 * @returns {Promise<Array>} 热榜数据数组
 */
export async function fetchDoubanHot() {
  try {
    const response = await axios.get('https://m.douban.com/rexxar/api/v2/subject/recent_hot/movie', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://movie.douban.com/',
        'Accept': 'application/json, text/plain, */*',
      },
      timeout: 10000,
    });

    if (response.data && response.data.items) {
      return response.data.items.map((item, index) => ({
        rank: index + 1,
        title: item.title || '未知标题',
        url: `https://movie.douban.com/subject/${item.id}`,
        excerpt: item.card_subtitle || '',
        rating: item.rating?.value || 0,
        rating_count: item.rating?.count || 0,
        info: item.card_subtitle?.split(' / ').slice(0, 3).join(' / ') || '',
      }));
    }

    return [];
  } catch (error) {
    console.error('抓取豆瓣热榜失败:', error.message);
    throw error;
  }
}

/**
 * 格式化豆瓣热榜数据为文本
 * @param {Array} hotList 热榜数据
 * @param {number} topN 取前N条
 * @returns {string} 格式化后的文本
 */
export function formatDoubanList(hotList, topN = 10) {
  const topItems = hotList.slice(0, topN);
  return topItems.map((item, index) => {
    const rating = item.rating ? ` [评分: ${item.rating}]` : '';
    const info = item.info ? `\n   ${item.info}` : '';
    return `${index + 1}. ${item.title}${rating}${info}`;
  }).join('\n\n');
}

