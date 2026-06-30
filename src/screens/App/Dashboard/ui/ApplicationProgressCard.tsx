import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { BlurView } from 'expo-blur';
import airplaneImage from '../../../../assets/Plane.png';
import cloudImage from '../../../../assets/cloud.png';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { fetchLatestVisaProgress, visaApplicationList } from '../../../../store/slices/visaApplication';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { useAppNavigation } from '../../../../services/hooks';

// night sky texture
const starsBG = require('../../../../assets/stars.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 40, 400);
const CARD_HEIGHT = Math.round((CARD_WIDTH / 400) * 234);

const CARD_DIMENSIONS = {
  WIDTH: CARD_WIDTH,
  HEIGHT: CARD_HEIGHT,
  BORDER_RADIUS: 20,
  PADDING: 20,
} as const;

const PROGRESS_BAR = {
  WIDTH: CARD_DIMENSIONS.WIDTH - 40,
  HEIGHT: 12,
  BORDER_RADIUS: 6,
} as const;

const PLANE_CONFIG = {
  SIZE: 50,
  OFFSET: 20,
  INITIAL_X: -80,
  INITIAL_Y: -60,
  END_Y: -18,
  ROTATION: '90deg',
} as const;

const DASH_CONFIG = {
  WIDTH: 8,
  GAP: 4,
  HEIGHT: 2,
} as const;

const ANIMATION_DURATION = {
  PLANE_FADE_IN: 200,
  PLANE_MOVEMENT: 4000,
  PLANE_LIFT: 1500,
} as const;

const DEFAULT_GLASS_EFFECT = {
  OPACITY: 0.15,
  BLUR_INTENSITY: 10,
  BORDER_OPACITY: 0.25,
  SHADOW_INTENSITY: 0.3,
  FROST_EFFECT: 0.1,
} as const;

const APPLICATION_STAGES = [
  'INITIAL_REVIEW',
  'DOCUMENT_VERIFICATION',
  'APPLICATION_IN_PROGRESS',
  'FINAL_DECISION',
] as const;

// Stage descriptions
const STAGE_DESCRIPTIONS: Record<string, string> = {
  'INITIAL_REVIEW': 'Your application is being reviewed by our team',
  'DOCUMENT_VERIFICATION': 'We are verifying your submitted documents',
  'APPLICATION_IN_PROGRESS': 'Your application is currently being processed',
  'FINAL_DECISION': 'Your final decision is made. Check your visa application',
  'INITIAL REVIEW': 'Your application is being reviewed by our team',
  'DOCUMENT VERIFICATION': 'We are verifying your submitted documents',
  'APPLICATION IN PROGRESS': 'Your application is currently being processed',
  'FINAL DECISION': 'Your final decision is made. Check your visa application',
};

interface DashSegment {
  key: number;
  left: number;
  width: number;
}

interface GlassEffect {
  glassOpacity?: number;
  blurIntensity?: number;
  borderOpacity?: number;
  shadowIntensity?: number;
  frostEffect?: number;
}

interface ApplicationProgressCardProps extends GlassEffect {
  destination?: string;
  status?: string;
  progress?: number; // 0–1
}

const ApplicationProgressCard: React.FC<ApplicationProgressCardProps> = ({
  destination = 'Italy',
  status: statusProp,
  progress: progressProp,
  glassOpacity = DEFAULT_GLASS_EFFECT.OPACITY,
  blurIntensity = DEFAULT_GLASS_EFFECT.BLUR_INTENSITY,
  borderOpacity = DEFAULT_GLASS_EFFECT.BORDER_OPACITY,
  shadowIntensity = DEFAULT_GLASS_EFFECT.SHADOW_INTENSITY,
  frostEffect = DEFAULT_GLASS_EFFECT.FROST_EFFECT,
}) => {
  const dispatch = useAppDispatch();
  const navigation = useAppNavigation();
  const { latestProgressData, visaApplicationListData } = useAppSelector(
    state => state.visaapplication,
  );

  const { isDarkMode } = useTheme();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const styles = getStyles(theme, isDarkMode);

  // Fetch data on mount
  useEffect(() => {
    dispatch(fetchLatestVisaProgress());
    dispatch(visaApplicationList());
  }, [dispatch]);

  // Get the latest application ID from the list
  const latestApplicationId = useMemo(() => {
    if (visaApplicationListData && Array.isArray(visaApplicationListData) && visaApplicationListData.length > 0) {
      // Get the first/most recent application
      // Cast to any since the type definition doesn't match the actual API response structure
      const latestApp = visaApplicationListData[0] as any;
      return latestApp?.id || null;
    }
    return null;
  }, [visaApplicationListData]);

  const handlePress = () => {
    if (latestApplicationId) {
      navigation.navigate('VisaApplicationDetails', { applicationId: latestApplicationId });
    } else {
      // Fallback to ApplicationDetails list page if no ID available
      navigation.navigate('ApplicationDetails');
    }
  };

  const { computedStatus, computedProgress, computedDescription } = useMemo(() => {
    const stage = latestProgressData?.data?.stage;
    const stageIndex = stage
      ? APPLICATION_STAGES.indexOf(
          stage as (typeof APPLICATION_STAGES)[number],
        )
      : -1;

    if (stage && stageIndex >= 0) {
      const progressValue =
        stageIndex / (APPLICATION_STAGES.length - 1 || 1);
      const label = stage.replace(/_/g, ' ');
      const description = STAGE_DESCRIPTIONS[stage] || STAGE_DESCRIPTIONS[label] || 'Your application is being processed';
      return {
        computedStatus: label,
        computedProgress: progressValue,
        computedDescription: description,
      };
    }

    return {
      computedStatus: statusProp ?? 'In-Progress',
      computedProgress: progressProp ?? 0.6,
      computedDescription: 'Your application is currently being processed',
    };
  }, [latestProgressData, statusProp, progressProp]);

  // plane animation
  const translateX = useRef(
    new Animated.Value(PLANE_CONFIG.INITIAL_X),
  ).current;
  const translateY = useRef(
    new Animated.Value(PLANE_CONFIG.INITIAL_Y),
  ).current;
  const animatedLineWidth = useRef(new Animated.Value(0)).current;
  const planeOpacity = useRef(new Animated.Value(0)).current;

  const [dashSegments, setDashSegments] = useState<DashSegment[]>([]);

  const updateDashSegments = useCallback((value: number) => {
    const dashAndGap = DASH_CONFIG.WIDTH + DASH_CONFIG.GAP;
    const numberOfDashes = Math.floor(value / dashAndGap);
    const remainingWidth = value % dashAndGap;

    const newSegments: DashSegment[] = [];

    for (let i = 0; i < numberOfDashes; i++) {
      newSegments.push({
        key: i,
        left: i * dashAndGap,
        width: DASH_CONFIG.WIDTH,
      });
    }

    if (remainingWidth > 0) {
      newSegments.push({
        key: numberOfDashes,
        left: numberOfDashes * dashAndGap,
        width: Math.min(remainingWidth, DASH_CONFIG.WIDTH),
      });
    }

    setDashSegments(newSegments);
  }, []);

  useEffect(() => {
    const listenerId = animatedLineWidth.addListener(({ value }) => {
      updateDashSegments(value);
    });

    return () => {
      animatedLineWidth.removeListener(listenerId);
    };
  }, [animatedLineWidth, updateDashSegments]);

  const animationEndX =
    computedProgress * PROGRESS_BAR.WIDTH - PLANE_CONFIG.OFFSET;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(planeOpacity, {
        toValue: 1,
        duration: ANIMATION_DURATION.PLANE_FADE_IN,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: animationEndX,
          duration: ANIMATION_DURATION.PLANE_MOVEMENT,
          easing: Easing.bezier(0.25, 1, 0.5, 1),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: PLANE_CONFIG.END_Y,
          duration: ANIMATION_DURATION.PLANE_LIFT,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(animatedLineWidth, {
          toValue: animationEndX,
          duration: ANIMATION_DURATION.PLANE_MOVEMENT,
          easing: Easing.bezier(0.25, 1, 0.5, 1),
          useNativeDriver: false,
        }),
      ]),
    ]);

    animation.start();
    return () => {
      animation.stop();
    };
  }, [computedProgress, animationEndX, translateX, translateY, animatedLineWidth, planeOpacity]);

  // stars twinkle
  const starOpacity = useRef(new Animated.Value(isDarkMode ? 0.4 : 0)).current;

  useEffect(() => {
    if (!isDarkMode) {
      starOpacity.setValue(0);
      return;
    }

    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(starOpacity, {
          toValue: 0.8,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(starOpacity, {
          toValue: 0.3,
          duration: 5000,
          useNativeDriver: true,
        }),
      ]),
    );

    loopAnim.start();
    return () => loopAnim.stop();
  }, [isDarkMode, starOpacity]);

  const overlayBackgroundColor = isDarkMode
    ? 'rgba(0, 0, 0, 0.45)'
    : `rgba(255, 255, 255, ${glassOpacity})`;

  const overlayBorderColor = isDarkMode
    ? 'rgba(255, 255, 255, 0.12)'
    : `rgba(255, 255, 255, ${borderOpacity})`;

  const blurValue = isDarkMode ? blurIntensity * 0.5 : blurIntensity;

  return (
    <TouchableOpacity 
      style={styles.cardContainer}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      {isDarkMode && (
        <Animated.Image
          source={starsBG}
          style={[styles.starsBG, { opacity: starOpacity }]}
          resizeMode="cover"
        />
      )}

      {/* clouds (dimmed in dark mode) */}
      <Image
        source={cloudImage}
        style={[styles.cloud1, isDarkMode && styles.cloudDark]}
        resizeMode="cover"
      />
      <Image
        source={cloudImage}
        style={[styles.cloud, isDarkMode && styles.cloudDark]}
        resizeMode="cover"
      />
      <Image
        source={cloudImage}
        style={[styles.cloudBottomLeft, isDarkMode && styles.cloudDark]}
        resizeMode="cover"
      />

      <BlurView
        intensity={blurValue}
        style={[
          styles.glassOverlay,
          {
            backgroundColor: overlayBackgroundColor,
            borderColor: overlayBorderColor,
          },
        ]}
      >
        {frostEffect > 0 && !isDarkMode && (
          <View
            style={[
              styles.frostLayer,
              { backgroundColor: `rgba(255, 255, 255, ${frostEffect})` },
            ]}
          />
        )}

        <View style={styles.glassContent}>
          <View style={styles.header}>
            <Text style={styles.statusText}>{computedStatus}</Text>
            <Text style={styles.statusDescription}>{computedDescription}</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBarBackground}>
              <View style={styles.dashContainer}>
                {dashSegments.map(segment => (
                  <View
                    key={segment.key}
                    style={[
                      styles.dashSegment,
                      { left: segment.left, width: segment.width },
                    ]}
                  />
                ))}
              </View>

              <View
                style={[
                  styles.progressBarFill,
                  { width: PROGRESS_BAR.WIDTH * computedProgress },
                ]}
              />

              <Animated.Image
                source={airplaneImage}
                style={[
                  styles.plane,
                  {
                    opacity: planeOpacity,
                    transform: [
                      { translateX },
                      { translateY },
                      { rotate: PLANE_CONFIG.ROTATION },
                    ],
                  },
                ]}
                resizeMode="contain"
              />
            </View>
          </View>
        </View>
      </BlurView>
    </TouchableOpacity>
  );
};

