import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import Icon from 'react-native-vector-icons/Feather';
import AppLayout from '../../../layouts/AppLayout';

const Support = () => {
    const navigation = useNavigation();
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);

    const handleFAQPress = () => {
        (navigation as any).navigate('FAQScreen');
    };

    const handleSupportCenterPress = () => {
        (navigation as any).navigate('SupportCenterScreen');
    };

    return (
        <AppLayout title="Support">

            {/* <View style={styles.container}> */}
                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* Support Metrics Section */}
                    <View style={styles.metricsSection}>
                        {/* Total Tickets Card - Full Width */}
                        <CustomCard style={styles.totalTicketsCard}>
                            <View style={styles.metricHeader}>
                                <Text style={styles.metricTitle}>Total Tickets</Text>
                                <Icon name="grid" size={16} color={theme.subtext} />
                            </View>
                            <Text style={styles.metricValue}>104</Text>
                            <Text style={styles.metricDescription}>All the tickets that you have opened.</Text>
                        </CustomCard>

                        {/* Bottom Row - Two Cards Side by Side */}
                        <View style={styles.bottomRow}>
                            {/* Resolved Tickets Card */}
                            <CustomCard style={styles.halfCard}>
                                <View style={styles.metricHeader}>
                                    <Text style={styles.metricTitle}>Resolved Tickets</Text>
                                    <Icon name="thumbs-up" size={16} color={theme.subtext} />
                                </View>
                                <Text style={styles.metricValue}>104</Text>
                                <Text style={styles.metricDescription}>All the resolved tickets.</Text>
                            </CustomCard>

                            {/* Response Time Card */}
                            <CustomCard style={styles.halfCard}>
                                <View style={styles.metricHeader}>
                                    <Text style={styles.metricTitle}>Response Time</Text>
                                    <Icon name="thumbs-up" size={16} color={theme.subtext} />
                                </View>
                                <Text style={styles.metricValue}>1.4h</Text>
                                <Text style={styles.metricDescription}>Avg response time.</Text>
                            </CustomCard>
                        </View>
                    </View>

                    {/* FAQ Section */}
                    <TouchableOpacity onPress={handleFAQPress}>
                        <CustomCard style={styles.faqCard}>
                            <View style={styles.faqContent}>
                                <View style={styles.faqIconContainer}>
                                    <Icon name="help-circle" size={40} color="#007AFF" />
                                </View>
                                <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
                                <Text style={styles.faqDescription}>
                                    Find answers to common questions about visa applications and processes.
                                </Text>
                            </View>
                        </CustomCard>
                    </TouchableOpacity>

                    {/* Support Center Section */}
                    <TouchableOpacity onPress={handleSupportCenterPress}>
                        <CustomCard style={styles.supportCard}>
                            <View style={styles.supportContent}>
                                <View style={styles.supportIconContainer}>
                                    <Icon name="message-circle" size={40} color="#34C759" />
                                </View>
                                <Text style={styles.supportTitle}>Support Center</Text>
                                <Text style={styles.supportDescription}>
                                    Get help from our support team through different emails, phone and even have a live chat with our experts.
                                </Text>
                            </View>
                        </CustomCard>
                    </TouchableOpacity>
                </ScrollView>
            {/* </View> */}
        </AppLayout>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        scrollView: {
            flex: 1,
            paddingHorizontal: 20,
            paddingTop: 20,
        },
        metricsSection: {
            marginBottom: 20,
        },
        totalTicketsCard: {
            marginBottom: 12,
            padding: 16,
        },
        bottomRow: {
            flexDirection: 'row',
            gap: 12,
        },
        halfCard: {
            flex: 1,
            padding: 16,
        },
        metricHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        metricTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            flex: 1,
        },
        metricValue: {
            fontSize: 24,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 4,
        },
        metricDescription: {
            fontSize: 12,
            color: theme.subtext,
            lineHeight: 16,
        },
        faqCard: {
            marginBottom: 16,
            padding: 24,
            alignItems: 'center',
        },
        faqContent: {
            alignItems: 'center',
        },
        faqIconContainer: {
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: '#E3F2FD',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16,
        },
        faqTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: '#007AFF',
            marginBottom: 8,
            textAlign: 'center',
        },
        faqDescription: {
            fontSize: 14,
            color: '#007AFF',
            textAlign: 'center',
            lineHeight: 20,
            opacity: 0.8,
        },
        supportCard: {
            marginBottom: 20,
            padding: 24,
            alignItems: 'center',
        },
        supportContent: {
            alignItems: 'center',
        },
        supportIconContainer: {
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: '#E8F5E8',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 16,
        },
        supportTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: '#34C759',
            marginBottom: 8,
            textAlign: 'center',
        },
        supportDescription: {
            fontSize: 14,
            color: '#34C759',
            textAlign: 'center',
            lineHeight: 20,
            opacity: 0.8,
        },
    });

export default Support;