'use client';

import { useState, useEffect } from 'react';

type PermissionState = NotificationPermission | 'not-supported';

export function useNotification() {
  const [permission, setPermission] = useState<PermissionState>('default');
  const [supported, setSupported] = useState(false);

  // 检查浏览器是否支持通知
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setSupported(true);
      setPermission(Notification.permission);
    } else {
      setSupported(false);
      setPermission('not-supported');
    }
  }, []);

  // 请求通知权限
  const requestPermission = async (): Promise<boolean> => {
    if (!supported) {
      console.warn('Notifications are not supported in this browser');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  };

  // 显示通知
  const showNotification = (
    title: string,
    options?: NotificationOptions & {
      onClick?: () => void;
    }
  ): Notification | null => {
    if (!supported || permission !== 'granted') {
      console.warn('Notification permission not granted');
      return null;
    }

    try {
      const notification = new Notification(title, {
        ...options,
        icon: '/icon-192.png', // 需要添加图标文件
        badge: '/icon-192.png',
      });

      // 处理点击事件
      if (options?.onClick) {
        notification.onclick = () => {
          options.onClick!();
          window.focus();
          notification.close();
        };
      }

      return notification;
    } catch (error) {
      console.error('Failed to show notification:', error);
      return null;
    }
  };

  return {
    supported,
    permission,
    requestPermission,
    showNotification,
  };
}
