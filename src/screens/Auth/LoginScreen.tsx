import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    Platform,
    Animated,
    KeyboardAvoidingView,
    Keyboard,
    TouchableWithoutFeedback,
    Alert,
    Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import CurvedCard from '../../component/Card';
import { Button } from '../../component/Button';
import { Checkbox, Switch } from 'react-native-paper';
import { darkTheme, lightTheme } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import Toast from 'react-native-toast-message';
import { useAppDispatch } from '../../hooks/useStore';
import { login, googleLogin } from '../../store/slices/loginSlice';
import GoogleButton from '../../component/Button/googlebutton';
import Divider from '../../component/Divider';
import SelectBox from '../../component/CheckBox';
import InputBox from '../../component/Input';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../../globalConstants/rootConstants';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleSigninButton,isSuccessResponse,isErrorWithCode,statusCodes } from '@react-native-google-signin/google-signin';

const loginInitialValues = {
    email: '',
    password: '',
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_SMALL_SCREEN = SCREEN_HEIGHT < 700;

const LoginScreen = ({ navigation }: any) => {
    const [initialData, setInitialData] = useState<typeof loginInitialValues>({
        ...loginInitialValues,
    });
    const handleInputChange = (key: 'email' | 'password') => (value: string) => {
        setInitialData(prev => ({ ...prev, [key]: value }));
    };

    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { isDarkMode, toggleTheme } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme, IS_SMALL_SCREEN);
    const dispatch = useAppDispatch();
    useEffect(() => {
        GoogleSignin.configure({
            iosClientId: '886353914169-it5ionqqm3ffps38vou7ucmfrlp2aafr.apps.googleusercontent.com',
            // androidClientId: '886353914169-v1v9cevg2sdfdiicfemskaph8cmhnom1.apps.googleusercontent.com',
            webClientId: '886353914169-03nbt0tsr2s5427mnod6ll5rh7ip4nsd.apps.googleusercontent.com',
            profileImageSize: 120,
        });
    }, []);
    // Load saved credentials on mount
    useEffect(() => {
        const loadSavedCredentials = async () => {
            try {
                const savedEmail = await AsyncStorage.getItem(`${STORAGE_KEY}_REMEMBER_EMAIL`);
                const savedPassword = await AsyncStorage.getItem(`${STORAGE_KEY}_REMEMBER_PASSWORD`);
                if (savedEmail && savedPassword) {
                    setInitialData({
                        email: savedEmail,
                        password: savedPassword,
                    });
                    setRememberMe(true);
                }
            } catch (error) {
                console.error('Error loading saved credentials:', error);
            }
        };
        loadSavedCredentials();
    }, []);

    const handleLogin = async () => {
        Keyboard.dismiss();
        try {
            console.log(initialData);
            const payload = {
                ...initialData,
                clientType: 'MOBILE', // explicitly set client type
            };
            const result = await dispatch(login(payload)).unwrap();
            console.log('Login success:', result);

            // Save credentials if "Remember Me" is checked
            if (rememberMe) {
                await AsyncStorage.setItem(`${STORAGE_KEY}_REMEMBER_EMAIL`, initialData.email);
                await AsyncStorage.setItem(`${STORAGE_KEY}_REMEMBER_PASSWORD`, initialData.password);
            } else {
                // Clear saved credentials if "Remember Me" is unchecked
                await AsyncStorage.multiRemove([`${STORAGE_KEY}_REMEMBER_EMAIL`, `${STORAGE_KEY}_REMEMBER_PASSWORD`]);
            }
        } catch (error: any) {
            console.log('Login failed:', error);
            // Show toast notification for login failure
            Toast.show({
                type: 'error',
                text1: 'Login Failed',
                text2: error?.message || 'Please check your credentials and try again.',
                position: 'top',
                visibilityTime: 4000,
            });
        }

    };

    const handleGoogleLogin = async () => {
        Keyboard.dismiss();
        try {
            await GoogleSignin.hasPlayServices();
            const response = await GoogleSignin.signIn();
            
            if (isSuccessResponse(response)) {
                const { idToken } = response.data;
                console.log('Google sign-in success, sending token to backend...',response);
                
                if (!idToken) {
                    Toast.show({
                        type: 'error',
                        text1: 'Google Login Failed',
                        text2: 'Could not get authentication token from Google.',
                        position: 'top',
                        visibilityTime: 4000,
                    });
                    return;
                }
                console.log('Google login success3:',idToken);
                // Send the Google token to backend API (same flow as normal login)
                const result = await dispatch(googleLogin({ idToken })).unwrap();
                console.log('Google login response:', JSON.stringify(result, null, 2));
                console.log('Google login success4:', result);
                
                // Login successful - Redux state is updated automatically
                // Navigation will be handled by the auth state listener
            } else {
                console.log('Google sign-in cancelled or failed:', response);
            }
        } catch (error: any) {
            console.log('Google login error:', error);
            
            if (isErrorWithCode(error)) {
                switch (error.code) {
                    case statusCodes.SIGN_IN_CANCELLED:
                        // User cancelled - no need to show error
                        console.log('Google login cancelled by user');
                        return;
                    case statusCodes.IN_PROGRESS:
                        console.log('Google sign-in already in progress');
                        return;
                    case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
                        Toast.show({
                            type: 'error',
                            text1: 'Google Play Services Required',
                            text2: 'Please install or update Google Play Services.',
                            position: 'top',
                            visibilityTime: 4000,
                        });
                        return;
                }
            }
            
            // Show toast notification for login failure
            Toast.show({
                type: 'error',
                text1: 'Google Login Failed',
                text2: error?.message || 'Please try again.',
                position: 'top',
                visibilityTime: 4000,
            });
        }
    };
    return (

        <CurvedCard showLogo>
            <View style={styles.formContainer}>
                <Text style={styles.title}>Sign in Your Account</Text>

                <InputBox
                    icon="mail"
                    placeholder="Enter Your Email"
                    value={initialData.email}
                    onChangeText={(text) => setInitialData({ ...initialData, email: text })}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <InputBox
                    icon="lock"
                    placeholder="Enter Your Password"
                    value={initialData.password}
                    onChangeText={handleInputChange('password')}
                    secureToggle
                    showSecure={showPassword}
                    onToggleSecure={() => setShowPassword(!showPassword)}
                />
                <View style={styles.row}>
                    <SelectBox
                        label="Remember me"
                        selected={rememberMe}
                        onPress={() => setRememberMe(!rememberMe)}
                    />
                    <TouchableOpacity>
                        <Text style={styles.forgotText} onPress={() => navigation.navigate('ForgotPassword')}>Forgot Password</Text>
                    </TouchableOpacity>
                </View>

                <Button title="Sign In" onPress={handleLogin} />

                <Text style={styles.or}>Or sign in with</Text>

                <GoogleButton onPress={handleGoogleLogin} />

                <Divider direction="horizontal" color="#77777740" thickness={1} length={340} margin={15} />

                <Text style={styles.signup}>
                    Don’t have an account?{' '}
                    <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
                        Sign Up
                    </Text>
                </Text>
            </View>
        </CurvedCard>

    );
};
const getStyles = (theme: any, isSmallScreen: boolean) =>
    StyleSheet.create({

        title: {
            fontSize: 24,              // Approx. base heading size
            fontWeight: '600',         // Semi Bold
            lineHeight: 29,            // 120% of 24px
            letterSpacing: -0.48,      // -2% of 24px
            textAlign: 'center',
            color: theme.text,
            marginTop: 10,
            marginBottom: isSmallScreen ? 30 : 54,
        },
        formContainer: {
            paddingHorizontal: 20,
            width: '100%',
            minHeight: '100%',
        },


        icon: {
            marginRight: 8,
            color: '#000', // full black
        },
        input: {
            flex: 1,
            height: 50,
            color: theme.text,
        },
        eyeIcon: {
            color: theme.iconColor,
        },
        row: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginVertical: isSmallScreen ? 8 : 12,
        },
        rememberText: {
            fontSize: 13,
            color: theme.text,
        },
        forgotText: {
            fontSize: 13,
            color: theme.errorText,
        },
        or: {
            textAlign: 'center',
            marginTop: isSmallScreen ? 15 : 25,
            marginBottom: 12,
            color: theme.subtext,
        },

        signup: {
            textAlign: 'center',
            marginTop: 5,
            marginBottom: 10,
            fontSize: 14,
            color: theme.text,
        },
        link: {
            color: theme.link,
        },
        divider: {
            width: 1,
            height: 30,
            backgroundColor: '#000', // full black
            marginHorizontal: 8,
        },
        themeToggleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
        },
        horizontalDivider: {
            height: 1,
            width: '100%',
            backgroundColor: '#ccc',
            marginVertical: 24,
        },

    });




export default LoginScreen;
