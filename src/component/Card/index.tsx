import React, { useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    Keyboard,
    Animated,
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    ScrollView,
    Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';

import Logo from '../../assets/VFS H.png';
import TopLeftBlob from '../../assets/Frame2.png';
import LeftSideBlob from '../../assets/Ellipse 2.png';
import RightSideBlob from '../../assets/Ellipse 1.png';

const CurvedCard = ({
    children,
    showLogo = true,
    cardStyle = {},
}: {
    children: React.ReactNode;
    showLogo?: boolean;
    cardStyle?: object;
}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const translateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const show = Keyboard.addListener('keyboardWillShow', (e) => {
            Animated.timing(translateY, {
                toValue: -5,
                duration: e.duration ?? 250,
                useNativeDriver: true,
            }).start();
        });

        const hide = Keyboard.addListener('keyboardWillHide', (e) => {
            Animated.timing(translateY, {
                toValue: 0,
                duration: e.duration ?? 250,
                useNativeDriver: true,
            }).start();
        });

        return () => {
            show.remove();
            hide.remove();
        };
    }, [translateY]);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}

            >
                <Animated.View
                    style={[
                        styles.container,
                        { transform: [{ translateY }], backgroundColor: showLogo ? 'transparent' : '#fff' },
                    ]}
                >
                    {showLogo && (
                        <View style={styles.topSection}>
                            <Image source={TopLeftBlob} style={styles.topLeftBlob} resizeMode="contain" />
                            <Image source={LeftSideBlob} style={styles.leftBlob} resizeMode="contain" />
                            <Image source={RightSideBlob} style={styles.rightBlob} resizeMode="contain" />
                            <Image source={Logo} style={styles.logo} resizeMode="contain" />
                        </View>
                    )}

                    <View
                        style={[
                            styles.card,
                            {
                                backgroundColor: theme.background,
                                borderTopLeftRadius: showLogo ? 40 : 0,
                                borderTopRightRadius: showLogo ? 40 : 0,
                                flex: 1,
                                minHeight: undefined,
                                maxHeight: undefined,
                            },
                            cardStyle,
                        ]}
                    >
                        <ScrollView
                            contentContainerStyle={{ 
                                paddingBottom: Math.max(30, insets.bottom + 20),
                                paddingTop: showLogo ? 0 : insets.top,
                                flexGrow: 1,
                            }}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            bounces={false}
                        >
                            {children}
                        </ScrollView>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    flex: {
        flex: 1,

    },
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    topSection: {
        height: '35%',
        backgroundColor: '#EFEEE5',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    topLeftBlob: {
        position: 'absolute',
        top: 20,
        left: 20,
        width: 70,
        height: 70,
        zIndex: 0,
    },
    leftBlob: {
        position: 'absolute',
        bottom: -10,
        left: 0,
        width: 80,
        height: 220,
        zIndex: 0,
    },
    rightBlob: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 160,
        height: 180,
        zIndex: 0,
    },
    logo: {
        width: 200,
        height: 260,
        zIndex: 1,
        marginTop: 60,
    },
    card: {
        padding: 24,
    },
});

export default CurvedCard;
