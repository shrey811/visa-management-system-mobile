/**
 * Firebase Configuration for React Native
 * 
 * This file configures Firebase Cloud Messaging (FCM) for push notifications.
 * Similar to web implementation but adapted for React Native/Expo.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Import Firebase modules safely (only available in EAS builds)
let messaging: any = null;
let firebase: any = null;
try {
  messaging = require('@react-native-firebase/messaging').default;
  firebase = require('@react-native-firebase/app').firebase;
} catch (e) {
  // Firebase not available (likely running in Expo Go or Firebase not configured)
}

// Import Constants safely
let Constants: any;
try {
  Constants = require('expo-constants').default;
} catch (e) {
  Constants = null;
}

// Firebase configuration (same as web)
export const firebaseConfig = {
  apiKey: "AIzaSyBCgqMAyQUZJA1bdgAY6kv4nQfGgHVhMy4",
  authDomain: "notify-de72e.firebaseapp.com",
  projectId: "notify-de72e",
  storageBucket: "notify-de72e.firebasestorage.app",
  messagingSenderId: "816209911519",
  appId: "1:816209911519:web:3449ee109684940204536a",
  measurementId: "G-0DH9LV361V",
};

/**
 * Get Expo Push Token (FCM token wrapper for Expo)
 * This is the equivalent of FCM token in React Native
 */
export const fetchExpoPushToken = async (): Promise<string | null> => {
  try {
    // Check if running on device
    if (!Constants?.isDevice) {
    }

    // Check permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return null;
    }

    // Get project ID from Expo config
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.expoConfig?.extra?.projectId ||
      Constants?.easConfig?.projectId ||
      undefined;

    // Get Expo push token (this wraps FCM token)
    const tokenData = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    return tokenData.data;
  } catch (error: any) {
    // Check if error is about Firebase not being initialized
    const errorMessage = error?.message || '';
    if (errorMessage.includes('FirebaseApp is not initialized') || 
        errorMessage.includes('fcm-credentials')) {
      // Only log detailed error once (use a flag to prevent duplicate logs)
      if (!(global as any).__FIREBASE_ERROR_LOGGED) {
        (global as any).__FIREBASE_ERROR_LOGGED = true;
      }
      // Return a special error indicator so we don't retry
      throw new Error('FIREBASE_NOT_INITIALIZED');
    }
    return null;
  }
};

/**
 * Configure notification handler for foreground notifications
 * This ensures notifications appear as system notifications in the notification tray
 */
export const configureNotificationHandler = () => {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      // Return configuration to show as system notification
      return {
        shouldShowBanner: true,      // Show banner at top
        shouldShowList: true,        // Show in notification list/tray
        shouldPlaySound: true,       // Play sound
        shouldSetBadge: true,       // Set badge count
        shouldShowAlert: true,      // Show alert (iOS)
      };
    },
  });
};

/**
 * Set up Android notification channel
 */
export const setupAndroidChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default Notifications',
      description: 'Default notification channel for app notifications',
      importance: Notifications.AndroidImportance.HIGH, // HIGH = Show in notification tray, make sound
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
      enableVibrate: true,
      enableLights: true,
      showBadge: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC, // Show on lock screen
    });
  }
};

/**
 * Initialize Firebase/Notifications
 * Call this on app startup
 */
export const initializeFirebase = async () => {
  try {
    // Configure notification handler (works without Firebase)
    configureNotificationHandler();

    // Set up Android channel (works without Firebase)
    await setupAndroidChannel();

    // Set up Firebase if available
    if (firebase && messaging) {
      try {
        // Check if Firebase is already initialized
        if (firebase.apps && firebase.apps.length > 0) {
          
          // Background message handler is registered in index.ts (must be at top level)
          // Foreground message handler is set up in useFirebaseToken.ts hook
          
          // Handle notification tap when app is opened from background/killed state
          messaging().onNotificationOpenedApp((remoteMessage: any) => {
          });

          // Check if app was opened from a notification tap (killed state)
          messaging()
            .getInitialNotification()
            .then((remoteMessage: any) => {
              if (remoteMessage) {
              }
            });

        } else {
        }
      } catch (firebaseError: any) {
      }
    } else {
    }

    return true;
  } catch (error: any) {
    return false;
  }
};