const getStyles = (theme: any, isDarkMode: boolean) => {
  const cardWidth = CARD_DIMENSIONS.WIDTH;
  const cardHeight = CARD_DIMENSIONS.HEIGHT;
  
  return StyleSheet.create({
    cardContainer: {
      width: cardWidth,
      height: cardHeight,
      borderRadius: CARD_DIMENSIONS.BORDER_RADIUS,
      overflow: 'hidden',
      alignSelf: 'center',
      backgroundColor: theme.dashboardCardBackground,
      marginTop: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
      position: 'relative',
    },

    starsBG: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
    },

    cloud: {
      position: 'absolute',
      top: 10,
      right: -150,
      width: '100%',
      height: '100%',
      opacity: 2,
    },
    cloud1: {
      position: 'absolute',
      top: -70,
      right: -150,
      width: '100%',
      height: '100%',
      opacity: 1,
    },
    cloudBottomLeft: {
      position: 'absolute',
      bottom: -60,
      left: -300,
      width: '100%',
      height: '100%',
      opacity: 1,
    },
    cloudDark: {
      opacity: 0.25,
    },

    glassOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderWidth: 1,
      borderRadius: CARD_DIMENSIONS.BORDER_RADIUS,
    },
    frostLayer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: CARD_DIMENSIONS.BORDER_RADIUS,
    },
    glassContent: {
      flex: 1,
      padding: CARD_DIMENSIONS.PADDING,
      justifyContent: 'space-between',
    },
    header: {
      marginTop: 10,
    },
    statusText: {
      color: isDarkMode ? theme.text : '#181719',
      fontFamily: 'Poppins-SemiBold',
      fontSize: 20,
      fontWeight: '800',
      marginBottom: 4,
    },
    statusDescription: {
      color: isDarkMode ? 'rgba(255, 255, 255, 0.9)' : 'rgba(24, 23, 25, 0.85)',
      fontFamily: 'Poppins-Regular',
      fontSize: 14,
      fontWeight: '400',
      marginTop: 6,
      lineHeight: 20,
    },

    progressContainer: {
      marginBottom: 10,
    },

    progressBarBackground: {
      height: PROGRESS_BAR.HEIGHT,
      backgroundColor: '#ffffff',
      borderRadius: PROGRESS_BAR.BORDER_RADIUS,
      justifyContent: 'center',
      overflow: 'visible',
      position: 'relative',
    },
    progressBarFill: {
      position: 'absolute',
      height: PROGRESS_BAR.HEIGHT,
      backgroundColor: '#ffffff',
      borderRadius: PROGRESS_BAR.BORDER_RADIUS,
      zIndex: 1,
    },

    plane: {
      width: PLANE_CONFIG.SIZE,
      height: PLANE_CONFIG.SIZE,
      position: 'absolute',
      top: 0,
      left: 0,
      zIndex: 2,
      opacity: 0.6,
    },

    dashContainer: {
      position: 'absolute',
      height: DASH_CONFIG.HEIGHT,
      top: '50%',
      left: 0,
      zIndex: 3,
      transform: [{ translateY: -1 }],
      width: PROGRESS_BAR.WIDTH + 20,
    },
 
    dashSegment: {
      position: 'absolute',
      height: DASH_CONFIG.HEIGHT,
      backgroundColor: 'black',
      top: 0,
    },
  });
};

export default React.memo(ApplicationProgressCard);
