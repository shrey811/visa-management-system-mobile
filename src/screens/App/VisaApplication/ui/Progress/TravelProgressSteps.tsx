import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Get screen dimensions for responsive sizing
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallScreen = SCREEN_WIDTH < 375;
const isTablet = SCREEN_WIDTH >= 768;

interface Step {
    title: string;
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
}

interface TravelProgressStepsProps {
    /** Current active step number (1-indexed: 1 = first step, 2 = second step, etc.) */
    activeStep: number;
    /** Type of visa application flow */
    type: 'student' | 'traveler';
}

const travelerSteps: Step[] = [
    { title: 'STEP 1', label: 'Travel Plans', icon: 'map' },
    { title: 'STEP 2', label: 'Personal Details', icon: 'person' },
    { title: 'STEP 3', label: 'Passport Details', icon: 'badge' },
    { title: 'STEP 4', label: 'Travel Date', icon: 'date-range' },
    { title: 'STEP 5', label: 'Additional Information', icon: 'date-range' },
    { title: 'STEP 6', label: 'Review & Checkout', icon: 'check-circle' },
];

const studentSteps: Step[] = [
    { title: 'STEP 1', label: 'Study Plans', icon: 'school' },
    { title: 'STEP 2', label: 'Personal Details', icon: 'person' },
    { title: 'STEP 3', label: 'Passport Info', icon: 'badge' },
    { title: 'STEP 4', label: 'Academic Info', icon: 'menu-book' },
    { title: 'STEP 5', label: 'Additional Information', icon: 'date-range' },
    { title: 'STEP 6', label: 'Review & Submit', icon: 'check-circle' },
];

/**
 * TravelProgressSteps Component
 * 
 * Displays a vertical list of progress steps for visa application flows.
 * Shows the current active step, completed steps, and pending steps with
 * visual indicators and connecting lines.
 * 
 * @param activeStep - 1-indexed step number (1 = first step, 2 = second step, etc.)
 * @param type - The type of application flow ('student' or 'traveler')
 * 
 * @example

 */
const TravelProgressSteps: React.FC<TravelProgressStepsProps> = ({ activeStep, type }) => {
    // Select appropriate steps based on application type
    const steps = useMemo(
        () => (type === 'student' ? studentSteps : travelerSteps),
        [type]
    );

    // Convert 1-based activeStep to 0-based index
    // activeStep 1 (page 1) -> index 0 (first step)
    // activeStep 2 (page 2) -> index 1 (second step)
    const activeIndex = activeStep - 1;

    // Responsive sizing - Make Android match iOS exactly
    const responsiveStyles = useMemo(() => ({
        iconSize: isTablet ? 20 : isSmallScreen ? 14 : 16,
        iconCircleSize: isTablet ? 32 : isSmallScreen ? 20 : 24,
        lineHeight: isTablet ? 50 : isSmallScreen ? 30 : 40,
        stepTitleSize: isTablet ? 14 : isSmallScreen ? 10 : 12,
        stepLabelSize: isTablet ? 16 : isSmallScreen ? 12 : 14,
        spacing: isTablet ? 30 : isSmallScreen ? 16 : 24,
        padding: isTablet ? 30 : isSmallScreen ? 12 : 20,
        iconColumnWidth: isTablet ? 40 : isSmallScreen ? 24 : 30,
        textMarginLeft: isTablet ? 16 : isSmallScreen ? 8 : 12,
    }), []);

    return (
        <View style={[styles.container, { padding: responsiveStyles.padding, marginTop: responsiveStyles.padding }]}>
            {steps.map((step, index) => {
                const isActive = index === activeIndex;
                const isCompleted = index < activeIndex;
                const isLastStep = index === steps.length - 1;

                return (
                    <View 
                        key={index} 
                        style={[
                            styles.stepRow, 
                            { 
                                marginBottom: index === steps.length - 1 ? 0 : responsiveStyles.spacing 
                            }
                        ]}
                    >
                        {/* Icon column with connecting line */}
                        <View style={[styles.iconColumn, { width: responsiveStyles.iconColumnWidth }]}>
                            <View
                                style={[
                                    styles.iconCircle,
                                    {
                                        width: responsiveStyles.iconCircleSize,
                                        height: responsiveStyles.iconCircleSize,
                                        borderRadius: responsiveStyles.iconCircleSize / 2,
                                    },
                                    isCompleted && styles.completedCircle,
                                    isActive && styles.activeCircle,
                                ]}
                            >
                                <MaterialIcons
                                    name={step.icon}
                                    size={responsiveStyles.iconSize}
                                    color={isActive || isCompleted ? '#fff' : '#999'}
                                />
                            </View>

                            {/* Connecting line (not shown for last step) */}
                            {!isLastStep && (
                                <View
                                    style={[
                                        styles.line,
                                        {
                                            height: responsiveStyles.lineHeight,
                                            width: isTablet ? 3 : 2,
                                            marginTop: isTablet ? 4 : 2,
                                        },
                                        isCompleted && styles.lineCompleted,
                                    ]}
                                />
                            )}
                        </View>

                        {/* Step text */}
                        <View style={[styles.textColumn, { marginLeft: responsiveStyles.textMarginLeft }]}>
                            <Text 
                                style={[
                                    styles.stepTitle, 
                                    { 
                                        fontSize: responsiveStyles.stepTitleSize,
                                        marginBottom: isTablet ? 4 : 2,
                                        includeFontPadding: false, // Android specific
                                    }
                                ]}
                            >
                                {step.title}
                            </Text>
                            <Text 
                                style={[
                                    styles.stepLabel, 
                                    { 
                                        fontSize: responsiveStyles.stepLabelSize,
                                        includeFontPadding: false, // Android specific
                                    }
                                ]}
                            >
                                {step.label}
                            </Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // Padding and marginTop are set dynamically
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        // marginBottom is set dynamically
    },
    iconColumn: {
        alignItems: 'center',
        // width is set dynamically
    },
    iconCircle: {
        // width, height, borderRadius are set dynamically
        backgroundColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    completedCircle: {
        backgroundColor: '#000',
    },
    activeCircle: {
        backgroundColor: '#000',
    },
    line: {
        width: 2,
        // height is set dynamically
        backgroundColor: '#ccc',
        marginTop: 2,
    },
    lineCompleted: {
        backgroundColor: '#348352',
    },
    textColumn: {
        flex: 1, // Take remaining space
        // marginLeft is set dynamically
    },
    stepTitle: {
        // fontSize is set dynamically
        color: '#999',
        fontWeight: '500',
        marginBottom: 2,
    },
    stepLabel: {
        // fontSize is set dynamically
        fontWeight: '600',
        color: '#000',
    },
});

export default React.memo(TravelProgressSteps);
