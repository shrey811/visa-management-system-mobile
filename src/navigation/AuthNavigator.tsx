import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/Auth/LoginScreen';
import SignupScreen from '../screens/Auth/SignUpScreen';
import SignUpStep from '../screens/Auth/SignUpStep';
import { AuthStackParamList } from '../services/types';

import ForgotPasswordScreen from '../screens/Auth/ForgotPasswordScreen';




const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
    return (
        <Stack.Navigator id={undefined} initialRouteName="Login" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="SignUpStep" component={SignUpStep} />
            {/* <Stack.Screen name="EnterOtp" component={EnterOtpScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} /> */}
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </Stack.Navigator>
    );
};

export default AuthNavigator;
