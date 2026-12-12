import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Platform,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight } from 'lucide-react-native';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { Typography } from '../../Theme/Typographys';
import { useTheme } from '../../Theme/ThemeContext';
import { SVGS } from '../../Assets/Images';
import { Badge, BadgeVariant } from '../../Common/Badge';
import { IntroAestheticBackgroundSvg } from './Components/IntroAestheticBackgroundSvg';
import { IntroNextArrowButton } from './Components/IntroNextArrowButton';
import { persistOnboardingForAuth } from '../../Navigators/startupRouting';

const { width } = Dimensions.get('window');

interface IntroStep {
  id: string;
  badgeLabel: string;
  badgeVariant: BadgeVariant;
  title: string;
  subtitle: string;
  accentColor: string;
}

const INTRO_STEPS: IntroStep[] = [
  {
    id: 'tasks',
    badgeLabel: '1. TASKS & FOCUS',
    badgeVariant: 'yellow',
    title: 'Plan Your Day In Details',
    subtitle:
      'Organize daily tasks with effortless clarity, set smart priorities, and track progress with intelligent flow.',
    accentColor: Colors.AccentYellow,
  },
  {
    id: 'reminders',
    badgeLabel: '2. SMART REMINDERS',
    badgeVariant: 'green',
    title: 'Never Miss What Matters',
    subtitle:
      'Sensory alerts, gentle voice nudges, and intelligent reminders keep you calm and ahead of every deadline.',
    accentColor: Colors.GreenGracious,
  },
  {
    id: 'habits',
    badgeLabel: '3. MINDFUL HABITS',
    badgeVariant: 'purple',
    title: 'Build Lasting Daily Rituals',
    subtitle:
      'Cultivate daily momentum, celebrate your streaks, and master mindful consistency effortlessly.',
    accentColor: Colors.LavenderPurple,
  },
];

interface IntroBottomControlsProps {
  activeIndex: number;
  isLastStep: boolean;
  currentStep: IntroStep;
  buttonSize: number;
  isDarkMode: boolean;
  isCyprusSand?: boolean;
  onNextPress: () => void;
  buttonBackground?: string;
  buttonText?: string;
  borderLight?: string;
}

