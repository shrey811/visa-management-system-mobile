import React from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TextInputProps,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../context/ThemeContext';
import Divider from '../Divider';
import { darkTheme, lightTheme } from '../../constants/colors';

interface Props extends TextInputProps {
    icon?: string;
    secureToggle?: boolean;
    showSecure?: boolean;
    onToggleSecure?: () => void;
    style?: ViewStyle;
    error?: boolean;
    errorMessage?: string;
    validate?: string; // Generic field name
    value?: string;
    showDivider?: boolean;
    noShadow?: boolean;
    label?: string;
}

const InputBox: React.FC<Props> = ({
    icon,
    secureToggle,
    showSecure,
    onToggleSecure,
    style,
    error,
    errorMessage,
    validate,
    value,
    showDivider = true,
    multiline = false,
    noShadow,
    label,
    ...inputProps
}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const capitalize = (word: string) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

    const getDefaultErrorMessage = () => {
        if (validate && (!value || value.trim() === '')) {
            return `${capitalize(validate)} is required`;
        }
        return '';
    };

    const showError = error ?? (!!validate && (!value || value.trim() === ''));
    const message = errorMessage || getDefaultErrorMessage();

    return (
        <View style={{ marginBottom: 16 }}>
            {label && (
                <View style={styles.labelWrapper}>
                    <Text style={styles.labelText}>
                        {label}

                    </Text>
                </View>
            )}
            <View
                style={[
                    styles.inputBox,
                    {
                        backgroundColor: theme.inputBackground,
                        alignItems: multiline ? 'flex-start' : 'center',
                        paddingVertical: multiline ? 10 : 0,
                    },
                    showError && { borderColor: 'red', borderWidth: 1 },
                    multiline && {
                        height: undefined,
                        minHeight: 100,
                        borderWidth: 1,
                        borderColor: theme.borderColor || '#ccc',
                    },
                    noShadow && {
                        shadowOpacity: 0,
                        shadowRadius: 0,
                        elevation: 0,
                        borderWidth: 1,
                        borderColor: theme.borderColor || '#ccc',
                    },
                    style,
                ]}
                pointerEvents="box-none"
            >
                {icon && <Icon name={icon} size={18} style={[styles.icon, { color: theme.iconColor }]} />}
                {showDivider && icon && (
                    <Divider
                        direction="vertical"
                        color={theme.iconColor}
                        thickness={1}
                        length={30}
                        margin={8}
                    />
                )}
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: theme.text,
                            textAlignVertical: multiline ? 'top' : 'center',
                            flexWrap: 'wrap',
                            width: '100%',
                        },
                    ]}
                    multiline={multiline}
                    placeholderTextColor={theme.subtext}
                    secureTextEntry={secureToggle && !showSecure}
                    value={value}
                    {...inputProps}
                />

                {secureToggle && (
                    <TouchableOpacity 
                        onPress={onToggleSecure}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        activeOpacity={0.7}
                    >
                        <Icon
                            name={showSecure ? 'eye-off' : 'eye'}
                            size={18}
                            style={{ color: theme.iconColor }}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {showError && !!message && (
                <Text style={styles.errorText}>{message}</Text>
            )}
        </View>
    );
};


const getStyles = (theme) =>
    StyleSheet.create({
        inputBox: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            borderRadius: 12,
            // backgroundColor: '#fff',
            minHeight: 50,
            height: 50,

            // Shadows
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 2,
        },
        icon: {
            marginRight: 8,
        },
        input: {
            fontSize: 14,
            flex: 1,
            paddingVertical: 0,
            paddingTop: 0,
            paddingBottom: 0,
            minHeight: 44,
        },
        errorText: {
            marginTop: 4,
            marginLeft: 4,
            fontSize: 12,
            color: 'red',
        },
        labelWrapper: {
            marginBottom: 8,
            marginLeft: 4,
        },
        labelText: {
            fontFamily: 'Poppins',
            fontWeight: '500',
            fontSize: 14,
            lineHeight: 20,
            color: theme.text, // or theme.text if dynamic
        },
    });

export default InputBox;
