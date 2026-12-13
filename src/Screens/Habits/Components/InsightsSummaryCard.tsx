import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { Fonts } from '../../../Theme/fonts';
import { HabitInsightsReport } from '../../../Utils/habitInsights';

interface InsightsSummaryCardProps {
  report: HabitInsightsReport;
}

const SummaryBgSvg: React.FC = React.memo(() => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 180"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <Defs>
        <LinearGradient id="insightsHeroBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={Colors.BentoStopSlate} stopOpacity={0.95} />
          <Stop offset="60%" stopColor={Colors.NeroBlack} stopOpacity={0.98} />
          <Stop offset="100%" stopColor={Colors.BentoStopDeep} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#insightsHeroBg)" />
      <Circle
        cx={315}
        cy={32}
        r={46}
        stroke={withAlpha(Colors.PureWhite, 0.06)}
        strokeWidth={1}
        fill="none"
      />
    </Svg>
  </View>
));

export const InsightsSummaryCard: React.FC<InsightsSummaryCardProps> = ({
  report,
}) => {
  const { isDarkMode } = useAppTheme();

  const renderComparisonBadge = () => {
    if (!report.comparison) return null;
    const { deltaPercentagePoints, label } = report.comparison;
    const variant =
      deltaPercentagePoints > 0
        ? 'green'
        : deltaPercentagePoints < 0
        ? 'orange'
        : 'neutral';
    const IconComp =
      deltaPercentagePoints > 0
        ? TrendingUp
        : deltaPercentagePoints < 0
        ? TrendingDown
        : Minus;
    const iconColor =
      deltaPercentagePoints > 0
        ? Colors.GreenGracious
        : deltaPercentagePoints < 0
        ? Colors.EventTextAccent
        : Colors.SteelMist;

    return (
      <Badge
        label={label}
        variant={variant}
        size="sm"
        icon={
          <IconComp
            size={ResponsivePixels.size11}
            color={iconColor}
            strokeWidth={2.4}
          />
        }
      />
    );
  };

  const hasRate = report.ratePercent !== null;

  return (
    <View style={styles.cardShadowWrapper}>
      <View
        style={[
          styles.card,
          isDarkMode && { borderColor: withAlpha(Colors.PureWhite, 0.22) },
        ]}
      >
        <SummaryBgSvg />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Badge
              label={report.scopeLabel}
              variant="purple"
              size="sm"
              icon={
                <CheckCircle2
                  size={ResponsivePixels.size11}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.4}
                />
              }
            />
            {renderComparisonBadge()}
          </View>

          {hasRate ? (
            <View style={styles.metricRow}>
              <Text
                style={styles.rateText}
                accessibilityLabel={`Completion rate ${report.ratePercent} percent, ${report.completedScheduled} of ${report.eligibleScheduled} scheduled check-ins`}
              >
                {report.ratePercent}%
              </Text>
              <View style={styles.metricDetails}>
                <Text style={styles.countsPrimary}>
                  {report.completedScheduled} of {report.eligibleScheduled}{' '}
                  scheduled check-ins
                </Text>
                <Text style={styles.rangeSubtext}>{report.formattedRange}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyMetricBlock}>
              <Text style={styles.emptyTitle}>
                {report.coverageStatus === 'unavailable'
                  ? 'Schedule coverage unavailable'
                  : 'No scheduled check-ins in this period'}
              </Text>
              <Text style={styles.rangeSubtext}>
                {report.confirmedUnknownCheckIns > 0
                  ? `${report.confirmedUnknownCheckIns} confirmed check-in${
                      report.confirmedUnknownCheckIns === 1 ? '' : 's'
                    } recorded · ${report.formattedRange}`
                  : report.formattedRange}
              </Text>
            </View>
          )}

          {hasRate && (
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.max(report.ratePercent || 0, 3)}%` },
                ]}
              />
            </View>
          )}

          {(report.pendingTodayCount > 0 ||
            report.offScheduleCheckIns > 0 ||
            report.coverageNote) && (
            <View style={styles.metaFooter}>
              {report.pendingTodayCount > 0 && (
                <View style={styles.metaPill}>
                  <Clock
                    size={ResponsivePixels.size12}
                    color={Colors.AccentYellow}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.metaText}>
                    {report.pendingTodayCount} pending today (excluded until day
                    ends)
                  </Text>
                </View>
              )}
              {report.offScheduleCheckIns > 0 && (
                <View style={styles.metaPill}>
                  <CheckCircle2
                    size={ResponsivePixels.size12}
                    color={Colors.GreenGracious}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.metaText}>
                    {report.offScheduleCheckIns} off-schedule check-in
                    {report.offScheduleCheckIns === 1 ? '' : 's'} preserved in
                    history
                  </Text>
                </View>
              )}
              {report.coverageNote && (
                <View style={styles.metaPill}>
                  <AlertCircle
                    size={ResponsivePixels.size12}
                    color={Colors.CoolSilverSubtitle}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.metaText}>{report.coverageNote}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardShadowWrapper: {
    borderRadius: ResponsivePixels.size24,
    backgroundColor: Colors.NeroBlack,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 18,
      },
      android: {
        elevation: 9,
      },
    }),
  },
  card: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: ResponsivePixels.size4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    backgroundColor: Colors.NeroBlack,
    overflow: 'hidden',
  },
  content: {
    padding: ResponsivePixels.size18,
    gap: ResponsivePixels.size14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size8,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size14,
  },
  rateText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size38,
    lineHeight: ResponsivePixels.size44,
    color: Colors.PureWhite,
  },
  metricDetails: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  countsPrimary: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    color: Colors.PureWhite,
  },
  rangeSubtext: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    color: Colors.CoolSilverSubtitle,
  },
  emptyMetricBlock: {
    gap: ResponsivePixels.size4,
    paddingVertical: ResponsivePixels.size6,
  },
  emptyTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size15,
    color: Colors.PureWhite,
  },
  progressTrack: {
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
    backgroundColor: withAlpha(Colors.PureWhite, 0.14),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size4,
    backgroundColor: Colors.AccentYellow,
  },
  metaFooter: {
    gap: ResponsivePixels.size6,
    paddingTop: ResponsivePixels.size2,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ResponsivePixels.size6,
  },
  metaText: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size16,
    color: Colors.CoolSilverSubtitle,
  },
});
