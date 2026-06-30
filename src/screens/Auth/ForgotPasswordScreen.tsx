import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Keyboard
} from 'react-native';
import CurvedCard from '../../component/Card';
import { Button } from '../../component/Button';
import InputBox from '../../component/Input';
import { darkTheme, lightTheme } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import Divider from '../../component/Divider';
import { useAppDispatch } from '../../hooks/useStore';
import { sendEmailOtp, verifyEmailOtp, resetPassword } from '../../store/slices/loginSlice';
import Toast from 'react-native-toast-message';

const OTP_LENGTH = 6;
const RESEND_TIMEOUT = 60; // seconds

const ForgotPasswordScreen = ({ navigation }: any) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();

    const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email');

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
    const [countdown, setCountdown] = useState(RESEND_TIMEOUT);
    const [isResendDisabled, setIsResendDisabled] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const inputs = useRef<(TextInput | null)[]>([]);

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [resetToken, setResetToken] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState('');

    const startOtpTimer = () => {
        setCountdown(RESEND_TIMEOUT);
        setIsResendDisabled(true);
    };

    useEffect(() => {
        if (step === 'otp') startOtpTimer();
    }, [step]);

    useEffect(() => {
        if (!isResendDisabled) return;

        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setIsResendDisabled(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isResendDisabled]);

    const handleSendReset = async () => {
        Keyboard.dismiss();
        if (!email.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Email Required',
                text2: 'Please enter your email address',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Email',
                text2: 'Please enter a valid email address',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        // Reset token when starting new flow
        setResetToken(null);
        setPassword('');
        setConfirmPassword('');
        setPasswordError('');

        setIsLoading(true);
        try {
            const resultAction = await dispatch(sendEmailOtp({ email }));
            
            if (sendEmailOtp.fulfilled.match(resultAction)) {
                const result = resultAction.payload;
                if (result?.statusCode === 200 || result?.statusCode === 201) {
                    Toast.show({
                        type: 'success',
                        text1: 'OTP Sent',
                        text2: 'Please check your email for the verification code',
                        position: 'top',
                        visibilityTime: 3000,
                    });
                    setStep('otp');
                }
            } else if (sendEmailOtp.rejected.match(resultAction)) {
                const errorMessage = resultAction.payload || 'Please try again later';
                Toast.show({
                    type: 'error',
                    text1: 'Failed to Send OTP',
                    text2: errorMessage,
                    position: 'top',
                    visibilityTime: 4000,
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Failed to Send OTP',
                text2: error?.message || 'Please try again later',
                position: 'top',
                visibilityTime: 4000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (text: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = text.slice(-1);
        setOtp(newOtp);
        if (text && index < OTP_LENGTH - 1) {
            inputs.current[index + 1]?.focus();
        }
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

    const handleOtpVerify = async () => {
        Keyboard.dismiss();
        const fullOtp = otp.join('');
        
        if (fullOtp.length !== OTP_LENGTH) {
            Toast.show({
                type: 'error',
                text1: 'Invalid OTP',
                text2: 'Please enter the complete 6-digit code',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        setIsLoading(true);
        try {
            const resultAction = await dispatch(verifyEmailOtp({ email, otp: fullOtp }));
            
            if (verifyEmailOtp.fulfilled.match(resultAction)) {
                const result = resultAction.payload;
                if (result?.statusCode === 200 || result?.statusCode === 201) {
                    // Extract token from response
                    const token = result?.data?.token || result?.token || result?.data?.resetToken || result?.resetToken;
                    
                    if (!token) {
                        Toast.show({
                            type: 'error',
                            text1: 'Verification Failed',
                            text2: 'Token not received. Please try again',
                            position: 'top',
                            visibilityTime: 4000,
                        });
                        return;
                    }
                    
                    setResetToken(token);
                    Toast.show({
                        type: 'success',
                        text1: 'OTP Verified',
                        text2: 'Please set your new password',
                        position: 'top',
                        visibilityTime: 3000,
                    });
            setStep('reset');
                }
            } else if (verifyEmailOtp.rejected.match(resultAction)) {
                const errorMessage = resultAction.payload || 'Invalid OTP. Please try again';
                Toast.show({
                    type: 'error',
                    text1: 'Verification Failed',
                    text2: errorMessage,
                    position: 'top',
                    visibilityTime: 4000,
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Verification Failed',
                text2: error?.message || 'Please try again later',
                position: 'top',
                visibilityTime: 4000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (isResendDisabled) return;
        
        setIsLoading(true);
        try {
            const resultAction = await dispatch(sendEmailOtp({ email }));
            
            if (sendEmailOtp.fulfilled.match(resultAction)) {
                const result = resultAction.payload;
                if (result?.statusCode === 200 || result?.statusCode === 201) {
                    Toast.show({
                        type: 'success',
                        text1: 'OTP Resent',
                        text2: 'Please check your email for the new verification code',
                        position: 'top',
                        visibilityTime: 3000,
                    });
                    setOtp(Array(OTP_LENGTH).fill(''));
                    startOtpTimer();
                }
            } else if (sendEmailOtp.rejected.match(resultAction)) {
                const errorMessage = resultAction.payload || 'Please try again later';
                Toast.show({
                    type: 'error',
                    text1: 'Failed to Resend OTP',
                    text2: errorMessage,
                    position: 'top',
                    visibilityTime: 4000,
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Failed to Resend OTP',
                text2: error?.message || 'Please try again later',
                position: 'top',
                visibilityTime: 4000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordChange = (text: string) => {
        setPassword(text);
        // Validate password strength as user types
        const error = validatePasswordStrength(text);
        setPasswordError(error || '');
    };

    const handleResetPassword = async () => {
        Keyboard.dismiss();
        
        if (!password || !confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'All Fields Required',
                text2: 'Please fill in all password fields',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        // Validate password strength
        const passwordValidationError = validatePasswordStrength(password);
        if (passwordValidationError) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Password',
                text2: passwordValidationError,
                position: 'top',
                visibilityTime: 4000,
            });
            return;
        }

        if (password !== confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'Password Mismatch',
                text2: 'New password and confirm password do not match',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        if (!resetToken) {
            Toast.show({
                type: 'error',
                text1: 'Session Expired',
                text2: 'Please start the password reset process again',
                position: 'top',
                visibilityTime: 4000,
            });
            return;
        }

        setIsLoading(true);
        try {
            const resultAction = await dispatch(resetPassword({ 
                token: resetToken, 
                password, 
                confirmPassword 
            }));
            
            if (resetPassword.fulfilled.match(resultAction)) {
                const result = resultAction.payload;
                if (result?.statusCode === 200 || result?.statusCode === 201) {
                    Toast.show({
                        type: 'success',
                        text1: 'Password Reset',
                        text2: 'Your password has been reset successfully',
                        position: 'top',
                        visibilityTime: 3000,
                    });
                    // Navigate back to login after successful reset
                    setTimeout(() => {
                        navigation.goBack();
                    }, 1500);
                }
            } else if (resetPassword.rejected.match(resultAction)) {
                const errorMessage = resultAction.payload || 'Failed to reset password';
                Toast.show({
                    type: 'error',
                    text1: 'Reset Password Failed',
                    text2: errorMessage,
                    position: 'top',
                    visibilityTime: 4000,
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Reset Password Failed',
                text2: error?.message || 'Please try again later',
                position: 'top',
                visibilityTime: 4000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <CurvedCard showLogo cardStyle={{ minHeight: '35%' }}>
            <View style={styles.formContainer}>
                {step === 'email' && (
                    <>
                        <Text style={styles.title}>Forgot Password</Text>
                        <InputBox
                            icon="mail"
                            placeholder="Enter Your Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <Button 
                            title={isLoading ? "Sending..." : "Send Reset Code"} 
                            onPress={handleSendReset}
                            style={isLoading && { opacity: 0.7 }}
                        />
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Text style={styles.backText}>Back to login</Text>
                        </TouchableOpacity>
                    </>
                )}

                {step === 'otp' && (
                    <>
                        <Text style={styles.title}>Enter OTP</Text>
                        <View style={styles.otpRow}>
                            {otp.map((digit, i) => (
                                <TextInput
                                    key={i}
                                    ref={(el) => {
                                        inputs.current[i] = el;
                                    }}
                                    style={styles.otpInput}
                                    value={digit}
                                    onChangeText={(text) => handleOtpChange(text, i)}
                                    keyboardType="number-pad"
                                    maxLength={1}
                                    autoFocus={i === 0}
                                />
                            ))}
                        </View>
                        <Button 
                            title={isLoading ? "Verifying..." : "Verify"} 
                            onPress={handleOtpVerify}
                            style={isLoading && { opacity: 0.7 }}
                        />
                        <Divider
                            direction="horizontal"
                            color="#77777740"
                            thickness={1}
                            length={340}
                            margin={15}
                        />

                        <Text style={styles.resend}>
                            Didn’t receive code?{' '}
                            <Text style={[styles.link, isResendDisabled && { opacity: 0.5 }]} onPress={handleResend}>
                                {isResendDisabled ? `Resend in ${countdown}s` : 'Resend Code'}
                            </Text>
                        </Text>

                    </>
                )}

                {step === 'reset' && (
                    <>
                        <Text style={styles.title}>Set New Password</Text>
                        <InputBox
                            icon="lock"
                            placeholder="Enter New Password"
                            value={password}
                            onChangeText={handlePasswordChange}
                            secureToggle
                            showSecure={showPassword}
                            onToggleSecure={() => setShowPassword(!showPassword)}
                            error={!!passwordError}
                            errorMessage={passwordError}
                        />
                        <InputBox
                            icon="lock"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureToggle
                            showSecure={showConfirmPassword}
                            onToggleSecure={() => setShowConfirmPassword(!showConfirmPassword)}
                        />
                        <Button 
                            title={isLoading ? "Resetting..." : "Change Password"} 
                            onPress={handleResetPassword}
                            style={isLoading && { opacity: 0.7 }}
                        />
                    </>
                )}
            </View>
        </CurvedCard>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        title: {
            fontSize: 24,
            fontWeight: '600',
            textAlign: 'center',
            marginBottom: 30,
            color: theme.text,
        },
        formContainer: {
            paddingHorizontal: 20,
            width: '100%',
        },
        backText: {
            marginTop: 16,
            textAlign: 'center',
            color: theme.link,
            fontSize: 13,
        },
        otpRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 30,
            paddingHorizontal: 20,
        },
        otpInput: {
            width: 45,
            height: 50,
            borderRadius: 10,
            backgroundColor: '#f4f4f4',
            textAlign: 'center',
            fontSize: 18,
            color: '#000',
        },
        resend: {
            textAlign: 'center',
            marginTop: 15,
            color: theme.subtext,
        },
        link: {
            color: theme.link,
            fontWeight: '600',
        },
    });

export default ForgotPasswordScreen;
