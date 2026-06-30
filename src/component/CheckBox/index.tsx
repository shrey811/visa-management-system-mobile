import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';

interface Props {
    label?: string;
    labelComponent?: React.ReactNode;
    selected: boolean;
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
}


const SelectBox: React.FC<Props> = ({ label, labelComponent, selected, onPress, style }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    return (
        <TouchableOpacity 
            onPress={onPress} 
            style={[styles.container, style]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
        >
            <View
                style={[
                    styles.box,
                    {
                        borderColor: theme.text,
                        backgroundColor: selected ? theme.inputBackground : 'transparent',
                    },
                ]}
            >
                {selected && <Icon name="check" size={14} color={theme.text} />}
            </View>
            {labelComponent ? (
                <View style={{ flex: 1 }}>{labelComponent}</View>
            ) : (
                <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
            )}
        </TouchableOpacity>

    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    box: {
        width: 18,
        height: 18,
        borderWidth: 1.5,
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    label: {
        fontSize: 14,
    },
});

export default SelectBox;
