import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { useAppDispatch, useAppSelector } from './useStore';
import {
  setFcmToken,
  setNotificationPermissionStatus,
  saveDeviceToken,
  addNotification,
  fetchNotifications,
} from '../store/slices/notificationSlice';
import { checkNotificationSupport, logDiagnostics } from '../utils/notificationDiagnostics';

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const useFcmToken = () => {
  const dispatch = useAppDispatch();
  const { notificationPermissionStatus } = useAppSelector((state) => state.notification);
  const { user, isLoggedIn } = useAppSelector((state) => state.login);
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);
  const retryCount = useRef(0);
  const isLoading = useRef(false);

  // Register for push notifications
  const registerForPushNotificationsAsync = async () => {
    if (isLoading.current) return;
    isLoading.current = true;

    try {
      // Note: Emulators CAN support push notifications if they have Google Play Services
      // We'll try to get the token regardless and let it fail gracefully if not supported
      if (!Device.isDevice) {
        console.log('⚠️ Running on emulator/simulator. Push notifications may work if Google Play Services is available.');
      }

      // Check existing permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permission if not already determined
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        dispatch(setNotificationPermissionStatus('denied'));
        isLoading.current = false;
        return null;
      }

      // Get Expo push token (projectId optional depending on build setup)
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ||
        Constants?.expoConfig?.extra?.projectId ||
        Constants?.easConfig?.projectId ||
        undefined;

      const token = projectId
        ? await Notifications.getExpoPushTokenAsync({ projectId })
        : await Notifications.getExpoPushTokenAsync();

      dispatch(setNotificationPermissionStatus('granted'));
      setExpoPushToken(token.data);
      dispatch(setFcmToken(token.data));

      // Configure Android channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      isLoading.current = false;
      return token.data;
    } catch (error: any) {
      const errorMessage = error?.message || '';
      
      // Don't retry if Firebase isn't initialized - it's a configuration issue
      if (errorMessage.includes('FirebaseApp is not initialized') || 
          errorMessage.includes('fcm-credentials')) {
        // Error already logged by useFirebaseToken hook, just stop silently
        dispatch(setNotificationPermissionStatus('denied'));
        isLoading.current = false;
        return null; // Stop retrying
      }
      
      console.error('Error registering for push notifications:', error);
      
      // Retry logic (up to 3 times) - only for transient errors
      if (retryCount.current < 3) {
        retryCount.current += 1;
        console.log(`🔄 Retrying token registration (attempt ${retryCount.current}/3) in 2000ms...`);
        isLoading.current = false;
        setTimeout(() => {
          registerForPushNotificationsAsync();
        }, 2000);
        return null;
      }

      dispatch(setNotificationPermissionStatus('denied'));
      isLoading.current = false;
      return null;
    }
  };

  // Save token to backend when user is logged in
  // NOTE: Disabled to prevent duplicate token saves
  // useFirebaseToken hook handles token saving now
  // This hook is kept only for notification listeners
  useEffect(() => {
    // Token saving disabled - useFirebaseToken handles it
    // This prevents duplicate tokens from being saved
    console.log('ℹ️ useFcmToken: Token saving handled by useFirebaseToken hook');
  }, [expoPushToken, isLoggedIn, user?.id, dispatch]);

  // Register for push notifications on mount
  useEffect(() => {
    const initializeNotifications = async () => {
      // Run diagnostics in development mode
      if (__DEV__) {
        const diagnostics = await checkNotificationSupport();
        logDiagnostics(diagnostics);
      }
      
      // Register for push notifications
      await registerForPushNotificationsAsync();
    };

    initializeNotifications();
  }, []);

  // Set up notification listeners
  useEffect(() => {
    // Listener for notifications received while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(async (notification) => {
      console.log('Foreground notification received:', notification);
      
      // Dispatch action to add notification to Redux store
      const notificationData = notification.request.content.data;
      const title = notification.request.content.title || 'New notification';
      const body = notification.request.content.body || 'Check your notifications';
      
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

        // Native notification banner is automatically shown by Expo's notification handler
        // configured in App.tsx and src/config/firebase.ts
        // No need to schedule a new notification - the received one will display automatically

        // Show toast notification for in-app feedback
        Toast.show({
          type: 'info',
          text1: title,
          text2: body,
          position: 'top',
          visibilityTime: 4000,
        });

        // Refresh notification list/badge to keep in sync with backend
        dispatch(fetchNotifications({ page: 1, limit: 20 }));
      } else {
        // Even if no data, refresh from backend to get latest notifications
        // Native notification is already handled by Expo's notification handler
        dispatch(fetchNotifications({ page: 1, limit: 20 }));
      }
    });

    // Listener for when user taps on notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification tapped:', response);
      const data = response.notification.request.content.data;
      dispatch(fetchNotifications({ page: 1, limit: 20 }));
      
      // Handle deep linking if link is provided
      if (data?.link) {
        // You can navigate to the link using your navigation system
        console.log('Navigate to:', data.link);
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [dispatch]);

  return {
    expoPushToken,
    notificationPermissionStatus,
  };
};

export default useFcmToken;

