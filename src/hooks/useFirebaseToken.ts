/**
 * React Native version of useFcmToken hook
 * Similar to web implementation but uses Expo Push Token
 */

import { useEffect, useState, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { AppState, Platform, Dimensions } from 'react-native';
import * as Device from 'expo-device';
import Toast from 'react-native-toast-message';
import { useAppDispatch, useAppSelector } from './useStore';

// Import Firebase messaging safely (only available in EAS builds)
let messaging: any = null;
let firebaseApp: any = null;
try {
  messaging = require('@react-native-firebase/messaging').default;
  firebaseApp = require('@react-native-firebase/app').default;
} catch (e) {
  // Firebase not available - will use Expo Push Token instead
}
import {
  setFcmToken,
  setNotificationPermissionStatus,
  saveDeviceToken,
  addNotification,
  fetchNotifications,
} from '../store/slices/notificationSlice';
import { fetchExpoPushToken, configureNotificationHandler, setupAndroidChannel } from '../config/firebase';

interface UseFirebaseTokenReturn {
  token: string | null;
  notificationPermissionStatus: string | null;
  error: string | null;
  isLoading: boolean;
}

/**
 * Hook to manage FCM/Expo Push Token lifecycle
 * Similar to web useFcmToken but adapted for React Native
 */
export const useFirebaseToken = (): UseFirebaseTokenReturn => {
  const dispatch = useAppDispatch();
  const { notificationPermissionStatus: reduxStatus } = useAppSelector((state) => state.notification);
  const { user, isLoggedIn } = useAppSelector((state) => state.login);
  
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);
  const firebaseUnsubscribeRef = useRef<(() => void) | null>(null);
  const retryCount = useRef(0);
  const maxRetries = 3;

  // Initialize notification handler and Android channel
  useEffect(() => {
    const initialize = async () => {
      configureNotificationHandler();
      await setupAndroidChannel();
    };
    initialize();
  }, []);

  // Register for push notifications and get token
  const registerForPushNotifications = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Try to get NATIVE FCM token directly first (if Firebase is initialized)
      // This is the token format Firebase Console expects (not Expo Push Token)
      let token: string | null = null;
      let tokenType: 'FCM' | 'EXPO' = 'EXPO';
      
      // Try Firebase NATIVE FCM token if available (REQUIRED for Firebase Console)
      if (messaging && firebaseApp && (Platform.OS === 'android' || Platform.OS === 'ios')) {
        try {
          // Check if Firebase is initialized
          const apps = firebaseApp.apps || [];
          
          if (apps.length === 0) {
            throw new Error('Firebase not initialized');
          }
          const fcmToken = await messaging().getToken();
          if (fcmToken && fcmToken.length > 0) {
            token = fcmToken;
            tokenType = 'FCM';
            
          } else {
            // FCM token is empty
          }
        } catch (firebaseError: any) {
          // Firebase not initialized or error getting token
          if (firebaseError.message?.includes('FirebaseApp is not initialized')) {
          }
        }
      } else {
        if (!messaging || !firebaseApp) {
        }
      }
      
      // Fall back to Expo Push Token ONLY if native FCM token not available
      // NOTE: Expo Push Token may NOT work with Firebase Console directly
      if (!token) {
        try {
          const expoToken = await fetchExpoPushToken();
          if (expoToken && expoToken.length > 0) {
            token = expoToken;
            tokenType = 'EXPO';
          }
        } catch (expoError: any) {
          // If Firebase isn't initialized, don't retry - it's a configuration issue
          if (expoError.message === 'FIREBASE_NOT_INITIALIZED') {
            throw expoError; // Re-throw to stop retries
          }
          // Other errors can be retried
        }
      }

      if (!token) {
        throw new Error('Failed to get push token from both Firebase and Expo');
      }


      // Validate token before setting
      if (!token || token.length < 10) {
        throw new Error('Invalid token received');
      }

      setToken(token);
      dispatch(setFcmToken(token));
      dispatch(setNotificationPermissionStatus('granted'));
      retryCount.current = 0; // Reset retry count on success
      
      // Verify token is still valid after a short delay (only for FCM tokens)
      if (tokenType === 'FCM' && messaging) {
        setTimeout(async () => {
          try {
            const currentToken = await messaging().getToken();
            if (currentToken && currentToken !== token) {
              // Token changed - update it
              setToken(currentToken);
              dispatch(setFcmToken(currentToken));
              
              // Save new token to backend if user is logged in
              const { user } = require('../store/store').store.getState().login;
              if (user?.id) {
                try {
                  const { saveDeviceToken } = require('../store/slices/notificationSlice');
                  await dispatch(saveDeviceToken({
                    deviceToken: currentToken,
                    deviceType: Platform.OS === 'android' ? 'ANDROID' : 'IOS',
                  })).unwrap();
                } catch (saveError) {
                }
              }
            }
          } catch (verifyError: any) {
            // Token verification failed
          }
        }, 3000); // Wait 3 seconds before verification
      }

      return token;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to register for push notifications';
      setError(errorMessage);

      // Don't retry if Firebase isn't initialized (needs rebuild) - it's a configuration issue
      if (err.message === 'FIREBASE_NOT_INITIALIZED' || 
          err.message?.includes('FirebaseApp is not initialized') ||
          err.message?.includes('fcm-credentials')) {
        // Only log detailed error once per hook instance
        if (!(global as any).__FIREBASE_RETRY_ERROR_LOGGED) {
          (global as any).__FIREBASE_RETRY_ERROR_LOGGED = true;
        }
        dispatch(setNotificationPermissionStatus('denied'));
        setIsLoading(false);
        return null;
      }

      // Retry logic with exponential backoff (only for transient errors)
      if (retryCount.current < maxRetries) {
        retryCount.current += 1;
        const delay = Math.pow(2, retryCount.current) * 1000; // Exponential backoff
        
        setTimeout(() => {
          registerForPushNotifications();
        }, delay);
      } else {
        dispatch(setNotificationPermissionStatus('denied'));
        setIsLoading(false);
      }

      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Register for push notifications on mount
  useEffect(() => {
    registerForPushNotifications();
  }, []);

  // Save token to backend when user is logged in
  useEffect(() => {
    const saveTokenToBackend = async () => {
      if (token && isLoggedIn && user?.id) {
        try {
          const deviceType = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';
          const screenData = Dimensions.get('window');
          const emulatorSize = 
            screenData.width < 600 ? 'Small' : 
            screenData.width < 900 ? 'Medium' : 
            screenData.width < 1200 ? 'Large' : 'XLarge';
          await dispatch(
            saveDeviceToken({
              deviceToken: token,
              deviceType: deviceType,
              userId: user.id,
            })
          ).unwrap();
          
        } catch (error) {
        }
      }
    };

    saveTokenToBackend();
  }, [token, isLoggedIn, user?.id, dispatch]);

  // Set up notification listeners (foreground and background)
  // IMPORTANT: This effect depends on token being available
  useEffect(() => {
    // Listener for Expo notifications (works for Expo Push API AND system notifications)
    // This catches notifications that appear in system tray (including Firebase Console test messages)
    notificationListener.current = Notifications.addNotificationReceivedListener(async (notification) => {
      
      const notificationData = notification.request.content.data;
      const title = notification.request.content.title || '';
      const body = notification.request.content.body || '';

      // Add notification to Redux store
      if (notificationData) {
        dispatch(addNotification({
          id: notificationData.id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          title: title,
          message: body,
          link: notificationData.link || null,
          type: 'PUSH',
          status: 'DELIVERED',
          readAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: null,
          updatedBy: null,
          deletedBy: null,
        }));
      }

      // Show toast notification for in-app feedback
      Toast.show({
        type: 'info',
        text1: title || 'New notification',
        text2: body || 'Check your notifications',
        position: 'top',
        visibilityTime: 4000,
      });

      // Refresh notification list from backend
      dispatch(fetchNotifications({ page: 1, limit: 20 }));
    });

    // Listener for when user taps on notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      
      // Refresh notifications when user taps
      dispatch(fetchNotifications({ page: 1, limit: 20 }));
      
      // Handle deep linking if link is provided
      if (data?.link) {
        // You can add navigation logic here using your navigation system
      }
    });

    // Set up Firebase messaging listener for direct FCM notifications (foreground)
    // This handles notifications sent directly from Firebase Console
    const setupFirebaseMessagingListener = async () => {
      
      if (messaging) {
        try {
          // Verify Firebase is initialized
          let firebaseApp: any = null;
          try {
            firebaseApp = require('@react-native-firebase/app').default;
          } catch (e) {
          }
          
          // Test if messaging() is callable
          let messagingInstance: any = null;
          try {
            messagingInstance = messaging();
          } catch (e: any) {
            throw e;
          }
          
          
          // Verify messaging instance has onMessage method
          if (typeof messagingInstance.onMessage !== 'function') {
            throw new Error('messaging().onMessage is not a function');
          }
          
          // Request notification permission for FCM (if not already granted)
          try {
            await messagingInstance.requestPermission();
          } catch (permError: any) {
            // Permission request failed
          }
          
          // IMPORTANT: Firebase Console test messages might NOT trigger onMessage
          // They often go directly to system notifications instead
          // Real FCM messages from backend will trigger this handler
          const unsubscribe = messagingInstance.onMessage(async (remoteMessage: any) => {
          
          try {
            const title = remoteMessage.notification?.title || remoteMessage.data?.title || 'New Notification';
            const body = remoteMessage.notification?.body || remoteMessage.data?.body || '';
            const data = remoteMessage.data || {};


            // Display notification as SYSTEM notification (not in-app)
            // This will appear in the notification tray
            const notificationId = await Notifications.scheduleNotificationAsync({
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

            // Add to Redux store
            // Generate unique ID: use messageId if available, otherwise combine timestamp with random
            const uniqueId = data.id || remoteMessage.messageId || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const notificationPayload = {
              id: uniqueId,
              title: title,
              message: body,
              link: data.link || null,
              type: 'PUSH' as const,
              status: 'DELIVERED' as const,
              readAt: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              createdBy: null,
              updatedBy: null,
              deletedBy: null,
            };
            dispatch(addNotification(notificationPayload));

            // Show toast
            Toast.show({
              type: 'info',
              text1: title,
              text2: body,
              position: 'top',
              visibilityTime: 4000,
            });

            // Refresh notification list
            dispatch(fetchNotifications({ page: 1, limit: 20 }));
            
          } catch (handlerError: any) {
          }
        });


        // Store unsubscribe function for cleanup
        firebaseUnsubscribeRef.current = unsubscribe;
        
        } catch (setupError: any) {
          // Failed to set up Firebase listener
        }
      }
    };
    
    // Call the async setup function
    setupFirebaseMessagingListener().catch((error) => {
      // Error setting up Firebase messaging listener
    });
    
    // Return cleanup function for useEffect
    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
      if (firebaseUnsubscribeRef.current) {
        try {
          firebaseUnsubscribeRef.current();
        } catch (e) {
          // Error unsubscribing Firebase listener
        }
      }
    };
    }, [dispatch, token]); // Added token as dependency to ensure it's set up after token is available

  return {
    token,
    notificationPermissionStatus: reduxStatus,
    error,
    isLoading,
  };
};

export default useFirebaseToken;

