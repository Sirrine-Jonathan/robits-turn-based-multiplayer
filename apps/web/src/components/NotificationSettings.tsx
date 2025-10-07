import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, BellOff } from 'lucide-react';
import { 
  requestNotificationPermission, 
  subscribeToPushNotifications, 
  unsubscribeFromPushNotifications,
  isPushNotificationSupported,
  getCurrentPushSubscription
} from '../utils/pushNotifications';
import { notificationsApi } from '../services/api';

export function NotificationSettings() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    checkNotificationStatus();
  }, []);

  const checkNotificationStatus = async () => {
    if (!isPushNotificationSupported()) return;
    
    setPermission(Notification.permission);
    const subscription = await getCurrentPushSubscription();
    setIsEnabled(!!subscription);
  };

  const updateSubscriptionMutation = useMutation({
    mutationFn: (subscription: PushSubscription | null) => 
      notificationsApi.updatePushSubscription(subscription),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    }
  });

  const handleToggleNotifications = async () => {
    if (!isPushNotificationSupported()) {
      alert('Push notifications are not supported in this browser');
      return;
    }

    setIsLoading(true);
    
    try {
      if (!isEnabled) {
        // Enable notifications
        const permissionResult = await requestNotificationPermission();
        setPermission(permissionResult);
        
        if (permissionResult === 'granted') {
          const subscription = await subscribeToPushNotifications();
          if (subscription) {
            await updateSubscriptionMutation.mutateAsync(subscription);
            setIsEnabled(true);
          }
        }
      } else {
        // Disable notifications
        const success = await unsubscribeFromPushNotifications();
        if (success) {
          await updateSubscriptionMutation.mutateAsync(null);
          setIsEnabled(false);
        }
      }
    } catch (error) {
      console.error('Failed to toggle notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isPushNotificationSupported()) {
    return (
      <div className="flex items-center space-x-3 p-4 bg-gray-700 rounded-lg">
        <BellOff className="w-5 h-5 text-gray-400" />
        <div>
          <p className="text-gray-300 font-medium">Push Notifications</p>
          <p className="text-gray-400 text-sm">Not supported in this browser</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
        <div className="flex items-center space-x-3">
          {isEnabled ? (
            <Bell className="w-5 h-5 text-green-400" />
          ) : (
            <BellOff className="w-5 h-5 text-gray-400" />
          )}
          <div>
            <p className="text-gray-300 font-medium">Push Notifications</p>
            <p className="text-gray-400 text-sm">
              {permission === 'denied' 
                ? 'Blocked - enable in browser settings'
                : isEnabled 
                  ? 'Get notified about game updates and friend requests'
                  : 'Enable to receive notifications'
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={handleToggleNotifications}
          disabled={isLoading || permission === 'denied' || updateSubscriptionMutation.isPending}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            isEnabled
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading || updateSubscriptionMutation.isPending ? 'Loading...' : isEnabled ? 'Disable' : 'Enable'}
        </button>
      </div>

      {/* Test notification button - only show when notifications are enabled */}
      {isEnabled && (
        <div className="p-4 bg-gray-700 rounded-lg">
          <p className="text-gray-300 font-medium mb-2">Test Notifications</p>
          <p className="text-gray-400 text-sm mb-3">
            Send a test notification to verify push notifications are working
          </p>
          <button
            onClick={() => {
              if ('serviceWorker' in navigator && 'Notification' in window) {
                new Notification('Test Notification', {
                  body: 'Push notifications are working correctly!',
                  icon: '/icons/android-chrome-192x192.png'
                });
              }
            }}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
          >
            Send Test Notification
          </button>
        </div>
      )}
    </div>
  );
}
