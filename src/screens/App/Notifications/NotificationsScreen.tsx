import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    AppState,
    Platform,
    Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import AppLayout from '../../../layouts/AppLayout';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import {
    fetchNotifications,
    updateNotificationStatus,
    updateNotificationStatusBulk,
} from '../../../store/slices/notificationSlice';
import { formatDate } from '../../../utils/formatDate';
import Toast from 'react-native-toast-message';
import { useAppNavigation } from '../../../services/hooks';

const NotificationsScreen = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme, isDarkMode);
    const dispatch = useAppDispatch();
    const navigation = useAppNavigation();

    const { notificationListData, notificationDataLoading, unreadCount, fcmToken } = useAppSelector(
        (state) => state.notification
    );
    const { user } = useAppSelector((state) => state.login);


    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [refreshing, setRefreshing] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const appState = useRef(AppState.currentState);

    useEffect(() => {
        loadNotifications();
    }, [page]);

    // Refresh notifications when screen is focused
    useFocusEffect(
        useCallback(() => {
            // Immediately fetch when screen is focused
            loadNotifications();
            
            // Set up polling every 15 seconds when screen is focused
            const startPolling = () => {
                if (pollingIntervalRef.current) {
                    clearInterval(pollingIntervalRef.current);
                }
                pollingIntervalRef.current = setInterval(() => {
                    if (AppState.currentState === 'active') {
                        loadNotifications();
                    }
                }, 15000); // Poll every 15 seconds when screen is active
            };

            if (AppState.currentState === 'active') {
                startPolling();
            }

            // Handle app state changes
            const subscription = AppState.addEventListener('change', (nextState) => {
                if (nextState === 'active') {
                    startPolling();
                    loadNotifications(); // Fetch immediately when app becomes active
                } else {
                    // Stop polling when app goes to background
                    if (pollingIntervalRef.current) {
                        clearInterval(pollingIntervalRef.current);
                        pollingIntervalRef.current = null;
                    }
                }
                appState.current = nextState;
            });

            return () => {
                // Cleanup: stop polling when screen loses focus
                if (pollingIntervalRef.current) {
                    clearInterval(pollingIntervalRef.current);
                    pollingIntervalRef.current = null;
                }
                subscription.remove();
            };
        }, [])
    );

    const loadNotifications = async () => {
        try {
            const result = await dispatch(
                fetchNotifications({ page, limit })
            ).unwrap();

            // Check if we've reached the last page
            if (result.meta.page >= result.meta.total_pages) {
                setHasMore(false);
            } else {
                setHasMore(true);
            }
        } catch (error) {
            // Error loading notifications
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        setPage(1);
        setHasMore(true);
        try {
            await dispatch(fetchNotifications({ page: 1, limit })).unwrap();
        } finally {
            setRefreshing(false);
        }
    };

    // Cleanup polling on unmount
    useEffect(() => {
        return () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
        };
    }, []);

    const loadMore = () => {
        if (hasMore && !notificationDataLoading) {
            setPage((prev) => prev + 1);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await dispatch(updateNotificationStatus({ id, status: 'READ' })).unwrap();
        } catch (error) {
            // Error marking notification as read
        }
    };

    const markAllAsRead = async () => {
        const unreadIds = notificationListData
            .filter((n) => n.status !== 'READ' && !n.readAt)
            .map((n) => n.id);

        if (unreadIds.length > 0) {
            try {
                await dispatch(
                    updateNotificationStatusBulk({
                        notificationIds: unreadIds,
                        status: 'READ',
                    })
                ).unwrap();
            } catch (error) {
                // Error marking all as read
            }
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return formatDate(date);
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'PUSH':
                return 'bell';
            case 'EMAIL':
                return 'mail';
            case 'SMS':
                return 'message-square';
            default:
                return 'bell';
        }
    };

    const handleNotificationPress = async (notification: any) => {
        // Mark as read first
        await markAsRead(notification.id);

        // Handle navigation if link exists
        if (notification.link) {
            // Extract applicationId from link like "/user/dashboard/applications/{applicationId}"
            const linkMatch = notification.link.match(/\/applications\/([a-f0-9-]+)/i);
            if (linkMatch && linkMatch[1]) {
                const applicationId = linkMatch[1];
                navigation.navigate('VisaApplicationDetails', { applicationId });
            }
        }
    };


    return (
        <AppLayout title="Notifications">
            <View style={styles.container}>
                {/* Header Actions */}
                <View style={styles.headerActions}>
                    {unreadCount > 0 && (
                        <TouchableOpacity
                            style={styles.markAllButton}
                            onPress={markAllAsRead}
                        >
                            <Text style={styles.markAllText}>Mark all as read</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Notifications List */}
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    showsVerticalScrollIndicator={false}
                >
                    {notificationDataLoading && notificationListData.length === 0 ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={theme.primary} />
                            <Text style={[styles.loadingText, { color: theme.text }]}>
                                Loading notifications...
                            </Text>
                        </View>
                    ) : notificationListData.length > 0 ? (
                        <>
                            {notificationListData.map((notification, index) => {
                                const isRead = notification.status === 'READ' || notification.readAt !== null;
                                // Use combination of id and index to ensure unique keys
                                const uniqueKey = notification.id ? `${notification.id}-${index}` : `notification-${index}-${Date.now()}`;
                                return (
                                    <TouchableOpacity
                                        key={uniqueKey}
                                        style={[
                                            styles.notificationItem,
                                            { backgroundColor: isDarkMode ? theme.cardBackground : '#FFFFFF' },
                                            !isRead && styles.unreadNotification,
                                        ]}
                                        onPress={() => handleNotificationPress(notification)}
                                    >
                                        <View style={styles.notificationContent}>
                                            <View
                                                style={[
                                                    styles.iconContainer,
                                                    { backgroundColor: theme.iconBackGroundColor },
                                                ]}
                                            >
                                                <Icon
                                                    name={getNotificationIcon(notification.type)}
                                                    size={20}
                                                    color={theme.primary}
                                                />
                                            </View>
                                            <View style={styles.textContainer}>
                                                <Text style={[styles.notificationTitle, { color: theme.text }]}>
                                                    {notification.title}
                                                </Text>
                                                <Text style={[styles.notificationMessage, { color: theme.subtext }]}>
                                                    {notification.message}
                                                </Text>
                                                <Text style={[styles.notificationTime, { color: theme.subtext }]}>
                                                    {formatTimeAgo(notification.createdAt)}
                                                </Text>
                                            </View>
                                            {!isRead && (
                                                <View style={styles.unreadDot} />
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}

                            {hasMore && (
                                <TouchableOpacity
                                    style={styles.loadMoreButton}
                                    onPress={loadMore}
                                    disabled={notificationDataLoading}
                                >
                                    {notificationDataLoading ? (
                                        <ActivityIndicator size="small" color={theme.primary} />
                                    ) : (
                                        <Text style={[styles.loadMoreText, { color: theme.primary }]}>
                                            Load More
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </>
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Icon name="bell-off" size={64} color={theme.subtext} />
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                All caught up!
                            </Text>
                            <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
                                No new notifications
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </View>
        </AppLayout>
    );
};

const getStyles = (theme: any, isDarkMode: boolean) => {
    const { width: screenWidth } = Dimensions.get('window');
    const isSmallScreen = screenWidth < 375; // iPhone SE, small phones
    const isMediumScreen = screenWidth >= 375 && screenWidth < 414; // iPhone 8, 11, etc.
    const isLargeScreen = screenWidth >= 414; // iPhone Pro Max, larger phones
    
    // Responsive values
    const horizontalPadding = isSmallScreen ? 12 : isMediumScreen ? 16 : 20;
    const verticalPadding = isSmallScreen ? 10 : 12;
    const buttonPadding = isSmallScreen ? 8 : 10;
    const notificationPadding = isSmallScreen ? 12 : isMediumScreen ? 14 : 16;
    const iconSize = isSmallScreen ? 36 : 40;
    const titleFontSize = isSmallScreen ? 14 : isMediumScreen ? 15 : 16;
    const messageFontSize = isSmallScreen ? 13 : 14;
    const timeFontSize = isSmallScreen ? 11 : 12;
    
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.appBackground,
        },
        headerActions: {
            paddingHorizontal: horizontalPadding,
            paddingVertical: verticalPadding,
            backgroundColor: theme.cardBackground,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
            flexDirection: 'row',
            justifyContent: 'flex-start',
            alignItems: 'center',
        },
        markAllButton: {
            paddingVertical: buttonPadding,
        },
        markAllText: {
            fontSize: isSmallScreen ? 13 : 14,
            fontWeight: '600',
            color: theme.primary,
            fontFamily: 'Poppins-SemiBold',
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            padding: horizontalPadding,
            gap: isSmallScreen ? 10 : 12,
            paddingBottom: 20,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 40,
            paddingHorizontal: horizontalPadding,
        },
        loadingText: {
            fontSize: isSmallScreen ? 13 : 14,
            fontFamily: 'Poppins-Regular',
            textAlign: 'center',
        },
        notificationItem: {
            borderRadius: 12,
            padding: notificationPadding,
            marginBottom: isSmallScreen ? 6 : 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 4,
            elevation: 2,
            width: '100%',
        },
        unreadNotification: {
            borderLeftWidth: 4,
            borderLeftColor: theme.primary,
        },
        notificationContent: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: isSmallScreen ? 10 : 12,
            flex: 1,
        },
        iconContainer: {
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize / 2,
            justifyContent: 'center',
            alignItems: 'center',
            flexShrink: 0,
        },
        textContainer: {
            flex: 1,
            minWidth: 0, // Important for text wrapping
        },
        notificationTitle: {
            fontSize: titleFontSize,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 4,
            color: theme.text,
            flexWrap: 'wrap',
        },
        notificationMessage: {
            fontSize: messageFontSize,
            fontFamily: 'Poppins-Regular',
            marginBottom: 4,
            lineHeight: isSmallScreen ? 18 : 20,
            color: theme.subtext,
            flexWrap: 'wrap',
        },
        notificationTime: {
            fontSize: timeFontSize,
            fontFamily: 'Poppins-Regular',
            marginTop: 4,
            color: theme.subtext,
        },
        unreadDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.primary,
            marginTop: 6,
            flexShrink: 0,
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 60,
            gap: 12,
            paddingHorizontal: horizontalPadding,
        },
        emptyText: {
            fontSize: isSmallScreen ? 16 : isMediumScreen ? 17 : 18,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            textAlign: 'center',
            paddingHorizontal: horizontalPadding,
        },
        emptySubtext: {
            fontSize: isSmallScreen ? 13 : 14,
            fontFamily: 'Poppins-Regular',
            textAlign: 'center',
            paddingHorizontal: horizontalPadding,
        },
        loadMoreButton: {
            paddingVertical: isSmallScreen ? 10 : 12,
            paddingHorizontal: horizontalPadding,
            borderRadius: 8,
            backgroundColor: theme.cardBackground,
            alignItems: 'center',
            marginTop: 8,
            width: '100%',
        },
        loadMoreText: {
            fontSize: isSmallScreen ? 13 : 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
    });
};

export default NotificationsScreen;

