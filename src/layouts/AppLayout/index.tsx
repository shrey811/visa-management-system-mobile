import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomNavBar from '../NavBar';
import { useTheme } from '../../context/ThemeContext';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { logout } from '../../store/slices/loginSlice';
import { darkTheme, lightTheme } from '../../constants/colors';
import { fetchCurrentUser } from '../../store/slices/loginSlice';
import { useAppNavigation } from '../../services/hooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_SMALL_SCREEN = SCREEN_WIDTH < 375;

type Props = {
    title?: string;
    children: React.ReactNode;
};

const AppLayout = ({ children, title }: Props) => {
    const insets = useSafeAreaInsets();
    const { isDarkMode, toggleTheme } = useTheme();
    const dispatch = useAppDispatch();
    const navigation = useAppNavigation();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme, IS_SMALL_SCREEN);
    const { unreadCount } = useAppSelector((state) => state.notification);

    const [userName, setUserName] = useState<string>('');

    useEffect(() => {
        if (title) return;

        const fetchUser = async () => {
            const action = await dispatch(fetchCurrentUser());
            if (fetchCurrentUser.fulfilled.match(action)) {
                const { firstName } = action.payload.data;
                setUserName(firstName);
            }
        };
        fetchUser();
    }, [dispatch, title]);

    const headerTitle = title || (userName ? `Welcome, ${userName}` : 'Welcome');

    return (
        <View style={styles.root}>
            <View style={[styles.headerContainer, { paddingTop: insets.top }]}>
                <View style={styles.header}>
                    <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">{headerTitle}</Text>

                    <View style={styles.actions}>
                        <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
                            <Icon
                                name={isDarkMode ? 'sun' : 'moon'}
                                size={20}
                                color={theme.iconColor}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => dispatch(logout())}
                            style={styles.iconBtn}
                        >
                            <Icon name="log-out" size={20} color={theme.iconColor} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.notificationBtn}
                            onPress={() => navigation.navigate('Notifications' as never)}
                        >
                            <View style={styles.notificationIconWrapper}>
                                <Icon name="bell" size={16} color="#fff" />
                            </View>
                            {unreadCount > 0 && (
                            <View style={styles.badge}>
                                    <Text style={styles.badgeText}>
                                        {unreadCount > 99 ? '99+' : unreadCount.toString()}
                                    </Text>
                            </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* BODY */}
            <View style={styles.body}>
                <View style={styles.bodyCard}>
                    {children}
                </View>
            </View>

            <BottomNavBar />
        </View>
    );
};

export default AppLayout;

// Dynamic styles
const getStyles = (theme: any, isSmallScreen: boolean) =>
    StyleSheet.create({
        root: {
            flex: 1,
            backgroundColor: theme.background,
        },
        headerContainer: {
            backgroundColor: theme.background,
            paddingBottom: 30,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: isSmallScreen ? 16 : 24,
            paddingVertical: 10,
            gap: 8,
        },
        title: {
            fontFamily: 'Poppins-SemiBold',
            fontSize: isSmallScreen ? 16 : 20,
            fontWeight: '600',
            lineHeight: isSmallScreen ? 19.2 : 19.2,
            letterSpacing: -0.32,
            textAlign: 'left',
            color: theme.text,
            flex: 1,
            flexShrink: 1,
            marginRight: 8,
        },
        actions: {
            flexDirection: 'row',
            gap: isSmallScreen ? 6 : 12,
            alignItems: 'center',
            flexShrink: 0,
        },
        iconBtn: {
            padding: isSmallScreen ? 4 : 6,
        },

        // stays as the full available area (so other screens keep same size)
        body: {
            flex: 1,
            backgroundColor: theme.background,
        },

        // new curved grey card
        bodyCard: {
            flex: 1,
            backgroundColor: theme.appBackground , // light grey
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            marginTop: -25, // same overlap as before
            overflow: 'hidden',
        },

        notificationBtn: {
            position: 'relative',
            marginHorizontal: 0,
            flexShrink: 0,
        },
        notificationIconWrapper: {
            backgroundColor: '#000',
            borderRadius: 20,
            padding: isSmallScreen ? 5 : 6,
            justifyContent: 'center',
            alignItems: 'center',
            minWidth: 32,
            minHeight: 32,
        },
        badge: {
            position: 'absolute',
            top: -4,
            right: -4,
            backgroundColor: 'red',
            borderRadius: 10,
            paddingHorizontal: 4,
            paddingVertical: 1,
            minWidth: 16,
            alignItems: 'center',
            justifyContent: 'center',
        },
        badgeText: {
            color: '#fff',
            fontSize: 10,
            fontWeight: 'bold',
        },
    });


