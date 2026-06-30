import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import InputBox from '../../../component/Input';
import Icon from 'react-native-vector-icons/Feather';

interface FAQItem {
    id: string;
    question: string;
    answer: string;
}

interface FAQCategory {
    id: string;
    title: string;
    description: string;
    questions: FAQItem[];
}

const FAQScreen = () => {
    const navigation = useNavigation();
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);

    const [searchQuery, setSearchQuery] = useState('');
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

    const faqData: FAQCategory[] = [
        {
            id: '1',
            title: 'Visa Application',
            description: 'Common questions about visa applications',
            questions: [
                {
                    id: '1-1',
                    question: 'How long does it take to process a visa application?',
                    answer: 'Visa processing times vary by country and visa type. Generally, it takes 3-45 weeks depending on the destination country and complexity of your application.'
                },
                {
                    id: '1-2',
                    question: 'What documents are required for visa application?',
                    answer: 'Required documents typically include passport, photographs, application form, financial statements, travel itinerary, and supporting documents based on visa type.'
                },
                {
                    id: '1-3',
                    question: 'Can I track my visa application status?',
                    answer: 'Yes, you can track your application status through our online portal using your application reference number.'
                }
            ]
        },
        {
            id: '2',
            title: 'Country Eligibility',
            description: 'Common question about country eligibility',
            questions: [
                {
                    id: '2-1',
                    question: 'Which country require a visa for my nationality',
                    answer: 'Visa requirements vary by nationality and destination. Check our country eligibility tool or contact our support team for specific information.'
                },
                {
                    id: '2-2',
                    question: 'Do I need a transit visa for connecting flights',
                    answer: 'Transit visa requirements depend on your nationality, destination, and length of layover. Some countries offer visa-free transit for short stays.'
                },
                {
                    id: '2-3',
                    question: 'Can i apply for multiple country visa simultaneously?',
                    answer: 'Yes, you can apply for visas to multiple countries simultaneously, but each application must be complete and meet individual country requirements.'
                }
            ]
        },
        {
            id: '3',
            title: 'Pricing & Payment',
            description: 'Common question about Pricing and Payment',
            questions: [
                {
                    id: '3-1',
                    question: 'What are the visa processing fees?',
                    answer: 'Visa processing fees vary by country and visa type. Fees typically range from $50 to $500 depending on the destination and processing time.'
                },
                {
                    id: '3-2',
                    question: 'Are visa fees refundable if my application is rejected?',
                    answer: 'Visa processing fees are generally non-refundable, even if your application is rejected. However, some countries may offer partial refunds under specific circumstances.'
                },
                {
                    id: '3-3',
                    question: 'What payment methods do you accept?',
                    answer: 'We accept credit cards, debit cards, bank transfers, and digital payment methods. Payment options may vary by country.'
                }
            ]
        },
        {
            id: '4',
            title: 'Appointments & Scheduling',
            description: 'Common question about appointments & scheduling',
            questions: [
                {
                    id: '4-1',
                    question: 'How do I schedule a visa appointment?',
                    answer: 'You can schedule appointments through our online booking system, mobile app, or by calling our support center.'
                },
                {
                    id: '4-2',
                    question: 'Can I reschedule my visa appointment?',
                    answer: 'Yes, you can reschedule your appointment up to 24 hours before your scheduled time through our online portal or by contacting support.'
                },
                {
                    id: '4-3',
                    question: 'What should I bring to my visa appointment?',
                    answer: 'Bring your appointment confirmation, passport, required documents, and any additional materials specified in your application checklist.'
                }
            ]
        }
    ];

    const toggleExpanded = (itemId: string) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(itemId)) {
            newExpanded.delete(itemId);
        } else {
            newExpanded.add(itemId);
        }
        setExpandedItems(newExpanded);
    };

    const filteredData = faqData.map(category => ({
        ...category,
        questions: category.questions.filter(question =>
            question.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            question.answer.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(category => category.questions.length > 0);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Frequently Asked Questions</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Title and Subtitle */}
                <View style={styles.titleSection}>
                    <Text style={styles.title}>Frequently Asked Questions</Text>
                    <Text style={styles.subtitle}>Find answers to common questions about visa applications.</Text>
                </View>

                {/* Search Bar */}
                <View style={styles.searchSection}>
                    <InputBox
                        icon="search"
                        placeholder="Search FAQs"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        noShadow
                    />
                </View>

                {/* FAQ Categories */}
                {filteredData.map((category) => (
                    <CustomCard key={category.id} style={styles.categoryCard}>
                        <Text style={styles.categoryTitle}>{category.title}</Text>
                        <Text style={styles.categoryDescription}>{category.description}</Text>

                        {category.questions.map((question) => (
                            <TouchableOpacity
                                key={question.id}
                                style={styles.questionItem}
                                onPress={() => toggleExpanded(question.id)}
                            >
                                <View style={styles.questionHeader}>
                                    <Text style={styles.questionText}>{question.question}</Text>
                                    <Icon
                                        name={expandedItems.has(question.id) ? "chevron-up" : "chevron-down"}
                                        size={20}
                                        color={theme.subtext}
                                    />
                                </View>

                                {expandedItems.has(question.id) && (
                                    <View style={styles.answerContainer}>
                                        <Text style={styles.answerText}>{question.answer}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </CustomCard>
                ))}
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
        },
        titleSection: {
            marginBottom: 20,
        },
        title: {
            fontSize: 24,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 8,
        },
        subtitle: {
            fontSize: 16,
            color: theme.subtext,
            lineHeight: 22,
        },
        searchSection: {
            marginBottom: 20,
        },
        categoryCard: {
            marginBottom: 16,
            padding: 16,
        },
        categoryTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },
        categoryDescription: {
            fontSize: 14,
            color: theme.subtext,
            marginBottom: 16,
        },
        questionItem: {
            marginBottom: 12,
            paddingBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
        },
        questionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        questionText: {
            flex: 1,
            fontSize: 16,
            fontWeight: '500',
            color: theme.text,
            marginRight: 12,
        },
        answerContainer: {
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
        },
        answerText: {
            fontSize: 14,
            color: theme.subtext,
            lineHeight: 20,
        },
    });

export default FAQScreen;
