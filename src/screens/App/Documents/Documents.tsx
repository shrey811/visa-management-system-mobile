import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import InputBox from '../../../component/Input';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { documentList, documentOverview, remainingDocuments } from '../../../store/slices/documentSlice';
import { shallowEqual } from 'react-redux';
import AppLayout from '../../../layouts/AppLayout';

interface ApiDocument {
    id: string;
    document: string;
    uploadedDate: string;
    type: string;
    size: number;
    status: string;
}

interface DocumentItem {
    id: string;
    name: string;
    status: 'Approved' | 'In Review' | 'Rejected' | 'Required';
    date: string;
    fileSize: string;
    subtitle?: string;
    source?: 'submitted' | 'remaining';
    documentTypeId?: string;
    documentTypeDescription?: string;
    visaApplicationId?: string;
}

interface DocumentApiResponse {
    statusCode: number;
    message: string;
    data: ApiDocument[];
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

interface DocumentOverviewData {
    totalDocuments: {
        count: number;
        description: string;
    };
    pending: {
        count: number;
        description: string;
    };
    approved: {
        count: number;
        description: string;
    };
    rejected: {
        count: number;
        description: string;
    };
}

interface DocumentOverviewResponse {
    statusCode: number;
    message: string;
    data: DocumentOverviewData;
    timestamp: string;
}

const Documents = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();
    const navigation = useNavigation();

