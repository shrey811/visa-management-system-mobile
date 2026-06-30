import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    Modal,
    Pressable,
    Platform,
    Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import CircularProgress from './Progress/CircularProgressBar';
import TravelProgressSteps from './Progress/TravelProgressSteps';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ProgressDrawerProps {
    progress: number;
    size?: number;
    thickness?: number;
    activeStep: number;
    label?: string;
    blurIntensity?: number;
    type: 'student' | 'traveler';
}

const ProgressDrawer = ({
    progress,
    size = 100,
    thickness = 10,
    activeStep,
    label = 'View',
    blurIntensity = 5,
    type,
}: ProgressDrawerProps) => {
    const [visible, setVisible] = useState(false);
    const insets = useSafeAreaInsets();

    const openDrawer = () => setVisible(true);
    const closeDrawer = () => setVisible(false);

    return (
        <View style={styles.container}>
            <CircularProgress
                progress={progress}
                size={size}
                strokeWidth={5}
                label={label}
                onPress={openDrawer}
            />

            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={closeDrawer}
            >
                <Pressable style={styles.overlay} onPress={closeDrawer}>
                    <BlurView
                        intensity={Platform.select({
                            ios: 20,
                            android: 25, // Slightly higher for Android to match iOS appearance
                            default: 20,
                        })}
                        tint="light"
                        style={styles.blur}
                    />
                    <View style={styles.greyOverlay} />
                </Pressable>

                <View style={[styles.topDrawer, { paddingBottom: Math.max(24, insets.bottom + 20) }]}>
                    <TravelProgressSteps activeStep={activeStep} type={type} />
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 70
    },
    greyOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(97, 97, 97, 0.15)', // soft grey overlay
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1,
    },
    blur: {
        ...StyleSheet.absoluteFillObject,
    },
    topDrawer: {
        marginTop: 0, // Open from top without gap on both platforms
        backgroundColor: '#fff',
        borderBottomLeftRadius: 54,
        borderBottomRightRadius: 54,
        paddingVertical: 24,
        paddingHorizontal: 20,
        zIndex: 2,
        elevation: 10,
        width: '100%',
        maxHeight: SCREEN_HEIGHT * 0.75,
    },
});

export default ProgressDrawer;
