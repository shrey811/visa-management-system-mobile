import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl, Dimensions } from 'react-native';
import AppLayout from '../../../layouts/AppLayout';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import InputBox from '../../../component/Input';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { visaApplicationList, visaApplicationDetails } from '../../../store/slices/visaApplication';
import { shallowEqual } from 'react-redux';

interface Application {
    id: string;
    country: string;
    visaType: string;
    submittedDate: string;
    status: 'IN_REVIEW' | 'APPROVED' | 'REJECTED';
}

interface ApiResponse {
    statusCode: number;
    message: string;
    data: Application[];
    meta: {
        limit: number;
        total: number;
        page_total: number;
        total_pages: number;
        next: null | string;
        page: number;
        previous: null | string;
    };
}

interface AppointmentsProps {
    navigation: any;
}

const ApplicationDetails: React.FC<AppointmentsProps> = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();

    const [activeFilter, setActiveFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Fetch data from Redux store
    const [applicationsData, isLoading] = useAppSelector(
        (state) => [
            state.visaapplication.visaApplicationListData,
            state.visaapplication.visaApplicationtDataLoading,
        ],
        shallowEqual
    );

    // Load applications data
    const loadApplicationsData = useCallback(async () => {
        await dispatch(visaApplicationList());
    }, [dispatch]);

    // Fetch applications on component mount
    useEffect(() => {
        loadApplicationsData();
    }, [loadApplicationsData]);

    // Pull-to-refresh handler
    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadApplicationsData();
        setIsRefreshing(false);
    }, [loadApplicationsData]);

    // Type the applications data and ensure it's always an array
    const apiData = applicationsData as unknown as ApiResponse;
    // Handle different possible structures: could be ApiResponse with data property, or array directly, or undefined
    let applications: Application[] = [];
    if (Array.isArray(applicationsData)) {
        // If applicationsData is already an array, use it directly
        applications = applicationsData as Application[];
    } else if (apiData?.data && Array.isArray(apiData.data)) {
        // If it's an ApiResponse object with data property
        applications = apiData.data;
    } else {
        // Fallback to empty array
        applications = [];
    }

    // Map API status to UI status
    const mapStatusToUI = (status: string): string => {
        switch (status) {
            case 'IN_REVIEW':
                return 'Pending';
            case 'APPROVED':
                return 'Approved';
            case 'REJECTED':
                return 'Rejected';
            default:
                return status;
        }
    };

    // Calculate counts
    const totalApplications = applications.length;
    const pendingCount = applications.filter(app => app.status === 'IN_REVIEW').length;
    const approvedCount = applications.filter(app => app.status === 'APPROVED').length;
    const rejectedCount = applications.filter(app => app.status === 'REJECTED').length;

    // Filter applications based on search and active filter
    const filteredApplications = applications.filter(app => {
        const uiStatus = mapStatusToUI(app.status);
        const matchesFilter = activeFilter === 'All' || uiStatus === activeFilter;
        const matchesSearch = app.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.visaType.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED':
            case 'Approved':
                return isDarkMode ? '#4ADE80' : '#34C759';
            case 'REJECTED':
            case 'Rejected':
                return isDarkMode ? '#FF6B6B' : '#FF3B30';
            case 'IN_REVIEW':
            case 'Pending':
                return theme.primary;
            default:
                return theme.text;
        }
    };

    // Format date from ISO string to readable format
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    // Format visa type to readable format
    const formatVisaType = (visaType: string) => {
        return visaType
            .toLowerCase()
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const handleApplicationClick = (applicationId: string) => {
        navigation.navigate('VisaApplicationDetails', { applicationId });
    };

    // Format reference ID (use first 2 chars and next 6 chars of UUID for better format)
    const formatReferenceId = (id: string) => {
        const refId = id.replace(/-/g, '').toUpperCase();
        return refId.length >= 8 
            ? `${refId.substring(0, 2)}-${refId.substring(2, 8)}`
            : refId.substring(0, 8);
    };

    const renderApplicationItem = ({ item }: { item: Application }) => {
        const uiStatus = mapStatusToUI(item.status);
        const referenceId = formatReferenceId(item.id);
        return (
            <TouchableOpacity
                style={styles.applicationCard}
                onPress={() => handleApplicationClick(item.id)}
            >
                <View style={styles.cardContent}>
                    {/* Left Column */}
                    <View style={styles.leftColumn}>
                    <Text style={styles.countryName}>{item.country}</Text>
                        <Text style={styles.referenceId}>{referenceId}</Text>
                    <Text style={[styles.statusBadge, { color: getStatusColor(item.status) }]}>
                            Status {uiStatus}
                    </Text>
                    </View>

                    {/* Right Column */}
                    <View style={styles.rightColumn}>
                        <Text style={styles.date}>{formatDate(item.submittedDate)}</Text>
                        <Text style={styles.visaType}>{formatVisaType(item.visaType)}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <AppLayout title="Application Details">
            <ScrollView 
                style={styles.container} 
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
                {/* Summary Cards */}
                <View style={styles.summarySection}>
                    <CustomCard style={styles.fullWidthCard}>
                        <View style={styles.cardHeader}>
                            <View>
                                <Text style={styles.cardTitle}>Total Application</Text>
                                {isLoading ? (
                                    <ActivityIndicator size="small" color={theme.primary} />
                                ) : (
                                    <>
                                        <Text style={styles.cardNumber}>{totalApplications}</Text>
                                        <Text style={styles.cardSubtitle}>all time applications</Text>
                                    </>
                                )}
                            </View>
                            <TouchableOpacity>
                                <Icon name="more-vertical" size={20} color={theme.iconColor} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.appointmentPrompt}>
                            <Icon name="volume-2" size={16} color={theme.iconColor} />
                            <Text style={styles.promptText}>Want to view your appointments?</Text>
                            <Button
                                title="Visit"
                                onPress={() => navigation.navigate('Appointments')}
                                variant="black"
                                style={styles.visitButton}
                            />
                        </View>
                    </CustomCard>

                    <View style={styles.halfWidthCards}>
                        <CustomCard style={styles.halfCard}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.cardTitle}>Pending</Text>
                                    {isLoading ? (
                                        <ActivityIndicator size="small" color={theme.primary} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>{pendingCount}</Text>
                                            <Text style={styles.cardSubtitle}>Applications in Review</Text>
                                        </>
                                    )}
                                </View>
                                <TouchableOpacity>
                                    <Icon name="more-vertical" size={20} color={theme.iconColor} />
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.progressBar, { backgroundColor: theme.primary }]} />
                        </CustomCard>

                        <CustomCard style={styles.halfCard}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.cardTitle}>Approved</Text>
                                    {isLoading ? (
                                        <ActivityIndicator size="small" color={theme.primary} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>{approvedCount}</Text>
                                            <Text style={styles.cardSubtitle}>Approved Application</Text>
                                        </>
                                    )}
                                </View>
                                <TouchableOpacity>
                                    <Icon name="more-vertical" size={20} color={theme.iconColor} />
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#4ADE80' : '#34C759' }]} />
                        </CustomCard>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchSection}>
                    <InputBox
                        icon="search"
                        placeholder="Search visa applications..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        noShadow
                    />
                </View>

                {/* Filter Tabs */}
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterSection}
                    style={styles.filterScrollView}
                >
                    {(['All', 'Pending', 'Approved'] as const).map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterTab,
                                activeFilter === filter && styles.activeFilterTab,
                            ]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    activeFilter === filter && styles.activeFilterText,
                                ]}
                            >
                                {filter} Applications
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Applications List */}
                <View style={styles.listSection}>
                    <View style={styles.listHeader}>
                        <View>
                            <Text style={styles.listTitle}>Overall Applications</Text>
                            <Text style={styles.listSubtitle}>
                                Your scheduled visa appointments and their current status.
                            </Text>
                        </View>
                        <TouchableOpacity>
                            <Icon name="filter" size={20} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={filteredApplications}
                        renderItem={renderApplicationItem}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No applications found</Text>
                            </View>
                        }
                    />

                    <View style={styles.paginationSection}>
                        <Text style={styles.paginationText}>Rows per page:</Text>
                        <TouchableOpacity style={styles.paginationDropdown}>
                            <Text style={styles.paginationValue}>05</Text>
                            <Icon name="chevron-down" size={16} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </AppLayout>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingHorizontal: 20,
            paddingTop: 20,
        },
        summarySection: {
            marginBottom: 20,
        },
        fullWidthCard: {
            marginBottom: 12,
        },
        halfWidthCards: {
            flexDirection: 'row',
            gap: 12,
        },
        halfCard: {
            flex: 1,
        },
        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },
        cardTitle: {
            fontSize: 14,
            fontWeight: '500',
            color: theme.text,
            marginBottom: 4,
        },
        cardNumber: {
            fontSize: 32,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 4,
        },
        cardSubtitle: {
            fontSize: 12,
            color: theme.subtext,
        },
        divider: {
            height: 1,
            backgroundColor: theme.borderColor,
            marginVertical: 12,
        },
        appointmentPrompt: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        promptText: {
            flex: 1,
            fontSize: 14,
            color: theme.text,
        },
        visitButton: {
            height: 35,
            marginTop: 0,
            paddingHorizontal: 20,
        },
        progressBar: {
            height: 4,
            borderRadius: 2,
            marginTop: 8,
        },
        searchSection: {
            marginBottom: 16,
        },
        filterScrollView: {
            marginBottom: 20,
        },
        filterSection: {
            flexDirection: 'row',
            gap: 8,
            paddingHorizontal: 0,
        },
        filterTab: {
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: theme.inputBackground,
            borderWidth: 1,
            borderColor: theme.borderColor,
        },
        activeFilterTab: {
            backgroundColor: theme.text,
        },
        filterText: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
        },
        activeFilterText: {
            color: theme.background,
        },
        listSection: {
            marginBottom: 20,
        },
        listHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 16,
        },
        listTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },
        listSubtitle: {
            fontSize: 12,
            color: theme.subtext,
            width: 280,
        },
        applicationCard: {
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        cardContent: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },
        leftColumn: {
            flex: 1,
        },
        rightColumn: {
            flex: 1,
            alignItems: 'flex-end',
        },
        countryName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
        },
        referenceId: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.subtext,
            marginBottom: 8,
        },
        statusBadge: {
            fontSize: 12,
            fontWeight: '600',
        },
        date: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
            textAlign: 'right',
            marginBottom: 8,
        },
        visaType: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
            textAlign: 'right',
        },
        emptyState: {
            padding: 40,
            alignItems: 'center',
        },
        emptyText: {
            fontSize: 14,
            color: theme.subtext,
        },
        paginationSection: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 16,
            paddingVertical: 12,
        },
        paginationText: {
            fontSize: 12,
            color: theme.subtext,
        },
        paginationDropdown: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 4,
            backgroundColor: theme.inputBackground,
        },
        paginationValue: {
            fontSize: 12,
            fontWeight: '500',
            color: theme.text,
        },
    });

export default ApplicationDetails;