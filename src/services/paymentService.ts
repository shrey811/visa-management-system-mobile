import { apiHandler } from './apiHandler';
import { rootConstants } from '../globalConstants/rootConstants';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { postRequest, patchRequest } = apiHandler;

// Storage keys for payment context
export const PAYMENT_STORAGE_KEYS = {
  TRANSACTION_ID: 'payment_transactionId',
  INVOICE_ID: 'payment_invoiceId',
  PROVIDER: 'payment_provider',
  AMOUNT: 'payment_amount',
  INVOICE_NUMBER: 'payment_invoiceNumber',
  PIDX: 'payment_pidx',
  CREATED_AT: 'payment_createdAt',
  EXPIRES_AT: 'payment_expiresAt',
} as const;

export interface InitiatePaymentRequest {
  status: 'INITIATED';
  paymentProvider: 'KHALTI' | 'ESEWA';
  methodType: 'WALLET' | 'CARD' | 'BANK_TRANSFER' | 'CASH' | 'BANK_DEPOSIT' | 'FREE';
  remarks: string;
  amount: number;
}

export interface PaymentResponse {
  data: {
    createdTransaction: {
      id: string;
      status: string;
      paymentProvider: string;
      amount: number;
    };
    paymentData: {
      // Khalti fields
      pidx?: string;
      paymentUrl?: string;
      expiresIn?: number;
      expiresAt?: string;
      // eSewa fields
      transaction_uuid?: string;
      payment_url?: string;
      amount?: string;
      product_code?: string;
      success_url?: string;
      failure_url?: string;
      signed_field_names?: string;
      signature?: string;
    };
  };
}

export interface UpdateTransactionRequest {
  pidx?: string; // For Khalti
  encodedData?: string; // For eSewa
}

export interface StoredPaymentContext {
  transactionId: string;
  invoiceId: string;
  provider: 'KHALTI' | 'ESEWA';
  amount: number;
  invoiceNumber?: string;
  pidx?: string;
  createdAt: string;
  expiresAt?: string;
}

/**
 * Log payment events for debugging
 */
export const logPaymentEvent = (event: string, data: Record<string, any>) => {
  const timestamp = new Date().toISOString();
  console.log(`[PAYMENT ${timestamp}] ${event}:`, JSON.stringify(data, null, 2));
};

/**
 * Store payment context for recovery after app kill/crash
 */
export const storePaymentContext = async (context: StoredPaymentContext): Promise<void> => {
  try {
    logPaymentEvent('STORING_CONTEXT', context);
    await AsyncStorage.multiSet([
      [PAYMENT_STORAGE_KEYS.TRANSACTION_ID, context.transactionId],
      [PAYMENT_STORAGE_KEYS.INVOICE_ID, context.invoiceId],
      [PAYMENT_STORAGE_KEYS.PROVIDER, context.provider],
      [PAYMENT_STORAGE_KEYS.AMOUNT, context.amount.toString()],
      [PAYMENT_STORAGE_KEYS.INVOICE_NUMBER, context.invoiceNumber || ''],
      [PAYMENT_STORAGE_KEYS.PIDX, context.pidx || ''],
      [PAYMENT_STORAGE_KEYS.CREATED_AT, context.createdAt],
      [PAYMENT_STORAGE_KEYS.EXPIRES_AT, context.expiresAt || ''],
    ]);
  } catch (error) {
    logPaymentEvent('STORE_CONTEXT_ERROR', { error });
    throw error;
  }
};

/**
 * Retrieve stored payment context
 */
export const getStoredPaymentContext = async (): Promise<StoredPaymentContext | null> => {
  try {
    const values = await AsyncStorage.multiGet([
      PAYMENT_STORAGE_KEYS.TRANSACTION_ID,
      PAYMENT_STORAGE_KEYS.INVOICE_ID,
      PAYMENT_STORAGE_KEYS.PROVIDER,
      PAYMENT_STORAGE_KEYS.AMOUNT,
      PAYMENT_STORAGE_KEYS.INVOICE_NUMBER,
      PAYMENT_STORAGE_KEYS.PIDX,
      PAYMENT_STORAGE_KEYS.CREATED_AT,
      PAYMENT_STORAGE_KEYS.EXPIRES_AT,
    ]);

    const transactionId = values[0][1];
    const invoiceId = values[1][1];
    const provider = values[2][1] as 'KHALTI' | 'ESEWA' | null;
    const amount = values[3][1];
    const invoiceNumber = values[4][1];
    const pidx = values[5][1];
    const createdAt = values[6][1];
    const expiresAt = values[7][1];

    if (!transactionId || !invoiceId || !provider || !createdAt) {
      return null;
    }

    const context: StoredPaymentContext = {
      transactionId,
      invoiceId,
      provider,
      amount: parseFloat(amount || '0'),
      invoiceNumber: invoiceNumber || undefined,
      pidx: pidx || undefined,
      createdAt,
      expiresAt: expiresAt || undefined,
    };

    logPaymentEvent('RETRIEVED_CONTEXT', context);
    return context;
  } catch (error) {
    logPaymentEvent('GET_CONTEXT_ERROR', { error });
    return null;
  }
};

