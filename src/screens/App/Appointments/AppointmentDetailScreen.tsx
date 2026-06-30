import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import Icon from 'react-native-vector-icons/Feather';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { appointmentDetail, appointmentOffice } from '../../../store/slices/appointmentSlice';
import { shallowEqual } from 'react-redux';
import { AppointmentDetailResponse, AppointmentOfficeResponse } from '../../../types/AppointmentType';

interface RouteParams {
    appointmentId: string;
}

const AppointmentDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const params = route.params as RouteParams;
    const { appointmentId } = params || {};

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();

    const { appointmentDetailData, appointmentDetailLoading, appointmentOfficeData, appointmentOfficeLoading } = useAppSelector(
        (state) => state.appointment,
        shallowEqual
    );

    useEffect(() => {
        if (appointmentId) {
            dispatch(appointmentDetail(appointmentId));
            dispatch(appointmentOffice(appointmentId));
        }
    }, [dispatch, appointmentId]);

    const detailData = appointmentDetailData?.data;
    const officeData = appointmentOfficeData?.data;

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const formatDateTime = (dateString: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        
        const dayName = days[date.getDay()];
        const monthName = months[date.getMonth()];
        const day = date.getDate();
        const year = date.getFullYear();
        
        return `${dayName}, ${monthName} ${day}, ${year}`;
    };

    const formatReferenceId = (id: string) => {
        const refId = id.replace(/-/g, '').toUpperCase();
        return refId.length >= 8 
            ? `${refId.substring(0, 2)}-${refId.substring(2, 8)}`
            : refId.substring(0, 8);
    };

    const getStatusInfo = (status: string) => {
        const upperStatus = status?.toUpperCase() || '';
        switch (upperStatus) {
            case 'PENDING':
                return {
                    text: 'Upcoming',
                    color: theme.primary || '#007AFF',
                    bgColor: isDarkMode ? '#1E3A5F' : '#E3F2FD',
                    icon: 'clock',
                };
            case 'COMPLETED':
            case 'COMPLETE':
                return {
                    text: 'Completed',
                    color: isDarkMode ? '#4ADE80' : '#34C759',
                    bgColor: isDarkMode ? '#1E3D2F' : '#E8F5E9',
                    icon: 'check-circle',
                };
            case 'CANCELLED':
            case 'CANCELED':
                return {
                    text: 'Cancelled',
                    color: isDarkMode ? '#FF6B6B' : '#FF3B30',
                    bgColor: isDarkMode ? '#3D2424' : '#FFEBEE',
                    icon: 'x-circle',
                };
            default:
                return {
                    text: status || 'Unknown',
                    color: theme.text,
                    bgColor: theme.inputBackground,
                    icon: 'info',
                };
        }
    };

    const getAppointmentTypeInfo = (type: string) => {
        const upperType = type?.toUpperCase() || '';
        switch (upperType) {
            case 'INTERNAL':
                return {
                    text: 'Internal Assessment',
                    color: isDarkMode ? '#FFB74D' : '#FF9800',
                    bgColor: isDarkMode ? '#3D3520' : '#FFF3E0',
                };
            case 'EXTERNAL':
                return {
                    text: 'External Assessment',
                    color: isDarkMode ? '#FFB74D' : '#FF9800',
                    bgColor: isDarkMode ? '#3D3520' : '#FFF3E0',
                };
            default:
                return {
                    text: type || 'N/A',
                    color: theme.text,
                    bgColor: theme.inputBackground,
                };
        }
    };

    const statusInfo = getStatusInfo(detailData?.appointmentStatus || '');
    const typeInfo = getAppointmentTypeInfo(detailData?.appointmentType || '');

    if (appointmentDetailLoading || appointmentOfficeLoading || !detailData || !officeData) {
        return (
            <View style={[styles.container, styles.loadingContainer]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-left" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Visa Appointment</Text>
                    <View style={{ width: 24 }} />
                </View>
                <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
            </View>
        );
    }

    const isPending = (detailData.appointmentStatus?.toUpperCase() === 'PENDING');
    const isCompleted = (detailData.appointmentStatus?.toUpperCase() === 'COMPLETED' || detailData.appointmentStatus?.toUpperCase() === 'COMPLETE');
    const isCancelled = (detailData.appointmentStatus?.toUpperCase() === 'CANCELLED' || detailData.appointmentStatus?.toUpperCase() === 'CANCELED');

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Visa Appointment</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView 
                style={styles.scrollView} 
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Visa Information Card */}
                <CustomCard style={styles.visaInfoCard}>
                    <View style={styles.visaIconContainer}>
                        <Ionicons name="document-text" size={32} color={theme.primary} />
                    </View>
                    <Text style={styles.visaTitle}>{officeData.appointmentDetails?.visaType || 'N/A'} Visa</Text>
                    <Text style={styles.referenceId}>{formatReferenceId(appointmentId)}</Text>
                    <View style={styles.statusContainer}>
                        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bgColor }]}>
                            <Text style={[styles.statusText, { color: statusInfo.color }]}>
                                {statusInfo.text}
                            </Text>
                        </View>
                        {detailData.appointmentType && (
                            <View style={[styles.typeBadge, { backgroundColor: typeInfo.bgColor, marginLeft: 8 }]}>
                                <Text style={[styles.typeText, { color: typeInfo.color }]}>
                                    {typeInfo.text}
                                </Text>
                            </View>
                        )}
                    </View>
                </CustomCard>

                {/* Status Information Box */}
                {isPending && (
                    <View style={[styles.infoBox, { backgroundColor: isDarkMode ? '#1E3A5F' : '#E3F2FD' }]}>
                        <View style={styles.infoBoxHeader}>
                            <Ionicons name="information-circle" size={20} color={theme.primary} />
                            <Text style={[styles.infoBoxTitle, { color: theme.primary }]}>General Information</Text>
                        </View>
                        <Text style={styles.infoBoxText}>
                            Your appointment is scheduled and confirmed. Please arrive 15 minutes early and bring all required documents.
                        </Text>
                        <Text style={styles.requiredDocsTitle}>Required Documents</Text>
                        <View style={styles.docList}>
                            <Text style={styles.docItem}>• Valid passport</Text>
                            <Text style={styles.docItem}>• Completed visa application form</Text>
                            <Text style={styles.docItem}>• Passport-sized photographs</Text>
                            <Text style={styles.docItem}>• Supporting documents as per visa type</Text>
                        </View>
                    </View>
                )}

                {isCompleted && (
                    <View style={[styles.infoBox, { backgroundColor: isDarkMode ? '#1E3D2F' : '#E8F5E9' }]}>
                        <View style={styles.infoBoxHeader}>
                            <Ionicons name="checkmark-circle" size={20} color={isDarkMode ? '#4ADE80' : '#34C759'} />
                            <Text style={[styles.infoBoxTitle, { color: isDarkMode ? '#4ADE80' : '#34C759' }]}>Entry Permitted</Text>
                        </View>
                        <Text style={styles.infoBoxText}>
                            Congratulations! The appointment was successfully approved.
                        </Text>
                        <View style={styles.detailGrid}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Appointment ID:</Text>
                                <Text style={styles.detailValue}>{formatReferenceId(appointmentId)}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Visa Type:</Text>
                                <Text style={styles.detailValue}>{officeData.appointmentDetails?.visaType || 'N/A'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Decision Date:</Text>
                                <Text style={styles.detailValue}>{formatDate(detailData.updatedAt)}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Processing Authority:</Text>
                                <Text style={styles.detailValue}>{officeData.appointmentInsights?.interviewOffice || 'N/A'}</Text>
                            </View>
                        </View>
                    </View>
                )}

                {isCancelled && (
                    <View style={[styles.infoBox, { backgroundColor: isDarkMode ? '#3D2424' : '#FFEBEE' }]}>
                        <View style={styles.infoBoxHeader}>
                            <Ionicons name="close-circle" size={20} color={isDarkMode ? '#FF6B6B' : '#FF3B30'} />
                            <Text style={[styles.infoBoxTitle, { color: isDarkMode ? '#FF6B6B' : '#FF3B30' }]}>Entry Denied!</Text>
                        </View>
                        <Text style={styles.infoBoxText}>
                            Unfortunately! The appointment has been declined.
                        </Text>
                        <View style={styles.detailGrid}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Appointment ID:</Text>
                                <Text style={styles.detailValue}>{formatReferenceId(appointmentId)}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Visa Type:</Text>
                                <Text style={styles.detailValue}>{officeData.appointmentDetails?.visaType || 'N/A'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Decision Date:</Text>
                                <Text style={styles.detailValue}>{formatDate(detailData.updatedAt)}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Processing Authority:</Text>
                                <Text style={styles.detailValue}>{officeData.appointmentInsights?.interviewOffice || 'N/A'}</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Application Overview Card */}
                <CustomCard style={styles.overviewCard}>
                    <Text style={styles.cardTitle}>Application Overview</Text>
                    <View style={styles.overviewGrid}>
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Country of Application</Text>
                            <Text style={styles.overviewValue}>{officeData.appointmentDetails?.country || 'N/A'}</Text>
                        </View>
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Consulate</Text>
                            <Text style={styles.overviewValue}>{officeData.appointmentInsights?.interviewOffice || 'N/A'}</Text>
                        </View>
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Purpose of Travel</Text>
                            <Text style={styles.overviewValue}>{officeData.appointmentDetails?.visaType || 'N/A'}</Text>
                        </View>
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Submitted Date</Text>
                            <Text style={styles.overviewValue}>{formatDate(detailData.createdAt)}</Text>
                        </View>
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Visa Type</Text>
                            <Text style={styles.overviewValue}>{officeData.appointmentDetails?.visaType || 'N/A'}</Text>
                        </View>
                        {/* <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Processing Time</Text>
                            <Text style={styles.overviewValue}>1-3 Weeks</Text>
                        </View> */}
                        <View style={styles.overviewRow}>
                            <Text style={styles.overviewLabel}>Last Updated</Text>
                            <Text style={styles.overviewValue}>{formatDate(detailData.updatedAt)}</Text>
                        </View>
                    </View>
                </CustomCard>

                {/* Application Insight Card */}
                <CustomCard style={styles.insightCard}>
                    <Text style={styles.cardTitle}>Application Insight</Text>
                    <View style={styles.insightGrid}>
                        <View style={styles.insightRow}>
                            <Text style={styles.insightLabel}>Interview Office</Text>
                            <Text style={styles.insightValue}>{officeData.appointmentInsights?.interviewOffice || 'N/A'}</Text>
                        </View>
                        <View style={styles.insightRow}>
                            <Text style={styles.insightLabel}>Consulate</Text>
                            <Text style={styles.insightValue}>{officeData.appointmentInsights?.interviewOffice || 'N/A'}</Text>
                        </View>
                        <View style={styles.insightRow}>
                            <Text style={styles.insightLabel}>Date</Text>
                            <Text style={styles.insightValue}>
                                {formatDateTime(detailData.appointmentDate)}
                            </Text>
                        </View>
                        <View style={styles.insightRow}>
                            <Text style={styles.insightLabel}>Time</Text>
                            <Text style={styles.insightValue}>
                                {detailData.appointmentTime 
                                    ? (() => {
                                        const timeParts = detailData.appointmentTime.split(':');
                                        if (timeParts.length >= 2) {
                                            const hours = parseInt(timeParts[0]);
                                            const minutes = timeParts[1];
                                            const ampm = hours >= 12 ? 'PM' : 'AM';
                                            const displayHours = hours % 12 || 12;
                                            return `${displayHours}:${minutes} ${ampm}`;
                                        }
                                        return detailData.appointmentTime;
                                    })()
                                    : 'N/A'}
                            </Text>
                        </View>
                        {/* <View style={styles.insightRow}>
                            <Text style={styles.insightLabel}>Appointment Fees</Text>
                            <Text style={styles.insightValue}>NRs. 10,000</Text>
                        </View> */}
                    </View>
                </CustomCard>
            </ScrollView>
        </View>
    );
};

const getStyles = (theme: any, insets: any) => {
    const headerPaddingTop = Math.max(50, insets.top + 10);
    const scrollPaddingBottom = Math.max(20, insets.bottom + 20);
    
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingTop: headerPaddingTop,
            paddingBottom: 16,
            backgroundColor: theme.background,
        },
        backButton: {
            padding: 8,
        },
        headerTitle: {
            fontSize: 18,
            fontWeight: '600',
        },
        scrollView: {
            flex: 1,
            paddingHorizontal: 20,
        },
        scrollContent: {
            paddingBottom: scrollPaddingBottom,
        },
        loadingContainer: {
            justifyContent: 'center',
            alignItems: 'center',
        },
        loader: {
            marginTop: 40,
        },
        visaInfoCard: {
            marginTop: 20,
            marginBottom: 16,
            alignItems: 'center',
            paddingVertical: 24,
        },
        visaIconContainer: {
            marginBottom: 12,
        },
        visaTitle: {
            fontSize: 20,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 8,
        },
        referenceId: {
            fontSize: 14,
            fontWeight: '500',
            color: theme.subtext,
            marginBottom: 12,
        },
        statusContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
        },
        statusBadge: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
        },
        statusText: {
            fontSize: 12,
            fontWeight: '600',
        },
        typeBadge: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
        },
        typeText: {
            fontSize: 12,
            fontWeight: '600',
        },
        infoBox: {
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
        },
        infoBoxHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
            gap: 8,
        },
        infoBoxTitle: {
            fontSize: 16,
            fontWeight: '600',
        },
        infoBoxText: {
            fontSize: 14,
            color: theme.text,
            marginBottom: 12,
            lineHeight: 20,
        },
        requiredDocsTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
        },
        docList: {
            gap: 4,
        },
        docItem: {
            fontSize: 12,
            color: theme.text,
            lineHeight: 18,
        },
        detailGrid: {
            gap: 8,
            marginTop: 8,
        },
        detailRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },
        detailLabel: {
            fontSize: 12,
            color: theme.subtext,
            flex: 1,
        },
        detailValue: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
            flex: 1,
            textAlign: 'right',
        },
        overviewCard: {
            marginBottom: 16,
        },
        insightCard: {
            marginBottom: 20,
        },
        cardTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 16,
        },
        overviewGrid: {
            gap: 12,
        },
        overviewRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },
        overviewLabel: {
            fontSize: 12,
            color: theme.subtext,
            flex: 1,
        },
        overviewValue: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
            flex: 1,
            textAlign: 'right',
        },
        insightGrid: {
            gap: 12,
        },
        insightRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },
        insightLabel: {
            fontSize: 12,
            color: theme.subtext,
            flex: 1,
        },
        insightValue: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
            flex: 1,
            textAlign: 'right',
        },
    });
};

export default AppointmentDetailScreen;

