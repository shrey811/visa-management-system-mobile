import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Import Constants safely
let Constants: any;
try {
  Constants = require('expo-constants').default;
} catch (e) {
  Constants = null;
}

export interface NotificationDiagnostics {
  isDevice: boolean;
  isEmulator: boolean;
  hasPlayServices: boolean | null;
  permissionStatus: string;
  canGetToken: boolean;
  token: string | null;
  error: string | null;
  recommendations: string[];
}

/**
 * Comprehensive diagnostic check for notification support
 * Use this to verify if notifications will work on the current device/emulator
 */
export const checkNotificationSupport = async (): Promise<NotificationDiagnostics> => {
  const diagnostics: NotificationDiagnostics = {
    isDevice: Device.isDevice,
    isEmulator: !Device.isDevice,
    hasPlayServices: null,
    permissionStatus: 'undetermined',
    canGetToken: false,
    token: null,
    error: null,
    recommendations: [],
  };

  try {
    // Check if running on physical device or emulator
    if (!Device.isDevice) {
      diagnostics.recommendations.push(
        '⚠️ Running on emulator/simulator. Ensure it has Google Play Services (use Play Store image).'
      );
    }

    // Check permissions
    const { status } = await Notifications.getPermissionsAsync();
    diagnostics.permissionStatus = status;

    if (status !== 'granted') {
      diagnostics.recommendations.push(
        '❌ Notification permission not granted. Request permission from user.'
      );
      return diagnostics;
    }

      // Try to get push token
      try {
        const projectId = Constants
          ? (Constants.expoConfig?.extra?.eas?.projectId ||
             Constants.expoConfig?.extra?.projectId ||
             Constants.easConfig?.projectId)
          : undefined;

      const tokenData = projectId
        ? await Notifications.getExpoPushTokenAsync({ projectId })
        : await Notifications.getExpoPushTokenAsync();

      diagnostics.token = tokenData.data;
      diagnostics.canGetToken = true;
      diagnostics.recommendations.push('✅ Push token obtained successfully!');
    } catch (tokenError: any) {
      diagnostics.error = tokenError.message || 'Failed to get push token';
      diagnostics.canGetToken = false;
      
      if (tokenError.message?.includes('Google Play Services')) {
        diagnostics.hasPlayServices = false;
        diagnostics.recommendations.push(
          '❌ Google Play Services not available. Use a Play Store emulator image.'
        );
      } else {
        diagnostics.recommendations.push(
          `❌ Failed to get push token: ${tokenError.message}`
        );
      }
    }

    // Check Android notification channel
    if (Platform.OS === 'android') {
      try {
        const channels = await Notifications.getNotificationChannelsAsync();
        const defaultChannel = channels.find((ch) => ch.id === 'default');
        
        if (!defaultChannel) {
          diagnostics.recommendations.push(
            '⚠️ Default notification channel not found. Creating one...'
          );
          await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
            sound: 'default',
            enableVibrate: true,
            enableLights: true,
          });
          diagnostics.recommendations.push('✅ Default notification channel created.');
        } else {
          diagnostics.recommendations.push('✅ Notification channel configured.');
        }
      } catch (channelError: any) {
        diagnostics.recommendations.push(
          `⚠️ Channel check failed: ${channelError.message}`
        );
      }
    }

    // Final recommendations
    if (diagnostics.canGetToken && diagnostics.permissionStatus === 'granted') {
      diagnostics.recommendations.push(
        '✅ All checks passed! Notifications should work like Messenger/Instagram.'
      );
    }

  } catch (error: any) {
    diagnostics.error = error.message || 'Unknown error';
    diagnostics.recommendations.push(`❌ Diagnostic check failed: ${error.message}`);
  }

  return diagnostics;
};

/**
 * Test notification - sends a local notification to verify display works
 */
export const sendTestNotification = async () => {
  try {
    // Ensure channel exists on Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
        enableVibrate: true,
        enableLights: true,
      });
    }

    // Schedule a test notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔔 Test Notification',
        body: 'If you see this, notifications are working!',
        sound: true,
        data: { test: true },
      },
      trigger: {
        seconds: 2,
        channelId: 'default',
      },
    });

    return { success: true, message: 'Test notification scheduled!' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

/**
 * Log diagnostics to console in a readable format
 */
export const logDiagnostics = (diagnostics: NotificationDiagnostics) => {
  console.log('\n📱 === NOTIFICATION DIAGNOSTICS ===');
  console.log(`Device Type: ${diagnostics.isDevice ? 'Physical Device' : 'Emulator/Simulator'}`);
  console.log(`Permission Status: ${diagnostics.permissionStatus}`);
  console.log(`Can Get Token: ${diagnostics.canGetToken ? '✅ Yes' : '❌ No'}`);
  if (diagnostics.token) {
    console.log(`Push Token: ${diagnostics.token.substring(0, 20)}...`);
  }
  if (diagnostics.error) {
    console.log(`Error: ${diagnostics.error}`);
  }
  console.log('\n📋 Recommendations:');
  diagnostics.recommendations.forEach((rec, index) => {
    console.log(`${index + 1}. ${rec}`);
  });
  console.log('===================================\n');
};

