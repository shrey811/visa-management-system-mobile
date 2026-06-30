import React from 'react';
import { View, StyleSheet } from 'react-native';

interface StepIndicatorProps {
    /** Current step number (1-indexed: 1 = first step, 2 = second step, 3 = third step) */
    step: number;
    /** Total number of steps (default: 3) */
    totalSteps?: number;
}

/**
 * StepIndicator Component
 * 
 * Simple horizontal dot indicator showing progress through steps.
 * Used for onboarding flows and multi-step forms.
 * 
 * @param step - Current step number (1-indexed)
 * @param totalSteps - Total number of steps to display
 * 
 * @example
 * ```tsx
 * // Show 3 steps with step 1 active
 * <StepIndicator step={1} />
 * 
 * // Show 5 steps with step 3 active
 * <StepIndicator step={3} totalSteps={5} />
 * ```
 */
export const StepIndicator: React.FC<StepIndicatorProps> = ({ step, totalSteps = 3 }) => {
    return (
        <View style={styles.container}>
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((dotNumber) => (
                <View
                    key={dotNumber}
                    style={[
                        styles.dot,
                        dotNumber === step ? styles.activeDot : styles.inactiveDot,
                    ]}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 20,
        justifyContent: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    activeDot: {
        backgroundColor: '#000',
    },
    inactiveDot: {
        backgroundColor: '#ccc',
    },
});

export default React.memo(StepIndicator);
