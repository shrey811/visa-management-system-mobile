import React from 'react';
import {
    Pressable,
    Text,
    StyleSheet,
    ViewStyle,
    StyleProp,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';

type ButtonVariant = 'black' | 'white' | 'outline' | 'text';


interface Props {
    title?: string;
    onPress: () => void;
    variant?: ButtonVariant;
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
}

export const Button: React.FC<Props> = ({
    title,
    onPress,
    variant = 'black',
    style,
    children,

}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    // Compute styles based on variant & theme
    const getBackgroundColor = () => {
        if (variant === 'text') return 'transparent';
        if (variant === 'black') return isDarkMode ? '#fff' : '#000';
        if (variant === 'white') return '#fff';
        if (variant === 'outline') return 'transparent';
        return theme.primary;
    };

    const getTextColor = () => {
        if (variant === 'black') return isDarkMode ? '#000' : '#fff';
        if (variant === 'white') return '#000';
        if (variant === 'outline' || variant === 'text') return isDarkMode ? '#fff' : '#000';
        return '#fff';
    };

    const getBorder = () => {
        if (variant === 'outline') {
            return {
                borderWidth: 1,
                borderColor: isDarkMode ? '#fff' : '#000',
            };
        }
        return {};
    };

    return (
        <Pressable
            style={[
                styles.button,
                { backgroundColor: getBackgroundColor() },
                getBorder(),
                style,
            ]}
            onPress={onPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            pressRetentionOffset={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
            {children ? (
                children
            ) : (
                <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
            )}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 50,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        paddingHorizontal: 16,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
    },
});
