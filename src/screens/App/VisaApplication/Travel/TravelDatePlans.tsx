import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import InputBox from '../../../../component/Input';

import { Button } from '../../../../component/Button';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateFormData, updateTravelerForm, visaApplicationTravelAdd } from '../../../../store/slices/visaApplication';
import { fetchCurrentUser } from '../../../../store/slices/loginSlice';

import CircularProgress from '../ui/Progress/CircularProgressBar';
import TravelProgressSteps from '../ui/Progress/TravelProgressSteps';
import ProgressWithSteps from '../ui';
import ProgressDrawer from '../ui';
import CalendarPicker from '../../../../component/Calander';

const TravelDatePlans = ({ navigation, }) => {
    // const {
    //     origin,
    //     destination,
    //     visaType,
    //     myApplicantInfo,
    //     myPassportInfo,
    //     applicantInfos,
    //     passportInfos,
    // } = route.params || {};

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [travelDate, setTravelDate] = useState('');
    const [travelDateError, setTravelDateError] = useState('');
    const [hasExactDate, setHasExactDate] = useState(false);

    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.login.user);

    // Pre-fill email with logged-in user's email
    useEffect(() => {
        if (user?.email && !email) {
            setEmail(user.email.toLowerCase());
        } else if (!user?.email) {
            // Fetch user data if not available
            const fetchUser = async () => {
                const action = await dispatch(fetchCurrentUser());
                if (fetchCurrentUser.fulfilled.match(action)) {
                    const userEmail = action.payload.data?.email;
                    if (userEmail && !email) {
                        setEmail(userEmail.toLowerCase());
                    }
                }
            };
            fetchUser();
        }
    }, [user, email, dispatch]);
    const estimatedOptions = [
        '1–3 months from now',
        '3–6 months from now',
        '6–9 months from now',
    ];

    const travelEstimateMap = {
        '1–3 months from now': '1_3_MONTHS',
        '3–6 months from now': '3_6_MONTHS',
        '6–9 months from now': '6_9_MONTHS',
    };
    const validateEmail = (emailValue: string): boolean => {
        if (!emailValue.trim()) {
            setEmailError('Email is required');
            return false;
        }
        if (!emailValue.includes('@')) {
            setEmailError('Email must contain @');
            return false;
        }
        if (!emailValue.includes('.')) {
            setEmailError('Please enter a valid email address');
            return false;
        }
        setEmailError('');
        return true;
    };

    const handleSubmit = () => {
        let isValid = true;

        // Validate email
        if (!validateEmail(email)) {
            isValid = false;
        }

        // Validate travel date/estimate based on selection
        if (hasExactDate) {
            // If exact date is selected, travelDate must be filled
            if (!travelDate || travelDate.trim() === '') {
                setTravelDateError('Please select a travel date');
                isValid = false;
            } else {
                setTravelDateError('');
            }
        } else {
            // If still deciding, must select an estimate
            if (!travelDate || travelDate.trim() === '') {
                setTravelDateError('Please select when you plan on travelling');
                isValid = false;
            } else {
                setTravelDateError('');
            }
        }

        if (!isValid) {
            return;
        }

        const payload = {
            completenessScore: 48, // Replace with actual logic if dynamic
            totalFeesPaid: 50000,
            travelEmail: email.toLowerCase(),
            travelDateMode: hasExactDate ? 'EXACT' : 'DECIDING',
            travelPlanEstimate: !hasExactDate ? travelEstimateMap[travelDate] : null,
            travelDate: hasExactDate ? travelDate : new Date().toISOString().split('T')[0],
        }
        console.log(payload);

        dispatch(updateTravelerForm(payload));
        navigation.navigate('VisaAdditionalInfo');
    };

    const [showSteps, setShowSteps] = useState(false);
    return (
        <>
            <View style={styles.view}>
                <View style={styles.backContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.spacer} />

                    <ProgressDrawer
                        progress={45}
                        size={36}
                        thickness={4}
                        activeStep={3}
                        label="View"
                        type="traveler"
                    />


                </View>
                <View style={styles.progressLine} /></View>

            <KeyboardAvoidingView
                style={styles.wrapper}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}

            >
                {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} style={styles.back} />
                </TouchableOpacity> */}

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>Travel Date & Plans</Text>

                    <View style={styles.card}>
                        <Text style={styles.label}>Email Address</Text>
                        <InputBox
                            icon="mail"
                            placeholder="example@gmail.com"
                            value={email}
                            onChangeText={(text) => {
                                setEmail(text);
                                if (emailError) {
                                    setEmailError('');
                                }
                            }}
                            error={!!emailError}
                            errorMessage={emailError}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                        />

                        <Text style={styles.label}>
                            When do you plan to arrive at your destination?
                        </Text>
                        <Text style={styles.description}>
                            If you already know your departure date, tell us so we can book in advance and
                            avoid missing appointments. Not sure yet? Give us your best estimate.
                        </Text>

                        <TouchableOpacity
                            onPress={() => {
                                setHasExactDate(true);
                                setTravelDate('');
                                if (travelDateError) {
                                    setTravelDateError('');
                                }
                            }}
                            style={[
                                styles.option,
                                hasExactDate && styles.selectedOption,
                            ]}
                        >
                            <View style={styles.row}>
                                {hasExactDate ? (
                                    <View style={styles.outerCircle}>
                                        <View style={styles.innerCircle} />
                                    </View>
                                ) : (
                                    <View style={styles.circle} />
                                )}
                                <Text style={[styles.optionText, hasExactDate && styles.selectedText]}>
                                    I have an exact date
                                </Text>
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                setHasExactDate(false);
                                setTravelDate('');
                                if (travelDateError) {
                                    setTravelDateError('');
                                }
                            }}
                            style={[
                                styles.option,
                                !hasExactDate && styles.selectedOption,
                            ]}
                        >
                            <View style={styles.row}>
                                {!hasExactDate ? (
                                    <View style={styles.outerCircle}>
                                        <View style={styles.innerCircle} />
                                    </View>
                                ) : (
                                    <View style={styles.circle} />
                                )}
                                <Text style={[styles.optionText, !hasExactDate && styles.selectedText]}>
                                    I am still deciding
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {hasExactDate ? (
                            <>
                                <Text style={[styles.label, { marginTop: 16 }]}>Travel Date</Text>
                                {travelDateError && hasExactDate ? (
                                    <Text style={styles.errorText}>{travelDateError}</Text>
                                ) : null}
                                <CalendarPicker
                                    value={travelDate}
                                    onChange={(value) => {
                                        setTravelDate(value);
                                        if (travelDateError) {
                                            setTravelDateError('');
                                        }
                                    }}
                                    error={!!travelDateError && hasExactDate}
                                    errorMessage={travelDateError}
                                />
                            </>
                        ) : (
                            <>
                                <Text style={[styles.label, { marginTop: 16 }]}>When do you plan on travelling?</Text>
                                {travelDateError && !hasExactDate ? (
                                    <Text style={styles.errorText}>{travelDateError}</Text>
                                ) : null}
                                {estimatedOptions.map((label, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => {
                                            setTravelDate(label);
                                            if (travelDateError) {
                                                setTravelDateError('');
                                            }
                                        }}
                                        style={[
                                            styles.option,
                                            travelDate === label && styles.selectedOption,
                                            { marginBottom: 10 },
                                        ]}
                                    >
                                        <View style={styles.row}>
                                            <View style={styles.outerCircle}>
                                                {travelDate === label && <View style={styles.innerCircle} />}
                                            </View>
                                            <Text style={[
                                                styles.optionText,
                                                travelDate === label && styles.selectedText
                                            ]}>
                                                {label}
                                            </Text>
                                        </View>

                                    </TouchableOpacity>
                                ))}
                            </>
                        )}
                    </View>
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button title="Save & Continue" onPress={handleSubmit} />
                </View>
            </KeyboardAvoidingView>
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
        backContainer: {
            backgroundColor: theme.background,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
        },
        view: {
            backgroundColor: theme.background,
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContent: {
            backgroundColor: 'white',
            width: '90%',
            borderRadius: 12,
            padding: 20,
            elevation: 10,
        },
        rowAlign: {
            marginTop: 70,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
        },

        backButton: {
            marginTop: 70,
            marginLeft: 10,
        },
        back: {
            color: theme.text,
        },

        spacer: {
            flex: 1,
        },

        progressLine: {
            height: 2,
            width: 180,
            backgroundColor: 'green',
            marginTop: 10,
            borderRadius: 1,
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
        },
        // backButton: {
        //     marginTop: 70,
        //     marginLeft: 20,
        // },
        // back: {
        //     color: theme.text,
        // },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 24,
        },
        card: {
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            padding: 16,
            elevation: 2,
            borderWidth: 1,
            borderColor: '#ebeaeaff',
            gap: 10
        },
        label: {
            fontSize: 15,
            fontWeight: '500',
            color: theme.text,
            marginBottom: 8,
            marginTop: 16,
            fontFamily: 'Poppins',

        },
        description: {
            fontFamily: 'Poppins',
            fontWeight: '400',
            fontSize: 13,
            color: theme.text,
            lineHeight: 18,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        option: {
            borderWidth: 1,
            borderColor: '#ccc',
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
            gap: 10,
        },
        selectedOption: {
            borderColor: theme.reversebackground,
        },
        optionText: {
            color: '#aaa',
        },
        selectedText: {
            color: theme.reversebackground
        },
        circle: {
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: '#ccc',
            marginRight: 10,
            justifyContent: 'center',
            alignItems: 'center',
        },

        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10
        },
        outerCircle: {
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: theme.reversebackground,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8, // spacing between circle and label
        },

        innerCircle: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.reversebackground,
        },
        errorText: {
            fontSize: 12,
            color: '#FF3B30',
            marginBottom: 8,
            marginTop: -4,
        },

    });
};

export default TravelDatePlans;
