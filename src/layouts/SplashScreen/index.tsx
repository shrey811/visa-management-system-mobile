import React from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';

// Screen dimensions
const { width, height } = Dimensions.get('window');

// Reuse assets
import TopRightBlob from '../../assets/Ellipse 1.png';
import LeftSideBlob from '../../assets/Ellipse 2.png';
import Footprints from '../../assets/Frame2.png';
import BottomCurve from '../../assets/Ellipse 4.png';
import PlaneWindows from '../../assets/Frame.png';
import Logo from '../../assets/Group.png';
import Vector from '../../assets/Vector 1.png';

type SplashScreenLayoutProps = {
    showLogo?: boolean;
    showVector?: boolean;
};

export const SplashScreenLayout: React.FC<SplashScreenLayoutProps> = ({
    showLogo = true,
    showVector = true,
}) => {
    return (
        <>
            <Image source={TopRightBlob} style={styles.topRightBlob} />
            <Image source={LeftSideBlob} style={styles.leftSideBlob} />
            <Image source={Footprints} style={styles.footprints} />
            <Image source={BottomCurve} style={styles.bottomCurve} />
            <Image source={PlaneWindows} style={styles.planeWindows} />

            {showLogo && <Image source={Logo} style={styles.logo} />}
            {showVector && <Image source={Vector} style={styles.vector} />}
        </>
    );
};

const styles = StyleSheet.create({
    topRightBlob: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 160,
        height: 200,
        zIndex: 0,
    },
    vector: {
        position: 'absolute',
        top: height / 2 - 20,

        width: '100%',
        height: 240,
        resizeMode: 'contain',
        zIndex: 1,

    },
    leftSideBlob: {
        position: 'absolute',
        top: height * 0.15,
        left: -20,
        width: 130,
        height: 250,
        resizeMode: 'contain',
        zIndex: 0,
    },
    logo: {
        position: 'absolute',
        top: height / 2 - 120,
        left: width / 2 - 130,
        width: 260,
        height: 240,
        resizeMode: 'contain',
        zIndex: 3,
    },
    footprints: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 100,
        height: 100,
        zIndex: 0,
        resizeMode: 'contain',
    },
    bottomCurve: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: width,
        height: '40%',
        resizeMode: 'stretch',
        zIndex: 2,
    },
    planeWindows: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 200,
        resizeMode: 'contain',
        zIndex: 1,
    },
});
