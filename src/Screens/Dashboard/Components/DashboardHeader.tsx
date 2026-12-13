import React from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';

import { Colors } from '../../../Assets/StyleUtilities/Colors';
import { ProfileAvatar, useProfilePhoto } from '../../../Common/ProfileAvatar';
import { useProfileCoinAnchor } from '../../../Common/useProfileCoinAnchor';
import { RegiusLogo } from '../../../Common/RegiusLogo';
import { CustomAnimation } from '../../../Common/CustomAnimation';
import HolographAnimation from '../../../Assets/JsonAnimations/Holograph.json';
import { SettingsButton } from '../../../Common/SettingsButton';
import HeaderPatternSvg from './HeaderPatternSvg';
import { useTheme } from '../../../Theme/ThemeContext';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

export const HEADER_HEIGHT = ResponsivePixels.size54;

export interface DashboardHeaderProps {
  isScrolled: boolean;
  insetsTop: number;
  screenWidth: number;
  assistantName: string;
  headerBgColor: Animated.AnimatedInterpolation<string>;
  headerRadius: Animated.AnimatedInterpolation<number>;
  headerShadowOpacity: Animated.AnimatedInterpolation<number>;
  headerElevation: Animated.AnimatedInterpolation<number>;
  headerPaddingBottom: Animated.AnimatedInterpolation<number>;
  headerPatternOpacity: Animated.AnimatedInterpolation<number>;
  onOpenVoiceAssistant: () => void;
  onPressSettings: () => void;
  onPressProfile?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = React.memo(
  ({
    isScrolled,
    insetsTop,
    screenWidth,
    assistantName,
    headerBgColor,
    headerRadius,
    headerShadowOpacity,
    headerElevation,
    headerPaddingBottom,
    headerPatternOpacity,
    onOpenVoiceAssistant,
    onPressSettings,
    onPressProfile,
  }) => {
    const { isDarkMode } = useTheme();
    const profilePhotoUri = useProfilePhoto();
    const { anchorRef: profileAnchorRef, pulseScale: profilePulseScale } =
      useProfileCoinAnchor('dashboard-header-profile', true);
    return (
      <Animated.View
        style={[
          styles.headerContainer,
          {
            paddingTop: insetsTop,
            paddingBottom: headerPaddingBottom,
            backgroundColor: headerBgColor,
            borderBottomLeftRadius: headerRadius,
            borderBottomRightRadius: headerRadius,
            shadowOpacity: headerShadowOpacity,
            elevation: headerElevation,
          },
        ]}
      >
        {/* Background Theme SVG Designs for Scrolled State */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: headerPatternOpacity,
              borderBottomLeftRadius: headerRadius,
              borderBottomRightRadius: headerRadius,
              overflow: 'hidden',
            },
          ]}
        >
          <HeaderPatternSvg width={screenWidth} insetsTop={insetsTop} />
        </Animated.View>

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <RegiusLogo
              size="xl"
              variant={isScrolled || isDarkMode ? 'light' : 'default'}
            />
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onOpenVoiceAssistant}
              style={styles.voiceHeaderBtn}
              accessibilityRole="button"
              accessibilityLabel={`Open ${assistantName} Voice Assistant`}
              hitSlop={{ top: ResponsivePixels.size10, bottom: ResponsivePixels.size10, left: ResponsivePixels.size10, right: ResponsivePixels.size10 }}
            >
              <View pointerEvents="none">
                <CustomAnimation
                  animationFile={HolographAnimation}
                  size={ResponsivePixels.size56}
                  animationStyle={styles.voiceHeaderAnimation}
                  autoPlay
                  loop
                  resizeMode="contain"
                  pointerEvents="none"
                />
              </View>
            </TouchableOpacity>

            <SettingsButton isScrolled={isScrolled} onPress={onPressSettings} />

            <Animated.View
              style={{ transform: [{ scale: profilePulseScale }] }}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onPressProfile ?? onPressSettings}
                style={[
                  styles.avatarRing,
                  isScrolled && styles.avatarRingScrolled,
                ]}
                accessibilityRole="button"
                accessibilityLabel="User Profile"
              >
                <View ref={profileAnchorRef} collapsable={false}>
                  <ProfileAvatar
                    photoUri={profilePhotoUri}
                    size={ResponsivePixels.size36}
                    style={styles.avatar}
                  />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    shadowColor: Colors.DeepVioletShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 7,
  },
  header: {
    height: HEADER_HEIGHT,
    paddingHorizontal: ResponsivePixels.size20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  voiceHeaderBtn: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceHeaderAnimation: {
    width: ResponsivePixels.size56,
    height: ResponsivePixels.size56,
  },
  avatarRing: {
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 2,
    borderColor: Colors.RingBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.PureWhite,
  },
  avatarRingScrolled: {
    borderColor: Colors.RingBorder,
    borderWidth: 2,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
    backgroundColor: Colors.PureWhite,
  },
  avatar: {
    position: 'absolute',
    bottom: 0,
  },
});

export default DashboardHeader;