/**
 * Clear stored payment context
 */
export const clearPaymentContext = async (): Promise<void> => {
  try {
    logPaymentEvent('CLEARING_CONTEXT', {});
    await AsyncStorage.multiRemove([
      PAYMENT_STORAGE_KEYS.TRANSACTION_ID,
      PAYMENT_STORAGE_KEYS.INVOICE_ID,
      PAYMENT_STORAGE_KEYS.PROVIDER,
      PAYMENT_STORAGE_KEYS.AMOUNT,
      PAYMENT_STORAGE_KEYS.INVOICE_NUMBER,
      PAYMENT_STORAGE_KEYS.PIDX,
      PAYMENT_STORAGE_KEYS.CREATED_AT,
      PAYMENT_STORAGE_KEYS.EXPIRES_AT,
    ]);
  } catch (error) {
    logPaymentEvent('CLEAR_CONTEXT_ERROR', { error });
  }
};

/**
 * Check if payment has expired (for Khalti)
 */
export const isPaymentExpired = (expiresAt: string | undefined): boolean => {
  if (!expiresAt) return false;
  const expiryDate = new Date(expiresAt);
  const now = new Date();
  return now > expiryDate;
};

/**
 * Get time remaining until expiry in seconds
 */
export const getExpiryTimeRemaining = (expiresAt: string | undefined): number => {
  if (!expiresAt) return -1;
  const expiryDate = new Date(expiresAt);
  const now = new Date();
  return Math.max(0, Math.floor((expiryDate.getTime() - now.getTime()) / 1000));
};

/**
 * Base64 decode helper for eSewa response
 */
export const base64Decode = (str: string): string => {
  try {
    // Try using global atob if available
    if (typeof atob !== 'undefined') {
      return atob(str);
    }
    // Fallback: manual base64 decoding
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let output = '';
    str = str.replace(/[^A-Za-z0-9\+\/\=]/g, '');
    for (let i = 0; i < str.length; i += 4) {
      const enc1 = chars.indexOf(str.charAt(i));
      const enc2 = chars.indexOf(str.charAt(i + 1));
      const enc3 = chars.indexOf(str.charAt(i + 2));
      const enc4 = chars.indexOf(str.charAt(i + 3));
      const chr1 = (enc1 << 2) | (enc2 >> 4);
      const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
      const chr3 = ((enc3 & 3) << 6) | enc4;
      output += String.fromCharCode(chr1);
      if (enc3 !== 64) output += String.fromCharCode(chr2);
      if (enc4 !== 64) output += String.fromCharCode(chr3);
    }
    return output;
  } catch (e) {
    throw new Error('Base64 decode failed');
  }
};

/**
 * Initiate Khalti payment
 */
export const initiateKhaltiPayment = async (
  invoiceId: string,
  amount: number,
  invoiceNumber?: string
): Promise<PaymentResponse> => {
  logPaymentEvent('INITIATE_KHALTI', { invoiceId, amount, invoiceNumber });
  
  try {
    const response = await postRequest(
      `${rootConstants.PAYMENT_TRANSACTION_INITIATE_URL}/${invoiceId}`,
      {
        status: 'INITIATED',
        paymentProvider: 'KHALTI',
        methodType: 'WALLET',
        remarks: `Payment for invoice ${invoiceId}`,
        amount: amount,
      }
    );
    
    const paymentResponse = response as PaymentResponse;
    logPaymentEvent('KHALTI_INITIATED', {
      transactionId: paymentResponse.data.createdTransaction.id,
      pidx: paymentResponse.data.paymentData.pidx,
      expiresAt: paymentResponse.data.paymentData.expiresAt,
    });

    // Store payment context for recovery
    await storePaymentContext({
      transactionId: paymentResponse.data.createdTransaction.id,
      invoiceId,
      provider: 'KHALTI',
      amount,
      invoiceNumber,
      pidx: paymentResponse.data.paymentData.pidx,
      createdAt: new Date().toISOString(),
      expiresAt: paymentResponse.data.paymentData.expiresAt,
    });

    return paymentResponse;
  } catch (error: any) {
    logPaymentEvent('KHALTI_INITIATE_ERROR', { error: error?.message, invoiceId });
    throw new Error(error?.message || 'Failed to initiate Khalti payment');
  }
};

/**
 * Initiate eSewa payment
 */
