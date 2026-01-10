import axios from 'axios';

/**
 * 抓取澎湃新闻热榜
 */
export async function fetchThePaper() {
  try {
    const response = await axios.get('https://cache.thepaper.cn/contentapi/wwwIndex/rightSidebar', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    if (response.data && response.data.data && response.data.data.hotNews) {
      return response.data.data.hotNews.map((item) => ({
        title: item.name,
        url: `https://www.thepaper.cn/newsDetail_forward_${item.contId}`,
        source: '澎湃新闻',
      }));
    }
    return [];
  } catch (error) {
    console.error('抓取澎湃新闻失败:', error.message);
    return [];
  }
}

/**
 * 抓取参考消息
 */
export async function fetchCankaoXiaoxi() {
  try {
    const channels = ['zhongguo', 'guandian', 'gj'];
    const promises = channels.map(channel =>
      axios.get(`https://china.cankaoxiaoxi.com/json/channel/${channel}/list.json`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          'Accept': 'application/json',
        },
        timeout: 10000,
      }).catch(() => null)
    );

    const responses = await Promise.all(promises);
    const items = [];

    responses.forEach((response) => {
      if (response && response.data && response.data.list) {
        response.data.list.forEach((item) => {
          if (item.data) {
            items.push({
              title: item.data.title,
              url: item.data.url,
              source: '参考消息',
            });
          }
        });
      }
    });

    return items;
  } catch (error) {
    console.error('抓取参考消息失败:', error.message);
    return [];
  }
}

/**
 * 抓取华尔街见闻（经济新闻）
 */
export async function fetchWallstreetcn() {
  try {
    // 抓取快讯
    const liveResponse = await axios.get('https://api-one.wallstcn.com/apiv1/content/lives?channel=global-channel&limit=30', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    const items = [];
    if (liveResponse.data && liveResponse.data.data && liveResponse.data.data.items) {
      liveResponse.data.data.items.forEach((item) => {
        items.push({
          title: item.title || item.content_text,
          url: item.uri,
          source: '华尔街见闻',
        });
      });
    }

    // 抓取新闻
    const newsResponse = await axios.get('https://api-one.wallstcn.com/apiv1/content/information-flow?channel=global-channel&accept=article&limit=30', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    if (newsResponse.data && newsResponse.data.data && newsResponse.data.data.items) {
      newsResponse.data.data.items.forEach((item) => {
        if (item.resource && item.resource.uri && item.resource_type !== 'theme' && item.resource_type !== 'ad') {
          items.push({
            title: item.resource.title || item.resource.content_short,
            url: item.resource.uri,
            source: '华尔街见闻',
          });
        }
      });
    }

    return items;
  } catch (error) {
    console.error('抓取华尔街见闻失败:', error.message);
    return [];
  }
}

/**
 * 抓取金十数据（金融快讯）
 */
export async function fetchJin10() {
  try {
    const timestamp = Date.now();
    const response = await axios.get(`https://www.jin10.com/flash_newest.js?t=${timestamp}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      timeout: 10000,
    });

    // 解析 JavaScript 变量
    const rawData = response.data;
    const jsonStr = rawData
      .replace(/^var\s+newest\s*=\s*/, '')
      .replace(/;*$/, '')
      .trim();

    const data = JSON.parse(jsonStr);

    return data
      .filter(item => (item.data.title || item.data.content) && !item.channel?.includes(5))
      .map((item) => {
        const text = (item.data.title || item.data.content).replace(/<\/?b>/g, '');
        const match = text.match(/^【([^】]*)】(.*)$/);
        const title = match ? match[1] : text;
        return {
          title,
          url: `https://flash.jin10.com/detail/${item.id}`,
          source: '金十数据',
        };
      });
  } catch (error) {
    console.error('抓取金十数据失败:', error.message);
    return [];
  }
}

/**
 * 抓取市场新闻
 */
export async function fetchMktnews() {
  try {
    const response = await axios.get('https://api.mktnews.net/api/flash?type=0&limit=50', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    if (response.data && response.data.data) {
      return response.data.data
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
        .map((item) => ({
          title: item.data.title || item.data.content.match(/^【([^】]*)】(.*)$/)?.[1] || item.data.content,
          url: `https://mktnews.net/flashDetail.html?id=${item.id}`,
          source: '市场新闻',
        }));
    }
    return [];
  } catch (error) {
    console.error('抓取市场新闻失败:', error.message);
    return [];
  }
}

/**
 * 抓取凤凰网热榜
 */
export async function fetchIfeng() {
  try {
    const response = await axios.get('https://www.ifeng.com/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      timeout: 10000,
    });

    const html = response.data;
    const regex = /var\s+allData\s*=\s*(\{[\s\S]*?\});/;
    const match = regex.exec(html);

    if (match) {
      const realData = JSON.parse(match[1]);
      const rawNews = realData.hotNews1 || [];
      return rawNews.map((item) => ({
        title: item.title,
        url: item.url,
        source: '凤凰网',
      }));
    }
    return [];
  } catch (error) {
    console.error('抓取凤凰网失败:', error.message);
    return [];
  }
}

/**
 * 抓取所有新闻源
 */
export async function fetchAllNewsSources() {
  const results = {
    thepaper: [],
    cankao: [],
    wallstreetcn: [],
    jin10: [],
    mktnews: [],
    ifeng: [],
  };

  const promises = [
    fetchThePaper().then(data => {
      results.thepaper = data;
      console.log(`✓ 澎湃新闻: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 澎湃新闻抓取失败:', err.message);
    }),
    fetchCankaoXiaoxi().then(data => {
      results.cankao = data;
      console.log(`✓ 参考消息: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 参考消息抓取失败:', err.message);
    }),
    fetchWallstreetcn().then(data => {
      results.wallstreetcn = data;
      console.log(`✓ 华尔街见闻: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 华尔街见闻抓取失败:', err.message);
    }),
    fetchJin10().then(data => {
      results.jin10 = data;
      console.log(`✓ 金十数据: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 金十数据抓取失败:', err.message);
    }),
    fetchMktnews().then(data => {
      results.mktnews = data;
      console.log(`✓ 市场新闻: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 市场新闻抓取失败:', err.message);
    }),
    fetchIfeng().then(data => {
      results.ifeng = data;
      console.log(`✓ 凤凰网: ${data.length} 条`);
    }).catch(err => {
      console.error('✗ 凤凰网抓取失败:', err.message);
    }),
  ];

  await Promise.allSettled(promises);

  // 合并所有新闻
  const allNews = [
    ...results.thepaper,
    ...results.cankao,
    ...results.wallstreetcn,
    ...results.jin10,
    ...results.mktnews,
    ...results.ifeng,
  ];

  return allNews;
}

