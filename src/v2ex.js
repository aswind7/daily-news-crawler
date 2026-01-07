import axios from 'axios';

/**
 * 抓取V2EX热榜
 * @returns {Promise<Array>} 热榜数据数组
 */
export async function fetchV2exHot() {
  try {
    // 抓取多个分类的feed
    const categories = ['create', 'ideas', 'programmer', 'share'];
    const promises = categories.map(category => 
      axios.get(`https://www.v2ex.com/feed/${category}.json`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
        },
        timeout: 10000,
      }).catch(err => {
        console.warn(`抓取V2EX分类 ${category} 失败:`, err.message);
        return null;
      })
    );

    const responses = await Promise.all(promises);
    const allItems = [];

    responses.forEach((response, index) => {
      if (response && response.data && response.data.items) {
        response.data.items.forEach(item => {
          allItems.push({
            title: item.title || '未知标题',
            url: item.url || '',
            date: item.date_modified || item.date_published || '',
            category: categories[index],
          });
        });
      }
    });

    // 按日期排序（最新的在前）
    allItems.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });

    // 添加排名
    return allItems.slice(0, 20).map((item, index) => ({
      rank: index + 1,
      ...item,
    }));
  } catch (error) {
    console.error('抓取V2EX热榜失败:', error.message);
    throw error;
  }
}

/**
 * 格式化V2EX热榜数据为文本
 * @param {Array} hotList 热榜数据
 * @param {number} topN 取前N条
 * @returns {string} 格式化后的文本
 */
export function formatV2exList(hotList, topN = 10) {
  const topItems = hotList.slice(0, topN);
  return topItems.map((item, index) => {
    const category = item.category ? ` [${item.category}]` : '';
    return `${index + 1}. ${item.title}${category}`;
  }).join('\n\n');
}

