import axios from 'axios';

/**
 * 截断内容以确保不超过Bark限制
 * Bark限制：4KB，中文字符建议控制在1000-1300个汉字以内
 * 考虑到UTF-8编码，中文字符占3字节，1300汉字约3900字节，加上标题等，设置为3000字符（约1000汉字）以确保安全
 * @param {string} content 原始内容
 * @param {number} maxLength 最大字符数（默认3000字符，约1000汉字）
 * @returns {string} 截断后的内容
 */
function truncateContent(content, maxLength = 3000) {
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
 * 推送消息到Bark（带重试机制）
 * @param {string} title 标题
 * @param {string} body 内容
 * @param {string} barkUrl Bark服务器URL（包含设备key）或设备key
 * @param {number} maxRetries 最大重试次数，默认3次
 * @param {number} retryDelay 重试延迟（毫秒），默认1000ms
 * @returns {Promise<boolean>} 是否推送成功
 */
export async function pushToBark(title, body, barkUrl, maxRetries = 3, retryDelay = 1000) {
  if (!barkUrl) {
    console.error('Bark URL 未设置');
    return false;
  }

  let url = barkUrl.trim();
  let deviceKey = '';

  // 提取设备key
  try {
    if (url.startsWith('https://api.day.app/')) {
      const parts = url.replace('https://api.day.app/', '').split('/');
      deviceKey = parts[0];
    } else if (!url.startsWith('http')) {
      deviceKey = url;
    } else {
      console.error('Bark URL 格式不正确');
      return false;
    }

    if (!deviceKey) {
      console.error('无法提取Bark设备key');
      return false;
    }
  } catch (error) {
    console.error('解析Bark URL失败:', error.message);
    return false;
  }

  // 构建POST请求URL
  const postUrl = `https://api.day.app/${deviceKey}`;

  // 截断内容以确保不超过Bark限制
  const truncatedBody = truncateContent(body, 3000);
  
  if (truncatedBody !== body) {
    console.warn(`内容过长（${body.length}字符），已截断至${truncatedBody.length}字符`);
  }

  // 重试逻辑
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.post(
        postUrl,
        {
          title: title,
          body: truncatedBody,
          sound: 'bell',
          isArchive: 1,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 15000, // 增加超时时间到15秒
        }
      );

      if (response.status === 200 && response.data?.code === 200) {
        if (attempt > 1) {
          console.log(`Bark推送成功（第${attempt}次尝试）`);
        } else {
          console.log('Bark推送成功');
        }
        return true;
      }

      // 如果响应不是200，记录但继续重试
      console.warn(`Bark推送返回异常状态码: ${response.status}, 响应:`, response.data);
    } catch (error) {
      const isLastAttempt = attempt === maxRetries;
      const isRetryableError = 
        error.response?.status >= 500 || // 5xx 服务器错误
        error.response?.status === 502 || // Bad Gateway
        error.response?.status === 503 || // Service Unavailable
        error.response?.status === 504 || // Gateway Timeout
        error.code === 'ECONNRESET' ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ENOTFOUND';

      if (isRetryableError && !isLastAttempt) {
        const delay = retryDelay * attempt; // 指数退避
        console.warn(`Bark推送失败（第${attempt}次尝试）: ${error.message}，${delay}ms后重试...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      } else {
        // 最后一次尝试失败或不可重试的错误
        console.error(`Bark推送失败（第${attempt}次尝试）:`, error.message);
        if (error.response) {
          console.error(`状态码: ${error.response.status}, 响应数据:`, error.response.data);
        }
        if (isLastAttempt) {
          console.error('已达到最大重试次数，推送失败');
        }
        return false;
      }
    }
  }

  return false;
}

