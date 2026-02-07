import type { NewsItem, FetchNewsParams, DataSourceConfig } from './types';

/**
 * 数据源健康状态
 */
export interface DataSourceHealth {
  id: string;
  type: string;
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  lastChecked: string;
  responseTime: number;
  errorRate: number;
  lastError?: string;
  metadata?: Record<string, any>;
}

/**
 * 监控指标
 */
export interface MonitoringMetrics {
  timestamp: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  cacheHitRate: number;
  dataSourceStatus: DataSourceHealth[];
}

/**
 * 监控配置
 */
export interface MonitoringConfig {
  enabled: boolean;
  checkInterval: number; // 检查间隔（毫秒）
  timeout: number; // 超时时间（毫秒）
  maxRetries: number;
  alertThresholds: {
    responseTime: number; // 响应时间阈值（毫秒）
    errorRate: number; // 错误率阈值（0-1）
    cacheHitRate: number; // 缓存命中率阈值（0-1）
  };
}

/**
 * 数据源监控器
 */
export class DataSourceMonitor {
  private config: MonitoringConfig;
  private metrics: MonitoringMetrics;
  private healthChecks: Map<string, DataSourceHealth>;
  private intervals: Map<string, NodeJS.Timeout>;
  private callbacks: Set<(metrics: MonitoringMetrics) => void>;

  constructor(config: Partial<MonitoringConfig> = {}) {
    this.config = {
      enabled: true,
      checkInterval: 60000, // 1分钟
      timeout: 10000, // 10秒
      maxRetries: 3,
      alertThresholds: {
        responseTime: 5000, // 5秒
        errorRate: 0.1, // 10%
        cacheHitRate: 0.5, // 50%
      },
      ...config,
    };

    this.metrics = {
      timestamp: new Date().toISOString(),
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      cacheHitRate: 0,
      dataSourceStatus: [],
    };

    this.healthChecks = new Map();
    this.intervals = new Map();
    this.callbacks = new Set();
  }

  /**
   * 启动监控
   */
  start(dataSources: DataSourceConfig[]): void {
    if (!this.config.enabled) {
      console.log('[Monitor] Monitoring is disabled');
      return;
    }

    console.log('[Monitor] Starting monitoring service');
    
    // 初始化数据源健康检查
    dataSources.forEach(config => {
      this.initializeHealthCheck(config);
    });

    // 定期检查所有数据源
    const monitoringInterval = setInterval(() => {
      this.checkAllDataSources(dataSources);
    }, this.config.checkInterval);

    this.intervals.set('monitoring', monitoringInterval);
  }

  /**
   * 停止监控
   */
  stop(): void {
    console.log('[Monitor] Stopping monitoring service');
    
    // 清理所有定时器
    this.intervals.forEach(interval => {
      clearInterval(interval);
    });
    this.intervals.clear();

    // 清理回调
    this.callbacks.clear();
  }

  /**
   * 初始化数据源健康检查
   */
  private initializeHealthCheck(config: DataSourceConfig): void {
    const healthId = `${config.type}-${config.priority}`;
    
    const health: DataSourceHealth = {
      id: healthId,
      type: config.type,
      name: `${config.type} DataSource (Priority: ${config.priority})`,
      status: 'unknown',
      lastChecked: new Date().toISOString(),
      responseTime: 0,
      errorRate: 0,
    };

    this.healthChecks.set(healthId, health);
  }

  /**
   * 检查所有数据源
   */
  private async checkAllDataSources(dataSources: DataSourceConfig[]): Promise<void> {
    const checks = dataSources.map(config => this.checkDataSource(config));
    const results = await Promise.allSettled(checks);

    // 更新指标
    let totalRequests = 0;
    let successfulRequests = 0;
    let totalResponseTime = 0;
    let failedRequests = 0;

    results.forEach((result, index) => {
      const config = dataSources[index];
      const healthId = `${config.type}-${config.priority}`;
      
      if (result.status === 'fulfilled') {
        const health = result.value;
        this.healthChecks.set(healthId, health);
        
        totalRequests++;
        successfulRequests++;
        totalResponseTime += health.responseTime;
      } else {
        failedRequests++;
        
        // 更新错误状态
        const health = this.healthChecks.get(healthId);
        if (health) {
          health.status = 'unhealthy';
          health.lastError = result.reason?.message || 'Unknown error';
          health.responseTime = this.config.timeout;
          this.healthChecks.set(healthId, health);
        }
      }
    });

    // 更新整体指标
    this.updateMetrics(totalRequests, successfulRequests, failedRequests, totalResponseTime);
    
    // 通知回调
    this.notifyCallbacks();
  }

  /**
   * 检查单个数据源
   */
  private async checkDataSource(config: DataSourceConfig): Promise<DataSourceHealth> {
    const healthId = `${config.type}-${config.priority}`;
    const startTime = Date.now();

    try {
      let responseTime = 0;
      let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
      let lastError: string | undefined;

      // 根据数据源类型执行不同的健康检查
      switch (config.type) {
        case 'rss':
          responseTime = await this.checkRssDataSource(config);
          break;
        case 'mcp':
          responseTime = await this.checkMcpDataSource(config);
          break;
        case 'mock':
          responseTime = await this.checkMockDataSource(config);
          break;
        default:
          responseTime = await this.checkGenericDataSource(config);
      }

      // 根据响应时间判断状态
      if (responseTime > this.config.alertThresholds.responseTime) {
        status = 'degraded';
      }

      const health: DataSourceHealth = {
        id: healthId,
        type: config.type,
        name: `${config.type} DataSource (Priority: ${config.priority})`,
        status,
        lastChecked: new Date().toISOString(),
        responseTime,
        errorRate: 0,
        metadata: {
          enabled: config.enabled,
          priority: config.priority,
        },
      };

      return health;

    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      const health: DataSourceHealth = {
        id: healthId,
        type: config.type,
        name: `${config.type} DataSource (Priority: ${config.priority})`,
        status: 'unhealthy',
        lastChecked: new Date().toISOString(),
        responseTime,
        errorRate: 1,
        lastError: error instanceof Error ? error.message : 'Unknown error',
        metadata: {
          enabled: config.enabled,
          priority: config.priority,
        },
      };

      return health;
    }
  }

