import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import { Button } from '../../../component/Button';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { fetchInvoiceDetail } from '../../../store/slices/invoiceSlice';
import { shallowEqual } from 'react-redux';
import { useAppNavigation } from '../../../services/hooks';

interface RouteParams {
    invoiceId: string;
}

const InvoiceDetailScreen = () => {
    const navigation = useNavigation();
    const appNavigation = useAppNavigation();
    const route = useRoute();
    const params = route.params as RouteParams;
    const { invoiceId } = params || {};

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();

    const { invoiceDetailData, invoiceDetailLoading } = useAppSelector(
        (state) => state.invoice,
        shallowEqual
    );

    useEffect(() => {
        if (invoiceId) {
            dispatch(fetchInvoiceDetail(invoiceId));
        }
    }, [dispatch, invoiceId]);

    const invoiceData = invoiceDetailData?.data;

    // Check if invoice is already paid
    const isInvoicePaid = invoiceData?.status === 'Paid' || 
                          invoiceData?.status === 'Completed' || 
                          invoiceData?.status?.toUpperCase() === 'PAID' ||
                          invoiceData?.status?.toUpperCase() === 'COMPLETED';

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${year}-${month}-${day}`;
    };

    const formatAmount = (amount: string | number) => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        return numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Paid':
            case 'Completed':
                return '#34C759';
            case 'Pending':
                return '#2196F3';
            case 'Failed':
            case 'Canceled':
                return '#FF3B30';
            default:
                return theme.text;
        }
    };

    const getStatusText = (status: string) => {
        if (status === 'Paid' || status === 'Completed') return 'Paid';
        if (status === 'Failed' || status === 'Canceled') return 'Failed';
        return 'Pending';
    };

    const handlePrint = () => {
        // TODO: Implement print functionality
        console.log('Print invoice');
    };

    const handleDownloadPDF = () => {
        // TODO: Implement PDF download functionality
        console.log('Download PDF');
    };

    const handlePayNow = () => {
        appNavigation.navigate('PendingPayment', { invoiceId });
    };

    if (invoiceDetailLoading || !invoiceData) {
        return (
            <View style={[styles.container, styles.loadingContainer]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-left" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Invoice detail</Text>
                    <View style={{ width: 24 }} />
                </View>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.loadingText, { color: theme.subtext }]}>Loading invoice details...</Text>
            </View>
        );
    }

    const subtotal = parseFloat(invoiceData.subTotalAmount || '0');
    const taxAmount = parseFloat(invoiceData.taxAmount || '0');
    const total = parseFloat(invoiceData.totalAmount || '0');
    // Use totalDueAmount if available, otherwise use totalAmount for unpaid invoices
    const totalDue = invoiceData.totalDueAmount 
        ? (typeof invoiceData.totalDueAmount === 'string' 
            ? parseFloat(invoiceData.totalDueAmount) 
            : invoiceData.totalDueAmount)
        : (isInvoicePaid ? 0 : total);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Invoice detail</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Invoice Card */}
                <CustomCard style={styles.invoiceCard}>
                    {/* Invoice Header */}
                    <View style={styles.invoiceHeader}>
                        <Text style={[styles.invoiceTitle, { color: theme.text }]}>INVOICE</Text>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(invoiceData.status) + '20' }]}>
                            <Text style={[styles.statusText, { color: getStatusColor(invoiceData.status) }]}>
                                {getStatusText(invoiceData.status)}
                            </Text>
                        </View>
                    </View>

                    {/* Company Info */}
                    <View style={styles.companyInfo}>
                        <Text style={[styles.companyName, { color: theme.text }]}>Visa for Success Pvt. Ltd.</Text>
                        <Text style={[styles.companyAddress, { color: theme.subtext }]}>Kathmandu, Nepal</Text>
                    </View>

                    <View style={styles.invoiceNumberRow}>
                        <Text style={[styles.invoiceNumberLabel, { color: theme.text }]}>Invoice Number:</Text>
                        <Text style={[styles.invoiceNumberValue, { color: theme.text }]}>{invoiceData.invoiceDisplayId}</Text>
                    </View>

                    <View style={styles.divider} />

                    {/* Bill To Section */}
                    <View style={styles.billToSection}>
                        <Text style={[styles.billToLabel, { color: theme.text }]}>Bill To:</Text>
                        <View style={styles.billToContent}>
                            <View style={styles.billToLeft}>
                                <Text style={[styles.billToName, { color: theme.text }]}>{invoiceData.applicant.name}</Text>
                                <Text style={[styles.billToEmail, { color: theme.subtext }]}>{invoiceData.applicant.email}</Text>
                                <Text style={[styles.billToPhone, { color: theme.subtext }]}>{invoiceData.applicant.phoneNumber}</Text>
                                <Text style={[styles.billToAddress, { color: theme.subtext }]}>{invoiceData.applicant.address}</Text>
                            </View>
                            <View style={styles.billToRight}>
                                <View style={styles.invoiceDetailRow}>
                                    <Text style={[styles.invoiceDetailLabel, { color: theme.subtext }]}>Invoice Number:</Text>
                                    <Text style={[styles.invoiceDetailValue, { color: theme.text }]}>{invoiceData.invoiceDisplayId}</Text>
                                </View>
                                <View style={styles.invoiceDetailRow}>
                                    <Text style={[styles.invoiceDetailLabel, { color: theme.subtext }]}>Issue Date:</Text>
                                    <Text style={[styles.invoiceDetailValue, { color: theme.text }]}>{formatDate(invoiceData.issueDate)}</Text>
                                </View>
                                <View style={styles.invoiceDetailRow}>
                                    <Text style={[styles.invoiceDetailLabel, { color: theme.subtext }]}>Due Date:</Text>
                                    <Text style={[styles.invoiceDetailValue, { color: theme.text }]}>{formatDate(invoiceData.dueDate)}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Items Table */}
                    <View style={styles.itemsTable}>
                        <View style={[styles.tableHeader, { backgroundColor: theme.text }]}>
                            <Text style={[styles.tableHeaderText, { flex: 3 }]}>Description</Text>
                            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'center' }]}>Qty</Text>
                            <Text style={[styles.tableHeaderText, { flex: 1.5, textAlign: 'right' }]}>Unit Price</Text>
                            <Text style={[styles.tableHeaderText, { flex: 1.5, textAlign: 'right' }]}>Total</Text>
                        </View>
                        {invoiceData.invoiceItems.map((item, index) => (
                            <View key={index} style={styles.tableRow}>
                                <Text style={[styles.tableCell, { flex: 3, color: theme.text }]}>{item.description}</Text>
                                <Text style={[styles.tableCell, { flex: 1, textAlign: 'center', color: theme.text }]}>{item.quantity}</Text>
                                <Text style={[styles.tableCell, { flex: 1.5, textAlign: 'right', color: theme.text }]}>
                                    {invoiceData.currency} {formatAmount(item.unitPrice)}
                                </Text>
                                <Text style={[styles.tableCell, { flex: 1.5, textAlign: 'right', color: theme.text }]}>
                                    {invoiceData.currency} {formatAmount(item.totalPrice)}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Summary */}
                    <View style={styles.summarySection}>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: theme.text }]}>Subtotal</Text>
                            <Text style={[styles.summaryValue, { color: theme.text }]}>
                                {invoiceData.currency} {formatAmount(invoiceData.subTotalAmount)}
                            </Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: theme.text }]}>Tax ({invoiceData.taxRate}%)</Text>
                            <Text style={[styles.summaryValue, { color: theme.text }]}>
                                {invoiceData.currency} {formatAmount(invoiceData.taxAmount)}
                            </Text>
                        </View>
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
                            <Text style={[styles.totalValue, { color: theme.text }]}>
                                {invoiceData.currency} {formatAmount(invoiceData.totalAmount)}
                            </Text>
                        </View>
                    </View>

                    {/* Notes */}
                    <View style={styles.notesSection}>
                        <Text style={[styles.notesText, { color: theme.subtext }]}>
                            Payment due within 30 days. Late payments may incur additional charges.
                        </Text>
                    </View>
                </CustomCard>

                {/* Action Buttons */}
                {/* <View style={styles.actionButtons}>
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.text }]} onPress={handlePrint}>
                        <Icon name="printer" size={18} color={theme.background} />
                        <Text style={[styles.actionButtonText, { color: theme.background }]}>Print</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.text }]} onPress={handleDownloadPDF}>
                        <Icon name="download" size={18} color={theme.background} />
                        <Text style={[styles.actionButtonText, { color: theme.background }]}>Download PDF</Text>
                    </TouchableOpacity>
                </View> */}

                {/* Total Due Card */}
                <CustomCard style={styles.totalDueCard}>
                    <View style={styles.totalDueHeader}>
                        <Icon name={isInvoicePaid ? "check-circle" : "file-text"} size={20} color={isInvoicePaid ? "#34C759" : theme.iconColor} />
                        <Text style={[styles.totalDueTitle, { color: theme.text }]}>
                            {isInvoicePaid ? 'Payment Complete' : 'Total Due'}
                        </Text>
                    </View>
                    
                    {isInvoicePaid ? (
                        // Show paid status
                        <View style={styles.paidBalanceBox}>
                            <Text style={styles.paidAmount}>
                                NRs. {formatAmount(invoiceData.totalAmount)}
                            </Text>
                            <Text style={[styles.paidLabel, { color: theme.subtext }]}>Amount Paid</Text>
                        </View>
                    ) : (
                        // Show outstanding balance
                        <View style={styles.outstandingBalanceBox}>
                            <Text style={styles.outstandingAmount}>
                                NRs. {formatAmount(totalDue)}
                            </Text>
                            <Text style={[styles.outstandingLabel, { color: theme.subtext }]}>Outstanding Balance</Text>
                        </View>
                    )}
                    
                    <View style={styles.paymentMethodSection}>
                        <Text style={[styles.paymentMethodLabel, { color: theme.text }]}>Payment Method:</Text>
                        <Text style={[styles.paymentMethodValue, { color: theme.text }]}>ESewa Payment</Text>
                    </View>
                    
                    {/* Only show Pay Now button if invoice is not paid */}
                    {!isInvoicePaid && (
                        <Button
                            title="Pay Now"
                            onPress={handlePayNow}
                            variant="black"
                            style={styles.payNowButton}
                        />
                    )}
                    
                    {/* Show paid confirmation if already paid */}
                    {isInvoicePaid && (
                        <View style={styles.paidConfirmation}>
                            <Icon name="check-circle" size={20} color="#34C759" />
                            <Text style={styles.paidConfirmationText}>This invoice has been paid</Text>
                        </View>
                    )}
                </CustomCard>
                
                {/* Bottom spacing */}
                <View style={styles.bottomSpacer} />
            </ScrollView>
        </View>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
            marginTop: 20,
        },
        loadingContainer: {
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
        },
        loadingText: {
            marginTop: 12,
            fontSize: 14,
            fontFamily: 'Poppins',
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingVertical: 16,
            marginTop: 20,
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
        invoiceCard: {
            marginBottom: 16,
        },
        invoiceHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
        },
        invoiceTitle: {
            fontSize: 24,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
        },
        statusBadge: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 20,
        },
        statusText: {
            fontSize: 12,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        companyInfo: {
            marginBottom: 16,
        },
        companyName: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 4,
        },
        companyAddress: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        invoiceNumberRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
        },
        invoiceNumberLabel: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        invoiceNumberValue: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        divider: {
            height: 1,
            backgroundColor: theme.borderColor,
            marginVertical: 16,
        },
        billToSection: {
            marginBottom: 16,
        },
        billToLabel: {
            fontSize: 12,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 12,
        },
        billToContent: {
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        billToLeft: {
            flex: 1,
        },
        billToName: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 4,
        },
        billToEmail: {
            fontSize: 12,
            fontFamily: 'Poppins',
            marginBottom: 2,
        },
        billToPhone: {
            fontSize: 12,
            fontFamily: 'Poppins',
            marginBottom: 2,
        },
        billToAddress: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        billToRight: {
            flex: 1,
            alignItems: 'flex-end',
        },
        invoiceDetailRow: {
            marginBottom: 6,
        },
        invoiceDetailLabel: {
            fontSize: 11,
            fontFamily: 'Poppins',
            marginBottom: 2,
        },
        invoiceDetailValue: {
            fontSize: 12,
            fontWeight: '500',
            fontFamily: 'Poppins-Medium',
        },
        itemsTable: {
            marginBottom: 16,
        },
        tableHeader: {
            flexDirection: 'row',
            paddingVertical: 12,
            paddingHorizontal: 12,
            borderRadius: 8,
            marginBottom: 8,
        },
        tableHeaderText: {
            color: theme.reversetext,
            fontSize: 12,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        tableRow: {
            flexDirection: 'row',
            paddingVertical: 12,
            paddingHorizontal: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
        },
        tableCell: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        summarySection: {
            marginTop: 8,
            marginBottom: 16,
        },
        summaryRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        summaryLabel: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        summaryValue: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        totalRow: {
            marginTop: 8,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
        },
        totalLabel: {
            fontSize: 16,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
        },
        totalValue: {
            fontSize: 16,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
        },
        notesSection: {
            marginTop: 8,
        },
        notesText: {
            fontSize: 11,
            fontFamily: 'Poppins',
            fontStyle: 'italic',
        },
        actionButtons: {
            flexDirection: 'row',
            gap: 12,
            marginBottom: 16,
        },
        actionButton: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 12,
            borderRadius: 8,
            gap: 8,
        },
        actionButtonText: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        totalDueCard: {
            marginBottom: 20,
        },
        totalDueHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
        },
        totalDueTitle: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        outstandingBalanceBox: {
            padding: 16,
            borderRadius: 8,
            marginBottom: 16,
            backgroundColor: theme.background === '#121212' ? '#3D2424' : '#FFE5E5',
        },
        outstandingAmount: {
            fontSize: 20,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
            marginBottom: 4,
            color: theme.background === '#121212' ? '#FF6B6B' : '#FF3B30',
        },
        outstandingLabel: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        paymentMethodSection: {
            marginBottom: 16,
        },
        paymentMethodLabel: {
            fontSize: 12,
            fontFamily: 'Poppins',
            marginBottom: 4,
        },
        paymentMethodValue: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        payNowButton: {
            marginTop: 0,
        },
        paidBalanceBox: {
            padding: 16,
            borderRadius: 8,
            marginBottom: 16,
            backgroundColor: theme.background === '#121212' ? '#1E3D2F' : '#D4EDDA',
        },
        paidAmount: {
            fontSize: 20,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
            marginBottom: 4,
            color: theme.background === '#121212' ? '#4ADE80' : '#155724',
        },
        paidLabel: {
            fontSize: 12,
            fontFamily: 'Poppins',
        },
        paidConfirmation: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.background === '#121212' ? '#1E3D2F' : '#D4EDDA',
            borderRadius: 8,
            padding: 14,
            gap: 10,
        },
        paidConfirmationText: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            color: theme.background === '#121212' ? '#4ADE80' : '#155724',
        },
        bottomSpacer: {
            height: 40,
        },
    });

export default InvoiceDetailScreen;

