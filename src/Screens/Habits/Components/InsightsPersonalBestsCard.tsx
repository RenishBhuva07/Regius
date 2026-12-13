import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Flame, Trophy } from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { PersonalBestsSummary } from '../../../Utils/habitInsights';

interface InsightsPersonalBestsCardProps {
  personalBests: PersonalBestsSummary;
  isSingleHabit: boolean;
}

export const InsightsPersonalBestsCard: React.FC<
  InsightsPersonalBestsCardProps
> = ({ personalBests, isSingleHabit }) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderColor: borderLight,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Trophy
            size={ResponsivePixels.size16}
            color={Colors.AccentAmber}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>
            Personal Bests
          </Text>
        </View>
        <Badge label={personalBests.scopeLabel} variant="yellow" size="sm" />
      </View>

      {isSingleHabit ? (
        <View style={styles.singleGrid}>
          <View
            style={[
              styles.statTile,
              {
                backgroundColor: isDarkMode
                  ? withAlpha(Colors.PureWhite, 0.04)
                  : Colors.CreamSurfaceAlt,
                borderColor: borderLight,
              },
            ]}
          >
            <View style={styles.statTileHead}>
              <Flame
                size={ResponsivePixels.size14}
                color={Colors.EventTextAccent}
                fill={Colors.AccentAmber}
                strokeWidth={2}
              />
              <Text style={[styles.statLabel, { color: textSecondary }]}>
                Current streak
              </Text>
            </View>
            <Text style={[styles.statValue, { color: textPrimary }]}>
              {personalBests.singleHabitCurrentStreak ?? 0}{' '}
              <Text style={[styles.statUnit, { color: textSecondary }]}>
                {(personalBests.singleHabitCurrentStreak ?? 0) === 1
                  ? 'day'
                  : 'days'}
              </Text>
            </Text>
          </View>

          <View
            style={[
              styles.statTile,
              {
                backgroundColor: isDarkMode
                  ? withAlpha(Colors.PureWhite, 0.04)
                  : Colors.CreamSurfaceAlt,
                borderColor: borderLight,
              },
            ]}
          >
            <View style={styles.statTileHead}>
              <Trophy
                size={ResponsivePixels.size14}
                color={Colors.BadgeYellowText}
                strokeWidth={2.2}
              />
              <Text style={[styles.statLabel, { color: textSecondary }]}>
                Best recorded streak
              </Text>
            </View>
            <Text style={[styles.statValue, { color: textPrimary }]}>
              {personalBests.singleHabitBestStreak ?? 0}{' '}
              <Text style={[styles.statUnit, { color: textSecondary }]}>
                {(personalBests.singleHabitBestStreak ?? 0) === 1
                  ? 'day'
                  : 'days'}
              </Text>
            </Text>
          </View>
        </View>
      ) : (
        <>
          {personalBests.hasSufficientEvidence && personalBests.bestHabit ? (
            <View
              style={[
                styles.winnerBanner,
                {
                  backgroundColor: isDarkMode
                    ? withAlpha(Colors.AccentAmber, 0.14)
                    : Colors.WorkLightBg,
                  borderColor: withAlpha(Colors.AccentAmber, 0.45),
                },
              ]}
            >
              <View style={styles.winnerLeft}>
                <Text style={[styles.winnerKicker, { color: textSecondary }]}>
                  {personalBests.tiedBestHabitTitles.length > 1
                    ? 'Tied Best Recorded Streak'
                    : 'Best Recorded Streak'}
                </Text>
                <Text style={[styles.winnerTitle, { color: textPrimary }]}>
                  {personalBests.tiedBestHabitTitles.length > 1
                    ? personalBests.tiedBestHabitTitles.join(' · ')
                    : personalBests.bestHabit.title}
                </Text>
              </View>
              <Badge
                label={`${personalBests.bestHabit.bestRecordedStreak}d`}
                variant="orange"
                size="md"
                icon={
                  <Flame
                    size={ResponsivePixels.size12}
                    color={Colors.EventTextAccent}
                    fill={Colors.AccentAmber}
                  />
                }
              />
            </View>
          ) : (
            <Text style={[styles.emptyHint, { color: textSecondary }]}>
              Complete scheduled check-ins to establish a personal best.
            </Text>
          )}

          {personalBests.perHabitRecords.length > 0 && (
            <View style={styles.recordsList}>
              {personalBests.perHabitRecords.map(rec => (
                <View
                  key={rec.habitId}
                  style={[styles.recordRow, { borderColor: borderLight }]}
                >
                  <View style={styles.recordLeft}>
                    <View
                      style={[
                        styles.habitDot,
                        { backgroundColor: rec.accentColor },
                      ]}
                    />
                    <Text
                      style={[styles.recordTitle, { color: textPrimary }]}
                      numberOfLines={1}
                    >
                      {rec.title}
                    </Text>
                  </View>
                  <View style={styles.recordMetrics}>
                    <Text style={[styles.recordMeta, { color: textSecondary }]}>
                      Current {rec.currentStreak}d
                    </Text>
                    <Text style={[styles.recordBest, { color: textPrimary }]}>
                      Best {rec.bestRecordedStreak}d
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1,
    padding: ResponsivePixels.size16,
    gap: ResponsivePixels.size12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  title: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size15,
  },
  singleGrid: {
    flexDirection: 'row',
    gap: ResponsivePixels.size10,
  },
  statTile: {
    flex: 1,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size6,
  },
  statTileHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
  },
  statLabel: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
    flex: 1,
  },
  statValue: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size22,
  },
  statUnit: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
  },
  winnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size10,
  },
  winnerLeft: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  winnerKicker: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
  },
  winnerTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
  emptyHint: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
  },
  recordsList: {
    gap: ResponsivePixels.size8,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: ResponsivePixels.size8,
    borderTopWidth: 1,
    gap: ResponsivePixels.size8,
  },
  recordLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  habitDot: {
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
  },
  recordTitle: {
    flex: 1,
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12_5,
  },
  recordMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  recordMeta: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
  },
  recordBest: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
  },
});
