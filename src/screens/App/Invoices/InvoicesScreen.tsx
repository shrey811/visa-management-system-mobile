import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import InputBox from '../../../component/Input';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import AppLayout from '../../../layouts/AppLayout';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { fetchInvoices, FetchInvoicesParams } from '../../../store/slices/invoiceSlice';
import { Invoice } from '../../../types/InvoiceType';
import { shallowEqual } from 'react-redux';
import { useAppNavigation } from '../../../services/hooks';

type FilterTab = 'All' | 'Completed' | 'Canceled';

const InvoicesScreen = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();
    const navigation = useAppNavigation();

    const { invoiceListData, invoiceListLoading, totalPayments, pendingPayments, successfulPayments } = useAppSelector(
        (state) => state.invoice,
        shallowEqual
    );

    const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [currentPage, setCurrentPage] = useState(1);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const invoices = invoiceListData?.data || [];

    // Filter invoices based on active filter and search query
    const filteredInvoices = invoices.filter((invoice) => {
        // Status filter
        if (activeFilter === 'Completed' && invoice.status !== 'Paid' && invoice.status !== 'Completed') {
            return false;
        }
        if (activeFilter === 'Canceled' && invoice.status !== 'Canceled' && invoice.status !== 'Failed') {
            return false;
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                invoice.invoiceDisplayId.toLowerCase().includes(query) ||
                invoice.visaApplication.visaApplicationDisplayId.toLowerCase().includes(query)
            );
        }

        return true;
    });

    const loadInvoices = useCallback(async (params?: FetchInvoicesParams) => {
        const fetchParams: FetchInvoicesParams = {
            limit: rowsPerPage,
            page: currentPage,
            ...params,
        };

        if (activeFilter === 'Completed') {
            fetchParams.filters = 'status:Paid,status:Completed';
        } else if (activeFilter === 'Canceled') {
            fetchParams.filters = 'status:Canceled,status:Failed';
        }

        if (searchQuery) {
            fetchParams.characters = searchQuery;
        }

        await dispatch(fetchInvoices(fetchParams));
    }, [dispatch, rowsPerPage, currentPage, activeFilter, searchQuery]);

    useEffect(() => {
        loadInvoices();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeFilter, searchQuery, rowsPerPage, currentPage]);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadInvoices();
        setIsRefreshing(false);
    }, [loadInvoices]);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const formatAmount = (amount: string) => {
        const numAmount = parseFloat(amount);
        return `Rs. ${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Paid':
            case 'Completed':
                return isDarkMode ? '#4ADE80' : '#34C759';
            case 'Pending':
                return theme.primary;
            case 'Failed':
            case 'Canceled':
                return isDarkMode ? '#FF6B6B' : '#FF3B30';
            default:
                return theme.text;
        }
    };

    const getStatusText = (status: string) => {
        if (status === 'Paid' || status === 'Completed') return 'Paid';
        if (status === 'Failed' || status === 'Canceled') return 'Failed';
        return 'Pending';
    };

    const handleInvoiceClick = (invoiceId: string) => {
        navigation.navigate('InvoiceDetail', { invoiceId });
    };

    const renderInvoiceItem = ({ item }: { item: Invoice }) => (
        <TouchableOpacity style={styles.invoiceCard} onPress={() => handleInvoiceClick(item.id)}>
            <View style={styles.invoiceHeader}>
                <View style={styles.invoiceLeft}>
                    <Icon name="file-text" size={20} color={theme.iconColor} />
                    <View style={styles.invoiceInfo}>
                        <Text style={styles.invoiceId}>{item.invoiceDisplayId}</Text>
                        <Text style={styles.applicationId}>{item.visaApplication.visaApplicationDisplayId}</Text>
                    </View>
                </View>
                <Text style={[styles.invoiceStatus, { color: getStatusColor(item.status) }]}>
                    {getStatusText(item.status)}
                </Text>
            </View>
            <View style={styles.invoiceMeta}>
                <Text style={styles.invoiceMetaText}>{formatDate(item.issueDate)}</Text>
                <Text style={styles.invoiceAmount}>{formatAmount(item.totalAmount)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <AppLayout title="My Payments & Invoices">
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
                                <Text style={styles.cardTitle}>Total Payments</Text>
                                {invoiceListLoading ? (
                                    <ActivityIndicator size="small" color={theme.primary} />
                                ) : (
                                    <>
                                        <Text style={styles.cardNumber}>
                                            NRs. {totalPayments.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </Text>
                                        <Text style={styles.cardSubtitle}>all time appointments</Text>
                                    </>
                                )}
                            </View>
                            <TouchableOpacity>
                                <Icon name="more-vertical" size={20} color={theme.iconColor} />
                            </TouchableOpacity>
                        </View>
                        {/* <View style={styles.divider} />
                        <View style={styles.appointmentPrompt}>
                            <Icon name="credit-card" size={16} color={theme.iconColor} />
                            <Text style={styles.promptText}>View saved card</Text>
                            <Button
                                title="View"
                                onPress={() => { }}
                                variant="black"
                                style={styles.visitButton}
                            />
                        </View> */}
                    </CustomCard>

                    <View style={styles.halfWidthCards}>
                        <CustomCard style={styles.halfCard}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.cardTitle}>Pending</Text>
                                    {invoiceListLoading ? (
                                        <ActivityIndicator size="small" color={theme.primary} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>
                                                NRs. {pendingPayments.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </Text>
                                            <Text style={styles.cardSubtitle}>Pending Payments</Text>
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
                                    <Text style={styles.cardTitle}>Successful</Text>
                                    {invoiceListLoading ? (
                                        <ActivityIndicator size="small" color={theme.primary} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>
                                                NRs. {successfulPayments.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </Text>
                                            <Text style={styles.cardSubtitle}>Payments done</Text>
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
                        placeholder="Search visa appointments..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        noShadow
                    />
                </View>

                {/* Filter Tabs */}
                <View style={styles.filterSection}>
                    {(['All', 'Completed', 'Canceled'] as FilterTab[]).map((filter) => (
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
                                    { color: theme.text },
                                    activeFilter === filter && styles.activeFilterText,
                                ]}
                            >
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Invoices List */}
                <View style={styles.listSection}>
                    <View style={styles.listHeader}>
                        <View>
                            <Text style={styles.listTitle}>Invoices</Text>
                            <Text style={styles.listSubtitle}>
                                Your latest visa application invoices.
                            </Text>
                        </View>
                        <TouchableOpacity>
                            <Icon name="filter" size={20} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={filteredInvoices}
                        renderItem={renderInvoiceItem}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No invoices found</Text>
                            </View>
                        }
                    />

                    <View style={styles.paginationSection}>
                        <Text style={styles.paginationText}>Rows per page:</Text>
                        <TouchableOpacity style={styles.paginationDropdown}>
                            <Text style={styles.paginationValue}>{String(rowsPerPage).padStart(2, '0')}</Text>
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
            fontSize: 20,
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
        filterSection: {
            flexDirection: 'row',
            gap: 8,
            marginBottom: 20,
            paddingHorizontal: 4,
        },
        filterTab: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
            backgroundColor: 'transparent',
            minWidth: 60,
            alignItems: 'center',
        },
        activeFilterTab: {
            backgroundColor: theme.cardBackground,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        filterText: {
            fontSize: 12,
            fontWeight: '500',
        },
        activeFilterText: {
            fontWeight: '600',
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
        invoiceCard: {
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
        invoiceHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        invoiceLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            flex: 1,
        },
        invoiceInfo: {
            flex: 1,
        },
        invoiceId: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 2,
        },
        applicationId: {
            fontSize: 12,
            color: theme.subtext,
        },
        invoiceStatus: {
            fontSize: 12,
            fontWeight: '600',
        },
        invoiceMeta: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        invoiceMetaText: {
            fontSize: 11,
            color: theme.subtext,
        },
        invoiceAmount: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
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

export default InvoicesScreen;
