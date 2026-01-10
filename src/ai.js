import axios from 'axios';

/**
 * 使用OpenRouter AI总结热榜内容
 * @param {string} content 要总结的内容
 * @param {string} apiKey OpenRouter API Key
 * @returns {Promise<string>} 总结后的内容
 */
export async function summarizeWithAI(content, apiKey) {
  if (!apiKey) {
    throw new Error('OpenRouter API Key 未设置');
  }

  try {
    const prompt = `请从以下新闻中筛选出最重要的20条时政、经济、国际形势相关的新闻，并进行总结。

要求：
1. 只输出时政、经济、国际形势相关内容，过滤掉娱乐、体育、科技等无关内容
2. 选择最重要的20条新闻
3. 每条新闻格式：序号. 标题 [来源]
4. 不要使用markdown格式，使用纯文本，不要使用任何符号如*、#、-等
5. 确保格式符合手机推送显示要求（简洁清晰，每行一条）
6. 总字数控制在1500字以内（约1500个汉字）

输出格式（严格按照以下格式输出）：
【重要新闻】
（这里列出20条新闻，格式：序号. 标题 [来源]）

【对普通人的影响和投资机会】
（这里单独一段，分析这些新闻对普通人的生活、工作和投资可能产生的影响，包括：
- 对日常生活的影响
- 对工作的影响
- 可能的投资机会和风险提示
请用简洁的语言，控制在300字以内）

新闻列表：
${content}

总结：`;

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'mistralai/devstral-2512:free',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 2000, // 增加token数以确保能输出20条新闻和影响分析
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://github.com/your-repo', // 可选，用于统计
          'X-Title': 'Daily News Crawler', // 可选，用于统计
        },
        timeout: 30000, // 30秒超时
      }
    );

    return response.data.choices[0]?.message?.content || '总结生成失败';
  } catch (error) {
    console.error('AI总结失败:', error.message);
    if (error.response) {
      console.error('API响应错误:', error.response.status, error.response.data);
    }
    throw error;
  }
}

