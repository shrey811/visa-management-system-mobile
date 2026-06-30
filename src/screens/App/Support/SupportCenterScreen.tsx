import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import Icon from 'react-native-vector-icons/Feather';

interface SupportOption {
    id: string;
    title: string;
    description: string;
    contact: string;
    availability: string;
    icon: string;
    color: string;
    backgroundColor: string;
}

const SupportCenterScreen = () => {
    const navigation = useNavigation();
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);

    const phoneSupport: SupportOption[] = [
        {
            id: '1',
            title: 'General Support',
            description: 'General Support',
            contact: '+977 9859394477',
            availability: '24/7',
            icon: 'phone',
            color: '#34C759',
            backgroundColor: '#E8F5E8',
        },
        {
            id: '2',
            title: 'Technical Support',
            description: 'Technical Support',
            contact: '+977 9859394477',
            availability: 'Mon-Fri, 9AM-6PM',
            icon: 'phone',
            color: '#34C759',
            backgroundColor: '#E8F5E8',
        },
        {
            id: '3',
            title: 'Billing Support',
            description: 'Billing Support',
            contact: '+977 9859394477',
            availability: 'Mon-Fri, 12AM-5PM',
            icon: 'phone',
            color: '#34C759',
            backgroundColor: '#E8F5E8',
        },
        {
            id: '4',
            title: 'Emergency Support',
            description: 'Emergency Support',
            contact: '+977 9859394477',
            availability: '24/7',
            icon: 'phone',
            color: '#34C759',
            backgroundColor: '#E8F5E8',
        },
    ];

    const emailSupport: SupportOption[] = [
        {
            id: '1',
            title: 'General Support',
            description: 'General Support',
            contact: 'support@vfs.com',
            availability: 'Response within 24hr',
            icon: 'mail',
            color: '#007AFF',
            backgroundColor: '#E3F2FD',
        },
        {
            id: '2',
            title: 'Technical Support',
            description: 'Technical Support',
            contact: 'tech@vfs.com',
            availability: 'Response within 24hr',
            icon: 'mail',
            color: '#007AFF',
            backgroundColor: '#E3F2FD',
        },
        {
            id: '3',
            title: 'Billing Support',
            description: 'Billing Support',
            contact: 'billing@vfs.com',
            availability: 'Response within 24hr',
            icon: 'mail',
            color: '#007AFF',
            backgroundColor: '#E3F2FD',
        },
        {
            id: '4',
            title: 'Emergency Support',
            description: 'Emergency Support',
            contact: 'emergency@vfs.com',
            availability: 'Response within 24hr',
            icon: 'mail',
            color: '#007AFF',
            backgroundColor: '#E3F2FD',
        },
    ];

    const handlePhoneCall = (phoneNumber: string) => {
        Linking.openURL(`tel:${phoneNumber}`);
    };

    const handleEmail = (email: string) => {
        Linking.openURL(`mailto:${email}`);
    };

    const handleLiveChat = () => {
        // Navigate to live chat or open chat modal
        console.log('Opening live chat...');
    };

    const renderSupportOption = (option: SupportOption, onPress: () => void) => (
        <TouchableOpacity key={option.id} style={styles.supportOption} onPress={onPress}>
            <View style={[styles.iconContainer, { backgroundColor: option.backgroundColor }]}>
                <Icon name={option.icon} size={20} color={option.color} />
            </View>
            <View style={styles.optionContent}>
                <Text style={styles.optionContact}>{option.contact}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
            <View style={styles.availabilityBadge}>
                <Text style={styles.availabilityText}>{option.availability}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Support Center</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Phone Support Section */}
                <CustomCard style={styles.supportSection}>
                    <Text style={styles.sectionTitle}>Phone Support</Text>
                    <Text style={styles.sectionSubtitle}>Speak directly with our support team</Text>

                    {phoneSupport.map((option) =>
                        renderSupportOption(option, () => handlePhoneCall(option.contact))
                    )}
                </CustomCard>

                {/* Email Support Section */}
                <CustomCard style={styles.supportSection}>
                    <Text style={styles.sectionTitle}>Email Support</Text>
                    <Text style={styles.sectionSubtitle}>Send us email for detailed inquires</Text>

                    {emailSupport.map((option) =>
                        renderSupportOption(option, () => handleEmail(option.contact))
                    )}
                </CustomCard>
            </ScrollView>

            {/* Floating Action Button for Live Chat */}
            <TouchableOpacity style={styles.fab} onPress={handleLiveChat}>
                <Icon name="message-circle" size={24} color="#FFFFFF" />
            </TouchableOpacity>
        </View>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 20,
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
        scrollView: {
            flex: 1,
            paddingHorizontal: 20,
            paddingTop: 20,
        },
        supportSection: {
            marginBottom: 16,
            padding: 16,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },
        sectionSubtitle: {
            fontSize: 14,
            color: theme.subtext,
            marginBottom: 16,
        },
        supportOption: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 12,
            backgroundColor: theme.cardBackground,
            borderRadius: 8,
            marginBottom: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
        },
        iconContainer: {
            width: 40,
            height: 40,
            borderRadius: 8,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
        },
        optionContent: {
            flex: 1,
        },
        optionContact: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 2,
        },
        optionDescription: {
            fontSize: 12,
            color: theme.subtext,
        },
        availabilityBadge: {
            backgroundColor: theme.text,
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
        },
        availabilityText: {
            fontSize: 10,
            fontWeight: '600',
            color: '#FFFFFF',
        },
        fab: {
            position: 'absolute',
            bottom: 20,
            right: 20,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: '#007AFF',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
        },
    });

export default SupportCenterScreen;
