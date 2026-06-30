// screens/RegisterStep1.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    TouchableWithoutFeedback,
    Keyboard,
    KeyboardAvoidingView,
    Animated,
    Platform

} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';


import { useNavigation } from '@react-navigation/native';
import { Button } from '../../component/Button';
import CurvedCard from '../../component/Card';
import { darkTheme, lightTheme } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import { useAuthNavigation } from '../../services/hooks';
import InputBox from '../../component/Input';
import GoogleButton from '../../component/Button/googlebutton';
import SelectBox from '../../component/CheckBox';
import Divider from '../../component/Divider';
import { useFormValidator } from '../../hooks/useFormValidator';

const signupInitialValues = {
    email: '',
    password: '',
    confirmPassword: '',
};


export default function SignupScreen() {
    const navigation = useAuthNavigation();
    const [agree, setAgree] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [initialData, setInitialData] = useState<typeof signupInitialValues>({
        ...signupInitialValues,
    });
    const [passwordError, setPasswordError] = useState('');

    const rules = {
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Please enter a valid email address (must contain @ and domain like .com)',
        },
        password: {
            required: true,
            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!*()_\-\[\]{}|;:'",.<>?/~`]).{8,}$/,
            message: 'Password must contain at least 8 characters including uppercase, lowercase, number and special character',
        },
        confirmPassword: {
            required: true,
            matchField: 'password',
            message: 'Passwords do not match.',
        },
    };

    // Validate password strength
    const validatePasswordStrength = (password: string): string | null => {
        if (!password) return null;
        
        if (password.length < 8) {
            return 'Password must contain at least 8 characters';
        }
        
        if (!/[A-Z]/.test(password)) {
            return 'Password must contain at least one uppercase letter';
        }
        
        if (!/[a-z]/.test(password)) {
            return 'Password must contain at least one lowercase letter';
        }
        
        if (!/[0-9]/.test(password)) {
            return 'Password must contain at least one number';
        }
        
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            return 'Password must contain at least one special character';
        }
        
        return null;
    };

    const { errors, validate } = useFormValidator(
        { ...initialData, confirmPassword: initialData.confirmPassword },
        rules
    );



    const handleInputChange = (key: keyof typeof signupInitialValues) => (value: string) => {
        setInitialData(prev => ({ ...prev, [key]: value }));
        
        // Real-time password validation
        if (key === 'password') {
            const error = validatePasswordStrength(value);
            setPasswordError(error || '');
        }
    };

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);

    return (
        <CurvedCard cardStyle={{ minHeight: '70%' }}>
            <View style={styles.formContainer}>
                <Text style={styles.title}>Create An Account</Text>

                <InputBox
                    icon="mail"
                    placeholder="Enter Your Email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={initialData.email}
                    onChangeText={handleInputChange('email')}
                    validate="Email"
                    error={!!errors.email}
                    errorMessage={errors.email}
                />

                <InputBox
                    icon="lock"
                    placeholder="Enter Your Password"
                    secureToggle
                    showSecure={showPassword}
                    onToggleSecure={() => setShowPassword(!showPassword)}
                    value={initialData.password}
                    onChangeText={handleInputChange('password')}
                    error={!!passwordError}
                    errorMessage={passwordError}
                />

                <InputBox
                    icon="lock"
                    placeholder="Confirm Your Password"
                    secureToggle
                    showSecure={showPassword}
                    onToggleSecure={() => setShowPassword(!showPassword)}
                    value={initialData.confirmPassword}
                    onChangeText={handleInputChange('confirmPassword')}
                    error={!!errors.confirmPassword}
                    errorMessage={errors.confirmPassword}
                />

                <View style={styles.checkboxContainer}>
                    <SelectBox
                        selected={agree}
                        onPress={() => setAgree(!agree)}
                        labelComponent={
                            <Text style={styles.agreeText}>
                                I agree to the{' '}
                                <Text style={styles.link}>Terms & Conditions</Text> and{' '}
                                <Text style={styles.link}>Privacy Policy</Text>
                            </Text>
                        }
                    />
                </View>

                <Button
                    title="Next"
                    onPress={() => {
                        // Validate password strength first
                        const passwordValidationError = validatePasswordStrength(initialData.password);
                        if (passwordValidationError) {
                            setPasswordError(passwordValidationError);
                            return;
                        }

                        const validationErrors = validate();

                        // Additional check: Ensure passwords match
                        if (initialData.password !== initialData.confirmPassword) {
                            validationErrors.confirmPassword = 'Passwords do not match.';
                        }

                        // Stop if form has errors or terms not agreed
                        if (Object.keys(validationErrors).length > 0 || !agree) {
                            return;
                        }

                        // If everything is valid, navigate
                        navigation.navigate('SignUpStep', { signupData: initialData });
                    }}
                />

               {/*  <Text style={styles.or}>Or sign up with</Text>*/}

                {/* <GoogleButton onPress={() => console.log('Google login')} /> */}

                <Divider
                    direction="horizontal"
                    color="#77777740"
                    thickness={1}
                    length={340}
                    margin={15}
                />

                <Text style={styles.bottomText}>
                    Already have an account?{' '}
                    <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
                        Sign In
                    </Text>
                </Text>
            </View>
        </CurvedCard>
    );
}

const getStyles = (theme: any) =>
    StyleSheet.create({
        title: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 24, color: theme.text, },
        formContainer: {
            paddingHorizontal: 20,
            width: '100%',
        },
        checkboxContainer: {
            marginTop: 15,
            marginBottom: 40,
        },
        agreeText: {
            color: theme.text,
            flexWrap: 'wrap',
            flex: 1,
            fontSize: 13
        },
        inputBox: {
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: '#f4f4f4', paddingHorizontal: 12, borderRadius: 10, marginBottom: 12,
        },
        icon: { color: '#555' },
        // eyeIcon: {
        //     color: iconColor,
        // },
        divider: { width: 1, height: 30, backgroundColor: '#ccc', marginHorizontal: 8 },
        input: { flex: 1, height: 50 },
        row: { marginVertical: 8 },
        or: { textAlign: 'center', marginTop: 20, color: '#888' },
        googleButton: {
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            backgroundColor: theme.inputBackground, padding: 12, borderRadius: 10, marginTop: 12,
        },
        googleIcon: { marginRight: 8, color: theme.iconColor, },
        googleText: { fontWeight: '600', color: theme.text, },
        bottomText: {
            textAlign: 'center',
            marginTop: 5,
            marginBottom: 10,
            fontSize: 14,
            color: theme.text,
        },
        link: { color: theme.link, },
    });