export const initiateEsewaPayment = async (
  invoiceId: string,
  amount: number,
  invoiceNumber?: string
): Promise<PaymentResponse> => {
  logPaymentEvent('INITIATE_ESEWA', { invoiceId, amount, invoiceNumber });
  
  try {
    const response = await postRequest(
      `${rootConstants.PAYMENT_TRANSACTION_INITIATE_URL}/${invoiceId}`,
      {
        status: 'INITIATED',
        paymentProvider: 'ESEWA',
        methodType: 'WALLET',
        remarks: `Payment for invoice ${invoiceId}`,
        amount: amount,
      }
    );
    
    const paymentResponse = response as PaymentResponse;
    logPaymentEvent('ESEWA_INITIATED', {
      transactionId: paymentResponse.data.createdTransaction.id,
      transaction_uuid: paymentResponse.data.paymentData.transaction_uuid,
    });

    // Store payment context for recovery
    await storePaymentContext({
      transactionId: paymentResponse.data.createdTransaction.id,
      invoiceId,
      provider: 'ESEWA',
      amount,
      invoiceNumber,
      createdAt: new Date().toISOString(),
    });

    return paymentResponse;
  } catch (error: any) {
    logPaymentEvent('ESEWA_INITIATE_ERROR', { error: error?.message, invoiceId });
    throw new Error(error?.message || 'Failed to initiate eSewa payment');
  }
};

/**
 * Update transaction after payment verification
 * Returns: { status: 'PAID' | 'FAILED' | 'PENDING', message: string }
 */
export const updatePaymentTransaction = async (
  transactionId: string,
  invoiceId: string,
  data: UpdateTransactionRequest
): Promise<{ status: string; message: string; data?: any }> => {
  logPaymentEvent('UPDATE_TRANSACTION', { transactionId, invoiceId, ...data });
  
  try {
    const response = await patchRequest(
      `${rootConstants.PAYMENT_TRANSACTION_UPDATE_URL}/${transactionId}/invoice/${invoiceId}`,
      data as any
    );
    
    logPaymentEvent('TRANSACTION_UPDATED', { transactionId, response });
    
    // Clear payment context on successful update
    await clearPaymentContext();
    
    return response;
  } catch (error: any) {
    logPaymentEvent('UPDATE_TRANSACTION_ERROR', { error: error?.message, transactionId, invoiceId });
    throw new Error(error?.message || 'Failed to update payment transaction');
  }
};

/**
 * Verify a pending payment (manual verification)
 */
export const verifyPendingPayment = async (context: StoredPaymentContext): Promise<{ status: string; message: string }> => {
  logPaymentEvent('VERIFY_PENDING_PAYMENT', context);
  
  try {
    const data: UpdateTransactionRequest = {};
    if (context.provider === 'KHALTI' && context.pidx) {
      data.pidx = context.pidx;
    }
    
    const response = await updatePaymentTransaction(
      context.transactionId,
      context.invoiceId,
      data
    );
    
    return response;
  } catch (error: any) {
    logPaymentEvent('VERIFY_PENDING_ERROR', { error: error?.message });
    throw error;
  }
};

/**
 * Open payment URL in browser/app
 */
export const openPaymentUrl = async (url: string): Promise<boolean> => {
  logPaymentEvent('OPEN_PAYMENT_URL', { url });
  
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      logPaymentEvent('PAYMENT_URL_OPENED', { url });
      return true;
    } else {
      logPaymentEvent('PAYMENT_URL_NOT_SUPPORTED', { url });
      return false;
    }
  } catch (error: any) {
    logPaymentEvent('OPEN_URL_ERROR', { error: error?.message, url });
    return false;
  }
};

/**
 * Generate HTML form for eSewa payment
 * Creates an HTML page that auto-submits a POST form to eSewa
 * This mimics the web behavior where a form is created and submitted
 */
export const generateEsewaPaymentHTML = (
  paymentData: PaymentResponse['data']['paymentData']
): string => {
  if (!paymentData.payment_url) {
    throw new Error('Payment URL is missing');
  }

  // Extract all form fields except payment_url
  const formFields: { [key: string]: string } = {};
  Object.entries(paymentData).forEach(([key, value]) => {
    if (key !== 'payment_url' && value !== undefined && value !== null) {
      formFields[key] = String(value);
    }
  });

  // Generate hidden input fields HTML
  const inputFields = Object.entries(formFields)
    .map(([name, value]) => {
      // Escape HTML special characters
      const escapedName = name.replace(/"/g, '&quot;');
      const escapedValue = String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `    <input type="hidden" name="${escapedName}" value="${escapedValue}">`;
    })
    .join('\n');

  // Create HTML page with auto-submitting form
  const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <title>Redirecting to eSewa...</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background-color: #f5f5f5;
        }
        .loader {
            text-align: center;
            padding: 20px;
        }
        .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #3498db;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        .message {
            color: #333;
            font-size: 16px;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="loader">
        <div class="spinner"></div>
        <div class="message">Redirecting to eSewa payment portal...</div>
    </div>
    <form id="esewaForm" method="POST" action="${paymentData.payment_url}">
${inputFields}
    </form>
    <script>
        // Auto-submit form when page loads
        (function() {
            try {
                document.getElementById('esewaForm').submit();
            } catch (error) {
                console.error('Form submission error:', error);
                // Fallback: try again after a short delay
                setTimeout(function() {
                    document.getElementById('esewaForm').submit();
                }, 100);
            }
        })();
    </script>
</body>
</html>`;

  return html;
};

