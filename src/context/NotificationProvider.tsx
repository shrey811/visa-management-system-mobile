import React, { ReactNode, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import useFcmToken from '../hooks/useFcmToken';
import useFirebaseToken from '../hooks/useFirebaseToken';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { fetchNotifications } from '../store/slices/notificationSlice';
import { initializeFirebase } from '../config/firebase';

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  // Initialize Firebase/Notifications
  useEffect(() => {
    initializeFirebase();
  }, []);

  // Initialize push notifications (token + listeners)
  // Use Firebase token hook for better FCM integration
  // Note: useFirebaseToken handles both Firebase FCM and Expo Push Token fallback
  const { token: firebaseToken } = useFirebaseToken();
  
  // Keep old hook ONLY for notification listeners (not token generation)
  // This prevents duplicate token saves while maintaining notification handling
  // useFcmToken is disabled for token generation to avoid duplicates
  // useFcmToken(); // Disabled to prevent duplicate token saves

  const dispatch = useAppDispatch();
  const { isLoggedIn } = useAppSelector((state) => state.login);
  const appState = useRef(AppState.currentState);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch notifications once when user logs in
  useEffect(() => {
    if (!isLoggedIn) return;
    dispatch(fetchNotifications({ page: 1, limit: 20 }));
  }, [dispatch, isLoggedIn]);

  // Refresh notifications every time the app returns to the foreground
  useEffect(() => {
    if (!isLoggedIn) return;

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        // Immediately fetch when app comes to foreground
        dispatch(fetchNotifications({ page: 1, limit: 20 }));
      }
      appState.current = nextState;
    });

    return () => {
      subscription.remove();
    };
  }, [dispatch, isLoggedIn]);

  // Poll for notifications every 30 seconds when app is in foreground
  useEffect(() => {
    if (!isLoggedIn) {
      // Clear interval if user logs out
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    // Only poll when app is active (foreground)
    const startPolling = () => {
      // Clear any existing interval
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }

      // Set up polling interval (30 seconds)
      pollingIntervalRef.current = setInterval(() => {
        if (AppState.currentState === 'active') {
          dispatch(fetchNotifications({ page: 1, limit: 20 }));
        }
      }, 30000); // 30 seconds
    };

    // Start polling if app is active
    if (AppState.currentState === 'active') {
      startPolling();
    }

    // Handle app state changes
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        // Start polling when app becomes active
        startPolling();
        // Also fetch immediately
        dispatch(fetchNotifications({ page: 1, limit: 20 }));
      } else {
        // Stop polling when app goes to background
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      }
    });

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      subscription.remove();
    };
  }, [dispatch, isLoggedIn]);

  return <>{children}</>;
};

export default NotificationProvider;
