import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { CheckCircle2, Lock, Trophy, Check } from 'lucide-react-native';

import { Fonts } from '../../../Theme/fonts';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { ThemeOption, isLightColor } from '../../../Theme/ThemeContext';
import { MilestoneTier } from '../../../Context/MilestoneContext';
import { formatCoins } from '../../../Services/Milestone/MilestoneService';

export interface ThemeActionBarProps {
  browsedTheme: ThemeOption;
  isApplied: boolean;
  isUnlocked: boolean;
  isApplying: boolean;
  applyError: string | null;
  reqTier?: MilestoneTier;
  totalCoins: number;
  cardBg: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  buttonBg: string;
  buttonText: string;
  accentColor: string;
  onApply: () => void;
  onViewMilestone: () => void;
}

export const ThemeActionBar: React.FC<ThemeActionBarProps> = React.memo(
  ({
    browsedTheme,
    isApplied,
    isUnlocked,
    isApplying,
    applyError,
    reqTier,
    totalCoins,
    cardBg,
    borderLight,
    textPrimary,
    textSecondary,
    buttonBg,
    buttonText,
    accentColor,
    onApply,
    onViewMilestone,
  }) => {
    const reqCoins = reqTier?.minCoins ?? 0;
    const coinsNeeded = Math.max(0, reqCoins - totalCoins);

    return (
      <View style={styles.wrapper}>
        <View
          style={[
            styles.actionContainer,
            {
              backgroundColor: cardBg,
              borderColor: borderLight,
            },
          ]}
        >
          {isApplied ? (
            <View
              style={styles.appliedStateRow}
              accessibilityRole="text"
              accessibilityLabel={`${browsedTheme.name} is currently applied`}
            >
              <CheckCircle2
                size={ResponsivePixels.size18}
                color={Colors.LuminousGreen}
                strokeWidth={2.4}
              />
              <Text style={[styles.appliedText, { color: textPrimary }]}>
                Applied
              </Text>
              <Text
                style={[styles.appliedSubtext, { color: textSecondary }]}
                numberOfLines={1}
              >
                Current app theme
              </Text>
            </View>
          ) : isUnlocked ? (
            <View style={styles.availableRow}>
              <View style={styles.availableInfo}>
                <Text
                  style={[styles.actionTitle, { color: textPrimary }]}
                  numberOfLines={1}
                >
                  {browsedTheme.name}
                </Text>
                <Text
                  style={[styles.actionSubtitle, { color: textSecondary }]}
                  numberOfLines={1}
                >
                  Ready to apply
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isApplying}
                onPress={onApply}
                style={[
                  styles.applyButton,
                  {
                    backgroundColor: buttonBg,
                    opacity: isApplying ? 0.7 : 1,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Apply ${browsedTheme.name} theme`}
              >
                {isApplying ? (
                  <ActivityIndicator size="small" color={buttonText} />
                ) : (
                  <Check
                    size={ResponsivePixels.size15}
                    color={buttonText}
                    strokeWidth={2.5}
                  />
                )}
                <Text style={[styles.applyButtonText, { color: buttonText }]}>
                  {isApplying ? 'Applying...' : 'Apply theme'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.lockedRow}>
              <View style={styles.lockedInfo}>
                <View style={styles.lockedTitleRow}>
                  <Lock
                    size={ResponsivePixels.size14}
                    color={accentColor}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[styles.actionTitle, { color: textPrimary }]}
                    numberOfLines={1}
                  >
                    Unlocks at Level {browsedTheme.requiredTierLevel}
                    {reqTier?.title ? ` • ${reqTier.title}` : ''}
                  </Text>
                </View>
                <Text
                  style={[styles.actionSubtitle, { color: textSecondary }]}
                  numberOfLines={1}
                >
                  {reqCoins > 0
                    ? coinsNeeded > 0
                      ? `${formatCoins(totalCoins)} / ${formatCoins(reqCoins)}`
                      : `${formatCoins(reqCoins)} required`
                    : 'Milestone reward theme'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onViewMilestone}
                style={[
                  styles.milestoneButton,
                  {
                    backgroundColor: withAlpha(accentColor, 0.14),
                    borderColor: withAlpha(accentColor, 0.4),
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`View milestone for ${browsedTheme.name}`}
              >
                <Trophy
                  size={ResponsivePixels.size14}
                  color={
                    isLightColor(cardBg)
                      ? Colors.MidnightCharcoal
                      : accentColor
                  }
                  strokeWidth={2.3}
                />
                <Text
                  style={[
                    styles.milestoneButtonText,
                    {
                      color: isLightColor(cardBg)
                        ? Colors.MidnightCharcoal
                        : accentColor,
                    },
                  ]}
                >
                  View milestone
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {applyError ? (
          <Text
            style={styles.errorText}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            {applyError}
          </Text>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: ResponsivePixels.size12,
    marginBottom: ResponsivePixels.size16,
  },
  actionContainer: {
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size12,
  },
  appliedStateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  appliedText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
  appliedSubtext: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    marginLeft: 'auto',
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size10,
  },
  availableInfo: {
    flex: 1,
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size10,
  },
  lockedInfo: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  lockedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  actionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    flexShrink: 1,
  },
  actionSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size16,
    paddingVertical: ResponsivePixels.size10,
    borderRadius: ResponsivePixels.size28,
  },
  applyButtonText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  milestoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size9,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1,
  },
  milestoneButtonText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
  },
  errorText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.MoltenRust,
    marginTop: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size4,
  },
});

export default ThemeActionBar;