  /**
   * 检查 RSS 数据源
   */
  private async checkRssDataSource(config: DataSourceConfig): Promise<number> {
    const startTime = Date.now();
    
    try {
      // 模拟 RSS 检查 - 实际项目中应该检查真实的 RSS 端点
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const responseTime = Date.now() - startTime;
      return responseTime;
    } catch (error) {
      throw new Error(`RSS health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 检查 MCP 数据源
   */
  private async checkMcpDataSource(config: DataSourceConfig): Promise<number> {
    const startTime = Date.now();
    
    try {
      const serverUrl = config.options?.serverUrl;
      if (!serverUrl) {
        throw new Error('MCP server URL not configured');
      }

      // 检查 MCP 服务器健康状态
      const response = await fetch(`${serverUrl}/health`, {
        signal: AbortSignal.timeout(this.config.timeout),
      });

      if (!response.ok) {
        throw new Error(`MCP health check returned ${response.status}`);
      }

      const responseTime = Date.now() - startTime;
      return responseTime;
    } catch (error) {
      throw new Error(`MCP health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 检查 Mock 数据源
   */
  private async checkMockDataSource(config: DataSourceConfig): Promise<number> {
    const startTime = Date.now();
    
    try {
      // Mock 数据源总是健康的
      await new Promise(resolve => setTimeout(resolve, 50));
      
      const responseTime = Date.now() - startTime;
      return responseTime;
    } catch (error) {
      throw new Error(`Mock health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 检查通用数据源
   */
  private async checkGenericDataSource(config: DataSourceConfig): Promise<number> {
    const startTime = Date.now();
    
    try {
      // 通用检查 - 检查配置是否有效
      if (!config.enabled) {
        throw new Error('Data source is disabled');
      }

      await new Promise(resolve => setTimeout(resolve, 200));
      
      const responseTime = Date.now() - startTime;
      return responseTime;
    } catch (error) {
      throw new Error(`Generic health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 更新监控指标
   */
  private updateMetrics(
    totalRequests: number,
    successfulRequests: number,
    failedRequests: number,
    totalResponseTime: number
  ): void {
    this.metrics = {
      timestamp: new Date().toISOString(),
      totalRequests: this.metrics.totalRequests + totalRequests,
      successfulRequests: this.metrics.successfulRequests + successfulRequests,
      failedRequests: this.metrics.failedRequests + failedRequests,
      averageResponseTime: totalRequests > 0 ? totalResponseTime / totalRequests : 0,
      cacheHitRate: this.metrics.cacheHitRate,
      dataSourceStatus: Array.from(this.healthChecks.values()),
    };

    // 检查告警阈值
    this.checkAlerts();
  }

  /**
   * 检查告警阈值
   */
  private checkAlerts(): void {
    const { alertThresholds } = this.config;
    const alerts: string[] = [];

    if (this.metrics.averageResponseTime > alertThresholds.responseTime) {
      alerts.push(`High response time: ${this.metrics.averageResponseTime}ms`);
    }

    const errorRate = this.metrics.totalRequests > 0 ? 
      this.metrics.failedRequests / this.metrics.totalRequests : 0;
    
    if (errorRate > alertThresholds.errorRate) {
      alerts.push(`High error rate: ${(errorRate * 100).toFixed(1)}%`);
    }

    if (alerts.length > 0) {
      console.warn(`[Monitor] Health alerts:`, alerts);
    }
  }

  /**
   * 通知回调
   */
  private notifyCallbacks(): void {
    this.callbacks.forEach(callback => {
      try {
        callback(this.metrics);
      } catch (error) {
        console.error('[Monitor] Callback error:', error);
      }
    });
  }

  /**
   * 添加指标回调
   */
  onMetricsUpdate(callback: (metrics: MonitoringMetrics) => void): void {
    this.callbacks.add(callback);
  }

  /**
   * 移除指标回调
   */
  removeMetricsUpdate(callback: (metrics: MonitoringMetrics) => void): void {
    this.callbacks.delete(callback);
  }

  /**
   * 获取当前指标
   */
  getMetrics(): MonitoringMetrics {
    return { ...this.metrics };
  }

  /**
   * 获取数据源健康状态
   */
  getHealthStatus(): DataSourceHealth[] {
    return Array.from(this.healthChecks.values());
  }

  /**
   * 手动触发健康检查
   */
  async runHealthCheck(dataSources: DataSourceConfig[]): Promise<MonitoringMetrics> {
    await this.checkAllDataSources(dataSources);
    return this.getMetrics();
  }
}

/**
 * 默认监控配置
 */
export const defaultMonitoringConfig: MonitoringConfig = {
  enabled: true,
  checkInterval: 60000, // 1分钟
  timeout: 10000, // 10秒
  maxRetries: 3,
  alertThresholds: {
    responseTime: 5000, // 5秒
    errorRate: 0.1, // 10%
    cacheHitRate: 0.5, // 50%
  },
};