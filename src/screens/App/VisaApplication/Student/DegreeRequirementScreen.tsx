import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import InputBox from '../../../../component/Input';
import { Button } from '../../../../component/Button';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateStudentForm } from '../../../../store/slices/visaApplication';
import { fetchCurrentUser } from '../../../../store/slices/loginSlice';
import ProgressDrawer from '../ui';

const DegreeRequirementScreen = ({ navigation }) => {

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [degree, setDegree] = useState('');
    const [degreeError, setDegreeError] = useState('');
    const [intake, setIntake] = useState('ALL_TIMES');
    const [englishTest, setEnglishTest] = useState('IELTS');
    const [score, setScore] = useState('');
    const [scoreError, setScoreError] = useState('');
    const [aptitudeTest, setAptitudeTest] = useState('NONE');
    const [aptitudeScore, setAptitudeScore] = useState('');
    const [aptitudeScoreError, setAptitudeScoreError] = useState('');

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

    const degreeOptions = [
        { label: 'Diploma', value: 'DIPLOMA' },
        { label: 'Bachelor', value: 'BACHELORS_UNDERGRADUATE' },
        { label: 'Post Graduate', value: 'POST_GRADUATE' },
        { label: 'Master', value: 'MASTERS_GRADUATE' },
        { label: 'Phd', value: 'PHD_DOCTORATE' },
     
     
    
    ];

    const intakeOptions = [
        { label: 'All Times', value: 'ALL_TIMES' },
        { label: 'January', value: 'JANUARY' },
        { label: 'February', value: 'FEBRUARY' },
        { label: 'March', value: 'MARCH' },
        { label: 'April', value: 'APRIL' },
        { label: 'May', value: 'MAY' },
        { label: 'June', value: 'JUNE' },
        { label: 'July', value: 'JULY' },
        { label: 'August', value: 'AUGUST' },
        { label: 'September', value: 'SEPTEMBER' },
        { label: 'October', value: 'OCTOBER' },
        { label: 'November', value: 'NOVEMBER' },
        { label: 'December', value: 'DECEMBER' },
      
    ];

    const englishTests = [
      
        { label: 'IELTS', value: 'IELTS' },
        { label: 'TOEFL', value: 'TOEFL' },
        { label: 'PTE', value: 'PTE' },
        { label: 'Duolingo', value: 'DUOLINGO' },
        { label: "I haven't given any test yet", value: 'NONE' },

    ];
    const testScorePlaceholders = {
        IELTS: 'e.g. 8.0',
        TOEFL: 'e.g. 100',
        PTE: 'e.g. 65',
        DUOLINGO: 'e.g. 120',
        NONE: 'Not applicable',
    };
    const aptitudeTests = [
        { label: 'NONE', value: 'NONE' },
        { label: 'GRE', value: 'GRE' },
        { label: 'GMAT', value: 'GMAT' },
        { label: 'SAT', value: 'SAT' },
        { label: 'ACT', value: 'ACT' },
        { label: 'LSAT', value: 'LSAT' },
        { label: 'MCAT', value: 'MCAT' },
       
    ];
    const aptitudeScorePlaceholders = {
        GRE: 'e.g. 320',
        GMAT: 'e.g. 700',
        SAT: 'e.g. 1500',
        ACT: 'e.g. 34',
        LSAT: 'e.g. 170',
        MCAT: 'e.g. 520',
        NONE: 'Not applicable',
    };

    const handleEmailChange = (text: string) => {
        // Convert to lowercase immediately
        const lowerCaseEmail = text.toLowerCase();
        setEmail(lowerCaseEmail);
        
        // Clear error when user starts typing
        if (emailError) {
            setEmailError('');
        }
    };

    const handleScoreChange = (text: string) => {
        setScore(text);
        // Clear error when user starts typing
        if (scoreError) {
            setScoreError('');
        }
    };

    const handleAptitudeScoreChange = (text: string) => {
        setAptitudeScore(text);
        // Clear error when user starts typing
        if (aptitudeScoreError) {
            setAptitudeScoreError('');
        }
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
        if (!emailValue.includes('.com')) {
            setEmailError('Email must contain .com');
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

        // Validate degree (required)
        if (!degree || degree.trim() === '') {
            setDegreeError('Please select a degree');
            isValid = false;
        } else {
            setDegreeError('');
        }

        // Validate score (required when englishTest is not NONE)
        if (englishTest !== 'NONE') {
            if (!score.trim()) {
                setScoreError('Score is required');
                isValid = false;
            } else if (isNaN(Number(score)) || Number(score) <= 0) {
                setScoreError('Please enter a valid score');
                isValid = false;
            } else {
                setScoreError('');
            }
        } else {
            setScoreError('');
        }

        // Validate aptitude score (required when aptitudeTest is not NONE)
        if (aptitudeTest !== 'NONE') {
            if (!aptitudeScore.trim()) {
                setAptitudeScoreError('Aptitude test score is required');
                isValid = false;
            } else if (isNaN(Number(aptitudeScore)) || Number(aptitudeScore) <= 0) {
                setAptitudeScoreError('Please enter a valid score');
                isValid = false;
            } else {
                setAptitudeScoreError('');
            }
        } else {
            setAptitudeScoreError('');
        }

        if (!isValid) {
            return;
        }

        const degreeRequirement: any = {
            degreeEmail: email.toLowerCase(),
            degreeType: degree,
            intakeTerm: intake,
            englishTest,
            overallScore: englishTest !== 'NONE' ? Number(score) : 0,
        };

        // Add aptitude test fields if provided and not NONE
        if (aptitudeTest && aptitudeTest.trim() !== '' && aptitudeTest !== 'NONE') {
            degreeRequirement.appitudeTest = aptitudeTest;
            if (aptitudeScore && aptitudeScore.trim() !== '') {
                degreeRequirement.appitudeScore = Number(aptitudeScore);
            }
        }

        dispatch(updateStudentForm({ degreeRequirement }));

        navigation.navigate('CollegeInformation');

        console.log('Degree Requirement Payload:', degreeRequirement);
    };

    const renderRadioGroup = (options, selectedValue, setSelected) =>
        options.map(({ label, value }) => (
            <TouchableOpacity
                key={value}
                style={[styles.option, selectedValue === value && styles.selectedOption]}
                onPress={() => setSelected(value)}
            >
                <View style={styles.row}>
                    {selectedValue === value ? (
                        <View style={styles.outerCircle}>
                            <View style={styles.innerCircle} />
                        </View>
                    ) : (
                        <View style={styles.circle} />
                    )}
                    <Text style={[styles.optionText, selectedValue === value && styles.selectedText]}>
                        {label}
                    </Text>
                </View>
            </TouchableOpacity>
        ));


    return (
        <>
            <View style={styles.view}>
                <View style={styles.backContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.spacer} />

                    <ProgressDrawer
                        progress={35}
                        size={36}
                        thickness={4}
                        activeStep={4}
                        label="View"
                        type="student"
                    />


                </View>
                <View style={styles.progressLine} /></View>
            <View style={styles.wrapper}>
                {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} style={styles.back} />
                </TouchableOpacity> */}

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>Degree Requirement</Text>

                    <View style={styles.card}>
                        <Text style={styles.label}>Email Address</Text>
                        <InputBox 
                            icon="mail" 
                            placeholder="example@gmail.com" 
                            value={email.toLowerCase()} 
                            onChangeText={handleEmailChange}
                            error={!!emailError}
                            errorMessage={emailError}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                        />

                        <Text style={styles.label}>Which degree are you planning to apply to?</Text>
                        {degreeError ? (
                            <Text style={styles.errorText}>{degreeError}</Text>
                        ) : null}
                        {renderRadioGroup(degreeOptions, degree, (value) => {
                            setDegree(value);
                            if (degreeError) {
                                setDegreeError('');
                            }
                        })}

                        <Text style={styles.label}>Which intake are you planning to apply for?</Text>
                        {renderRadioGroup(intakeOptions, intake, setIntake)}

                        <Text style={styles.label}>Which English Proficiency test have you given?</Text>
                        {renderRadioGroup(englishTests, englishTest, setEnglishTest)}

                        {/* <Text style={styles.label}></Text> */}
                        <InputBox
                            label='What is your Overall Score in the test?'
                            placeholder={testScorePlaceholders[englishTest]}
                            value={score}
                            onChangeText={handleScoreChange}
                            editable={englishTest !== 'NONE'}
                            keyboardType="numeric"
                            showDivider={false}
                            noShadow
                            error={!!scoreError}
                            errorMessage={scoreError}
                        />

                        <Text style={styles.label}>Which Aptitude Test have you taken?</Text>
                        <Text style={styles.subtitleLabel}>Select the standardized aptitude test you have completed (e.g., GRE, GMAT, SAT, etc.).</Text>
                        {renderRadioGroup(aptitudeTests, aptitudeTest, setAptitudeTest)}

                        <Text style={styles.label}>What is your Aptitude Test Score?</Text>
                        <Text style={styles.subtitleLabel}>Enter your score from the aptitude test you have taken.</Text>
                        <InputBox
                            placeholder={aptitudeScorePlaceholders[aptitudeTest] || 'e.g. 320'}
                            value={aptitudeScore}
                            onChangeText={handleAptitudeScoreChange}
                            editable={aptitudeTest !== 'NONE' && aptitudeTest !== ''}
                            keyboardType="numeric"
                            showDivider={false}
                            noShadow
                            error={!!aptitudeScoreError}
                            errorMessage={aptitudeScoreError}
                        />

                    </View>
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button title="Save & Continue" onPress={handleSubmit} />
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
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
        },
        backButton: {
            marginTop: 50,
            marginLeft: 10,
        },
        back: {
            color: theme.text,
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
            padding: 16,
            borderWidth: 1,
            borderColor: '#ebeaeaff',
        },
        label: {
            fontSize: 14,
            fontWeight: '500',
            color: theme.text,
            marginTop: 16,
            marginBottom: 8,
        },
        option: {
            borderWidth: 1,
            borderColor: '#ccc',
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
            marginBottom: 10,
        },
        selectedOption: {
            borderColor: theme.text,
        },
        optionText: {
            color: '#aaa',
        },
        selectedText: {
            color: theme.text,
        },

        filledCircle: {
            borderColor: '#000000ff',
            backgroundColor: '#000000ff',
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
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
        subtitleLabel: {
            fontSize: 12,
            fontWeight: '400',
            color: '#aaa',
            marginBottom: 8,
            marginTop: -4,
        },
        errorText: {
            fontSize: 12,
            color: '#FF3B30',
            marginBottom: 8,
            marginTop: -4,
        },
    });
};

export default DegreeRequirementScreen;
