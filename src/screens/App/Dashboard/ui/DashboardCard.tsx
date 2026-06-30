import React from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';

const { width, height } = Dimensions.get('window');
const IS_SMALL_SCREEN = width < 375 || height < 700;
const HORIZONTAL_PADDING = IS_SMALL_SCREEN ? 16 : 20;
const GAP = IS_SMALL_SCREEN ? 12 : 20;
const CARD_SIZE = (width - (HORIZONTAL_PADDING * 2) - GAP) / 2;

const DashboardCard = ({
    title,
    subtitle,
    primary,
    secondary,
    progress,
    color,
    textColor,
    onPress,
    style,
}: {
    title: string;
    subtitle: string;
    primary: string;
    secondary?: string;
    progress: number;
    color: string;
    textColor: string;
    onPress?: () => void;
    style?: any;
}) => {
    // Determine progress bar background based on card background brightness
    const isDarkCard = color.toLowerCase().includes('#1') || color.toLowerCase().includes('#2') || color.toLowerCase().includes('#3');
    const progressBarBg = isDarkCard ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';
    
    return (
        <Pressable 
            style={[styles.card, { backgroundColor: color }, style]}
            onPress={onPress}
        >
            <View style={styles.topSection}>
                <Text style={[styles.title, { color: textColor }]}>{title || ''}</Text>
                <Text style={[styles.subtitle, { color: textColor }]}>{subtitle || ''}</Text>
            {secondary && <Text style={[styles.secondary, { color: textColor }]}>{secondary}</Text>}
            </View>
            <View style={styles.bottomSection}>
                <Text style={[styles.primary, { color: textColor }]}>{primary || ''}</Text>
            <View style={[styles.progressBar, { backgroundColor: progressBarBg }]}>
                <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: textColor }]} />
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_SIZE,
        height: 200,
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        justifyContent: 'space-between',
    },
    topSection: {
        flex: 1,
    },
    bottomSection: {
        marginTop: 'auto',
    },
    title: {
        fontFamily: 'Poppins-SemiBold',
        fontWeight: '600',
        fontSize: 16,
        lineHeight: 20,
        letterSpacing: 0.1,
        marginBottom: 4,
    },
    subtitle: {
        fontFamily: 'Poppins-Medium',
        fontWeight: '500',
        fontSize: 14,
        lineHeight: 18,
        letterSpacing: 0.1,
        marginTop: 4,
        marginBottom: 4,
    },
    secondary: {
        fontFamily: 'Poppins-Medium',
        fontWeight: '500',
        fontSize: 10,
        lineHeight: 14,
        letterSpacing: 0.25,
        marginBottom: 4,
    },
    primary: {
        fontFamily: 'Poppins-SemiBold',
        fontWeight: '600',
        fontSize: 22,
        lineHeight: 28,
        marginBottom: 8,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: 6,
        borderRadius: 3,
    },
});

export default DashboardCard;
