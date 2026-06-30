import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import { darkTheme, lightTheme } from '../../../constants/colors';
import { useTheme } from '../../../context/ThemeContext';
import AppLayout from '../../../layouts/AppLayout';
import ApplicationProgressCard from './ui/ApplicationProgressCard';
import DashboardCard from './ui/DashboardCard';
import Divider from '../../../component/Divider';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { visaApplicationList, fetchLatestVisaProgress } from '../../../store/slices/visaApplication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../../../globalConstants/rootConstants';
import { Button } from '../../../component/Button';
import { useAppNavigation } from '../../../services/hooks';
import { fetchDashboardOverview } from '../../../store/slices/dashboardSlice';


const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const CARD_HEIGHT = 232;
const BORDER_RADIUS = 20;
const IS_SMALL_SCREEN = width < 375 || height < 700;

const DashboardScreen = () => {
    const navigation = useAppNavigation();
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, isDarkMode, insets, IS_SMALL_SCREEN);
    const dispatch = useAppDispatch();
    const [applications, setApplications] = useState([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const { overviewData } = useAppSelector(state => state.dashboard);
    const overview = overviewData?.data;

    const formatDate = (value?: string | null) => {
        if (!value) return 'No Date';
        const date = new Date(value);
        return isNaN(date.getTime())
            ? 'No Date'
            : date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    };

    const formatTimeAndLocation = (time?: string | null, location?: string | null) => {
        if (!time && !location) return 'TBD';
        if (time && location) return `${time} • ${location}`;
        return time || location || 'TBD';
    };

    const loadDashboardData = useCallback(async () => {
        try {
            // Fetch all dashboard data including progress card data
            await Promise.all([
                dispatch(fetchDashboardOverview()),
                dispatch(visaApplicationList()),
                dispatch(fetchLatestVisaProgress()), // Fetch latest progress for ApplicationProgressCard
            ]);
            const action = await dispatch(visaApplicationList());
            if (action?.payload?.data) {
                setApplications(action.payload.data);
            }
        } catch (error) {
            console.error('Failed to load dashboard data', error);
        } finally {
            setIsInitialLoading(false);
            setIsRefreshing(false);
        }
    }, [dispatch]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadDashboardData();
    }, [loadDashboardData]);

    const dashboardStats = useMemo(() => {
        const applicationTotal = overview?.myApplications?.total ?? 0;
        const inReview = overview?.myApplications?.inReviewTotal ?? 0;
        const applicationProgress = applicationTotal ? inReview / applicationTotal : 0;

        const appointmentDate = overview?.nextAppointment?.date ?? null;
        const appointmentTime = overview?.nextAppointment?.time ?? null;
        const appointmentLocation = overview?.nextAppointment?.location ?? null;

        const pendingDocuments = overview?.pendingDocuments ?? 0;

        return {
            applicationPrimary: applicationTotal ? applicationTotal.toString() : '0',
            applicationProgress,
            appointmentPrimary: formatDate(appointmentDate) || 'No Date',
            appointmentSecondary: formatTimeAndLocation(appointmentTime, appointmentLocation) || '',
            documentsPrimary: pendingDocuments ? pendingDocuments.toString().padStart(2, '0') : '00',
            documentsProgress: Math.min(pendingDocuments / 10, 1),
        };
    }, [overview]);

    const renderEmptyState = () => (
        <View style={styles.container}>
            <View style={styles.iconWrapper}>
                <Icon name="document-text-outline" size={36} color={theme.iconColor} />
            </View>
            <Text style={styles.title}>No Applications{"\n"}Found</Text>
            <Text style={styles.subtitle}>
                Ready to embark on your journey?{"\n"}
                <Text style={{ fontWeight: '600', color: theme.text }}>Start your first visa application now!</Text>
            </Text>

            <Button
                variant="black"
                onPress={() => navigation.navigate('VisaApplicationForm')}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
                <Icon name="airplane" size={18} color={isDarkMode ? '#000' : '#fff'} />
                <Text style={[styles.buttonText, { color: isDarkMode ? '#000' : '#fff' }]}>
                    Start Application
                </Text>
                <Icon name="arrow-forward" size={18} color={isDarkMode ? '#000' : '#fff'} />
            </Button>

        </View>
    );
    if (isInitialLoading) {
        return (
            <AppLayout>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.text} />
                    <Text style={styles.loadingText}>Loading dashboard...</Text>
                </View>
            </AppLayout>
        );
    }

    return (
        <AppLayout >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.text}
                        colors={[theme.text]}
                    />
                }
            >
                {applications.length === 0 ? (
                    renderEmptyState()
                ) : (
                    <>
                        <ApplicationProgressCard destination="Italy" status="In Review" progress={0.5} />

                        {/* Top Row: Appointment and Documents */}
                        <View style={styles.topRow}>
                            <DashboardCard
                                title="Appointment"
                                subtitle="Upcoming"
                                primary={dashboardStats.appointmentPrimary}
                                secondary={dashboardStats.appointmentSecondary}
                                progress={dashboardStats.appointmentPrimary === 'No Date' ? 0 : 1}
                                color={isDarkMode ? '#2A2A2A' : '#FFF'}
                                textColor={isDarkMode ? '#fff' : '#000'}
                                onPress={() => navigation.navigate('Appointments')}
                            />
                            <DashboardCard
                                title="Documents"
                                subtitle="Pending documents"
                                primary={dashboardStats.documentsPrimary}
                                progress={dashboardStats.documentsProgress}
                                color={isDarkMode ? '#2A2A2A' : '#FFF'}
                                textColor={isDarkMode ? '#fff' : '#000'}
                                onPress={() => navigation.navigate('Documents')}
                            />
                        </View>

                        {/* Bottom Row: Application (Full Width) */}
                        <DashboardCard
                            title="Application"
                            subtitle="Current application"
                            primary={dashboardStats.applicationPrimary}
                            progress={dashboardStats.applicationProgress}
                            color={isDarkMode ? '#1E1E1E' : '#262626ff'}
                            textColor={isDarkMode ? '#fff' : '#FFF'}
                            onPress={() => navigation.navigate('ApplicationDetails')}
                            style={styles.fullWidthCard}
                        />
                    

                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                            <Text style={styles.heading}>Start New Application</Text>
                            <Text style={styles.subheading}>Complete your visa application in just a few simple steps</Text>
                            </View>

                            <Divider style={styles.divider} />

                    <View style={styles.footer}>
                                <View style={styles.footerLeft}>
                            <Icon name="airplane" size={24} color={theme.iconColor} />
                                    <View>
                                        <Text style={styles.footerText}>Begin your new</Text>
                                        <Text style={styles.footerText}>Journey</Text>
                                    </View>
                                </View>

                        <Pressable style={styles.startButton} onPress={() => navigation.navigate('VisaApplicationForm')}>
                            <Text style={styles.startButtonText}>Start</Text>
                            <Icon name="arrow-forward" size={20} color={isDarkMode ? '#000' : '#fff'} />
                        </Pressable>
                            </View>
                        </View>
                    </>
                )}
            </ScrollView>
        </AppLayout>
    );
};

