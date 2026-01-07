import main from '../index.js';

/**
 * Vercel Serverless Function 入口
 * 用于Vercel Cron定时任务
 */
export default async function handler(req, res) {
  // 只允许GET请求（Vercel Cron会发送GET请求）
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('Vercel Cron 任务开始执行...');
    await main();
    
    return res.status(200).json({
      success: true,
      message: '任务执行成功',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('任务执行失败:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
}

