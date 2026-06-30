import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Button } from '../../component/Button';
import CurvedCard from '../../component/Card';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';
import InputBox from '../../component/Input';
import { useAppDispatch } from '../../hooks/useStore';
import { signup } from '../../store/slices/signupSlice';
import { useFormValidator } from '../../hooks/useFormValidator';
import { useAuthNavigation } from '../../services/hooks';
import Dropdown from '../../component/DropDown';

import gender from '../../assets/Vector.png'
import CalendarPicker from '../../component/Calander';

const signupStepInitialValues = {
    firstName: '',
    middleName: '',
    lastName: '',
    gender: '',
    contact: '',
    dateOfBirth: '',
    // passportNumber: '',
    // privacyConsent: '',
}
export default function SignUpStep() {
    const navigation = useAuthNavigation();
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();
    const route = useRoute();
    const [initialData, setInitialData] = useState<typeof signupStepInitialValues>({
        ...signupStepInitialValues,
    });
    const { signupData } = route.params as { signupData: typeof signupStepInitialValues };
    const handleChange = (key: keyof typeof initialData) => (value: string) => {
        setInitialData(prev => ({ ...prev, [key]: value }));
    };
    const rules = {
        firstName: { required: true },
        middleName: {},
        lastName: { required: true },
        gender: { required: true },
        contact: { required: true },
        dateOfBirth: { required: true },
    };
    const { errors, validate } = useFormValidator(initialData, rules);
    const handleSubmit = async () => {

        const combinedData = { ...signupData, ...initialData };

        try {
            const res = await dispatch(signup(combinedData)).unwrap();
            if (res?.statusCode === 201) {
                alert('Account created successfully!');
                navigation.navigate('Login');
            }
        } catch (err) {
            console.error('Signup failed:', err);
            alert('Signup failed. Please try again.');
        }
    };


    return (

        <CurvedCard showLogo={false}>
            <View style={styles.formContainer}>
                <Text style={styles.title}>Personal Information</Text>

                <InputBox
                    icon="user"
                    placeholder="First Name"
                    value={initialData.firstName}
                    onChangeText={handleChange('firstName')}
                    style={styles.input}
                    validate="Email"
                    error={!!errors.firstName}
                    errorMessage={errors.firstName}
                />
                <InputBox
                    icon="user"
                    placeholder="Middle Name"
                    value={initialData.middleName}
                    onChangeText={handleChange('middleName')}
                    style={styles.input}
                />
                <InputBox
                    icon="user"
                    placeholder="Last Name"
                    value={initialData.lastName}
                    onChangeText={handleChange('lastName')}
                    style={styles.input}
                    error={!!errors.lastName}
                    errorMessage={errors.lastName}
                />
                <Dropdown
                    icon={gender}
                    placeholder="Select Gender"
                    options={[
                        { label: 'Male', value: 'MALE' },
                        { label: 'Female', value: 'FEMALE' },
                        { label: 'Other', value: 'OTHER' },
                    ]}
                    searchable={true}
                    selected={
                        initialData.gender
                            ? { label: initialData.gender.charAt(0).toUpperCase() + initialData.gender.slice(1), value: initialData.gender }
                            : null
                    }
                    onSelect={(option) => handleChange('gender')(option.value)}
                    style={styles.input}
                    error={!!errors.gender}
                    errorMessage={errors.gender}
                />
                <InputBox
                    icon="map-pin"
                    placeholder="Contact"
                    value={initialData.contact}
                    onChangeText={handleChange('contact')}
                    style={styles.input}
                    error={!!errors.contact}
                    errorMessage={errors.contact}
                />
                {/* <InputBox
                    icon="calendar"
                    placeholder="Date of Birth"
                    value={initialData.dateOfBirth}
                    onChangeText={handleChange('dateOfBirth')}
                    style={styles.input}
                    error={!!errors.dateOfBirth}
                    errorMessage={errors.dateOfBirth}
                /> */}
                <CalendarPicker
                    value={initialData.dateOfBirth}
                    onChange={handleChange('dateOfBirth')}
                    error={!!errors.dateOfBirth}
                    errorMessage={errors.dateOfBirth}
                />
                {/* <InputBox
                    icon="credit-card"
                    placeholder="Passport Number"
                    value={initialData.passportNumber}
                    onChangeText={handleChange('passportNumber')}
                    style={styles.input}
                />
                <InputBox
                    icon="lock"
                    placeholder="Privacy Consent"
                    value={initialData.privacyConsent}
                    onChangeText={handleChange('privacyConsent')}
                /> */}

                <Button title="Sign Up" onPress={handleSubmit} />
                <Button title="Go Back" onPress={() => navigation.goBack()} variant="outline" />
            </View>
        </CurvedCard>

    );
}

const getStyles = (theme: any) =>
    StyleSheet.create({
        title: {
            fontSize: 24,
            fontWeight: '700',
            textAlign: 'center',
            marginBottom: 40,
            marginTop: 50,
            color: theme.text,
        },
        formContainer: {
            paddingHorizontal: 20,
            width: '100%',
        },
        input: {
            marginBottom: 10,
        },
    });