const getStyles = (theme: any, isDarkMode: boolean, insets: any, isSmallScreen: boolean) => {
    const scrollPaddingBottom = Math.max(40, insets.bottom + 20);
    const horizontalPadding = isSmallScreen ? 16 : 20;
    const gap = isSmallScreen ? 12 : 20;
    
    return StyleSheet.create({
        scrollContainer: {
            paddingBottom: scrollPaddingBottom,
            paddingHorizontal: horizontalPadding,
            gap: gap,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
            backgroundColor: theme.background,
        },
        loadingText: {
            marginTop: 12,
            fontSize: 14,
            fontFamily: 'Poppins',
            color: theme.subtext,
        },
        topRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: isSmallScreen ? 12 : 20,
        },
        fullWidthCard: {
            width: '100%',
        },
        card: {
            width: '100%',
            backgroundColor: theme.cardBackground,
            borderRadius: BORDER_RADIUS,
            padding: 20,
            justifyContent: 'space-between',
        },
        cardHeader: {
            marginBottom: 20,
        },
        heading: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins',
            color: theme.text,
        },
        subheading: {
            fontSize: 12,
            color: theme.subtext,
            marginTop: 4,
            fontFamily: 'Poppins',
        },
        divider: {
            width: '100%',
            marginVertical: 20,
        },
        appointmentRow: {
            flexDirection: 'row',
            alignItems: 'flex-end',
            marginTop: 10,
        },
        bigNumber: {
            fontSize: 64,
            fontWeight: '500',
            fontFamily: 'Poppins',
            height: 64,
            color: theme.text,
        },
        appointmentTextGroup: {
            marginLeft: 12,
            justifyContent: 'center',
        },
        appointmentText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins',
            color: theme.text,
        },
        dateText: {
            fontSize: 12,
            color: theme.subtext,
            fontFamily: 'Poppins',
        },

        footer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        footerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        footerText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            lineHeight: 20,
            letterSpacing: 0.1,
            maxWidth: 160,
            color: theme.text,
        },
        startButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: isDarkMode ? '#fff' : '#000',
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 12,
            gap: 8,
        },
        startButtonText: {
            color: isDarkMode ? '#000' : '#fff',
            fontFamily: 'Poppins-SemiBold',
            fontSize: 14,
        },
        container: {
            marginTop: 40,
            marginHorizontal: 20,
            padding: 32,
            borderRadius: 24,
            backgroundColor: theme.cardBackground,
            alignItems: 'center',
            gap: 16,
            shadowColor: isDarkMode ? '#000' : '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 12,
            elevation: 6,
        },
        iconWrapper: {
            padding: 20,
            borderRadius: 100,
            backgroundColor: theme.iconBackGroundColor,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 5,
        },
        title: {
            fontSize: 28,
            fontWeight: '800',
            textAlign: 'center',
            fontFamily: 'Poppins-Bold',
            lineHeight: 36,
            color: theme.text,
        },
        subtitle: {
            fontSize: 15,
            textAlign: 'center',
            fontFamily: 'Poppins-Regular',
            lineHeight: 24,
            color: theme.subtext,
        },
        button: {
            marginTop: 10,
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 14,
            paddingHorizontal: 28,
            borderRadius: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 6,
            elevation: 5,
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-Medium',
        },


    });
};

export default DashboardScreen;
