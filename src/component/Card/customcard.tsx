import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';


interface CustomCardProps {
    children: React.ReactNode;
    height?: number | string;
    style?: ViewStyle;
}

const CustomCard: React.FC<CustomCardProps> = ({ children, height = 'auto', style }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    return (
        <View style={[styles.card, { backgroundColor: theme.cardBackground, height: height as ViewStyle['height'] }, style]}>

            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        // backgroundColor: theme.cardBackground || theme.background,
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        gap: 16,
        // height: 285
    },
});

export default CustomCard;
