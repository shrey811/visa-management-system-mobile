import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch } from '../../../hooks/useStore';
import { visaApplicationDetails } from '../../../store/slices/visaApplication';

interface VisaApplicationDetailsProps {
    route: {
        params: {
            applicationId: string;
        };
    };
    navigation: any;
}

interface ApplicationDetailsData {
    applicationId: string;
    applicationOverview: {
        applicationStatus: string;
        consulate: string;
        countryOfApplication: string;
        lastUpdatedDate: string;
        processingTime: string;
        submittedDate: string;
        visaType: string;
    };
    documentStatus: any[];
    requiredDocuments: any[];
    stage: string;
    status: {
        applicationStatus: string;
        isDocumentRequired: boolean;
        isPaymentRequired: boolean;
    };
    yourVisaAgent: {
        name: string;
        profilePicture: string | null;
    } | null;
}

interface ApiResponse {
    statusCode: number;
    message: string;
    data: ApplicationDetailsData;
    timestamp: string;
}

const VisaApplicationDetails: React.FC<VisaApplicationDetailsProps> = ({ route, navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme, isDarkMode);
    const dispatch = useAppDispatch();

    const [applicationData, setApplicationData] = useState<ApplicationDetailsData | null>(null);
    const [loading, setLoading] = useState(true);

    const { applicationId } = route.params;

    useEffect(() => {
        fetchApplicationDetails();
    }, [applicationId]);

    const fetchApplicationDetails = async () => {
        try {
            console.log('applicationId', applicationId);
            setLoading(true);
            const response = await dispatch(visaApplicationDetails(applicationId)).unwrap();
            console.log('response', response);
            console.log('response2', (response as ApiResponse).data);
            setApplicationData((response as ApiResponse).data);
        } catch (error) {
            console.error('Error fetching application details:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
    };

    const formatVisaType = (visaType: string) => {
        return visaType
            .toLowerCase()
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'approved':
                return '#34C759';
            case 'rejected':
                return '#FF3B30';
            case 'in_review':
            case 'pending':
                return '#FF9500'; // Orange color for In-review
            default:
                return '#FF9500'; // Default to orange
        }
    };

    if (loading || !applicationData) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: theme.text }}>Loading...</Text>
            </View>
        );
    }

    const { applicationOverview, documentStatus, yourVisaAgent } = applicationData;

    const getIconBackgroundColor = () => {
        const status = applicationOverview.applicationStatus?.toLowerCase();
        if (status === 'approved') return isDarkMode ? '#1A2E1F' : '#E8F8F0'; // Light green
        if (status === 'rejected') return isDarkMode ? '#2A1F1F' : '#FFE5E5'; // Light red
        return isDarkMode ? '#2A1F1F' : '#FFE5E5'; // Light red for in review
    };

    const getIconColor = () => {
        const status = applicationOverview.applicationStatus?.toLowerCase();
        if (status === 'approved') return '#34C759'; // Green
        if (status === 'rejected') return '#FF3B30'; // Red
        return '#FF3B30'; // Red for in review
    };

    return (
        <View style={styles.container}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Icon name="arrow-left" size={24} color={theme.text} />
            </TouchableOpacity>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Title */}
                <Text style={styles.title}>Visa Application</Text>

                {/* Visa Type Card - Compact Design */}
                <CustomCard style={styles.visaTypeCard}>
                    {/* Status Label - Top Right */}
                    <Text style={[styles.statusLabel, { color: getStatusColor(applicationOverview.applicationStatus) }]}>
                        {applicationOverview.applicationStatus === 'In Review' ? 'Pending' : applicationOverview.applicationStatus}
                    </Text>

                    {/* Centered Icon */}
                    <View style={[styles.visaTypeIconContainer, { backgroundColor: getIconBackgroundColor() }]}>
                        <Icon name="file-text" size={20} color={getIconColor()} />
                    </View>

                    {/* Center Content */}
                    <Text style={styles.visaTypeTitle}>
                        {applicationOverview.countryOfApplication} {formatVisaType(applicationOverview.visaType)}
                    </Text>
                    <Text style={styles.applicationId}>AP-{applicationData.applicationId.substring(0, 6)}</Text>

                    {/* Bottom Badges */}
                    <View style={styles.badgeRow}>
                        {applicationOverview.applicationStatus === 'In Review' && (
                            <View style={styles.inReviewBadge}>
                                <Text style={styles.badgeText}>In-review</Text>
                            </View>
                        )}
                        {applicationOverview.applicationStatus === 'Approved' && (
                            <View style={styles.approvedBadge}>
                                <Text style={styles.badgeText}>Approved</Text>
                            </View>
                        )}
                        {applicationOverview.applicationStatus === 'Rejected' && (
                            <View style={styles.rejectedBadge}>
                                <Text style={styles.badgeText}>Rejected</Text>
                            </View>
                        )}
                        {applicationData.status.isPaymentRequired && (
                            <View style={styles.paymentBadge}>
                                <Text style={styles.badgeText}>Payment Required</Text>
                            </View>
                        )}
                        {applicationData.status.isDocumentRequired && (
                            <View style={styles.documentBadge}>
                                <Text style={styles.badgeText}>Document Required</Text>
                            </View>
                        )}
                    </View>
                </CustomCard>

                {/* Payment Required Action Card */}
                {/* {applicationOverview.applicationStatus === 'In Review' && applicationData.status.isPaymentRequired && (
                    <CustomCard style={styles.actionCard}>
                        <View style={styles.actionCardHeader}>
                            <View style={styles.actionCardLeft}>
                                <Icon name="dollar-sign" size={20} color="#FF3B30" />
                                <Text style={styles.actionCardTitle}>Payment Overdue</Text>
                            </View>
                            <TouchableOpacity style={styles.actionCardButton}>
                                <Icon name="file-text" size={16} color="#FFFFFF" />
                                <Text style={styles.actionCardButtonText}>Pay Now</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.actionCardContent}>
                            <Text style={styles.actionCardLabel}>Amount Due</Text>
                            <Text style={styles.actionCardValue}>NRs. 30,000</Text>
                        </View>
                        <Text style={styles.actionCardMessage}>
                            Your application is on hold due to pending payment. Please complete the payment to proceed with your visa processing.
                        </Text>
                    </CustomCard>
                )} */}

                {/* Document Required Action Card */}
                {applicationOverview.applicationStatus === 'In Review' && applicationData.status.isDocumentRequired && (
                    <CustomCard style={styles.actionCard}>
                        <View style={styles.actionCardHeader}>
                            <View style={styles.actionCardLeft}>
                                <Icon name="file-text" size={20} color="#FF3B30" />
                                <Text style={styles.actionCardTitle}>Document Required</Text>
                            </View>
                        </View>
                        <View style={styles.actionCardContent}>
                            <Text style={styles.actionCardLabel}>Documents</Text>
                            <Text style={styles.actionCardValue}>Passport, Academic Transcript</Text>
                        </View>
                        <Text style={styles.actionCardMessage}>
                            Your application is on hold due to Poor document. Please upload the document to proceed with visa processing.
                        </Text>
                    </CustomCard>
                )}

                {/* Completed Status Card */}
                {applicationOverview.applicationStatus === 'Approved' && (
                    <CustomCard style={styles.successCard}>
                        <View style={styles.successCardHeader}>
                            <View style={styles.successCardLeft}>
                                <Icon name="check-circle" size={20} color="#34C759" />
                                <Text style={styles.successCardTitle}>Application Approved</Text>
                            </View>
                            <TouchableOpacity>
                                <Icon name="download" size={20} color="#34C759" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.successCardMessage}>
                            Congratulations! Your application has been Completed.
                        </Text>
                    </CustomCard>
                )}

                {/* Rejected Status Card */}
                {applicationOverview.applicationStatus === 'Rejected' && (
                    <CustomCard style={styles.rejectedCard}>
                        <View style={styles.rejectedCardHeader}>
                            <View style={styles.rejectedCardLeft}>
                                <Icon name="x-circle" size={20} color="#FF3B30" />
                                <Text style={styles.rejectedCardTitle}>Application Rejected</Text>
                            </View>
                            <TouchableOpacity>
                                <Icon name="download" size={20} color="#FF3B30" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.rejectedCardMessage}>
                            Unfortunately, the visa application has been declined.
                        </Text>
                    </CustomCard>
                )}

                {/* Application Overview Card */}
                <CustomCard style={styles.overviewCard}>
                    <View style={styles.cardHeader}>
                        <View>
                            <Text style={styles.cardTitle}>Application Overview</Text>
                            <Text style={styles.cardSubtitle}>Your visa application detail</Text>
                        </View>
                    </View>

                    <View style={styles.detailsGrid}>
                        <View style={styles.detailColumn}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Country of Application:</Text>
                                <Text style={styles.detailValue}>{applicationOverview.countryOfApplication}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Consulate:</Text>
                                <Text style={styles.detailValue}>{applicationOverview.consulate}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Purpose of Travel:</Text>
                                <Text style={styles.detailValue}>Travel</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Submitted Date:</Text>
                                <Text style={styles.detailValue}>{formatDate(applicationOverview.submittedDate)}</Text>
                            </View>
                        </View>

                        <View style={styles.detailColumn}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Visa Type:</Text>
                                <Text style={styles.detailValue}>{formatVisaType(applicationOverview.visaType)} Visa</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Processing Time:</Text>
                                <Text style={styles.detailValue}>{applicationOverview.processingTime}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Last Updated:</Text>
                                <Text style={styles.detailValue}>{formatDate(applicationOverview.lastUpdatedDate)}</Text>
                            </View>
                        </View>
                    </View>
                </CustomCard>

                {/* Documents Status Card */}
                <CustomCard style={styles.documentsCard}>
                    <View style={styles.cardHeader}>
                        <View>
                            <Text style={styles.cardTitle}>Documents Status</Text>
                            <Text style={styles.cardSubtitle}>View and manage your uploaded documents</Text>
                        </View>
                        <TouchableOpacity>
                            <Icon name="filter" size={20} color={theme.iconColor} />
                        </TouchableOpacity>
                    </View>

                    {documentStatus && documentStatus.length > 0 ? (
                        documentStatus.map((doc: any, index: number) => (
                            <View key={index} style={styles.documentItem}>
                                <View style={styles.documentLeft}>
                                    <Icon name="file-text" size={20} color={theme.iconColor} />
                                    <View style={styles.documentInfo}>
                                        <Text style={styles.documentName}>{doc.documentName || 'Document'}</Text>
                                        <Text style={styles.documentMeta}>
                                            {doc.documentId || 'DOC-200434'} • {formatDate(doc.uploadDate || new Date().toISOString())}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.documentRight}>
                                    <Text style={[styles.documentStatus, { color: getStatusColor(doc.status) }]}>
                                        {doc.status || 'Submitted'}
                                    </Text>
                                    <Text style={styles.documentSize}>{doc.fileSize || '1.7 MB PDF'}</Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.noDocumentsContainer}>
                            <Icon name="file-text" size={40} color={theme.subtext} />
                            <Text style={styles.noDocumentsText}>No documents uploaded yet</Text>
                        </View>
                    )}
                </CustomCard>

                {/* View Comment Card */}
                {/* <TouchableOpacity
                    style={styles.commentCard}
                    onPress={() => (navigation as any).navigate('VisaApplicationComment', { applicationId })}
                >
                    <View style={styles.commentContent}>
                        <Icon name="message-square" size={20} color={theme.iconColor} />
                        <Text style={styles.commentText}>View Comment</Text>
                    </View>
                    <Icon name="chevron-right" size={20} color={theme.iconColor} />
                </TouchableOpacity> */}

                {/* Your Visa Agent Card */}
                <CustomCard style={styles.agentCard}>
                    <Text style={styles.cardTitle}>Your Visa Agent</Text>

                    {yourVisaAgent && yourVisaAgent.name ? (
                        <View style={styles.agentInfo}>
                            {yourVisaAgent.profilePicture ? (
                            <Image
                                    source={{ uri: yourVisaAgent.profilePicture }}
                                style={styles.agentAvatar}
                            />
                            ) : (
                                <View style={[styles.agentAvatar, { backgroundColor: theme.iconBackGroundColor, justifyContent: 'center', alignItems: 'center' }]}>
                                    <Icon name="user" size={30} color={theme.iconColor} />
                                </View>
                            )}
                            <View style={styles.agentDetails}>
                                <Text style={styles.agentName}>{yourVisaAgent.name}</Text>
                                <Text style={styles.agentRole}>Visa Consultant</Text>
                                <View style={styles.agentStatus}>
                                    <View style={styles.statusDot} />
                                    <Text style={styles.statusText}>Available now</Text>
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.noAgentContainer}>
                            <Icon name="user-x" size={40} color={theme.subtext} />
                            <Text style={styles.noAgentText}>No agent assigned yet</Text>
                        </View>
                    )}

                    {/* <Button
                        title="Contact"
                        onPress={() => { }}
                        variant="black"
                        style={styles.contactButton}
                    /> */}
                </CustomCard>
            </ScrollView>
        </View>
    );
};

