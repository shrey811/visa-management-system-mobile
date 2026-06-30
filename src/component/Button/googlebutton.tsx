import React from 'react';
import {
    Text,
    Pressable,
    StyleSheet,
    StyleProp,
    ViewStyle,
    Image,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';
import GoogleLogo from '../../assets/googleIcon.png'; // path to your PNG

interface Props {
    title?: string;
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
}

const GoogleButton: React.FC<Props> = ({ title = 'Google', onPress, style }) => {
    const { isDarkMode } = useTheme();
    const borderColor = isDarkMode ? '#FFFFFF' : '#000000';
    const textColor = borderColor;

    return (
        <Pressable
            style={[
                styles.button,
                {
                    backgroundColor: 'transparent',
                    borderColor,
                    borderWidth: 1.5,
                },
                style,
            ]}
            onPress={onPress}
        >
            <Image source={GoogleLogo} style={styles.icon} resizeMode="contain" />
            <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
    },
    icon: {
        width: 18,
        height: 18,
        marginRight: 8,
    },
    text: {
        fontWeight: '600',
        fontSize: 16,
    },
});

export default GoogleButton;
