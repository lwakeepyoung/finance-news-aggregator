import { NextRequest, NextResponse } from 'next/server';
import type { MonitoringMetrics } from '@/lib/monitoring';

/**
 * 监控 API 路由
 * 提供系统健康状态和性能指标
 */

// 模拟指标数据（实际项目中应该从 NewsService 获取）
let mockMetrics: MonitoringMetrics = {
  timestamp: new Date().toISOString(),
  totalRequests: 1250,
  successfulRequests: 1180,
  failedRequests: 70,
  averageResponseTime: 850,
  cacheHitRate: 0.75,
  dataSourceStatus: [
    {
      id: 'rss-1',
      type: 'rss',
      name: 'RSS DataSource (Priority: 1)',
      status: 'healthy',
      lastChecked: new Date().toISOString(),
      responseTime: 1200,
      errorRate: 0.05,
      metadata: {
        enabled: true,
        priority: 1,
        feeds: 3,
      },
    },
    {
      id: 'mock-3',
      type: 'mock',
      name: 'Mock DataSource (Priority: 3)',
      status: 'healthy',
      lastChecked: new Date().toISOString(),
      responseTime: 45,
      errorRate: 0,
      metadata: {
        enabled: true,
        priority: 3,
      },
    },
  ],
};

// 模拟实时更新
let metricsUpdateInterval: NodeJS.Timeout;

function updateMockMetrics(): void {
  mockMetrics = {
    ...mockMetrics,
    timestamp: new Date().toISOString(),
    totalRequests: mockMetrics.totalRequests + Math.floor(Math.random() * 10),
    successfulRequests: mockMetrics.successfulRequests + Math.floor(Math.random() * 8),
    failedRequests: mockMetrics.failedRequests + Math.floor(Math.random() * 2),
    averageResponseTime: 800 + Math.floor(Math.random() * 200),
    cacheHitRate: Math.min(0.9, mockMetrics.cacheHitRate + (Math.random() - 0.5) * 0.1),
    dataSourceStatus: mockMetrics.dataSourceStatus.map(ds => ({
      ...ds,
      responseTime: ds.responseTime + (Math.random() - 0.5) * 100,
      lastChecked: new Date().toISOString(),
    })),
  };
}

// 启动指标更新
if (typeof window !== 'undefined') {
  metricsUpdateInterval = setInterval(updateMockMetrics, 5000);
}

/**
 * 获取监控指标
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    switch (type) {
      case 'health':
        // 健康检查端点
        return NextResponse.json({
          status: 'healthy',
          timestamp: new Date().toISOString(),
          version: '1.0.0',
          uptime: process.uptime(),
          memory: process.memoryUsage(),
        });

      case 'metrics':
        // 详细指标端点
        return NextResponse.json(mockMetrics);

      case 'summary':
        // 摘要信息端点
        const summary = {
          timestamp: mockMetrics.timestamp,
          totalRequests: mockMetrics.totalRequests,
          successRate: mockMetrics.totalRequests > 0 ? 
            (mockMetrics.successfulRequests / mockMetrics.totalRequests) * 100 : 0,
          averageResponseTime: mockMetrics.averageResponseTime,
          cacheHitRate: mockMetrics.cacheHitRate * 100,
          dataSourceCount: mockMetrics.dataSourceStatus.length,
          healthyDataSources: mockMetrics.dataSourceStatus.filter(ds => ds.status === 'healthy').length,
        };
        return NextResponse.json(summary);

      case 'data-sources':
        // 数据源状态端点
        return NextResponse.json({
          dataSources: mockMetrics.dataSourceStatus,
          summary: {
            total: mockMetrics.dataSourceStatus.length,
            healthy: mockMetrics.dataSourceStatus.filter(ds => ds.status === 'healthy').length,
            degraded: mockMetrics.dataSourceStatus.filter(ds => ds.status === 'degraded').length,
            unhealthy: mockMetrics.dataSourceStatus.filter(ds => ds.status === 'unhealthy').length,
          },
        });

      default:
        // 默认返回所有信息
        return NextResponse.json({
          health: {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            version: '1.0.0',
          },
          metrics: mockMetrics,
          summary: {
            totalRequests: mockMetrics.totalRequests,
            successRate: mockMetrics.totalRequests > 0 ? 
              (mockMetrics.successfulRequests / mockMetrics.totalRequests) * 100 : 0,
            averageResponseTime: mockMetrics.averageResponseTime,
            cacheHitRate: mockMetrics.cacheHitRate * 100,
          },
        });
    }
  } catch (error) {
    console.error('[Monitoring API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

/**
 * 手动触发健康检查
 */
export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    switch (action) {
      case 'health-check':
        // 模拟运行健康检查
        updateMockMetrics();
        
        return NextResponse.json({
          success: true,
          message: 'Health check completed',
          timestamp: new Date().toISOString(),
          metrics: mockMetrics,
        });

      case 'clear-cache':
        // 模拟清除缓存
        return NextResponse.json({
          success: true,
          message: 'Cache cleared',
          timestamp: new Date().toISOString(),
        });

      case 'reset-metrics':
        // 重置指标
        mockMetrics = {
          timestamp: new Date().toISOString(),
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          averageResponseTime: 0,
          cacheHitRate: 0,
          dataSourceStatus: mockMetrics.dataSourceStatus,
        };
        
        return NextResponse.json({
          success: true,
          message: 'Metrics reset',
          timestamp: new Date().toISOString(),
        });

      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('[Monitoring API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

/**
 * 清理资源
 */
export async function DELETE() {
  if (metricsUpdateInterval) {
    clearInterval(metricsUpdateInterval);
  }
  return NextResponse.json({ message: 'Monitoring stopped' });
}