const getStyles = (theme: any, isDarkMode: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        backButton: {
            padding: 20,
            paddingTop: 50,
        },
        scrollView: {
            flex: 1,
            paddingHorizontal: 20,
        },
        title: {
            fontSize: 28,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 24,
            textAlign: 'center',
        },
        visaTypeCard: {
            alignItems: 'center',
            paddingVertical: 20,
            paddingHorizontal: 20,
            marginBottom: 16,
            borderRadius: 16,
            position: 'relative',
        },
        statusLabel: {
            position: 'absolute',
            top: 16,
            right: 16,
            fontSize: 12,
            fontWeight: '600',
        },
        visaTypeIconContainer: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: isDarkMode ? '#3A2F2F' : '#FFEBEB',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16,
        },
        visaTypeTitle: {
            fontSize: 18,
            fontWeight: '700',
            color: theme.text,
            textAlign: 'center',
            marginBottom: 4,
        },
        applicationId: {
            fontSize: 13,
            color: theme.subtext,
            textAlign: 'center',
            marginBottom: 16,
        },
        badgeRow: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
        },
        inReviewBadge: {
            backgroundColor: '#3B82F6',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
        },
        approvedBadge: {
            backgroundColor: '#22C55E',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
        },
        rejectedBadge: {
            backgroundColor: '#EF4444',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
        },
        paymentBadge: {
            backgroundColor: '#FF6B4A',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
        },
        documentBadge: {
            backgroundColor: '#F59E0B',
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
        },
        badgeText: {
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: '600',
        },
        overviewCard: {
            marginBottom: 16,
        },
        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 16,
        },
        cardTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },
        cardSubtitle: {
            fontSize: 12,
            color: theme.subtext,
        },
        detailsGrid: {
            flexDirection: 'row',
            gap: 16,
        },
        detailColumn: {
            flex: 1,
            gap: 12,
        },
        detailItem: {
            gap: 4,
        },
        detailLabel: {
            fontSize: 12,
            color: theme.subtext,
        },
        detailValue: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
        },
        documentsCard: {
            marginBottom: 16,
        },
        documentItem: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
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
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 2,
        },
        documentMeta: {
            fontSize: 11,
            color: theme.subtext,
        },
        documentRight: {
            alignItems: 'flex-end',
        },
        documentStatus: {
            fontSize: 12,
            fontWeight: '600',
            marginBottom: 2,
        },
        documentSize: {
            fontSize: 11,
            color: theme.subtext,
        },
        noDocumentsContainer: {
            alignItems: 'center',
            paddingVertical: 40,
        },
        noDocumentsText: {
            fontSize: 14,
            color: theme.subtext,
            marginTop: 12,
        },
        commentCard: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: theme.cardBackground,
            padding: 16,
            borderRadius: 12,
            marginBottom: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
        },
        commentContent: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        commentText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
        },
        agentCard: {
            marginBottom: 32,
        },
        agentInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
            marginBottom: 20,
        },
        agentAvatar: {
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: theme.iconBackGroundColor,
        },
        agentDetails: {
            flex: 1,
        },
        agentName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },
        agentRole: {
            fontSize: 14,
            color: theme.subtext,
            marginBottom: 4,
        },
        agentStatus: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        statusDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: '#34C759',
        },
        statusText: {
            fontSize: 12,
            color: '#34C759',
            fontWeight: '500',
        },
        noAgentContainer: {
            alignItems: 'center',
            paddingVertical: 30,
        },
        noAgentText: {
            fontSize: 14,
            color: theme.subtext,
            marginTop: 12,
        },
        contactButton: {
            marginTop: 8,
        },
        actionButton: {
            backgroundColor: '#FF3B30',
            paddingVertical: 12,
            paddingHorizontal: 24,
            borderRadius: 8,
            marginTop: 16,
            alignItems: 'center',
        },
        actionButtonText: {
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: '600',
        },
        actionCard: {
            backgroundColor: isDarkMode ? '#2A1F1F' : '#FFF5F5',
            borderWidth: 1,
            borderColor: isDarkMode ? '#4A2F2F' : '#FFE5E5',
            marginBottom: 16,
        },
        actionCardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
        },
        actionCardLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        actionCardTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: '#FF3B30',
        },
        actionCardButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#FF3B30',
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 6,
        },
        actionCardButtonText: {
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: '600',
        },
        actionCardContent: {
            marginBottom: 12,
        },
        actionCardLabel: {
            fontSize: 12,
            color: theme.subtext,
            marginBottom: 4,
        },
        actionCardValue: {
            fontSize: 18,
            fontWeight: '700',
            color: '#FF3B30',
        },
        actionCardMessage: {
            fontSize: 13,
            color: theme.subtext,
            lineHeight: 18,
        },
        successCard: {
            backgroundColor: isDarkMode ? '#1A2E1F' : '#F0FDF4',
            borderWidth: 1,
            borderColor: isDarkMode ? '#2A4A2F' : '#D1FAE5',
            marginBottom: 16,
        },
        successCardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        successCardLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        successCardTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: '#34C759',
        },
        successCardMessage: {
            fontSize: 13,
            color: theme.subtext,
            lineHeight: 18,
        },
        rejectedCard: {
            backgroundColor: isDarkMode ? '#2A1F1F' : '#FFF5F5',
            borderWidth: 1,
            borderColor: isDarkMode ? '#4A2F2F' : '#FFE5E5',
            marginBottom: 16,
        },
        rejectedCardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        rejectedCardLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        rejectedCardTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: '#FF3B30',
        },
        rejectedCardMessage: {
            fontSize: 13,
            color: theme.subtext,
            lineHeight: 18,
        },
    });

export default VisaApplicationDetails;

