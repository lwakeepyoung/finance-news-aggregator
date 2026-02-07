/**
 * 通知模板
 * 统一管理通知的格式和内容
 */

export interface NotificationTemplate {
  title: string;
  body: string;
  icon?: string;
  tag?: string; // 用于替换相同通知
  data?: any; // 附加数据
}

/**
 * 新新闻通知模板
 */
export function newNewsNotification(newsTitle: string, category: string): NotificationTemplate {
  return {
    title: '新财经资讯',
    body: `${category}: ${newsTitle.substring(0, 50)}${newsTitle.length > 50 ? '...' : ''}`,
    tag: `news-${category}`,
    data: { type: 'news', category },
  };
}

/**
 * 重要新闻通知模板
 */
export function importantNewsNotification(newsTitle: string): NotificationTemplate {
  return {
    title: '🔔 重要资讯提醒',
    body: newsTitle.substring(0, 80),
    tag: 'important-news',
    data: { type: 'important-news' },
  };
}

/**
 * 市场动态通知模板
 */
export function marketUpdateNotification(updates: string[]): NotificationTemplate {
  return {
    title: '市场动态更新',
    body: updates.slice(0, 3).join('; '),
    tag: 'market-update',
    data: { type: 'market-update' },
  };
}

/**
 * 测试通知模板
 */
export function testNotification(): NotificationTemplate {
  return {
    title: '财经新闻聚合',
    body: '测试通知：您的通知功能正常工作！',
    tag: 'test',
    data: { type: 'test' },
  };
}
