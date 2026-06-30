import React, { useState, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../../component/Button';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import InputBox from '../../../../component/Input';
import { Ionicons } from '@expo/vector-icons';
import CalendarPicker from '../../../../component/Calander';
import Dropdown from '../../../../component/DropDown';

import gender from '../../../../assets/Vector.png'
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateFormData, updateTravelerForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';
const applicationInformationInitialValues = {
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    gender: '',
};
const myApplicationInformationInitialValues = {
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
};
const ApplicationInformation = ({ navigation }) => {

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);

    const [travelers, setTravelers] = useState([]);

    const [submitted, setSubmitted] = useState(false);
    
    // Get user data from Redux store
    const user = useAppSelector((state) => state.login.user);
    const formData = useAppSelector((state) => state.visaapplication.formData);

    // Format dateOfBirth from ISO string to YYYY-MM-DD format
    const formatDateForInput = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Initialize state with user data or form data if available
    const getInitialMyApplicantInfo = () => {
        // First, check if there's existing form data in Redux
        if (formData?.travelerForm?.myApplicantInformation) {
            const existingData = formData.travelerForm.myApplicantInformation;
            if (existingData.firstName || existingData.lastName) {
                return {
                    firstName: existingData.firstName || '',
                    middleName: existingData.middleName || '',
                    lastName: existingData.lastName || '',
                    dateOfBirth: existingData.dateOfBirth || '',
                    gender: (existingData as any).gender || '',
                };
            }
        }
        // Otherwise, use user data from login
        if (user) {
            return {
                firstName: user.firstName || '',
                middleName: user.middlename || user.middleName || '',
                lastName: user.lastName || '',
                dateOfBirth: formatDateForInput(user.dateOfBirth),
                gender: user.gender || '',
            };
        }
        return { ...myApplicationInformationInitialValues };
    };

    const [myApplicantInfo, setMyApplicantInfo] = useState(() => getInitialMyApplicantInfo());
    const [applicantInfos, setApplicantInfos] = useState([]);

    const [myInfoExpanded, setMyInfoExpanded] = useState(true);

    // Update form fields when user data becomes available (if form is still empty)
    useEffect(() => {
        // First, check if there's existing form data in Redux
        if (formData?.travelerForm?.myApplicantInformation) {
            const existingData = formData.travelerForm.myApplicantInformation;
            if (existingData.firstName || existingData.lastName) {
                setMyApplicantInfo(prev => {
                    // Only update if current state is empty or different
                    if (!prev.firstName && !prev.lastName || 
                        prev.firstName !== existingData.firstName || 
                        prev.lastName !== existingData.lastName) {
                        return {
                            firstName: existingData.firstName || '',
                            middleName: existingData.middleName || '',
                            lastName: existingData.lastName || '',
                            dateOfBirth: existingData.dateOfBirth || '',
                            gender: (existingData as any).gender || '',
                        };
                    }
                    return prev;
                });
            }
        } 
        // Otherwise, use user data from login (only if form is empty)
        else if (user && (!myApplicantInfo.firstName || !myApplicantInfo.lastName)) {
            setMyApplicantInfo(prev => {
                // Only update if current state is empty
                if (!prev.firstName && !prev.lastName) {
                    return {
                        firstName: user.firstName || '',
                        middleName: user.middlename || user.middleName || '',
                        lastName: user.lastName || '',
                        dateOfBirth: formatDateForInput(user.dateOfBirth),
                        gender: user.gender || '',
                    };
                }
                return prev;
            });
        }
    }, [user, formData]);


    const handleChange = (index: number, key: keyof typeof applicationInformationInitialValues) => (value: string) => {
        setApplicantInfos((prev) => {
            const updated = [...prev];
            updated[index][key] = value;
            return updated;
        });
    };
    const handleMyChange = (key: keyof typeof myApplicationInformationInitialValues) => (value: string) => {
        setMyApplicantInfo((prev) => ({ ...prev, [key]: value }));
    };
    const addTraveller = () => {
        setTravelers((prev) => [...prev, { id: prev.length + 1, expanded: false }]);
        setApplicantInfos((prev) => [...prev, { ...applicationInformationInitialValues }]);
    };

    const toggleExpand = (index: number) => {
        const updated = [...travelers];
        updated[index].expanded = !updated[index].expanded;
        setTravelers(updated);
    };

    const dispatch = useAppDispatch();
    const handleContinue = () => {
        setSubmitted(true);
        console.log('test1');

        const myInfoInvalid =
            !myApplicantInfo.firstName ||
            !myApplicantInfo.lastName ||
            !myApplicantInfo.dateOfBirth;

        console.log('test2');

        // If my info is incomplete, return
        if (myInfoInvalid) return;
        console.log('test3');
        // Only validate travelers if any exist
        console.log('travelers', travelers);
        console.log('applicantInfos', applicantInfos);
        if (travelers.length > 0) {
            const hasEmptyTraveler = applicantInfos.some(
                (info) => !info.firstName || !info.lastName || !info.dateOfBirth
            );
            if (hasEmptyTraveler) return;
        }
        console.log('test4');

        const payload = {
            myApplicantInformation: myApplicantInfo,
            applicantInformations: travelers.length > 0 ? applicantInfos : [],
        };
        console.log("traveler form payload:", JSON.stringify(payload, null, 2));
        dispatch(updateTravelerForm(payload));

        navigation.navigate('PassportInformation');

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
                        type="traveler"
                    />


                </View>
                <View style={styles.progressLine} /></View>
            <KeyboardAvoidingView
                style={styles.wrapper}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}

            ><ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                    <Text style={styles.title}>Applicant Information</Text>

                    <View style={styles.card}>
                        <TouchableOpacity onPress={() => setMyInfoExpanded(!myInfoExpanded)} style={styles.cardHeader}>
                            <Text style={styles.cardHeaderText}>My Application</Text>
                            <Ionicons
                                name={myInfoExpanded ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color={theme.reversetext}
                            />
                        </TouchableOpacity>

                        {myInfoExpanded && (
                            <View style={styles.innerview}>
                                <Text style={styles.cardText}>My Information</Text>
                                <Text style={styles.detailLabel}>First Name</Text>
                                <InputBox
                                    value={myApplicantInfo.firstName}
                                    icon="user"
                                    placeholder="First Name"
                                    onChangeText={handleMyChange('firstName')}
                                    error={submitted && !myApplicantInfo.firstName}
                                    errorMessage="First name is required"
                                />

                                <Text style={styles.detailLabel}> Middle Name</Text>
                                <InputBox
                                    value={myApplicantInfo.middleName}
                                    icon="user"
                                    placeholder=" Middle Name"
                                    onChangeText={handleMyChange('middleName')}
                                    // error={submitted && !myApplicantInfo.middleName}
                                    // errorMessage="First name is required"
                                />

                                <Text style={styles.detailLabel}>Last Name</Text>
                                <InputBox
                                    icon="user"
                                    value={myApplicantInfo.lastName}
                                    placeholder="Last Name"
                                    onChangeText={handleMyChange('lastName')}
                                    error={submitted && !myApplicantInfo.lastName}
                                    errorMessage="Last name is required"
                                />
                                <Text style={styles.detailLabel}>Gender</Text>
                                <Dropdown
                                    icon={gender}
                                    placeholder="Select Gender"
                                    options={[
                                        { label: 'Male', value: 'MALE' },
                                        { label: 'Female', value: 'FEMALE' },
                                        { label: 'Other', value: 'OTHER' },
                                    ]}
                                    selected={
                                        myApplicantInfo.gender
                                            ? { label: myApplicantInfo.gender.charAt(0).toUpperCase() + myApplicantInfo.gender.slice(1), value: myApplicantInfo.gender }
                                            : null
                                    }
                                    onSelect={(option) => handleMyChange('gender')(option.value)}
                                    style={styles.input}
                                    error={submitted && !myApplicantInfo.lastName}
                                    errorMessage="Gender is required"
                                    searchable={true}
                                />

                                <Text style={styles.detailLabel}>Date Of Birth</Text>
                                <CalendarPicker
                                    value={myApplicantInfo.dateOfBirth}
                                    onChange={handleMyChange('dateOfBirth')}
                                    error={submitted && !myApplicantInfo.dateOfBirth}
                                    errorMessage="Date of birth is required"
                                />


                            </View>
                        )}
                    </View>

                    {travelers.map((traveler, index) => {
                        const isExpanded = traveler.expanded;

                        return (
                            <View key={index} style={styles.card}>
                                <TouchableOpacity onPress={() => toggleExpand(index)} style={styles.cardHeader}>
                                    <Text style={styles.cardHeaderText}>Traveler #{index + 1}</Text>
                                    <Ionicons
                                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                        size={20}
                                        color={theme.reversetext}
                                    />
                                </TouchableOpacity>

                                {isExpanded && (
                                    <View style={styles.innerview}>
                                        <Text style={styles.detailLabel}>First  Name</Text>
                                        <InputBox
                                            value={applicantInfos[index].firstName}
                                            icon="user"
                                            placeholder="First"
                                            onChangeText={handleChange(index, 'firstName')}
                                            error={submitted && !applicantInfos[index].firstName}
                                            errorMessage="First name is required"
                                        />
                                        <Text style={styles.detailLabel}> Middle Name</Text>
                                        <InputBox
                                            value={applicantInfos[index].middleName}
                                            icon="user"
                                            placeholder="First"
                                            onChangeText={handleChange(index, 'middleName')}
                                            error={submitted && !applicantInfos[index].middleName}
                                            errorMessage="Middle name is required"
                                        />

                                        <Text style={styles.detailLabel}>Last Name</Text>
                                        <InputBox
                                            icon="user"
                                            value={applicantInfos[index].lastName}
                                            placeholder="Last Name"
                                            onChangeText={handleChange(index, 'lastName')}
                                            error={submitted && !applicantInfos[index].lastName}
                                            errorMessage="Last name is required"
                                        />
                                        <Text style={styles.detailLabel}>Gender</Text>
                                        <Dropdown
                                            icon={gender}
                                            placeholder="Select Gender"
                                            options={[
                                                { label: 'Male', value: 'MALE' },
                                                { label: 'Female', value: 'FEMALE' },
                                                { label: 'Other', value: 'OTHER' },
                                            ]}
                                            selected={
                                                applicantInfos[index].gender
                                                    ? { label: applicantInfos[index].gender.charAt(0).toUpperCase() + applicantInfos[index].gender.slice(1), value: applicantInfos[index].gender }
                                                    : null
                                            }
                                            onSelect={(option) => handleChange(index, 'gender')(option.value)}
                                            style={styles.input}
                                            searchable={true}
                                            error={submitted && !applicantInfos[index].gender}
                                            errorMessage="Gender is required"
                                        />
                                        <Text style={styles.detailLabel}>Date Of Birth</Text>
                                        <CalendarPicker
                                            value={applicantInfos[index].dateOfBirth}
                                            onChange={handleChange(index, 'dateOfBirth')}
                                            error={submitted && !applicantInfos[index].dateOfBirth}
                                            errorMessage="Date of birth is required"
                                        />
                                    </View>
                                )}
                            </View>
                        );
                    })}

                    <TouchableOpacity style={styles.addButton} onPress={addTraveller}>
                        <Text style={styles.addButtonText}>Add Another Traveller</Text>
                    </TouchableOpacity>


                    <View style={styles.buttonWrapper}>
                        <Button title="Save & Continue" onPress={handleContinue} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
};

const getStyles = (theme: any, insets: any) => {
    const buttonBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
        wrapper: {
            flex: 1,
            backgroundColor: theme.background,
            paddingHorizontal: 10,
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
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 24,
            textAlign: 'center',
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
        cardText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 10,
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
        input: {
            flex: 1, height: 50
        },
        addButton: {
            alignSelf: 'flex-start',
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 8,
            backgroundColor: theme.inputBackground,
        },
        addButtonText: {
            color: theme.primary || '#007AFF',
            fontWeight: '500',
            fontSize: 14,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        backButton: {
            marginTop: 70,
            marginLeft: 10,
        },
        back: {
            color: theme.text,
        },
    });
};

export default ApplicationInformation;