    const [activeFilter, setActiveFilter] = useState<'Overview' | 'Approved' | 'In Review' | 'Rejected'>('Overview');
    const [searchQuery, setSearchQuery] = useState('');
    const [remainingItemsPerPage, setRemainingItemsPerPage] = useState<number | 'All'>(5);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);
    const [remainingDocumentsY, setRemainingDocumentsY] = useState<number>(0);

    // Fetch data from Redux store
    const [documentsData, isLoading, overviewData, overviewLoading, remainingDocsData, remainingDocsLoading] = useAppSelector(
        (state) => [
            state.document.documentListData,
            state.document.documentListLoading,
            state.document.documentOverviewData,
            state.document.documentOverviewLoading,
            state.document.remainingDocumentsData,
            state.document.remainingDocumentsLoading,
        ],
        shallowEqual
    );

    // Load all document data
    const loadDocumentsData = useCallback(async () => {
        await Promise.all([
            dispatch(documentList(undefined)),
            dispatch(documentOverview()),
            dispatch(remainingDocuments()),
        ]);
    }, [dispatch]);

    // Fetch documents and overview on component mount
    useEffect(() => {
        loadDocumentsData();
    }, [loadDocumentsData]);

    // Pull-to-refresh handler
    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadDocumentsData();
        setIsRefreshing(false);
    }, [loadDocumentsData]);

    // Type the documents data
    const apiData = documentsData as unknown as DocumentApiResponse;
    const apiDocuments: ApiDocument[] = apiData?.data || [];

    // Type the overview data
    const overviewApiData = overviewData as unknown as DocumentOverviewResponse;
    const overviewStats = overviewApiData?.data;

    // Utility functions
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Convert API documents to UI format
    const mappedDocuments: DocumentItem[] = apiDocuments.map(doc => ({
        id: doc.id,
        name: doc.document,
        status: doc.status as 'Approved' | 'In Review' | 'Rejected',
        date: formatDate(doc.uploadedDate),
        fileSize: formatFileSize(doc.size),
        source: 'submitted',
    }));

    // Remove duplicates based on document ID (keep first occurrence)
    const seenIds = new Set<string>();
    const allDocuments: DocumentItem[] = mappedDocuments.filter(doc => {
        if (seenIds.has(doc.id)) {
            return false; // Skip duplicate
        }
        seenIds.add(doc.id);
        return true; // Keep first occurrence
    });

    // Filter documents based on search query and active filter
    const filteredDocuments = allDocuments.filter(doc => {
        // Search filter
        const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());

        // Status filter
        let matchesStatus = true;
        if (activeFilter === 'Approved') {
            matchesStatus = doc.status === 'Approved';
        } else if (activeFilter === 'In Review') {
            matchesStatus = doc.status === 'In Review';
        } else if (activeFilter === 'Rejected') {
            matchesStatus = doc.status === 'Rejected';
        }
        // Overview shows all documents

        return matchesSearch && matchesStatus;
    });

    const submittedDocuments = filteredDocuments;

    // Transform remaining documents from API to UI format
    const remainingDocumentsApiData = remainingDocsData as any;
    const remainingDocumentsApiArray = remainingDocumentsApiData?.data || [];
    const remainingDocumentsList: DocumentItem[] = remainingDocumentsApiArray.map((doc: any) => ({
        id: doc.documentTypeId || doc.id || String(Math.random()),
        name: doc.documentTypeName || doc.document || doc.name || 'Unknown Document',
        subtitle: doc.documentTypeDescription || doc.description || '',
        status: 'Required' as const,
        date: '',
        fileSize: '',
        source: 'remaining',
        documentTypeId: doc.documentTypeId,
        documentTypeDescription: doc.documentTypeDescription,
        visaApplicationId: doc.visaApplicationId,
    }));

    // Calculate counts dynamically from actual document statuses
    const inReviewCount = apiDocuments.filter(doc => doc.status === 'In Review').length;
    const approvedCount = apiDocuments.filter(doc => doc.status === 'Approved').length;
    const rejectedCount = apiDocuments.filter(doc => doc.status === 'Rejected').length;
    const totalSubmittedDocuments = apiDocuments.length;
    const pendingCount = remainingDocumentsList.length; // Remaining documents that need to be submitted
    
    // Calculate progress percentages
    const inReviewProgress = totalSubmittedDocuments > 0 ? inReviewCount / totalSubmittedDocuments : 0;
    const approvedProgress = totalSubmittedDocuments > 0 ? approvedCount / totalSubmittedDocuments : 0;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
                return isDarkMode ? '#4ADE80' : '#34C759';
            case 'In Review':
                return isDarkMode ? '#60A5FA' : '#007AFF';
            case 'Rejected':
                return isDarkMode ? '#FF6B6B' : '#FF3B30';
            case 'Required':
                return isDarkMode ? '#FF6B6B' : '#FF3B30';
            default:
                return theme.text;
        }
    };

    const handleDocumentClick = (document: DocumentItem) => {
        if (document.source === 'remaining') {
            (navigation as any).navigate('DocumentInformation', {
                isRemaining: true,
                remainingDoc: {
                    documentTypeId: document.documentTypeId,
                    visaApplicationId: document.visaApplicationId,
                    documentTypeName: document.name,
                    documentTypeDescription: document.subtitle,
                },
            });
            return;
        }

        (navigation as any).navigate('DocumentInformation', { documentId: document.id });
    };

    const clearSearch = () => {
        setSearchQuery('');
    };

    const handleFilterChange = (filter: 'Overview' | 'Approved' | 'In Review' | 'Rejected') => {
        setActiveFilter(filter);
       
    };

    const scrollToRemainingDocuments = () => {
        if (remainingDocumentsY > 0) {
            scrollViewRef.current?.scrollTo({ y: remainingDocumentsY - 20, animated: true });
        } else {
            // Fallback: scroll to end if position not yet measured
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }
    };

    const renderDocumentItem = ({ item }: { item: DocumentItem }) => (
        <TouchableOpacity
            style={styles.documentCard}
            onPress={() => handleDocumentClick(item)}
        >
            <View style={styles.documentHeader}>
                <View style={styles.documentLeft}>
                    <Icon name="file-text" size={20} color={theme.iconColor} />
                    <View style={styles.documentInfo}>
                        <Text style={styles.documentName}>{item.name}</Text>
                        {item.subtitle && <Text style={styles.documentSubtitle}>{item.subtitle}</Text>}
                    </View>
                </View>
                <Text style={[styles.documentStatus, { color: getStatusColor(item.status) }]}>
                    {item.status}
                </Text>
            </View>
            {item.date && (
                <View style={styles.documentMeta}>
                    <Text style={styles.documentMetaText}>{item.date}</Text>
                    <Text style={styles.documentMetaText}>•</Text>
                    <Text style={styles.documentMetaText}>{item.fileSize}</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <AppLayout title="Documents">
            <ScrollView 
                ref={scrollViewRef}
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
                    <TouchableOpacity 
                        onPress={scrollToRemainingDocuments}
                        activeOpacity={0.7}
                    >
                    <CustomCard style={styles.fullWidthCard}>
                        <View style={styles.cardHeader}>
                            <View>
                                <Text style={styles.cardTitle}>Pending Documents</Text>
                                    {(overviewLoading || remainingDocsLoading) ? (
                                    <ActivityIndicator size="small" color={theme.text} />
                                ) : (
                                    <>
                                        <Text style={styles.cardNumber}>{pendingCount}</Text>
                                        <Text style={styles.cardSubtitle}>documents</Text>
                                    </>
                                )}
                            </View>
                            <TouchableOpacity>
                                <Icon name="more-vertical" size={20} color={theme.iconColor} />
                            </TouchableOpacity>
                        </View>
                        {/* <View style={styles.divider} />
                        <View style={styles.appointmentPrompt}>
                            <Icon name="file-text" size={16} color={theme.iconColor} />
                            <Text style={styles.promptText}>View all required documents</Text>
                            <Button
                                title="Visit"
                                onPress={() => { }}
                                variant="black"
                                style={styles.visitButton}
                            />
                        </View> */}
                    </CustomCard>
                    </TouchableOpacity>

                    <View style={styles.halfWidthCards}>
                        <CustomCard style={styles.halfCard}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.cardTitle}>Under Review</Text>
                                    {overviewLoading || isLoading ? (
                                        <ActivityIndicator size="small" color={theme.text} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>{inReviewCount}/{totalSubmittedDocuments}</Text>
                                            <Text style={styles.cardSubtitle}>Submitted ones</Text>
                                        </>
                                    )}
                                </View>
                                <TouchableOpacity>
                                    <Icon name="more-vertical" size={20} color={theme.iconColor} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.progressBarContainer}>
                                <View style={[styles.progressBar, { 
                                    backgroundColor: isDarkMode ? '#333' : '#E5E5E5',
                                    width: '100%'
                                }]} />
                                <View style={[styles.progressBarFill, { 
                                    backgroundColor: isDarkMode ? '#60A5FA' : '#007AFF',
                                    width: `${inReviewProgress * 100}%`
                                }]} />
                            </View>
                        </CustomCard>

                        <CustomCard style={styles.halfCard}>
                            <View style={styles.cardHeader}>
                                <View>
                                    <Text style={styles.cardTitle}>Approved</Text>
                                    {overviewLoading || isLoading ? (
                                        <ActivityIndicator size="small" color={theme.text} />
                                    ) : (
                                        <>
                                            <Text style={styles.cardNumber}>{approvedCount}</Text>
                                            <Text style={styles.cardSubtitle}>Documents</Text>
                                        </>
                                    )}
                                </View>
                                <TouchableOpacity>
                                    <Icon name="more-vertical" size={20} color={theme.iconColor} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.progressBarContainer}>
                                <View style={[styles.progressBar, { 
                                    backgroundColor: isDarkMode ? '#333' : '#E5E5E5',
                                    width: '100%'
                                }]} />
                                <View style={[styles.progressBarFill, { 
                                    backgroundColor: isDarkMode ? '#4ADE80' : '#34C759',
                                    width: `${approvedProgress * 100}%`
                                }]} />
                            </View>
                        </CustomCard>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchSection}>
                    <InputBox
                        icon="search"
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        noShadow
                    />
                </View>

                {/* Filter Tabs */}
                <View style={styles.filterSection}>
                    {(['Overview', 'Approved', 'In Review', 'Rejected'] as const).map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterTab,
                                activeFilter === filter && styles.activeFilterTab,
                            ]}
                            onPress={() => handleFilterChange(filter)}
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

                {/* Document History Section */}
                <View style={styles.listSection}>
                    <View style={styles.listHeader}>
                        <View>
                            <Text style={styles.listTitle}>Document History</Text>
                            <Text style={styles.listSubtitle}>
                                Your submitted documents and their current status.
                            </Text>
                        </View>
                        <TouchableOpacity>
                            <Icon name="filter" size={20} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={submittedDocuments}
                        renderItem={renderDocumentItem}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No documents found</Text>
                            </View>
                        }
                    />

                    <View style={styles.paginationSection}>
                        <Text style={styles.paginationText}>Items per page:</Text>
                        <TouchableOpacity style={styles.paginationDropdown}>
                            <Text style={styles.paginationValue}>05</Text>
                            <Icon name="chevron-down" size={16} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Remaining Documents Section */}
                <View 
                    style={styles.listSection}
                    onLayout={(event) => {
                        const { y } = event.nativeEvent.layout;
                        setRemainingDocumentsY(y);
                    }}
                >
                    <View style={styles.listHeader}>
                        <View>
                            <Text style={styles.listTitle}>Remaining Documents</Text>
                            <Text style={styles.listSubtitle}>
                                Documents that still need to be submitted.
                            </Text>
                        </View>
                    </View>

                    <FlatList
                        data={
                            remainingItemsPerPage === 'All'
                                ? remainingDocumentsList
                                : remainingDocumentsList.slice(0, remainingItemsPerPage)
                        }
                        renderItem={renderDocumentItem}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No remaining documents</Text>
                            </View>
                        }
                    />

                    <View style={styles.paginationSection}>
                        <Text style={styles.paginationText}>Items per page:</Text>
                        <TouchableOpacity 
                            style={styles.paginationDropdown}
                            onPress={() => {
                                const options: (number | 'All')[] = [5, 10, 20, 'All'];
                                const currentIndex = options.indexOf(remainingItemsPerPage);
                                const nextIndex = (currentIndex + 1) % options.length;
                                setRemainingItemsPerPage(options[nextIndex]);
                            }}
                        >
                            <Text style={styles.paginationValue}>
                                {remainingItemsPerPage === 'All'
                                    ? 'All'
                                    : String(remainingItemsPerPage).padStart(2, '0')}
                            </Text>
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
        progressBarContainer: {
            marginTop: 8,
            height: 4,
            borderRadius: 2,
            overflow: 'hidden',
            position: 'relative',
        },
        progressBar: {
            height: 4,
            borderRadius: 2,
            position: 'absolute',
            top: 0,
            left: 0,
        },
        progressBarFill: {
            height: 4,
            borderRadius: 2,
            position: 'absolute',
            top: 0,
            left: 0,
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
            // Color is set dynamically in component based on active state and theme
        },
        activeFilterText: {
            // Color is set dynamically in component based on theme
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
        documentCard: {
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
        documentHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        documentLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            flex: 1,
        },
        documentInfo: {
            flex: 1,
        },
        documentName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 2,
        },
        documentSubtitle: {
            fontSize: 12,
            color: theme.subtext,
        },
        documentStatus: {
            fontSize: 12,
            fontWeight: '600',
        },
        documentMeta: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        documentMetaText: {
            fontSize: 11,
            color: theme.subtext,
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

export default Documents;