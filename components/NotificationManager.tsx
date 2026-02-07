'use client';

import { useNotification } from '@/hooks/useNotification';
import { notificationRateLimiter } from '@/lib/notificationRateLimiter';
import { testNotification } from '@/lib/notificationTemplates';
import { Bell, BellOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface NotificationManagerProps {
  /** 是否显示测试按钮（默认false） */
  showTestButton?: boolean;
  /** 是否显示详细信息（默认false） */
  showDetails?: boolean;
}

export function NotificationManager({
  showTestButton = false,
  showDetails = false,
}: NotificationManagerProps) {
  const { supported, permission, requestPermission, showNotification } = useNotification();
  const currentCount = notificationRateLimiter.getCurrentCount();
  const nextAvailable = notificationRateLimiter.getNextAvailableTime();

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    if (granted) {
      console.log('Notification permission granted');
    } else {
      console.log('Notification permission denied');
    }
  };

  const handleTestNotification = () => {
    if (!notificationRateLimiter.canSend()) {
      alert('通知频率限制：已达到每24小时3条通知的上限');
      return;
    }

    const template = testNotification();
    const notification = showNotification(template.title, {
      body: template.body,
      tag: template.tag,
      data: template.data,
      onClick: () => {
        console.log('Notification clicked');
      },
    });

    if (notification) {
      notificationRateLimiter.recordNotification();
    }
  };

  const getPermissionStatus = () => {
    if (!supported) {
      return {
        icon: <XCircle className="h-5 w-5" />,
        text: '浏览器不支持',
        color: 'text-muted-foreground',
      };
    }

    switch (permission) {
      case 'granted':
        return {
          icon: <CheckCircle className="h-5 w-5 text-green-500" />,
          text: '已授权',
          color: 'text-green-500',
        };
      case 'denied':
        return {
          icon: <XCircle className="h-5 w-5 text-red-500" />,
          text: '已拒绝',
          color: 'text-red-500',
        };
      default:
        return {
          icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
          text: '未授权',
          color: 'text-yellow-500',
        };
    }
  };

  const status = getPermissionStatus();

  return (
    <div className="border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {permission === 'granted' ? (
            <Bell className="h-5 w-5 text-primary" />
          ) : (
            <BellOff className="h-5 w-5 text-muted-foreground" />
          )}
          <div>
            <h3 className="font-semibold">推送通知</h3>
            <div className="flex items-center gap-1 text-sm">
              {status.icon}
              <span className={status.color}>{status.text}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {permission === 'default' && supported && (
            <button
              onClick={handleRequestPermission}
              className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              开启通知
            </button>
          )}

          {showTestButton && permission === 'granted' && (
            <button
              onClick={handleTestNotification}
              disabled={!notificationRateLimiter.canSend()}
              className="px-3 py-1.5 text-sm bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors disabled:opacity-50"
            >
              测试通知
            </button>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
          <div className="grid grid-cols-2 gap-2">
            <div>浏览器支持: {supported ? '是' : '否'}</div>
            <div>已发送: {currentCount}/3 (24h)</div>
            <div className="col-span-2">
              下次可用: {nextAvailable ? nextAvailable.toLocaleString('zh-CN') : '现在'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
