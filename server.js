import main from './index.js';

/**
 * Cronjob 服务器
 * 每分钟执行一次任务，确保每次执行的成功和失败不影响后续
 */
class CronJobServer {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.lastRunTime = null;
    this.runCount = 0;
    this.successCount = 0;
    this.failCount = 0;
  }

  /**
   * 执行单次任务（带完整的错误处理）
   */
  async executeTask() {
    // 如果上一次任务还在运行，跳过本次执行
    if (this.isRunning) {
      console.log(`[${new Date().toISOString()}] 上一次任务仍在执行中，跳过本次执行`);
      return;
    }

    this.isRunning = true;
    this.runCount++;
    const startTime = Date.now();

    try {
      console.log(`\n========== 任务执行 #${this.runCount} ==========`);
      console.log(`开始时间: ${new Date().toLocaleString('zh-CN')}`);
      
      await main();
      
      const duration = Date.now() - startTime;
      this.successCount++;
      this.lastRunTime = new Date();
      
      console.log(`任务执行成功！耗时: ${duration}ms`);
      console.log(`========== 任务完成 #${this.runCount} ==========\n`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.failCount++;
      this.lastRunTime = new Date();
      
      console.error(`\n[错误] 任务执行失败 #${this.runCount}`);
      console.error(`错误信息: ${error.message}`);
      console.error(`错误堆栈: ${error.stack}`);
      console.error(`耗时: ${duration}ms`);
      console.error(`========== 任务失败 #${this.runCount} ==========\n`);
      
      // 错误不影响后续执行，只记录日志
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * 启动 Cronjob 服务器
   * @param {number} intervalMinutes 执行间隔（分钟），默认1分钟
   */
  start(intervalMinutes = 1) {
    const intervalMs = intervalMinutes * 60 * 1000;
    
    console.log('========================================');
    console.log('🚀 Cronjob 服务器启动');
    console.log(`⏰ 执行间隔: ${intervalMinutes} 分钟`);
    console.log(`📊 统计信息将被记录`);
    console.log('========================================\n');

    // 立即执行一次
    this.executeTask();

    // 设置定时任务
    this.intervalId = setInterval(() => {
      this.executeTask();
    }, intervalMs);

    // 优雅退出处理
    process.on('SIGTERM', () => {
      console.log('\n收到 SIGTERM 信号，正在关闭服务器...');
      this.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('\n收到 SIGINT 信号，正在关闭服务器...');
      this.stop();
      process.exit(0);
    });
  }

  /**
   * 停止 Cronjob 服务器
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    console.log('\n========================================');
    console.log('📊 执行统计:');
    console.log(`   总执行次数: ${this.runCount}`);
    console.log(`   成功次数: ${this.successCount}`);
    console.log(`   失败次数: ${this.failCount}`);
    console.log(`   最后执行时间: ${this.lastRunTime ? this.lastRunTime.toLocaleString('zh-CN') : '无'}`);
    console.log('========================================');
    console.log('🛑 Cronjob 服务器已停止');
  }

  /**
   * 获取统计信息
   */
  getStats() {
    return {
      runCount: this.runCount,
      successCount: this.successCount,
      failCount: this.failCount,
      lastRunTime: this.lastRunTime,
      isRunning: this.isRunning,
    };
  }
}

// 启动服务器
const server = new CronJobServer();
server.start(1); // 每分钟执行一次

export default CronJobServer;

