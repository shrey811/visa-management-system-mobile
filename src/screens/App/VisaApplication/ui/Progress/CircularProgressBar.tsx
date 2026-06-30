import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, Dimensions, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

// Get screen dimensions for responsive sizing
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallScreen = SCREEN_WIDTH < 375;
const isTablet = SCREEN_WIDTH >= 768;

// Constants - Responsive based on screen size
const getDefaultSize = () => {
    if (isTablet) return SCREEN_WIDTH * 0.25; // 25% of screen width on tablets
    if (isSmallScreen) return SCREEN_WIDTH * 0.4; // 40% on small phones
    return SCREEN_WIDTH * 0.35; // 35% on regular phones
};

const DEFAULT_SIZE = getDefaultSize();
const DEFAULT_STROKE_WIDTH = Platform.select({
    ios: isTablet ? 16 : 12,
    android: isTablet ? 14 : 10,
    default: 12,
});
const DEFAULT_COLOR = '#28a745';
const DEFAULT_BACKGROUND_COLOR = '#e6e6e6';
const DEFAULT_LABEL = 'Performance';

const FONT_SIZE_RATIO = {
    PERCENT: 0.28,
    LABEL: 0.14,
} as const;

const CIRCLE_ROTATION = -90;
const PROGRESS_MIN = 0;
const PROGRESS_MAX = 100;

// Types
interface CircularProgressProps {
    /** Progress value from 0 to 100 */
    progress: number;
    /** Circle diameter in pixels */
    size?: number;
    /** Width of the progress ring */
    strokeWidth?: number;
    /** Color of the progress ring */
    color?: string;
    /** Background track color */
    backgroundColor?: string;
    /** Label text displayed in center */
    label?: string;
    /** Callback when component is pressed */
    onPress?: () => void;
    /** Optional container style */
    containerStyle?: ViewStyle;
    /** Whether to show percentage text */
    showPercentage?: boolean;
}

interface CircleGeometry {
    radius: number;
    circumference: number;
    strokeDashoffset: number;
    centerX: number;
    centerY: number;
}

/**
 * CircularProgress Component
 * 
 * A performant circular progress indicator with customizable appearance.
 * Uses SVG for smooth rendering and useMemo for optimized calculations.
 * 
 * @example
 * ```tsx
 * <CircularProgress
 *   progress={75}
 *   size={150}
 *   color="#28a745"
 *   label="Complete"
 *   onPress={() => console.log('Pressed')}
 * />
 * ```
 */
const CircularProgress: React.FC<CircularProgressProps> = ({
    progress,
    size = DEFAULT_SIZE,
    strokeWidth = DEFAULT_STROKE_WIDTH,
    color = DEFAULT_COLOR,
    backgroundColor = DEFAULT_BACKGROUND_COLOR,
    label = DEFAULT_LABEL,
    onPress,
    containerStyle,
    showPercentage = false,
}) => {
    // Clamp progress value between 0 and 100
    const clampedProgress = Math.min(Math.max(progress, PROGRESS_MIN), PROGRESS_MAX);

    // Calculate circle geometry (memoized for performance)
    const geometry = useMemo<CircleGeometry>(() => {
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference - (clampedProgress / PROGRESS_MAX) * circumference;

        return {
            radius,
            circumference,
            strokeDashoffset,
            centerX: size / 2,
            centerY: size / 2,
        };
    }, [size, strokeWidth, clampedProgress]);

    // Calculate font sizes based on circle size (responsive)
    const fontSizes = useMemo(() => {
        const basePercentSize = size * FONT_SIZE_RATIO.PERCENT;
        const baseLabelSize = size * FONT_SIZE_RATIO.LABEL;
        
        // Scale fonts based on screen size
        const scaleFactor = Platform.select({
            ios: isTablet ? 1.2 : isSmallScreen ? 0.9 : 1,
            android: isTablet ? 1.15 : isSmallScreen ? 0.85 : 1,
            default: 1,
        });

        // For very small circles (like size 36), adjust label size to fit on one line
        let labelSize = Math.max(12, baseLabelSize * scaleFactor);
        if (size <= 40) {
            // For small circles, use a smaller font to ensure text fits on one line
            labelSize = Math.max(8, Math.min(10, size * 0.25));
        }

        return {
            percent: Math.max(16, basePercentSize * scaleFactor), // Minimum 16px
            label: labelSize,
        };
    }, [size]);

    const containerStyles = [
        styles.container,
        { width: size, height: size },
        containerStyle,
    ];

    const content = (
        <View style={containerStyles}>
            <Svg width={size} height={size}>
                {/* Background track */}
                <Circle
                    stroke={backgroundColor}
                    fill="white"
                    cx={geometry.centerX}
                    cy={geometry.centerY}
                    r={geometry.radius}
                    strokeWidth={strokeWidth}
                />

                {/* Progress arc */}
                <Circle
                    stroke={color}
                    fill="none"
                    cx={geometry.centerX}
                    cy={geometry.centerY}
                    r={geometry.radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={geometry.circumference}
                    strokeDashoffset={geometry.strokeDashoffset}
                    strokeLinecap="round"
                    rotation={CIRCLE_ROTATION}
                    originX={geometry.centerX}
                    originY={geometry.centerY}
                />
            </Svg>

            {/* Center content */}
            <View style={[styles.labelContainer, { width: size * 0.9 }]}>
                {showPercentage && (
                    <Text style={[styles.percent, { fontSize: fontSizes.percent }]}>
                        {Math.round(clampedProgress)}%
                    </Text>
                )}
                {label && (
                    <Text 
                        style={[styles.label, { fontSize: fontSizes.label }]}
                        numberOfLines={1}
                        {...(Platform.OS === 'ios' && {
                            adjustsFontSizeToFit: true,
                            minimumFontScale: 0.7,
                        })}
                    >
                        {label}
                    </Text>
                )}
            </View>
        </View>
    );

    // Wrap in TouchableOpacity only if onPress is provided
    if (onPress) {
        return (
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.7}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${label}, ${Math.round(clampedProgress)} percent complete`}
            >
                {content}
            </TouchableOpacity>
        );
    }

    return content;
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    labelContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Platform.select({
            ios: isTablet ? 20 : 10,
            android: isTablet ? 18 : 8,
            default: 10,
        }),
        maxWidth: '90%', // Ensure text doesn't overflow
    },
    percent: {
        fontWeight: 'bold',
        color: '#333',
        marginBottom: Platform.select({
            ios: isTablet ? 6 : 4,
            android: isTablet ? 5 : 3,
            default: 4,
        }),
        includeFontPadding: false, // Android specific
        textAlignVertical: 'center', // Android specific
    },
    label: {
        color: '#9fa3b0',
        fontWeight: '600',
        textAlign: 'center',
        includeFontPadding: false, // Android specific
        textAlignVertical: 'center', // Android specific
    },
});

export default React.memo(CircularProgress);
