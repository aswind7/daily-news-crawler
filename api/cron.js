import main from '../index.js';

/**
 * Vercel Serverless Function 入口
 * 用于Vercel Cron定时任务（每分钟执行一次）
 * 注意：每次执行的成功和失败不影响后续执行
 */
export default async function handler(req, res) {
  // 只允许GET请求（Vercel Cron会发送GET请求）
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // 立即返回响应，避免超时
  res.status(200).json({
    success: true,
    message: '任务已启动',
    timestamp: new Date().toISOString(),
  });

  // 异步执行任务，不阻塞响应
  (async () => {
    try {
      console.log(`[${new Date().toISOString()}] Vercel Cron 任务开始执行...`);
      await main();
      console.log(`[${new Date().toISOString()}] Vercel Cron 任务执行成功`);
    } catch (error) {
      // 错误不影响后续执行，只记录日志
      console.error(`[${new Date().toISOString()}] Vercel Cron 任务执行失败:`, error.message);
      console.error('错误堆栈:', error.stack);
    }
  })();
}

