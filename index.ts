import { registerRootComponent } from 'expo';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import App from './App';

// Import Firebase messaging safely (only available in EAS builds)
let messaging: any = null;
try {
  messaging = require('@react-native-firebase/messaging').default;
} catch (e) {
  // Firebase not available - background handler won't be set up
}

// Register background message handler (MUST be at top level, outside React)
// This handles FCM notifications when app is in background or killed
if (messaging && Platform.OS === 'android') {
  try {
    messaging().setBackgroundMessageHandler(async (remoteMessage: any) => {
      try {
        // Display notification using Expo Notifications
        if (remoteMessage.notification) {
          const title = remoteMessage.notification.title || 'New Notification';
          const body = remoteMessage.notification.body || '';
          const data = remoteMessage.data || {};
          
          await Notifications.scheduleNotificationAsync({
            content: {
              title: title,
              body: body,
              data: data,
              sound: true,
              badge: null, // Let system handle badge
              ...(Platform.OS === 'android' && {
                priority: Notifications.AndroidNotificationPriority.HIGH, // HIGH = Show in notification tray
                categoryId: 'default',
              }),
            },
            trigger: null, // Show immediately
          });
        }
      } catch (error: any) {
        // Error handling background message
      }
    });
  } catch (error: any) {
    // Failed to register background message handler
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
