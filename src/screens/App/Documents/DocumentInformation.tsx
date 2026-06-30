import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Linking, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { documentInfo, uploadVisaApplicationDocument, documentList, remainingDocuments } from '../../../store/slices/documentSlice';
import { shallowEqual } from 'react-redux';
import ImageUpload from '../../../component/ImageUpload/ImageUpload';
import Toast from 'react-native-toast-message';

interface DocumentInformationProps {
    navigation: any;
}

interface RemainingDocumentParam {
    documentTypeId: string;
    visaApplicationId: string;
    documentTypeName: string;
    documentTypeDescription?: string;
}

interface RouteParams {
    documentId?: string;
    isRemaining?: boolean;
    remainingDoc?: RemainingDocumentParam;
}

const DocumentInformation: React.FC<DocumentInformationProps> = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const params = route.params as RouteParams;
    const { documentId, isRemaining, remainingDoc } = params || {};

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();

    // Fetch document info data from Redux store
    const [documentInfoData, isLoading] = useAppSelector(
        (state) => [
            state.document.documentInfoData,
            state.document.documentInfoLoading,
        ],
        shallowEqual
    );

    // Fetch document info on component mount
    useEffect(() => {
        if (!isRemaining && documentId) {
            dispatch(documentInfo(documentId));
        }
    }, [dispatch, documentId, isRemaining]);

    // Type the document info data
    const apiData = documentInfoData as any;
    const documentData = apiData?.data;

    const [uploadedDocumentId, setUploadedDocumentId] = useState<string | null>(null);
    const [submitLoading, setSubmitLoading] = useState(false);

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

    const getFileTypeDisplay = (fileType: string) => {
        if (fileType.includes('pdf')) return 'PDF';
        if (fileType.includes('image')) return 'Image';
        return fileType.split('/')[1]?.toUpperCase() || 'File';
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
                return '#34C759';
            case 'In Review':
                return '#FF9500';
            case 'Rejected':
                return '#FF3B30';
            case 'Required':
                return '#F59E0B'; // Orange/amber color for required status
            default:
                return '#F59E0B'; // Default to orange for unknown statuses
        }
    };

    const handleViewFullSize = () => {
        if (isRemaining) {
            return;
        }
        if (documentData?.documentPreview?.fileUrl) {
            Linking.openURL(documentData.documentPreview.fileUrl);
        }
    };

    const handleDownload = () => {
        if (isRemaining) {
            return;
        }
        if (documentData?.documentPreview?.fileUrl) {
            Linking.openURL(documentData.documentPreview.fileUrl);
        }
    };

    const getStatusMessage = (status: string, documentName: string) => {
        switch (status) {
            case 'Approved':
                return `Your ${documentName.toLowerCase()} has been approved and is ready for use.`;
            case 'In Review':
                return `Your ${documentName.toLowerCase()} is still in review, wait for the response from staff.`;
            case 'Rejected':
                return `Your ${documentName.toLowerCase()} has been rejected. Please review and resubmit.`;
            default:
                return `Your ${documentName.toLowerCase()} status is ${status}.`;
        }
    };

    if (!isRemaining && isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.text} />
                <Text style={styles.loadingText}>Loading document information...</Text>
            </View>
        );
    }

    return (
       
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Document information</Text>
                {(isRemaining || documentData?.documentPreview?.status) && (
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(isRemaining ? 'Required' : documentData?.documentPreview?.status || 'Required') }]}>
                        <Text style={styles.statusBadgeText}>{isRemaining ? 'Required' : documentData?.documentPreview?.status}</Text>
                    </View>
                )}
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Document Information Card */}
                <CustomCard style={styles.infoCard}>
                    <View style={styles.infoGrid}>
                        <View style={styles.infoColumn}>
                            <Text style={styles.infoLabel}>Document Name</Text>
                            <Text style={styles.infoValue}>
                                {isRemaining
                                    ? remainingDoc?.documentTypeName || 'N/A'
                                    : documentData?.documentInformation?.documentName || 'N/A'}
                            </Text>

                            <Text style={styles.infoLabel}>File Size</Text>
                            <Text style={styles.infoValue}>
                                {isRemaining
                                    ? 'N/A'
                                    : documentData?.documentInformation?.fileSize
                                    ? formatFileSize(documentData.documentInformation.fileSize)
                                    : 'N/A'
                                }
                            </Text>
                        </View>

                        <View style={styles.infoColumn}>
                            <Text style={styles.infoLabel}>File Type</Text>
                            <Text style={styles.infoValue}>
                                {isRemaining
                                    ? 'N/A'
                                    : documentData?.documentInformation?.fileType
                                    ? getFileTypeDisplay(documentData.documentInformation.fileType)
                                    : 'N/A'
                                }
                            </Text>

                            <Text style={styles.infoLabel}>Upload Date</Text>
                            <Text style={styles.infoValue}>
                                {isRemaining
                                    ? 'N/A'
                                    : documentData?.documentInformation?.uploadedDate
                                    ? formatDate(documentData.documentInformation.uploadedDate)
                                    : 'N/A'
                                }
                            </Text>
                        </View>
                    </View>
                </CustomCard>

                {/* Document Preview Card */}
                <CustomCard style={styles.previewCard}>
                    <Text style={styles.previewTitle}>{isRemaining ? 'Upload Document' : 'Document Preview'}</Text>
                    <Text style={styles.previewMessage}>
                        {isRemaining
                            ? remainingDoc?.documentTypeDescription || 'Upload the document requested for your visa application.'
                            : documentData?.documentPreview?.status && documentData?.documentInformation?.documentName
                                ? getStatusMessage(documentData.documentPreview.status, documentData.documentInformation.documentName)
                                : 'Document preview information is not available.'
                        }
                    </Text>

                    {isRemaining ? (
                        <View>
                            <ImageUpload
                                label="Tap to upload document"
                                value={null}
                                onChange={(id: string) => {
                                    setUploadedDocumentId(id);
                                    Toast.show({
                                        type: 'success',
                                        text1: 'Upload complete',
                                        text2: 'Document uploaded. Submit to continue.',
                                    });
                                }}
                                theme={theme}
                            />
                        </View>
                    ) : (
                        <View style={styles.previewContainer}>
                            {documentData?.documentPreview?.fileUrl ? (
                                <Image
                                    source={{ uri: documentData.documentPreview.fileUrl }}
                                    style={styles.documentImage}
                                    resizeMode="contain"
                                    onError={() => {
                                        console.log('Error loading document image');
                                    }}
                                />
                            ) : (
                                <View style={styles.previewPlaceholder}>
                                    <Icon name="eye" size={40} color={theme.subtext} />
                                    <Text style={styles.previewPlaceholderText}>Document preview will appear here</Text>
                                    <Text style={styles.previewFileName}>
                                        {documentData?.documentInformation?.documentName || 'Document'}.{getFileTypeDisplay(documentData?.documentInformation?.fileType || '')}
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}
                </CustomCard>

                {/* Action Buttons */}
                {isRemaining ? (
                    <View style={styles.actionButtons}>
                        <Button
                            title={submitLoading ? 'Submitting...' : 'Submit Document'}
                            onPress={async () => {
                                if (submitLoading) {
                                    return;
                                }
                                if (!remainingDoc?.visaApplicationId || !remainingDoc?.documentTypeId) {
                                    Toast.show({ type: 'error', text1: 'Missing data', text2: 'Unable to submit document.' });
                                    return;
                                }
                                if (!uploadedDocumentId) {
                                    Toast.show({ type: 'error', text1: 'Upload required', text2: 'Please upload the document first.' });
                                    return;
                                }
                                try {
                                    setSubmitLoading(true);
                                    await dispatch(
                                        uploadVisaApplicationDocument({
                                            visaApplicationId: remainingDoc.visaApplicationId,
                                            documentTypeId: remainingDoc.documentTypeId,
                                            documentId: uploadedDocumentId,
                                        })
                                    ).unwrap();
                                    // Refresh document lists so the dashboard shows updated data
                                    dispatch(documentList(undefined));
                                    dispatch(remainingDocuments());
                                    Toast.show({
                                        type: 'success',
                                        text1: 'Document submitted',
                                        text2: 'Your document has been uploaded successfully.',
                                    });
                                    navigation.goBack();
                                } catch (error: any) {
                                    // Detailed error logging
                                    console.error('=== Document Upload Error ===');
                                    console.error('Error object:', error);
                                    console.error('Error message:', error?.message);
                                    console.error('Error response:', error?.response);
                                    console.error('Error response data:', error?.response?.data);
                                    console.error('Error response status:', error?.response?.status);
                                    console.error('Error payload:', error?.payload);
                                    console.error('Full error stack:', error?.stack);
                                    console.error('Upload payload:', {
                                        visaApplicationId: remainingDoc.visaApplicationId,
                                        documentTypeId: remainingDoc.documentTypeId,
                                        documentId: uploadedDocumentId,
                                    });
                                    console.error('============================');
                                    
                                    const errorMessage = error?.message || error?.payload || error?.response?.data?.message || 'Failed to upload document';
                                    
                                    Toast.show({
                                        type: 'error',
                                        text1: 'Submission failed',
                                        text2: error?.message || 'Unable to submit document. Try again.',
                                    });
                                } finally {
                                    setSubmitLoading(false);
                                }
                            }}
                            variant="black"
                            style={styles.fullWidthButton}
                        />
                    </View>
                ) : (
                  
                    <></>
                )}

                {/* Approved Status Card */}
                {!isRemaining && documentData?.documentPreview?.status === 'Approved' && (
                    <CustomCard style={styles.statusCard}>
                        <View style={styles.statusCardHeader}>
                            <Icon name="check-circle" size={20} color="#34C759" />
                            <Text style={styles.statusCardTitle}>Approved</Text>
                        </View>
                        <Text style={styles.statusCardMessage}>
                            Your {documentData?.documentInformation?.documentName?.toLowerCase()} is approved for processing.
                        </Text>
                    </CustomCard>
                )}

                {/* Rejected Status Card */}
                {!isRemaining && documentData?.documentPreview?.status === 'Rejected' && (
                    <CustomCard style={styles.rejectionCard}>
                        <View style={styles.statusCardHeader}>
                            <Icon name="x-circle" size={20} color="#FF3B30" />
                            <Text style={styles.statusCardTitle}>Rejection Reason</Text>
                        </View>
                        <Text style={styles.rejectionReason}>Poor Image Quality</Text>
                        <Text style={styles.rejectionMessage}>
                            The document quality is not clear enough. Please upload a higher resolution version.
                        </Text>
                    </CustomCard>
                )}
            </ScrollView>
        </View>
       
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.background,
        },
        loadingText: {
            marginTop: 16,
            fontSize: 16,
            color: theme.text,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 20,
            marginTop: 14,
            marginBottom: 14,
            paddingVertical: 8,
            paddingTop: 50,
            backgroundColor: theme.background,
        },
        backButton: {
            marginRight: 16,
        },
        headerTitle: {
            flex: 1,
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
        },
        statusBadge: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
        },
        statusBadgeText: {
            fontSize: 12,
            fontWeight: '600',
            color: '#FFFFFF',
        },
        content: {
            flex: 1,
            paddingHorizontal: 20,
        },
        infoCard: {
            marginBottom: 16,
        },
        infoGrid: {
            flexDirection: 'row',
            gap: 20,
        },
        infoColumn: {
            flex: 1,
        },
        infoLabel: {
            fontSize: 12,
            color: theme.subtext,
            marginBottom: 4,
            marginTop: 12,
        },
        infoValue: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
        },
        previewCard: {
            marginBottom: 16,
        },
        previewTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
        },
        previewMessage: {
            fontSize: 14,
            color: theme.subtext,
            marginBottom: 12,
            lineHeight: 20,
        },
        previewContainer: {
            height: 200,
            borderRadius: 12,
            overflow: 'hidden',
            backgroundColor: theme.inputBackground,
        },
        documentImage: {
            width: '100%',
            height: '100%',
        },
        previewPlaceholder: {
            height: 200,
            borderWidth: 2,
            borderColor: '#FF9500',
            borderStyle: 'dashed',
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.inputBackground,
        },
        previewPlaceholderText: {
            fontSize: 14,
            color: theme.subtext,
            marginTop: 8,
            marginBottom: 4,
        },
        previewFileName: {
            fontSize: 12,
            color: theme.subtext,
            fontWeight: '500',
        },
        actionButtons: {
            flexDirection: 'column',
            gap: 12,
            marginBottom: 16,
        },
        fullWidthButton: {
            width: '100%',
            height: 50,
        },
        statusCard: {
            marginBottom: 16,
            borderLeftWidth: 4,
            borderLeftColor: '#34C759',
        },
        rejectionCard: {
            marginBottom: 16,
            borderLeftWidth: 4,
            borderLeftColor: '#FF3B30',
        },
        statusCardHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
        },
        statusCardTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginLeft: 8,
        },
        statusCardMessage: {
            fontSize: 14,
            color: theme.subtext,
            lineHeight: 20,
        },
        rejectionReason: {
            fontSize: 16,
            fontWeight: '600',
            color: '#FF3B30',
            marginBottom: 8,
        },
        rejectionMessage: {
            fontSize: 14,
            color: theme.subtext,
            lineHeight: 20,
        },
    });

export default DocumentInformation;
