import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Platform, Modal, AppState, AppStateStatus, Animated, Dimensions, Easing, LayoutAnimation, UIManager } from 'react-native';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppSelector, useAppDispatch } from '../../../hooks/useStore';
import { shallowEqual } from 'react-redux';
import { 
    initiateKhaltiPayment, 
    initiateEsewaPayment, 
    updatePaymentTransaction, 
    generateEsewaPaymentHTML,
    getStoredPaymentContext,
    clearPaymentContext,
    verifyPendingPayment,
    isPaymentExpired,
    getExpiryTimeRemaining,
    logPaymentEvent,
    base64Decode,
    StoredPaymentContext
} from '../../../services/paymentService';
import Toast from 'react-native-toast-message';
import { WebView } from 'react-native-webview';
import { fetchInvoiceDetail, fetchInvoices } from '../../../store/slices/invoiceSlice';

interface RouteParams {
    invoiceId: string;
    totalAmount?: number;
}

type PaymentCategory = 'card' | 'wallet';
type WalletMethod = 'esewa' | 'khalti' | 'ime';
type PaymentState = 'idle' | 'processing' | 'waiting_confirmation' | 'verifying' | 'success' | 'failed';

const PendingPaymentScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useAppDispatch();
    const params = route.params as RouteParams;
    const { invoiceId, totalAmount } = params || {};

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);

    const { invoiceDetailData } = useAppSelector(
        (state) => state.invoice,
        shallowEqual
    );

    const invoiceData = invoiceDetailData?.data;
    const [selectedCategory, setSelectedCategory] = useState<PaymentCategory>('wallet');
    const [selectedWallet, setSelectedWallet] = useState<WalletMethod>('esewa');
    const [paymentState, setPaymentState] = useState<PaymentState>('idle');
    const [isProcessing, setIsProcessing] = useState(false);
    const [currentTransactionId, setCurrentTransactionId] = useState<string | null>(null);
    const [currentInvoiceId, setCurrentInvoiceId] = useState<string | null>(null);
    
    // WebView states - unified for both Khalti and eSewa
    const [showPaymentWebView, setShowPaymentWebView] = useState(false);
    const [paymentWebViewUri, setPaymentWebViewUri] = useState<string | null>(null);
    const [paymentWebViewHtml, setPaymentWebViewHtml] = useState<string | null>(null);
    const [currentProvider, setCurrentProvider] = useState<'KHALTI' | 'ESEWA' | null>(null);
    
    const [pendingContext, setPendingContext] = useState<StoredPaymentContext | null>(null);
    const [expiryTimer, setExpiryTimer] = useState<number>(-1);
    const [showPendingBanner, setShowPendingBanner] = useState(false);
    
    // Prevent double-tap
    const isInitiatingRef = useRef(false);
    const appState = useRef(AppState.currentState);
    const webViewRef = useRef<WebView>(null);
    
    // Animation for WebView modal
    const { height: SCREEN_HEIGHT } = Dimensions.get('window');
    const webViewSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const webViewOpacityAnim = useRef(new Animated.Value(0)).current;

    // Helper to check if URL is a Khalti return URL
    const isKhaltiReturnUrl = (url: string): boolean => {
        // Khalti redirects back to the return_url with pidx parameter
        return url.includes('pidx=') && (
            url.includes('localhost') || 
            url.includes('visaforsuccess') ||
            url.includes('payment/verify') ||
            url.includes('payment/success') ||
            url.includes('payment/failed')
        );
    };

    // Helper to check if URL is an eSewa return URL
    const isEsewaReturnUrl = (url: string): boolean => {
        return url.includes('data=') && (
            url.includes('localhost') ||
            url.includes('visaforsuccess') ||
            url.includes('payment/success') ||
            url.includes('payment/failed')
        );
    };

    // Parse URL parameters
    const parseUrlParams = (url: string): URLSearchParams => {
        try {
            const urlObj = new URL(url);
            return urlObj.searchParams;
        } catch {
            // Fallback for malformed URLs
            const queryString = url.split('?')[1] || '';
            return new URLSearchParams(queryString);
        }
    };

    const formatAmount = (amount: string | number) => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        return numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const totalDue = totalAmount || invoiceData?.totalDueAmount || parseFloat(invoiceData?.totalAmount || '0');

    // Refetch invoices after successful payment
    const refetchInvoiceData = useCallback(() => {
        if (invoiceId) {
            dispatch(fetchInvoiceDetail(invoiceId));
        }
        dispatch(fetchInvoices({}));
    }, [dispatch, invoiceId]);

    // Check for pending payments on mount and when app comes to foreground
    useEffect(() => {
        const checkPendingPayment = async () => {
            const context = await getStoredPaymentContext();
            if (context) {
                logPaymentEvent('FOUND_PENDING_PAYMENT', context);
                setPendingContext(context);
                setShowPendingBanner(true);
                
                // Check if expired (for Khalti)
                if (context.expiresAt && isPaymentExpired(context.expiresAt)) {
                    logPaymentEvent('PENDING_PAYMENT_EXPIRED', { expiresAt: context.expiresAt });
                    Toast.show({
                        type: 'info',
                        text1: 'Payment Session Expired',
                        text2: 'Your previous payment session has expired. Please try again.',
                    });
                    await clearPaymentContext();
                    setPendingContext(null);
                    setShowPendingBanner(false);
                } else if (context.expiresAt) {
                    // Set expiry timer
                    const remaining = getExpiryTimeRemaining(context.expiresAt);
                    setExpiryTimer(remaining);
                }
            }
        };

        checkPendingPayment();

        // Listen for app state changes to detect when user returns
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
                logPaymentEvent('APP_RETURNED_TO_FOREGROUND', {});
                // User returned to app, check if we were waiting for payment
                if (paymentState === 'waiting_confirmation') {
                    // Give user option to verify
                    setPaymentState('idle');
                }
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [paymentState]);

    // Expiry countdown timer
    useEffect(() => {
        if (expiryTimer <= 0) return;
        
        const interval = setInterval(() => {
            setExpiryTimer(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    Toast.show({
                        type: 'warning',
                        text1: 'Payment Session Expiring',
                        text2: 'Your payment session is about to expire.',
                    });
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [expiryTimer > 0]);

    // Deep linking is NOT needed when using in-app WebView
    // The WebView's onNavigationStateChange handles all callbacks directly
    // This is more reliable than deep links, especially on iOS
    
    // Note: If you ever need to support external browser payments (Linking.openURL),
    // you would need to re-enable deep link handling here.

    // Helper to determine if payment was successful based on response
    const isPaymentSuccessful = (response: any): boolean => {
        if (!response) return false;
        
        // Check various possible success indicators in the response
        const statusCode = (response as any)?.statusCode;
        const status = response?.status || response?.data?.status;
        const message = (response?.message || '').toLowerCase();
        const transactionStatus = response?.data?.transaction?.status || response?.data?.status;
        
        // HTTP 200/201 with no error is success
        if (statusCode === 200 || statusCode === 201) {
            return true;
        }
        
        // If we got a response without an error, and it has data, consider it success
        if (response?.data && !response?.error) {
            return true;
        }
        
        // Check status field for success values
        const successStatuses = ['PAID', 'COMPLETED', 'SUCCESS', 'SUCCESSFUL', 'VERIFIED'];
        const normalizedStatus = (status || '').toUpperCase();
        const normalizedTransactionStatus = (transactionStatus || '').toUpperCase();
        
        if (successStatuses.includes(normalizedStatus) || successStatuses.includes(normalizedTransactionStatus)) {
            return true;
        }
        
        // Check message for success indicators
        if (message.includes('success') || message.includes('verified') || message.includes('completed')) {
            return true;
        }
        
        return false;
    };

    const handleKhaltiCallback = async (
        transactionId: string,
        callbackInvoiceId: string,
        pidx: string,
        status: string | null
    ) => {
        logPaymentEvent('KHALTI_CALLBACK', { transactionId, invoiceId: callbackInvoiceId, pidx, status });
        setPaymentState('verifying');
        
        try {
            // ALWAYS verify with backend - don't trust callback status alone
            // Backend is the source of truth
            const response = await updatePaymentTransaction(transactionId, callbackInvoiceId, { pidx });
            
            // Log the full response for debugging
            logPaymentEvent('KHALTI_VERIFICATION_RESPONSE', { 
                fullResponse: response,
                statusCode: (response as any)?.statusCode,
                status: response?.status,
                dataStatus: response?.data?.status,
                message: response?.message 
            });
            
            // Check if payment was successful
            if (isPaymentSuccessful(response)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Successful',
                    text2: response?.message || 'Your payment has been processed successfully.',
                });
                // Refetch invoice data
                refetchInvoiceData();
                // Navigate to InvoiceDetail with smooth transition
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: callbackInvoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                // Check for pending status
                const backendStatus = (response?.status || response?.data?.status || '').toUpperCase();
                if (backendStatus === 'PENDING' || backendStatus === 'PROCESSING') {
                    setPaymentState('idle');
                    Toast.show({
                        type: 'info',
                        text1: 'Payment Pending',
                        text2: response?.message || 'Payment is being processed. Please check back later.',
                    });
                } else {
                    setPaymentState('failed');
                    Toast.show({
                        type: 'error',
                        text1: 'Payment Failed',
                        text2: response?.message || 'Your payment could not be verified.',
                    });
                }
            }
        } catch (error: any) {
            logPaymentEvent('KHALTI_CALLBACK_ERROR', { error: error?.message, errorData: error?.data });
            
            // Check if the error response actually indicates success (some APIs return 200 but our handler throws)
            if (error?.data && isPaymentSuccessful(error.data)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Successful',
                    text2: 'Your payment has been processed successfully.',
                });
                refetchInvoiceData();
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: callbackInvoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                setPaymentState('failed');
                Toast.show({
                    type: 'error',
                    text1: 'Payment Verification Failed',
                    text2: error?.message || 'Failed to verify payment. Please try the "I Already Paid" button.',
                });
            }
        } finally {
            setPendingContext(null);
            setShowPendingBanner(false);
        }
    };

    const handleEsewaCallback = async (
        transactionId: string,
        callbackInvoiceId: string,
        encodedData: string
    ) => {
        logPaymentEvent('ESEWA_CALLBACK', { transactionId, invoiceId: callbackInvoiceId, hasData: !!encodedData });
        setPaymentState('verifying');
        
        try {
            // Decode eSewa data for logging (backend will verify signature)
            let decodedData: any = null;
            try {
                const decodedString = base64Decode(encodedData);
                decodedData = JSON.parse(decodedString);
                logPaymentEvent('ESEWA_DECODED_DATA', decodedData);
            } catch (decodeError: any) {
                logPaymentEvent('ESEWA_DECODE_ERROR', { error: decodeError?.message });
                // Continue anyway - backend will verify
            }

            // ALWAYS send to backend for verification - backend is source of truth
            const response = await updatePaymentTransaction(transactionId, callbackInvoiceId, { encodedData });
            
            // Log the full response for debugging
            logPaymentEvent('ESEWA_VERIFICATION_RESPONSE', { 
                fullResponse: response,
                statusCode: (response as any)?.statusCode,
                status: response?.status,
                dataStatus: response?.data?.status,
                message: response?.message 
            });
            
            // Check if payment was successful
            if (isPaymentSuccessful(response)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Successful',
                    text2: response?.message || 'Your payment has been processed successfully.',
                });
                // Refetch invoice data
                refetchInvoiceData();
                // Navigate to InvoiceDetail with smooth transition
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: callbackInvoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                // Check for pending status
                const backendStatus = (response?.status || response?.data?.status || '').toUpperCase();
                if (backendStatus === 'PENDING' || backendStatus === 'PROCESSING') {
                    setPaymentState('idle');
                    Toast.show({
                        type: 'info',
                        text1: 'Payment Pending',
                        text2: response?.message || 'Payment is being processed. Please check back later.',
                    });
                } else {
                    setPaymentState('failed');
                    Toast.show({
                        type: 'error',
                        text1: 'Payment Failed',
                        text2: response?.message || 'Your payment could not be verified.',
                    });
                }
            }
        } catch (error: any) {
            logPaymentEvent('ESEWA_CALLBACK_ERROR', { error: error?.message, errorData: error?.data });
            
            // Check if the error response actually indicates success
            if (error?.data && isPaymentSuccessful(error.data)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Successful',
                    text2: 'Your payment has been processed successfully.',
                });
                refetchInvoiceData();
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: callbackInvoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                setPaymentState('failed');
                Toast.show({
                    type: 'error',
                    text1: 'Payment Verification Failed',
                    text2: error?.message || 'Failed to verify payment. Please try the "I Already Paid" button.',
                });
            }
        } finally {
            setPendingContext(null);
            setShowPendingBanner(false);
        }
    };

    // Manual verification for "I Already Paid" button
    const handleManualVerify = async () => {
        const context = pendingContext || await getStoredPaymentContext();
        
        if (!context) {
            Toast.show({
                type: 'error',
                text1: 'No Pending Payment',
                text2: 'No pending payment found to verify.',
            });
            return;
        }

        logPaymentEvent('MANUAL_VERIFY_REQUESTED', context);
        setPaymentState('verifying');

        try {
            const response = await verifyPendingPayment(context);
            
            logPaymentEvent('MANUAL_VERIFY_RESPONSE', { 
                fullResponse: response,
                statusCode: (response as any)?.statusCode,
                status: response?.status,
                message: response?.message 
            });
            
            if (isPaymentSuccessful(response)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Verified',
                    text2: response?.message || 'Your payment has been confirmed.',
                });
                refetchInvoiceData();
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: context.invoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                const backendStatus = (response?.status || '').toUpperCase();
                if (backendStatus === 'PENDING' || backendStatus === 'PROCESSING') {
                    setPaymentState('idle');
                    Toast.show({
                        type: 'info',
                        text1: 'Still Processing',
                        text2: response?.message || 'Payment is still being processed.',
                    });
                } else {
                    setPaymentState('failed');
                    Toast.show({
                        type: 'error',
                        text1: 'Payment Not Found',
                        text2: response?.message || 'No successful payment found. Please try again.',
                    });
                }
            }
        } catch (error: any) {
            logPaymentEvent('MANUAL_VERIFY_ERROR', { error: error?.message, errorData: error?.data });
            
            // Check if the error response actually indicates success
            if (error?.data && isPaymentSuccessful(error.data)) {
                setPaymentState('success');
                Toast.show({
                    type: 'success',
                    text1: 'Payment Verified',
                    text2: 'Your payment has been confirmed.',
                });
                refetchInvoiceData();
                setTimeout(() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    (navigation as any).reset({
                        index: 1,
                        routes: [
                            { name: 'Invoices' },
                            { name: 'InvoiceDetail', params: { invoiceId: context.invoiceId } },
                        ],
                    });
                }, 1500);
            } else {
                setPaymentState('failed');
                Toast.show({
                    type: 'error',
                    text1: 'Verification Failed',
                    text2: error?.message || 'Could not verify payment. Please contact support.',
                });
            }
        } finally {
            setPendingContext(null);
            setShowPendingBanner(false);
        }
    };

    // Animate WebView open (slide up from bottom)
    const animateWebViewOpen = useCallback(() => {
        webViewSlideAnim.setValue(SCREEN_HEIGHT);
        webViewOpacityAnim.setValue(0);
        
        Animated.parallel([
            Animated.spring(webViewSlideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }),
            Animated.timing(webViewOpacityAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start();
    }, [webViewSlideAnim, webViewOpacityAnim, SCREEN_HEIGHT]);

    // Animate WebView close (slide down smoothly)
    const animateWebViewClose = useCallback((): Promise<void> => {
        return new Promise((resolve) => {
            Animated.parallel([
                Animated.timing(webViewSlideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 350,
                    easing: Easing.bezier(0.4, 0, 0.2, 1),
                    useNativeDriver: true,
                }),
                Animated.timing(webViewOpacityAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start(() => resolve());
        });
    }, [webViewSlideAnim, webViewOpacityAnim, SCREEN_HEIGHT]);

    // Effect to animate WebView when it becomes visible
    useEffect(() => {
        if (showPaymentWebView) {
            animateWebViewOpen();
        }
    }, [showPaymentWebView, animateWebViewOpen]);

    // Handle WebView close (user cancelled)
    const handleWebViewClose = async () => {
        logPaymentEvent('WEBVIEW_CLOSED_BY_USER', { provider: currentProvider });
        
        // Animate the close first
        await animateWebViewClose();
        
        setShowPaymentWebView(false);
        setPaymentWebViewUri(null);
        setPaymentWebViewHtml(null);
        setPaymentState('idle');
        
        // Don't clear context - user might have completed payment
        // Show option to verify
        Toast.show({
            type: 'info',
            text1: 'Payment Not Confirmed',
            text2: 'If you completed the payment, tap "I Already Paid" to verify.',
        });
    };
    
    // Smooth close for successful payment (no toast, just animate)
    const smoothCloseWebView = async () => {
        await animateWebViewClose();
        setShowPaymentWebView(false);
        setPaymentWebViewUri(null);
        setPaymentWebViewHtml(null);
    };

    const handlePayNow = async () => {
        // Prevent double-tap and clicks during other states
        if (isInitiatingRef.current || isProcessing || paymentState === 'verifying' || paymentState === 'success') {
            logPaymentEvent('PAYMENT_BUTTON_BLOCKED', { isInitiating: isInitiatingRef.current, isProcessing, paymentState });
            return;
        }

        if (!invoiceId) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Invoice ID is missing. Please try again.',
            });
            return;
        }

        isInitiatingRef.current = true;
        setIsProcessing(true);
        setPaymentState('processing');

        const invoiceNumber = invoiceData?.invoiceDisplayId;

        try {
            if (selectedCategory === 'wallet' && selectedWallet === 'khalti') {
                logPaymentEvent('INITIATING_KHALTI', { invoiceId, amount: totalDue });
                
                // Initiate Khalti payment (context is stored in paymentService)
                const response = await initiateKhaltiPayment(invoiceId, totalDue, invoiceNumber);
                
                if (response?.data?.createdTransaction?.id && response?.data?.paymentData?.paymentUrl) {
                    setCurrentTransactionId(response.data.createdTransaction.id);
                    setCurrentInvoiceId(invoiceId);
                    setCurrentProvider('KHALTI');
                    
                    // Set expiry timer if available
                    if (response.data.paymentData.expiresAt) {
                        const remaining = getExpiryTimeRemaining(response.data.paymentData.expiresAt);
                        setExpiryTimer(remaining);
                    }

                    // Open Khalti in WebView (no deep link needed)
                    setPaymentWebViewUri(response.data.paymentData.paymentUrl);
                    setPaymentWebViewHtml(null);
                    setShowPaymentWebView(true);
                    setPaymentState('waiting_confirmation');
                } else {
                    throw new Error('Invalid payment response from server');
                }
            } else if (selectedCategory === 'wallet' && selectedWallet === 'esewa') {
                logPaymentEvent('INITIATING_ESEWA', { invoiceId, amount: totalDue });
                
                // Initiate eSewa payment (context is stored in paymentService)
                const response = await initiateEsewaPayment(invoiceId, totalDue, invoiceNumber);
                
                if (response?.data?.createdTransaction?.id && response?.data?.paymentData?.payment_url) {
                    setCurrentTransactionId(response.data.createdTransaction.id);
                    setCurrentInvoiceId(invoiceId);
                    setCurrentProvider('ESEWA');

                    // Generate HTML form for eSewa POST submission
                    try {
                        const html = generateEsewaPaymentHTML(response.data.paymentData);
                        setPaymentWebViewHtml(html);
                        setPaymentWebViewUri(null);
                        setShowPaymentWebView(true);
                        setPaymentState('waiting_confirmation');
                    } catch (error: any) {
                        logPaymentEvent('ESEWA_HTML_GENERATION_ERROR', { error: error?.message });
                        setPaymentState('idle');
                        Toast.show({
                            type: 'error',
                            text1: 'Error',
                            text2: 'Failed to prepare payment page. Please try again.',
                        });
                    }
                } else {
                    throw new Error('Invalid payment response from server');
                }
            }
        } catch (error: any) {
            logPaymentEvent('PAYMENT_INITIATION_ERROR', { error: error?.message });
            setPaymentState('failed');
            Toast.show({
                type: 'error',
                text1: 'Payment Failed',
                text2: error?.message || 'Failed to initiate payment. Please try again.',
            });
        } finally {
            setIsProcessing(false);
            isInitiatingRef.current = false;
        }
    };

    const handleCancel = () => {
        navigation.goBack();
    };

    const getInvoiceDescription = () => {
        if (!invoiceData) return '';
        const items = invoiceData.invoiceItems || [];
        const firstItem = items[0];
        return firstItem?.description || 'Invoice Payment';
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Pending Payment</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Pending Payment Banner */}
                {showPendingBanner && pendingContext && (
                    <View style={styles.pendingBanner}>
                        <View style={styles.pendingBannerContent}>
                            <Icon name="alert-circle" size={20} color="#FF9500" />
                            <View style={styles.pendingBannerTextContainer}>
                                <Text style={styles.pendingBannerTitle}>Pending Payment</Text>
                                <Text style={styles.pendingBannerSubtitle}>
                                    You have an unverified {pendingContext.provider} payment
                                </Text>
                                {expiryTimer > 0 && (
                                    <Text style={styles.pendingBannerExpiry}>
                                        Expires in: {Math.floor(expiryTimer / 60)}:{String(expiryTimer % 60).padStart(2, '0')}
                                    </Text>
                                )}
                            </View>
                        </View>
                        <TouchableOpacity 
                            style={styles.pendingBannerButton}
                            onPress={handleManualVerify}
                        >
                            <Text style={styles.pendingBannerButtonText}>Verify</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Payment State Indicator */}
                {paymentState === 'verifying' && (
                    <View style={styles.stateIndicator}>
                        <ActivityIndicator size="small" color={theme.primary} />
                        <Text style={[styles.stateText, { color: theme.text }]}>
                            Verifying payment...
                        </Text>
                    </View>
                )}

                {paymentState === 'waiting_confirmation' && (
                    <View style={[styles.stateIndicator, { backgroundColor: isDarkMode ? '#3D3520' : '#FFF3CD' }]}>
                        <Icon name="clock" size={20} color={isDarkMode ? '#FFC107' : '#856404'} />
                        <Text style={[styles.stateText, { color: isDarkMode ? '#FFC107' : '#856404' }]}>
                            Waiting for payment confirmation...
                        </Text>
                    </View>
                )}

                {paymentState === 'success' && (
                    <View style={[styles.stateIndicator, { backgroundColor: isDarkMode ? '#1E3D2F' : '#D4EDDA' }]}>
                        <Icon name="check-circle" size={20} color={isDarkMode ? '#4ADE80' : '#155724'} />
                        <Text style={[styles.stateText, { color: isDarkMode ? '#4ADE80' : '#155724' }]}>
                            Payment successful!
                        </Text>
                    </View>
                )}

                {paymentState === 'failed' && (
                    <View style={[styles.stateIndicator, { backgroundColor: isDarkMode ? '#3D2424' : '#F8D7DA' }]}>
                        <Icon name="x-circle" size={20} color={isDarkMode ? '#FF6B6B' : '#721C24'} />
                        <Text style={[styles.stateText, { color: isDarkMode ? '#FF6B6B' : '#721C24' }]}>
                            Payment failed. Please try again.
                        </Text>
                    </View>
                )}

                {/* Invoice Info */}
                <View style={styles.invoiceInfoSection}>
                    <Text style={[styles.invoiceInfoText, { color: theme.text }]}>
                        Invoice: {invoiceData?.invoiceDisplayId || 'N/A'} - {getInvoiceDescription()}
                    </Text>
                </View>

                {/* Amount to Pay Card */}
                <View style={styles.amountCard}>
                    <Text style={[styles.amountLabel, { color: theme.text }]}>Amounts to pay</Text>
                    <Text style={styles.amountValue}>NRs. {formatAmount(totalDue)}</Text>
                </View>

                {/* Payment Category Selection */}
                <View style={styles.categorySection}>
                    <TouchableOpacity
                        style={[
                            styles.categoryCard,
                            selectedCategory === 'card' && styles.categoryCardSelected,
                            { backgroundColor: theme.cardBackground, borderColor: theme.borderColor },
                            selectedCategory === 'card' && { borderColor: theme.text, borderWidth: 2 },
                            { opacity: 0.5 },
                        ]}
                        onPress={() => {}}
                        disabled={true}
                    >
                        <View style={styles.radioButton}>
                            {selectedCategory === 'card' ? (
                                <View style={[styles.radioButtonInner, { backgroundColor: theme.text }]} />
                            ) : (
                                <View style={[styles.radioButtonOuter, { borderColor: theme.subtext }]} />
                            )}
                        </View>
                        <Icon name="credit-card" size={24} color={selectedCategory === 'card' ? theme.text : theme.subtext} />
                        <View style={styles.categoryInfo}>
                            <Text style={[styles.categoryTitle, { color: selectedCategory === 'card' ? theme.text : theme.subtext }]}>
                                Credit/Debit Card
                            </Text>
                            <Text style={[styles.categorySubtitle, { color: theme.subtext }]}>Visa, Master, Amex</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.categoryCard,
                            selectedCategory === 'wallet' && styles.categoryCardSelected,
                            { backgroundColor: theme.cardBackground, borderColor: theme.borderColor },
                            selectedCategory === 'wallet' && { borderColor: theme.text, borderWidth: 2 },
                        ]}
                        onPress={() => setSelectedCategory('wallet')}
                    >
                        <View style={styles.radioButton}>
                            {selectedCategory === 'wallet' ? (
                                <View style={[styles.radioButtonInner, { backgroundColor: theme.text }]} />
                            ) : (
                                <View style={[styles.radioButtonOuter, { borderColor: theme.subtext }]} />
                            )}
                        </View>
                        <Icon name="smartphone" size={24} color={selectedCategory === 'wallet' ? theme.text : theme.subtext} />
                        <View style={styles.categoryInfo}>
                            <Text style={[styles.categoryTitle, { color: selectedCategory === 'wallet' ? theme.text : theme.subtext }]}>
                                Digital Wallet
                            </Text>
                            <Text style={[styles.categorySubtitle, { color: theme.subtext }]}>ESewa, Khalti IME Pay</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Payment Method Selection */}
                {selectedCategory === 'wallet' && (
                    <View style={styles.methodSection}>
                        <Text style={[styles.methodSectionTitle, { color: theme.text }]}>Payment Method</Text>
                        <Text style={[styles.methodSectionSubtitle, { color: theme.subtext }]}>Choose a payment option</Text>

                        <TouchableOpacity
                            style={[
                                styles.methodCard,
                                selectedWallet === 'esewa' && styles.methodCardSelected,
                                { backgroundColor: theme.cardBackground, borderColor: theme.borderColor },
                                selectedWallet === 'esewa' && { borderColor: theme.text, borderWidth: 2 },
                            ]}
                            onPress={() => setSelectedWallet('esewa')}
                        >
                            <View style={styles.radioButton}>
                                {selectedWallet === 'esewa' ? (
                                    <View style={[styles.radioButtonInner, { backgroundColor: theme.text }]} />
                                ) : (
                                    <View style={[styles.radioButtonOuter, { borderColor: theme.subtext }]} />
                                )}
                            </View>
                            <Icon name="smartphone" size={24} color={selectedWallet === 'esewa' ? theme.text : theme.subtext} />
                            <Text style={[styles.methodTitle, { color: selectedWallet === 'esewa' ? theme.text : theme.subtext }]}>
                                ESewa
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.methodCard,
                                selectedWallet === 'khalti' && styles.methodCardSelected,
                                { backgroundColor: theme.cardBackground, borderColor: theme.borderColor },
                                selectedWallet === 'khalti' && { borderColor: theme.text, borderWidth: 2 },
                            ]}
                            onPress={() => setSelectedWallet('khalti')}
                        >
                            <View style={styles.radioButton}>
                                {selectedWallet === 'khalti' ? (
                                    <View style={[styles.radioButtonInner, { backgroundColor: theme.text }]} />
                                ) : (
                                    <View style={[styles.radioButtonOuter, { borderColor: theme.subtext }]} />
                                )}
                            </View>
                            <Icon name="smartphone" size={24} color={selectedWallet === 'khalti' ? theme.text : theme.subtext} />
                            <Text style={[styles.methodTitle, { color: selectedWallet === 'khalti' ? theme.text : theme.subtext }]}>
                                Khalti IME Pay
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>

            {/* Unified Payment WebView Modal (handles both Khalti and eSewa) */}
            <Modal
                visible={showPaymentWebView}
                animationType="none"
                transparent={true}
                onRequestClose={handleWebViewClose}
            >
                <Animated.View 
                    style={[
                        styles.webViewModalOverlay,
                        { opacity: webViewOpacityAnim }
                    ]}
                />
                <Animated.View 
                    style={[
                        styles.webViewContainer,
                        { transform: [{ translateY: webViewSlideAnim }] }
                    ]}
                >
                    <View style={styles.webViewHeader}>
                        <TouchableOpacity
                            onPress={handleWebViewClose}
                            style={styles.webViewCloseButton}
                        >
                            <Icon name="x" size={24} color={theme.text} />
                        </TouchableOpacity>
                        <Text style={[styles.webViewHeaderTitle, { color: theme.text }]}>
                            {currentProvider === 'KHALTI' ? 'Khalti Payment' : 'eSewa Payment'}
                        </Text>
                        <View style={{ width: 24 }} />
                    </View>
                    {(paymentWebViewUri || paymentWebViewHtml) && (
                        <WebView
                            ref={webViewRef}
                            source={paymentWebViewUri ? { uri: paymentWebViewUri } : { html: paymentWebViewHtml! }}
                            style={styles.webView}
                            onNavigationStateChange={async (navState) => {
                                const url = navState.url;
                                logPaymentEvent('WEBVIEW_NAVIGATION', { url, provider: currentProvider });
                                
                                // ===== KHALTI: Detect return URL with pidx =====
                                if (currentProvider === 'KHALTI' && isKhaltiReturnUrl(url)) {
                                    logPaymentEvent('KHALTI_RETURN_URL_DETECTED', { url });
                                    
                                    // Stop loading more pages
                                    webViewRef.current?.stopLoading?.();
                                    
                                    // Parse URL parameters
                                    const params = parseUrlParams(url);
                                    const pidx = params.get('pidx');
                                    const status = params.get('status');
                                    
                                    logPaymentEvent('KHALTI_CALLBACK_PARAMS', { pidx, status });
                                    
                                    // Smooth close WebView with animation
                                    await smoothCloseWebView();
                                    
                                    // Always verify with backend (source of truth)
                                    if (pidx && currentTransactionId && currentInvoiceId) {
                                        await handleKhaltiCallback(currentTransactionId, currentInvoiceId, pidx, status);
                                    } else if (currentTransactionId && currentInvoiceId) {
                                        // Fallback: verify using stored context
                                        await handleKhaltiCallback(currentTransactionId, currentInvoiceId, '', status);
                                    }
                                    return;
                                }
                                
                                // ===== ESEWA: Detect return URL with data param =====
                                if (currentProvider === 'ESEWA' && isEsewaReturnUrl(url)) {
                                    logPaymentEvent('ESEWA_RETURN_URL_DETECTED', { url });
                                    
                                    // Stop loading more pages
                                    webViewRef.current?.stopLoading?.();
                                    
                                    // Extract data parameter
                                    const dataMatch = url.match(/[?&]data=([^&]+)/);
                                    
                                    // Set verifying state immediately so UI shows "Verifying payment..."
                                    setPaymentState('verifying');
                                    
                                    // Smooth close WebView with animation
                                    await smoothCloseWebView();
                                    
                                    if (dataMatch?.[1] && currentTransactionId && currentInvoiceId) {
                                        await handleEsewaCallback(
                                            currentTransactionId, 
                                            currentInvoiceId, 
                                            decodeURIComponent(dataMatch[1])
                                        );
                                    }
                                    return;
                                }
                            }}
                            onError={(syntheticEvent) => {
                                const { nativeEvent } = syntheticEvent;
                                logPaymentEvent('WEBVIEW_ERROR', { error: nativeEvent, provider: currentProvider });
                                
                                // Don't process error if we're already verifying
                                if (paymentState === 'verifying') {
                                    return;
                                }
                                
                                // Just close WebView and reset state - no error toast
                                setShowPaymentWebView(false);
                                setPaymentWebViewUri(null);
                                setPaymentWebViewHtml(null);
                                setPaymentState('idle');
                            }}
                            onHttpError={(syntheticEvent) => {
                                const { nativeEvent } = syntheticEvent;
                                // Ignore HTTP errors when we're verifying
                                if (paymentState === 'verifying') {
                                    return;
                                }
                                logPaymentEvent('WEBVIEW_HTTP_ERROR', { statusCode: nativeEvent.statusCode, provider: currentProvider });
                            }}
                            javaScriptEnabled={true}
                            domStorageEnabled={true}
                            startInLoadingState={true}
                            scalesPageToFit={true}
                            setSupportMultipleWindows={false}
                            sharedCookiesEnabled={true}
                            originWhitelist={['*']}
                            // Allow third-party cookies for payment providers
                            thirdPartyCookiesEnabled={true}
                            // Enable incognito mode to avoid cached login issues
                            incognito={false}
                            // Allow media playback (some payment UIs use this)
                            mediaPlaybackRequiresUserAction={false}
                            // Render loading indicator
                            renderLoading={() => (
                                <View style={styles.webViewLoading}>
                                    <ActivityIndicator size="large" color={theme.primary} />
                                    <Text style={[styles.webViewLoadingText, { color: theme.subtext }]}>
                                        Loading payment page...
                                    </Text>
                                </View>
                            )}
                        />
                    )}
                </Animated.View>
            </Modal>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
                {/* Pay Now Button */}
                <Button
                    onPress={handlePayNow}
                    variant="black"
                    style={[
                        styles.payNowButton, 
                        (isProcessing || paymentState === 'verifying' || paymentState === 'success') && styles.buttonDisabled
                    ]}
                >
                    <View style={styles.buttonContent}>
                        {isProcessing || paymentState === 'processing' ? (
                            <>
                                <ActivityIndicator size="small" color={isDarkMode ? '#000' : '#fff'} />
                                <Text style={[styles.payNowButtonText, { color: isDarkMode ? '#000' : '#fff', marginLeft: 8 }]}>
                                    Processing...
                                </Text>
                            </>
                        ) : paymentState === 'verifying' ? (
                            <>
                                <ActivityIndicator size="small" color={isDarkMode ? '#000' : '#fff'} />
                                <Text style={[styles.payNowButtonText, { color: isDarkMode ? '#000' : '#fff', marginLeft: 8 }]}>
                                    Verifying...
                                </Text>
                            </>
                        ) : (
                            <>
                                <Icon name="credit-card" size={18} color={isDarkMode ? '#000' : '#fff'} />
                                <Text style={[styles.payNowButtonText, { color: isDarkMode ? '#000' : '#fff' }]}>Pay Now</Text>
                            </>
                        )}
                    </View>
                </Button>

                {/* I Already Paid Button - Show when there might be a pending payment */}
                {/* {(paymentState === 'waiting_confirmation' || paymentState === 'idle' || showPendingBanner) && (
                    <TouchableOpacity 
                        style={[styles.alreadyPaidButton, paymentState === 'verifying' && styles.buttonDisabled]} 
                        onPress={handleManualVerify}
                        disabled={paymentState === 'verifying'}
                    >
                        <Icon name="check-circle" size={18} color="#2196F3" style={{ marginRight: 8 }} />
                        <Text style={styles.alreadyPaidButtonText}>I Already Paid</Text>
                    </TouchableOpacity>
                )} */}

                {/* Cancel Button */}
                <TouchableOpacity 
                    style={[styles.cancelButton, (isProcessing || paymentState === 'verifying') && styles.cancelButtonDisabled]} 
                    onPress={(isProcessing || paymentState === 'verifying') ? undefined : handleCancel}
                    disabled={isProcessing || paymentState === 'verifying'}
                >
                    <Icon name="x" size={18} color="#FF3B30" style={{ marginRight: 8 }} />
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingVertical: 16,
        },
        backButton: {
            padding: 4,
        },
        headerTitle: {
            fontSize: 18,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            color: theme.text,
        },
        content: {
            flex: 1,
            paddingHorizontal: 20,
            paddingTop: 20,
        },
        invoiceInfoSection: {
            marginBottom: 20,
        },
        invoiceInfoText: {
            fontSize: 14,
            fontFamily: 'Poppins',
            lineHeight: 20,
        },
        amountCard: {
            backgroundColor: theme.background === '#121212' ? '#3D2424' : '#FFE5E5',
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
        },
        amountLabel: {
            fontSize: 14,
            fontFamily: 'Poppins',
            marginBottom: 8,
        },
        amountValue: {
            fontSize: 24,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
            color: theme.background === '#121212' ? '#FF6B6B' : '#FF3B30',
        },
        categorySection: {
            marginBottom: 24,
            gap: 12,
        },
        categoryCard: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            gap: 12,
        },
        categoryCardSelected: {
            borderWidth: 2,
        },
        radioButton: {
            width: 20,
            height: 20,
            justifyContent: 'center',
            alignItems: 'center',
        },
        radioButtonOuter: {
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
        },
        radioButtonInner: {
            width: 12,
            height: 12,
            borderRadius: 6,
        },
        categoryInfo: {
            flex: 1,
        },
        categoryTitle: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 4,
        },
        categorySubtitle: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        methodSection: {
            marginBottom: 20,
        },
        methodSectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 4,
        },
        methodSectionSubtitle: {
            fontSize: 12,
            fontFamily: 'Poppins',
            marginBottom: 16,
        },
        methodCard: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            marginBottom: 12,
            gap: 12,
        },
        methodCardSelected: {
            borderWidth: 2,
        },
        methodTitle: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            flex: 1,
        },
        actionButtonsContainer: {
            padding: 20,
            paddingBottom: 20,
        },
        payNowButton: {
            marginBottom: 12,
            marginTop: 0,
        },
        buttonContent: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        payNowButtonText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        cancelButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 14,
            borderRadius: 8,
            backgroundColor: theme.background,
            borderWidth: 1,
            borderColor: '#FF3B30',
        },
        cancelButtonText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            color: '#FF3B30',
        },
        cancelButtonDisabled: {
            opacity: 0.5,
        },
        buttonDisabled: {
            opacity: 0.6,
        },
        webViewModalOverlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        webViewContainer: {
            flex: 1,
            backgroundColor: theme.background,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            overflow: 'hidden',
            marginTop: Platform.OS === 'ios' ? 40 : 24,
        },
        webViewHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingVertical: 16,
            paddingTop: Platform.OS === 'ios' ? 50 : 16,
            backgroundColor: theme.background,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor || '#e0e0e0',
        },
        webViewCloseButton: {
            padding: 4,
        },
        webViewHeaderTitle: {
            fontSize: 18,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        webView: {
            flex: 1,
            backgroundColor: theme.background,
        },
        webViewLoading: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.background,
        },
        webViewLoadingText: {
            marginTop: 12,
            fontSize: 14,
            fontFamily: 'Poppins',
        },
        pendingBanner: {
            backgroundColor: theme.background === '#121212' ? '#3D3520' : '#FFF3CD',
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: theme.background === '#121212' ? '#5C4B1F' : '#FFEEBA',
        },
        pendingBannerContent: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        pendingBannerTextContainer: {
            marginLeft: 12,
            flex: 1,
        },
        pendingBannerTitle: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            color: theme.background === '#121212' ? '#FFC107' : '#856404',
        },
        pendingBannerSubtitle: {
            fontSize: 12,
            fontFamily: 'Poppins',
            color: theme.background === '#121212' ? '#FFD54F' : '#856404',
            marginTop: 2,
        },
        pendingBannerExpiry: {
            fontSize: 11,
            fontFamily: 'Poppins',
            color: theme.background === '#121212' ? '#FFD54F' : '#856404',
            marginTop: 4,
        },
        pendingBannerButton: {
            backgroundColor: theme.background === '#121212' ? '#FFC107' : '#856404',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
        },
        pendingBannerButtonText: {
            color: theme.background === '#121212' ? '#000000' : '#FFFFFF',
            fontSize: 12,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        stateIndicator: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            gap: 12,
        },
        stateText: {
            fontSize: 14,
            fontFamily: 'Poppins',
        },
        alreadyPaidButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 14,
            borderRadius: 8,
            backgroundColor: theme.background,
            borderWidth: 1,
            borderColor: '#2196F3',
            marginBottom: 12,
        },
        alreadyPaidButtonText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            color: '#2196F3',
        },
    });

export default PendingPaymentScreen;

