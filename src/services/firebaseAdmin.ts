/**
 * Firebase Admin SDK Configuration
 * For server-side notification sending
 * 
 * Note: This is for reference. Actual server-side code should be in your backend.
 * This file shows how to structure the admin SDK usage.
 */

/**
 * Example: How to send notifications from your backend
 * 
 * This should be implemented in your Node.js/Express backend, not in the mobile app.
 * 
 * Installation in backend:
 * npm install firebase-admin
 * 
 * Usage:
 */

/*
import * as admin from 'firebase-admin';
import serviceAccount from './service_key.json'; // Download from Firebase Console

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  });
}

const messaging = admin.messaging();

/**
 * Send push notification to a device
 * @param token - FCM/Expo Push Token
 * @param title - Notification title
 * @param message - Notification body
 * @param data - Additional data payload
 */
export const sendPushNotification = async (
  token: string,
  title: string,
  message: string,
  data?: Record<string, any>
) => {
  try {
    // For Expo Push Notifications, use Expo's API
    // For direct FCM, use Firebase Admin SDK
    
    const messagePayload = {
      notification: {
        title: title,
        body: message,
      },
      data: {
        ...data,
        title,
        message,
      },
      token: token, // FCM token or Expo Push Token
    };

    const response = await messaging.send(messagePayload);
    console.log('✅ Successfully sent message:', response);
    return { success: true, messageId: response };
  } catch (error: any) {
    console.error('❌ Error sending message:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send notification to multiple devices
 */
export const sendMulticastNotification = async (
  tokens: string[],
  title: string,
  message: string,
  data?: Record<string, any>
) => {
  try {
    const messagePayload = {
      notification: {
        title: title,
        body: message,
      },
      data: {
        ...data,
        title,
        message,
      },
      tokens: tokens,
    };

    const response = await messaging.sendEachForMulticast(messagePayload);
    console.log(`✅ Successfully sent ${response.successCount} messages`);
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error: any) {
    console.error('❌ Error sending multicast message:', error);
    return { success: false, error: error.message };
  }
};
*/

/**
 * For React Native, you'll call your backend API instead
 * Example API endpoint structure:
 */
export const sendNotificationViaAPI = async (
  token: string,
  title: string,
  message: string,
  link?: string
) => {
  try {
    // Call your backend API endpoint
    const response = await fetch('YOUR_BACKEND_URL/api/send-notification', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add auth headers if needed
      },
      body: JSON.stringify({
        token,
        title,
        message,
        link,
      }),
    });

    const result = await response.json();
    return result;
  } catch (error: any) {
    console.error('❌ Error sending notification via API:', error);
    return { success: false, error: error.message };
  }
};

