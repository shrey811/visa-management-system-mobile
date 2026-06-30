// components/ScreenContainer.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const ScreenContainer: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => {
    return (
        <View style={styles.outer}>
            <View style={styles.inner}>{children}</View>
        </View>
    );
};

const styles = StyleSheet.create({
    outer: {
        flex: 1,
        backgroundColor: '#FFA864',
    },
    inner: {
        flex: 1,
        backgroundColor: '#FFF',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 24,
    },
});
