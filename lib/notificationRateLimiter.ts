/**
 * 通知频率限制器
 * 限制通知发送频率，避免用户被过多通知打扰
 */

export class NotificationRateLimiter {
  private STORAGE_KEY = 'finance-news-rate-limit';
  private MAX_NOTIFICATIONS = 3; // 每24小时最多3条
  private WINDOW_MS = 24 * 60 * 60 * 1000; // 24小时

  /**
   * 获取所有通知记录
   */
  private getRecords(): number[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to read rate limit records:', error);
      return [];
    }
  }

  /**
   * 保存通知记录
   */
  private saveRecords(records: number[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Failed to save rate limit records:', error);
    }
  }

  /**
   * 清理过期的记录
   */
  private cleanOldRecords(records: number[]): number[] {
    const now = Date.now();
    return records.filter((timestamp) => now - timestamp < this.WINDOW_MS);
  }

  /**
   * 检查是否可以发送通知
   */
  canSend(): boolean {
    const records = this.cleanOldRecords(this.getRecords());
    return records.length < this.MAX_NOTIFICATIONS;
  }

  /**
   * 记录一次通知发送
   */
  recordNotification(): void {
    const records = this.cleanOldRecords(this.getRecords());
    records.push(Date.now());
    this.saveRecords(records);
  }

  /**
   * 获取下一次可发送通知的时间
   */
  getNextAvailableTime(): Date | null {
    const records = this.cleanOldRecords(this.getRecords());

    if (records.length < this.MAX_NOTIFICATIONS) {
      return null; // 现在就可以发送
    }

    // 找到最早的记录，加上时间窗口
    const oldestRecord = Math.min(...records);
    return new Date(oldestRecord + this.WINDOW_MS);
  }

  /**
   * 获取当前窗口内已发送的通知数量
   */
  getCurrentCount(): number {
    return this.cleanOldRecords(this.getRecords()).length;
  }

  /**
   * 重置所有记录（用于测试或用户操作）
   */
  reset(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}

// 导出单例
export const notificationRateLimiter = new NotificationRateLimiter();
