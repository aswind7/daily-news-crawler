import OpenAI from 'openai';

/**
 * 使用AI总结热榜内容
 * @param {string} content 要总结的内容
 * @param {string} apiKey OpenAI API Key
 * @returns {Promise<string>} 总结后的内容
 */
export async function summarizeWithAI(content, apiKey) {
  if (!apiKey) {
    throw new Error('OpenAI API Key 未设置');
  }

  const openai = new OpenAI({
    apiKey: apiKey,
  });

  try {
    const prompt = `请用简洁的中文总结以下知乎热榜内容，提取关键信息和趋势，控制在200字以内：

${content}

总结：`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || '总结生成失败';
  } catch (error) {
    console.error('AI总结失败:', error.message);
    throw error;
  }
}

