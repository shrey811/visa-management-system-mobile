import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';
import { login, fetchCurrentUser, logout, sessionExpired } from '../store/slices/loginSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../globalConstants/rootConstants';
import { View, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { darkTheme, lightTheme } from '../constants/colors';
import { useAppDispatch } from '../hooks/useStore';
import { addAuthFailureListener } from '../services/sessionEvents';

const RootNavigator = () => {
    const dispatch = useAppDispatch();
    const isLoggedIn = useSelector((state: RootState) => state.login.isLoggedIn);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    useEffect(() => {
        const unsubscribe = addAuthFailureListener(() => {
            dispatch(sessionExpired());
        });
        return () => {
            unsubscribe();
        };
    }, [dispatch]);

    useEffect(() => {
        const checkAutoLogin = async () => {
            try {
                // First, check if we have a valid access token
                const accessToken = await AsyncStorage.getItem(`${STORAGE_KEY}_ACCESS`);
                
                if (accessToken) {
                    // Try to fetch current user with existing token
                    const resultAction = await dispatch(fetchCurrentUser());
                    if (fetchCurrentUser.fulfilled.match(resultAction) && resultAction.payload?.data) {
                        // User is already logged in with valid token
                        setIsCheckingAuth(false);
                        return;
                    }
                } else if (isLoggedIn) {
                    dispatch(sessionExpired());
                }

                // If no valid token, check for saved credentials
                const savedEmail = await AsyncStorage.getItem(`${STORAGE_KEY}_REMEMBER_EMAIL`);
                const savedPassword = await AsyncStorage.getItem(`${STORAGE_KEY}_REMEMBER_PASSWORD`);

                if (savedEmail && savedPassword) {
                    // Attempt auto-login with saved credentials
                    try {
                        const loginPayload = {
                            email: savedEmail,
                            password: savedPassword,
                            clientType: 'MOBILE',
                        };
                        const loginAction = await dispatch(login(loginPayload));
                        if (login.rejected.match(loginAction)) {
                            // Auto-login failed - clear saved credentials
                            console.log('Auto-login failed, clearing saved credentials');
                            await AsyncStorage.multiRemove([
                                `${STORAGE_KEY}_REMEMBER_EMAIL`,
                                `${STORAGE_KEY}_REMEMBER_PASSWORD`
                            ]);
                        }
                        // Login successful - user will be logged in
                    } catch (error) {
                        // Auto-login failed - clear saved credentials
                        console.log('Auto-login failed, clearing saved credentials');
                        await AsyncStorage.multiRemove([
                            `${STORAGE_KEY}_REMEMBER_EMAIL`,
                            `${STORAGE_KEY}_REMEMBER_PASSWORD`
                        ]);
                    }
                }
            } catch (error) {
                console.error('Error checking auto-login:', error);
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkAutoLogin();
    }, [dispatch, isLoggedIn]);

    if (isCheckingAuth) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {isLoggedIn ? <AppNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

export default RootNavigator;
