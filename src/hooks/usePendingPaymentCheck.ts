import { useEffect, useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { 
    getStoredPaymentContext, 
    clearPaymentContext, 
    isPaymentExpired,
    logPaymentEvent,
    StoredPaymentContext
} from '../services/paymentService';
import { useAppNavigation } from '../services/hooks';

interface PendingPaymentState {
    hasPendingPayment: boolean;
    pendingContext: StoredPaymentContext | null;
    isExpired: boolean;
}

/**
 * Hook to check for pending payments on app start
 * Use this in your main app component or dashboard
 */
export const usePendingPaymentCheck = () => {
    const navigation = useAppNavigation();
    const [state, setState] = useState<PendingPaymentState>({
        hasPendingPayment: false,
        pendingContext: null,
        isExpired: false,
    });

    const checkPendingPayment = useCallback(async () => {
        try {
            const context = await getStoredPaymentContext();
            
            if (!context) {
                setState({
                    hasPendingPayment: false,
                    pendingContext: null,
                    isExpired: false,
                });
                return;
            }

            logPaymentEvent('APP_START_PENDING_PAYMENT_FOUND', context);

            // Check if expired
            const expired = context.expiresAt ? isPaymentExpired(context.expiresAt) : false;

            if (expired) {
                logPaymentEvent('PENDING_PAYMENT_EXPIRED_ON_START', context);
                await clearPaymentContext();
                setState({
                    hasPendingPayment: false,
                    pendingContext: null,
                    isExpired: true,
                });
                return;
            }

            setState({
                hasPendingPayment: true,
                pendingContext: context,
                isExpired: false,
            });
        } catch (error: any) {
            logPaymentEvent('PENDING_PAYMENT_CHECK_ERROR', { error: error?.message });
            setState({
                hasPendingPayment: false,
                pendingContext: null,
                isExpired: false,
            });
        }
    }, []);

    const showPendingPaymentAlert = useCallback(() => {
        if (!state.pendingContext) return;

        const { provider, amount, invoiceId, invoiceNumber } = state.pendingContext;

        Alert.alert(
            'Pending Payment',
            `You have an unverified ${provider} payment${invoiceNumber ? ` for invoice ${invoiceNumber}` : ''}${amount ? ` (NRs. ${amount.toLocaleString()})` : ''}.\n\nWould you like to verify it now?`,
            [
                {
                    text: 'Later',
                    style: 'cancel',
                },
                {
                    text: 'Verify Payment',
                    onPress: () => {
                        navigation.navigate('PendingPayment', { invoiceId });
                    },
                },
                {
                    text: 'Discard',
                    style: 'destructive',
                    onPress: async () => {
                        await clearPaymentContext();
                        setState({
                            hasPendingPayment: false,
                            pendingContext: null,
                            isExpired: false,
                        });
                    },
                },
            ]
        );
    }, [state.pendingContext, navigation]);

    const navigateToPendingPayment = useCallback(() => {
        if (state.pendingContext?.invoiceId) {
            navigation.navigate('PendingPayment', { invoiceId: state.pendingContext.invoiceId });
        }
    }, [state.pendingContext, navigation]);

    const dismissPendingPayment = useCallback(async () => {
        await clearPaymentContext();
        setState({
            hasPendingPayment: false,
            pendingContext: null,
            isExpired: false,
        });
    }, []);

    // Check on mount
    useEffect(() => {
        checkPendingPayment();
    }, [checkPendingPayment]);

    return {
        ...state,
        checkPendingPayment,
        showPendingPaymentAlert,
        navigateToPendingPayment,
        dismissPendingPayment,
    };
};

export default usePendingPaymentCheck;

