import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';

interface Props {
    direction?: 'horizontal' | 'vertical';
    color?: string; // optional override
    thickness?: number;
    length?: number;
    margin?: number;
    style?: StyleProp<ViewStyle>;
}

const Divider: React.FC<Props> = ({
    direction = 'horizontal',
    color,
    thickness = 1,
    length = 100,
    margin = 0,
    style,
}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    const isHorizontal = direction === 'horizontal';

    const dividerStyle: ViewStyle = {
        backgroundColor: color || theme.subtext || '#ccc',
        height: isHorizontal ? thickness : length,
        width: isHorizontal ? length : thickness,
        marginVertical: isHorizontal ? margin : 0,
        marginHorizontal: !isHorizontal ? margin : 0,
    };

    return <View style={[dividerStyle, style]} />;
};

export default Divider;