const IntroBottomControls = React.memo<IntroBottomControlsProps>(
  ({
    activeIndex,
    isLastStep,
    currentStep,
    buttonSize,
    isDarkMode,
    isCyprusSand,
    onNextPress,
    buttonBackground,
    buttonText,
    borderLight,
  }) => {
    return (
      <>
        {/* ── Tactile 3D Step Indicator Pills ── */}
        <View style={styles.indicatorContainer}>
          {INTRO_STEPS.map((step, idx) => {
            const isActive = activeIndex === idx;
            return (
              <View
                key={step.id}
                style={[
                  styles.indicatorDot,
                  isActive
                    ? [
                        styles.indicatorActive,
                        {
                          backgroundColor: step.accentColor,
                          shadowColor: step.accentColor,
                        },
                      ]
                    : {
                        backgroundColor: isCyprusSand
                          ? withAlpha(Colors.CyprusSandPaper, 0.35)
                          : isDarkMode
                          ? borderLight || withAlpha(Colors.PureWhite, 0.25)
                          : Colors.WarmHeaderBottomBevel,
                      },
                ]}
              />
            );
          })}
        </View>

        {/* ── Primary Action Controls (Strict 84px Zero-Shift Dock) ── */}
        <View style={styles.buttonWrapper}>
          {isLastStep ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onNextPress}
              style={[
                styles.getStartedButton,
                {
                  backgroundColor: buttonBackground || Colors.MidnightCharcoal,
                  shadowColor: currentStep.accentColor,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Get Started"
            >
              <Text
                style={[
                  styles.getStartedText,
                  buttonText ? { color: buttonText } : null,
                ]}
              >
                Get Started
              </Text>
              <View
                style={[
                  styles.arrowCircle,
                  { backgroundColor: currentStep.accentColor },
                ]}
              >
                <ArrowRight size={ResponsivePixels.size18} color={Colors.PureWhite} />
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onNextPress}
              style={[
                styles.actionButtonTouch,
                { shadowColor: currentStep.accentColor },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Next step"
            >
              <IntroNextArrowButton size={buttonSize} isDark={isDarkMode} />
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  },
);

const Intro: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { isDarkMode, activeThemeId, Colors: themeColors } = useTheme();
  const isCyprusSand = activeThemeId === 'cyprus_sand';

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const flatListRef = useRef<FlatList<IntroStep>>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Scale based on Figma artboard width (375px)
  const scale = width / 375;
  const illustrationWidth = 331 * scale;
  const illustrationHeight = 673 * scale;
  const buttonSize = ResponsivePixels.size84;

  const persistOnboardingCompleted = useCallback(() => {
    persistOnboardingForAuth().catch(() => {});
  }, []);

  const handleNextPress = useCallback(() => {
    if (activeIndexRef.current < INTRO_STEPS.length - 1) {
      const nextIndex = activeIndexRef.current + 1;
      activeIndexRef.current = nextIndex;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    } else {
      persistOnboardingCompleted();
      navigation.replace('Login');
    }
  }, [navigation, persistOnboardingCompleted]);

  const handleSkipPress = useCallback(() => {
    persistOnboardingCompleted();
    navigation.replace('Login');
  }, [navigation, persistOnboardingCompleted]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const contentOffsetX = e.nativeEvent.contentOffset.x;
      const index = Math.round(contentOffsetX / width);
      if (
        index >= 0 &&
        index < INTRO_STEPS.length &&
        index !== activeIndexRef.current
      ) {
        activeIndexRef.current = index;
        setActiveIndex(index);
      }
    },
    [],
  );

  const onViewableItemsChanged = useRef<
    NonNullable<
      React.ComponentProps<typeof FlatList<IntroStep>>['onViewableItemsChanged']
    >
  >(({ viewableItems }) => {
    if (
      viewableItems.length > 0 &&
      viewableItems[0].index !== undefined &&
      viewableItems[0].index !== null
    ) {
      const nextIndex = viewableItems[0].index;
      if (
        nextIndex >= 0 &&
        nextIndex < INTRO_STEPS.length &&
        nextIndex !== activeIndexRef.current
      ) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  const backgroundColor =
    themeColors.Background ||
    (isDarkMode ? Colors.NeroBlack : Colors.CreamBackground);

  const cardBg = isCyprusSand
    ? withAlpha(Colors.CyprusSandPaper, 0.7) // Sand with lower opacity (frosted glass)
    : themeColors.CardBackground ||
      (isDarkMode
        ? withAlpha(Colors.DarkCardBackground, 0.65)
        : withAlpha(Colors.PureWhite, 0.58));
  const cardBorder = isCyprusSand
    ? withAlpha(Colors.PureWhite, 0.55)
    : themeColors.BorderLight ||
      (isDarkMode
        ? withAlpha(Colors.PureWhite, 0.12)
        : Colors.WarmHeaderBottomBevel);
  const cardTitleColor =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
  const cardSubtitleColor =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);

  const heroAccentColor = isCyprusSand
    ? Colors.CyprusTealLight
    : Colors.AccentYellow;

  const isLastStep = activeIndex === INTRO_STEPS.length - 1;
  const currentStep = INTRO_STEPS[activeIndex];

  const renderStepItem = useCallback(
    ({ item }: { item: IntroStep }) => {
      return (
        <View style={[styles.textSlide, { width }]}>
          <View
            style={[
              styles.textCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                borderTopColor: Colors.PureWhite,
                borderBottomColor: item.accentColor,
              },
            ]}
          >
            <View style={styles.badgeWrapper}>
              <Badge
                variant={item.badgeVariant}
                label={item.badgeLabel}
                size="md"
              />
            </View>

            <Text
              style={[
                styles.title,
                {
                  color: cardTitleColor,
                },
              ]}
            >
              {item.title}
            </Text>

            <Text
              style={[
                styles.subtitle,
                {
                  color: cardSubtitleColor,
                },
              ]}
            >
              {item.subtitle}
            </Text>
          </View>
        </View>
      );
    },
    [cardBg, cardBorder, cardTitleColor, cardSubtitleColor],
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        {...(Platform.OS === 'android'
          ? { backgroundColor: Colors.Transparent, translucent: true }
          : {})}
      />

      {/* ── Signature Artisanal Dynamic Background Canvas ── */}
      <View style={styles.backgroundSvgWrapper} pointerEvents="none">
        <IntroAestheticBackgroundSvg
          isDark={isDarkMode}
          accentColor={heroAccentColor}
          canvasColor={backgroundColor}
          pointerEvents="none"
        />
      </View>

      {/* ── Signature Big Hero Illustration from Top Edge ── */}
      <View
        style={[
          styles.illustrationWrapper,
          {
            top: 0,
            left: 0,
            width: illustrationWidth,
            height: illustrationHeight,
          },
        ]}
        pointerEvents="none"
      >
        <SVGS.IntroHeroIllustration
          width={illustrationWidth}
          height={illustrationHeight}
          isDark={isDarkMode}
          accentColor={heroAccentColor}
          pointerEvents="none"
        />
      </View>

      {/* ── Top Skip Action (Tactile 3D Micro-Pill) ── */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleSkipPress}
        style={[
          styles.skipButton,
          {
            top: Math.max(insets.top, ResponsivePixels.size16),
            backgroundColor: isCyprusSand
              ? themeColors.CardBackground || Colors.CyprusSandPaper
              : isDarkMode
              ? withAlpha(Colors.PureWhite, 0.08)
              : withAlpha(Colors.PureWhite, 0.75),
            borderColor: isCyprusSand
              ? themeColors.BorderLight || Colors.CyprusBorderDarkCard
              : isDarkMode
              ? Colors.CarbonSlate
              : Colors.SkipBtnLightBorder,
            borderBottomColor: isCyprusSand
              ? Colors.IntroSkipBevelSand
              : isDarkMode
              ? Colors.DarkCardBackground
              : Colors.SplashAvatarBevelLight,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Skip intro"
      >
        <Text
          style={[
            styles.skipText,
            {
              color: isCyprusSand
                ? themeColors.PrimaryText || Colors.CyprusInkDark
                : isDarkMode
                ? themeColors.CanvasTextSecondary || Colors.SteelMist
                : Colors.SubtitleGray,
            },
          ]}
        >
          Skip
        </Text>
      </TouchableOpacity>

      {/* ── Interactive Content Area ── */}
      <View
        style={[
          styles.contentContainer,
          {
            paddingBottom: Math.max(insets.bottom, ResponsivePixels.size20),
          },
        ]}
      >
        {/* ── Three-Step Carousel Text Slider ── */}
        <View style={styles.carouselContainer}>
          <FlatList
            ref={flatListRef}
            data={INTRO_STEPS}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled={Platform.OS === 'ios'}
            snapToInterval={width}
            snapToAlignment="center"
            decelerationRate="fast"
            disableIntervalMomentum={true}
            bounces={false}
            showsHorizontalScrollIndicator={false}
            style={styles.flatList}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onScrollToIndexFailed={info => {
              flatListRef.current?.scrollToOffset({
                offset: info.index * width,
                animated: true,
              });
            }}
            onMomentumScrollEnd={handleScrollEnd}
            onScrollEndDrag={handleScrollEnd}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            scrollEventThrottle={16}
            renderItem={renderStepItem}
          />
        </View>

        {/* ── Isolated Bottom Controls (Zero Layout Shift) ── */}
        <IntroBottomControls
          activeIndex={activeIndex}
          isLastStep={isLastStep}
          currentStep={currentStep}
          buttonSize={buttonSize}
          isDarkMode={isDarkMode}
          isCyprusSand={isCyprusSand}
          onNextPress={handleNextPress}
          buttonBackground={themeColors.ButtonBackground}
          buttonText={themeColors.ButtonText}
          borderLight={themeColors.BorderLight}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  backgroundSvgWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  illustrationWrapper: {
    position: 'absolute',
    zIndex: 1,
  },
  skipButton: {
    position: 'absolute',
    right: ResponsivePixels.size20,
    paddingVertical: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size14,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    borderBottomWidth: 2.2,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  skipText: {
    ...Typography.bodyMediumPoppinsSemiBold,
    fontSize: ResponsivePixels.size13,
    letterSpacing: 0.4,
  },
  contentContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  carouselContainer: {
    width: '100%',
    minHeight: ResponsivePixels.size150,
    justifyContent: 'center',
  },
  flatList: {
    width: '100%',
    flexGrow: 0,
  },
  textSlide: {
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size20,
  },
  textCard: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size18,
    paddingVertical: ResponsivePixels.size14,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1.2,
    borderTopColor: Colors.PureWhite,
    borderBottomWidth: 2.8,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  badgeWrapper: {
    marginBottom: ResponsivePixels.size8,
  },
  title: {
    ...Typography.h1RanadeBold,
    fontSize: ResponsivePixels.size27,
    lineHeight: ResponsivePixels.size33,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    ...Typography.bodyMediumPoppinsRegular,
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: ResponsivePixels.size22,
    marginTop: ResponsivePixels.size8,
    paddingHorizontal: ResponsivePixels.size8,
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size18,
    gap: ResponsivePixels.size8,
  },
  indicatorDot: {
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
  },
  indicatorActive: {
    width: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
    elevation: 4,
    borderTopWidth: 0.8,
    borderTopColor: withAlpha(Colors.PureWhite, 0.6),
  },
  buttonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: ResponsivePixels.size84,
  },
  actionButtonTouch: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 8,
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ResponsivePixels.size58,
    paddingLeft: ResponsivePixels.size28,
    paddingRight: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size29,
    borderWidth: 1,
    borderTopWidth: 1.5,
    borderTopColor: withAlpha(Colors.PureWhite, 0.45),
    borderColor: withAlpha(Colors.PureWhite, 0.15),
    borderBottomWidth: 4,
    borderBottomColor: Colors.IntroCtaBottomDarkBevel,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 10,
  },
  getStartedText: {
    ...Typography.bodyLargePoppinsSemiBold,
    color: Colors.PureWhite,
    letterSpacing: 0.5,
    marginRight: ResponsivePixels.size14,
  },
  arrowCircle: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderTopColor: withAlpha(Colors.PureWhite, 0.5),
    borderColor: Colors.Transparent,
    borderBottomWidth: 2,
    borderBottomColor: withAlpha(Colors.PureBlack, 0.2),
  },
});

export default Intro;
