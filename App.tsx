import React, { useEffect, useRef } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as StoreProvider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import * as Notifications from 'expo-notifications';

import Toast from 'react-native-toast-message';
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { NotificationProvider } from './src/context/NotificationProvider';
import { fetchNotifications, addNotification } from './src/store/slices/notificationSlice';

import RootNavigator from './src/navigation/RootNavigation';

const ThemedApp = () => {
  const { isDarkMode } = useTheme();

  const lightTheme = {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      primary: '#6200EE',
      background: '#F5F5F5',
    },
  };

  const darkTheme = {
    ...MD3DarkTheme,
    colors: {
      ...MD3DarkTheme.colors,
      primary: '#BB86FC',
      background: '#121212',
    },
  };

  return (
    <PaperProvider theme={isDarkMode ? darkTheme : lightTheme}>
      <SafeAreaProvider>
        <RootNavigator />
        <Toast />
      </SafeAreaProvider>
    </PaperProvider>
  );
};

// Background notification handler (must be outside component)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    // Check if app was opened from a notification tap (when app was killed)
    // This handles the case when user taps notification while app is completely closed
    const checkInitialNotification = async () => {
      const response = await Notifications.getLastNotificationResponseAsync();
      if (response) {
        console.log('App opened from notification tap (killed state):', response);
        const data = response.notification.request.content.data;
        
        // Refresh notifications from backend when app opens from notification
        store.dispatch(fetchNotifications({ page: 1, limit: 20 }));
        
        if (data?.link) {
          // Handle deep linking here
          console.log('Navigate to:', data.link);
        }
      }
    };

    checkInitialNotification();

    // Set up background notification handler (works when app is in background)
    // This ALSO catches Firebase Console test messages that appear as system notifications
    const backgroundSubscription = Notifications.addNotificationReceivedListener((notification) => {
      console.log('\n📬📬📬 BACKGROUND/SYSTEM NOTIFICATION RECEIVED 📬📬📬');
      console.log('⏰ Timestamp:', new Date().toISOString());
      console.log('📬 Title:', notification.request.content.title);
      console.log('📬 Body:', notification.request.content.body);
      console.log('📬 Data:', notification.request.content.data);
      console.log('✅✅✅ NOTIFICATION FROM FIREBASE CONSOLE DETECTED! ✅✅✅');
      console.log('==========================================\n');
      
      // Update Redux store even when app is in background
      const notificationData = notification.request.content.data;
      if (notificationData) {
        store.dispatch(addNotification({
          id: notificationData.id || Date.now().toString(),
          title: notification.request.content.title || '',
          message: notification.request.content.body || '',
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
      
      // Refresh notifications from backend
      store.dispatch(fetchNotifications({ page: 1, limit: 20 }));
    });

    // Set up notification response handler (when user taps notification)
    // This works for both foreground/background AND when app opens from killed state
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification tapped:', response);
      const data = response.notification.request.content.data;
      
      // Refresh notifications when user taps on notification
      store.dispatch(fetchNotifications({ page: 1, limit: 20 }));
      
      if (data?.link) {
        // Handle deep linking here
        console.log('Navigate to:', data.link);
      }
    });

    notificationListener.current = backgroundSubscription;
    responseListener.current = responseSubscription;

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return (
    <StoreProvider store={store}>
      <ThemeProvider>
        <NotificationProvider>
          <ThemedApp />
        </NotificationProvider>
      </ThemeProvider>
    </StoreProvider>
  );
}
