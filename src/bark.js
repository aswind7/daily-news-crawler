import axios from 'axios';

/**
 * 截断内容以确保不超过Bark限制
 * Bark限制大约在4000-8000字符，我们设置为6000字符以确保安全
 * @param {string} content 原始内容
 * @param {number} maxLength 最大长度（默认6000）
 * @returns {string} 截断后的内容
 */
function truncateContent(content, maxLength = 6000) {
  if (content.length <= maxLength) {
    return content;
  }

  // 尝试在段落边界截断
  const truncated = content.substring(0, maxLength);
  const lastNewline = truncated.lastIndexOf('\n\n');
  
  if (lastNewline > maxLength * 0.8) {
    // 如果在80%位置之后有段落分隔，在那里截断
    return truncated.substring(0, lastNewline) + '\n\n...（内容过长已截断）';
  }
  
  // 否则在单词边界截断
  const lastSpace = truncated.lastIndexOf('\n');
  if (lastSpace > maxLength * 0.9) {
    return truncated.substring(0, lastSpace) + '\n...（内容过长已截断）';
  }
  
  return truncated + '...（内容过长已截断）';
}

/**
 * 推送消息到Bark
 * @param {string} title 标题
 * @param {string} body 内容
 * @param {string} barkUrl Bark服务器URL（包含设备key）或设备key
 * @returns {Promise<boolean>} 是否推送成功
 */
export async function pushToBark(title, body, barkUrl) {
  if (!barkUrl) {
    throw new Error('Bark URL 未设置');
  }

  try {
    let url = barkUrl.trim();
    let deviceKey = '';

    // 提取设备key
    if (url.startsWith('https://api.day.app/')) {
      // 完整URL格式：https://api.day.app/{key} 或 https://api.day.app/{key}/...
      const parts = url.replace('https://api.day.app/', '').split('/');
      deviceKey = parts[0];
    } else if (!url.startsWith('http')) {
      // 如果只是key，直接使用
      deviceKey = url;
    } else {
      throw new Error('Bark URL 格式不正确，应为: https://api.day.app/{key} 或直接提供key');
    }

    if (!deviceKey) {
      throw new Error('无法提取Bark设备key');
    }

    // 构建POST请求URL
    const postUrl = `https://api.day.app/${deviceKey}`;

    // 截断内容以确保不超过Bark限制
    const truncatedBody = truncateContent(body, 6000);
    
    if (truncatedBody !== body) {
      console.warn(`内容过长（${body.length}字符），已截断至${truncatedBody.length}字符`);
    }

    // 使用POST方式推送（更可靠，支持长内容）
    const response = await axios.post(
      postUrl,
      {
        title: title,
        body: truncatedBody,
        sound: 'bell',
        isArchive: 1, // 自动归档
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    if (response.status === 200 && response.data?.code === 200) {
      console.log('Bark推送成功');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Bark推送失败:', error.message);
    throw error;
  }
}

