import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppNavigation } from '../../services/hooks';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/slices/loginSlice';

const tabs = [
    { name: 'Dashboard', icon: 'grid', iconSet: 'feather' },
    { name: 'ApplicationDetails', icon: 'file-document-edit', iconSet: 'material' }, // Visa Application - document with edit/application icon
    { name: 'Appointments', icon: 'calendar-clock', iconSet: 'material' }, // Visa Appointment - calendar with clock
    { name: 'Invoices', icon: 'credit-card', iconSet: 'material' }, // Payment - credit card icon
    { name: 'Documents', icon: 'file-document-multiple', iconSet: 'material' }, // Documents - multiple documents icon
    // { name: 'Support', icon: 'phone', iconSet: 'feather' },
    { name: 'Profile', icon: 'user', iconSet: 'feather' },
];

const BottomNavBar = () => {
    const navigation = useAppNavigation();
    const route = useRoute();
    const insets = useSafeAreaInsets();
    const { isDarkMode, toggleTheme } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const dispatch = useDispatch();

    const styles = getStyles(theme);

    return (
        <View style={[styles.navBar, { paddingBottom: insets.bottom || 8 }]}>
            {tabs.map((item) => {
                const isActive = route.name === item.name;
                const iconColor = isActive
                    ? isDarkMode
                        ? '#000' // dark mode active = black icon
                        : '#fff' // light mode active = white icon
                    : isDarkMode
                        ? '#fff' // dark mode inactive = white icon
                        : theme.iconColor; // light mode inactive = black

                const IconComponent = item.iconSet === 'material' ? MaterialCommunityIcons : Icon;

                return (
                    <TouchableOpacity
                        key={item.name}
                        onPress={() => navigation.navigate(item.name as never)}
                        style={styles.navItem}
                    >
                        <View
                            style={[
                                styles.iconWrapper,
                                isActive && (isDarkMode ? styles.activeDark : styles.activeLight),
                            ]}
                        >
                            <IconComponent
                                name={item.icon}
                                size={20}
                                color={iconColor}
                            />
                        </View>
                    </TouchableOpacity>
                );
            })}

        </View>
    );
};

export default BottomNavBar;

const getStyles = (theme: any) =>
    StyleSheet.create({
        navBar: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            backgroundColor: theme.background,
            paddingTop: 12,
            // borderTopWidth: 1,
            // borderColor: theme.divider,
        },
        navItem: {
            alignItems: 'center',
        },
        iconWrapper: {
            padding: 10,
            borderRadius: 20,
        },
        activeLight: {
            backgroundColor: '#000', // light theme active
        },
        activeDark: {
            backgroundColor: '#fff', // dark theme active
        },
    });


