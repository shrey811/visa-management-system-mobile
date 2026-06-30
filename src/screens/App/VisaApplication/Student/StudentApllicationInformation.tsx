import React, { useState, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../../component/Button';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import InputBox from '../../../../component/Input';
import { Ionicons } from '@expo/vector-icons';
import CalendarPicker from '../../../../component/Calander';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateStudentForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';



const StudentApplicationInformation = ({ navigation }) => {

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();
    const [submitted, setSubmitted] = useState(false);

    // Get user data from Redux store
    const user = useAppSelector((state) => state.login.user);

    const [applicantInfos, setApplicantInfos] = useState({
        firstName: '',
        lastName: '',
        middleName: '',
        dateOfBirth: '',
        expanded: true,
    });

    // Auto-fill form fields from user data
    useEffect(() => {
        if (user) {
            // Format dateOfBirth from ISO string to YYYY-MM-DD format
            const formatDateForInput = (dateString: string) => {
                if (!dateString) return '';
                const date = new Date(dateString);
                if (isNaN(date.getTime())) return '';
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            };

            setApplicantInfos((prev) => ({
                ...prev,
                firstName: user.firstName || '',
                middleName: user.middlename || user.middleName || '',
                lastName: user.lastName || '',
                dateOfBirth: formatDateForInput(user.dateOfBirth),
            }));
        }
    }, [user]);

    const handleChange = (key, value) => {
        setApplicantInfos((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const toggleExpand = () => {
        setApplicantInfos((prev) => ({
            ...prev,
            expanded: !prev.expanded,
        }));
    };

    const handleContinue = () => {
        setSubmitted(true);
        const { firstName, lastName, dateOfBirth } = applicantInfos;

        if (!firstName || !lastName || !dateOfBirth) return;

        const applicantInformations = {
            firstName,
            lastName,
            middleName: applicantInfos.middleName,
            dateOfBirth,
        };

        dispatch(updateStudentForm({
            applicantInformations:
                { firstName, lastName, middleName: applicantInfos.middleName, dateOfBirth }

        }));
        navigation.navigate('StudentPassportInformationScreen');
    };


    return (
        <>
            <View style={styles.view}>
                <View style={styles.backContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.spacer} />

                    <ProgressDrawer
                        progress={10}
                        size={36}
                        thickness={4}
                        activeStep={1}
                        label="View"
                        type="student"
                    />


                </View>
                <View style={styles.progressLine} /></View>
            <View style={styles.wrapper}>


                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>Student Applicant Information</Text>



                    <View style={styles.card}>
                        <TouchableOpacity onPress={() => toggleExpand()} style={styles.cardHeader}>
                            <Text style={styles.cardHeaderText}>My Information</Text>
                            <Ionicons
                                name={applicantInfos.expanded ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color={theme.reversetext}
                            />
                        </TouchableOpacity>

                        {applicantInfos.expanded && (
                            <View style={styles.innerview}>
                                <Text style={styles.detailLabel}>First Name</Text>
                                <InputBox
                                    value={applicantInfos.firstName}
                                    icon="user"
                                    placeholder="First"
                                    onChangeText={(value) => handleChange('firstName', value)}
                                    error={submitted && !applicantInfos.firstName}
                                    errorMessage="First name is required"
                                />

                                <Text style={styles.detailLabel}>Middle Name</Text>
                                <InputBox
                                    value={applicantInfos.middleName}
                                    icon="user"
                                    placeholder="Middle"
                                    onChangeText={(value) => handleChange('middleName', value)}

                                />

                                <Text style={styles.detailLabel}>Last Name</Text>
                                <InputBox
                                    value={applicantInfos.lastName}
                                    icon="user"
                                    placeholder="Last"
                                    onChangeText={(value) => handleChange('lastName', value)}
                                    error={submitted && !applicantInfos.lastName}
                                    errorMessage="Last name is required"
                                />

                                <Text style={styles.detailLabel}>Date Of Birth</Text>
                                <CalendarPicker
                                    value={applicantInfos.dateOfBirth}
                                    onChange={(value) => handleChange('dateOfBirth', value)}
                                    error={submitted && !applicantInfos.dateOfBirth}
                                    errorMessage="Date of birth is required"
                                />
                            </View>
                        )}
                    </View>
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button title="Save & Continue" onPress={handleContinue} />
                </View>
            </View>
        </>
    );
};

const getStyles = (theme, insets) => {
    const buttonBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
        wrapper: {
            flex: 1,
            backgroundColor: theme.background,
            paddingHorizontal: 10,
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
        },
        view: {
            backgroundColor: theme.background,
        },
        backContainer: {
            backgroundColor: theme.background,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            // paddingTop: 10,
        },

        spacer: {
            flex: 1, // pushes ProgressDrawer to the right
        },
        progressLine: {
            height: 2,
            width: 90, // or '30%' based on how long you want it
            backgroundColor: 'green',
            marginTop: 10,

            borderRadius: 1,
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 24,
        },
        card: {
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            marginBottom: 24,
            overflow: 'hidden',
            elevation: 2,
            borderWidth: 1,
            borderColor: '#ebeaeaff',
        },
        cardHeader: {
            backgroundColor: theme.reversebackground,
            padding: 16,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        cardHeaderText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.reversetext,
        },
        innerview: {
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            padding: 10,
        },
        detailLabel: {
            fontSize: 14,
            fontWeight: '400',
            color: theme.text,
            marginBottom: 10,
            marginTop: 12,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        backButton: {
            marginTop: 50,
            marginLeft: 20,
        },
        back: {
            color: theme.text,
        },
    });
};

export default StudentApplicationInformation;
