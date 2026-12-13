import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart3 } from 'lucide-react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { ProgressTrendBucket } from '../../../Utils/habitInsights';

interface InsightsTrendChartCardProps {
  buckets: ProgressTrendBucket[];
  granularity: 'day' | 'week' | 'month';
}

const CHART_HEIGHT = 128;

export const InsightsTrendChartCard: React.FC<InsightsTrendChartCardProps> = ({
  buckets,
  granularity,
}) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  const defaultBucketId = useMemo(() => {
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (buckets[i].ratePercent !== null) return buckets[i].id;
    }
    return buckets.length > 0 ? buckets[buckets.length - 1].id : null;
  }, [buckets]);

  const [selectedId, setSelectedId] = useState<string | null>(defaultBucketId);

  useEffect(() => {
    if (!selectedId || !buckets.some(b => b.id === selectedId)) {
      setSelectedId(defaultBucketId);
    }
  }, [buckets, defaultBucketId, selectedId]);

  const selectedBucket = useMemo(
    () => buckets.find(b => b.id === selectedId) || null,
    [buckets, selectedId],
  );

  const granularityLabel =
    granularity === 'day'
      ? 'Daily'
      : granularity === 'week'
      ? 'Weekly'
      : 'Monthly';

  const accessibleSummary = useMemo(() => {
    const active = buckets.filter(b => b.ratePercent !== null);
    if (active.length === 0) {
      return `${granularityLabel} completion trend: no eligible scheduled data in this period.`;
    }
    const latest = active[active.length - 1];
    return `${granularityLabel} completion trend across ${buckets.length} periods. Latest period (${latest.rangeLabel}): ${latest.ratePercent}% (${latest.completed} of ${latest.eligible}).`;
  }, [buckets, granularityLabel]);

  const gridStroke = isDarkMode
    ? withAlpha(Colors.PureWhite, 0.12)
    : withAlpha(Colors.RegiusInk, 0.12);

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
          <BarChart3
            size={ResponsivePixels.size16}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>
            Progress Trend
          </Text>
        </View>
        <Badge label={`${granularityLabel} · 0–100%`} variant="purple" size="sm" />
      </View>

      {selectedBucket && (
        <View
          style={[
            styles.readoutBar,
            {
              backgroundColor: isDarkMode
                ? withAlpha(Colors.PureWhite, 0.04)
                : Colors.CreamSurfaceAlt,
              borderColor: borderLight,
            },
          ]}
        >
          <View style={styles.readoutLeft}>
            <Text style={[styles.readoutRange, { color: textPrimary }]}>
              {selectedBucket.rangeLabel}
            </Text>
            <Text style={[styles.readoutSub, { color: textSecondary }]}>
              {selectedBucket.eligible > 0
                ? `${selectedBucket.completed} of ${selectedBucket.eligible} scheduled`
                : 'No eligible scheduled occurrences'}
              {selectedBucket.isPartial ? ' · Partial period' : ''}
            </Text>
          </View>
          <Text style={styles.readoutRate}>
            {selectedBucket.ratePercent !== null
              ? `${selectedBucket.ratePercent}%`
              : '—'}
          </Text>
        </View>
      )}

      {buckets.length === 0 ? (
        <Text style={[styles.emptyText, { color: textSecondary }]}>
          No trend data available for this selection.
        </Text>
      ) : (
        <View
          style={styles.chartWrap}
          accessible
          accessibilityLabel={accessibleSummary}
        >
          {/* Y-Axis Labels */}
          <View style={styles.yAxis}>
            <Text style={[styles.yLabel, { color: textSecondary }]}>100%</Text>
            <Text style={[styles.yLabel, { color: textSecondary }]}>50%</Text>
            <Text style={[styles.yLabel, { color: textSecondary }]}>0%</Text>
          </View>

          {/* Chart Canvas + Interactive Bars */}
          <View style={styles.plotArea}>
            <View style={styles.gridOverlay} pointerEvents="none">
              <Svg width="100%" height={CHART_HEIGHT}>
                <Line
                  x1="0"
                  y1={1}
                  x2="100%"
                  y2={1}
                  stroke={gridStroke}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <Line
                  x1="0"
                  y1={CHART_HEIGHT / 2}
                  x2="100%"
                  y2={CHART_HEIGHT / 2}
                  stroke={gridStroke}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <Line
                  x1="0"
                  y1={CHART_HEIGHT - 1}
                  x2="100%"
                  y2={CHART_HEIGHT - 1}
                  stroke={gridStroke}
                  strokeWidth={1}
                />
                {selectedBucket && selectedBucket.ratePercent !== null && (
                  <Rect
                    x="0"
                    y={
                      CHART_HEIGHT -
                      Math.max(
                        4,
                        (selectedBucket.ratePercent / 100) * CHART_HEIGHT,
                      )
                    }
                    width="100%"
                    height={1}
                    fill={withAlpha(Colors.LavenderPurple, 0.28)}
                  />
                )}
              </Svg>
            </View>

            <View style={styles.barsRow}>
              {buckets.map(bucket => {
                const isSelected = bucket.id === selectedBucket?.id;
                const hasData = bucket.ratePercent !== null;
                const barHeight = hasData
                  ? Math.max(
                      ResponsivePixels.size6,
                      Math.round(((bucket.ratePercent || 0) / 100) * CHART_HEIGHT),
                    )
                  : ResponsivePixels.size14;

                return (
                  <TouchableOpacity
                    key={bucket.id}
                    activeOpacity={0.8}
                    onPress={() => setSelectedId(bucket.id)}
                    style={styles.barColumn}
                    accessibilityRole="button"
                    accessibilityLabel={`${bucket.rangeLabel}: ${
                      hasData
                        ? `${bucket.ratePercent} percent, ${bucket.completed} of ${bucket.eligible}`
                        : 'no eligible data'
                    }`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View style={styles.barTrack}>
                      {hasData ? (
                        <View
                          style={[
                            styles.barFill,
                            {
                              height: barHeight,
                              backgroundColor: isSelected
                                ? Colors.LavenderPurple
                                : bucket.isPartial
                                ? withAlpha(Colors.LavenderPurple, 0.55)
                                : withAlpha(Colors.LavenderPurple, 0.78),
                              borderColor: isSelected
                                ? Colors.AccentYellow
                                : 'transparent',
                              borderWidth: isSelected ? 1.5 : 0,
                              borderStyle: bucket.isPartial ? 'dashed' : 'solid',
                            },
                          ]}
                        />
                      ) : (
                        <View
                          style={[
                            styles.barGap,
                            {
                              height: barHeight,
                              borderColor: isDarkMode
                                ? withAlpha(Colors.PureWhite, 0.22)
                                : withAlpha(Colors.RegiusInk, 0.2),
                            },
                          ]}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.xAxisRow}>
              {buckets.map((bucket, idx) => {
                const showLabel =
                  buckets.length <= 8 ||
                  idx === 0 ||
                  idx === buckets.length - 1 ||
                  idx % Math.ceil(buckets.length / 4) === 0;
                return (
                  <View key={`xl-${bucket.id}`} style={styles.xLabelSlot}>
                    {showLabel && (
                      <Text
                        style={[
                          styles.xLabel,
                          {
                            color:
                              bucket.id === selectedBucket?.id
                                ? Colors.LavenderPurple
                                : textSecondary,
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {bucket.label}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}

      <Text style={[styles.summaryCaption, { color: textSecondary }]}>
        {accessibleSummary}
      </Text>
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
  readoutBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size10,
    gap: ResponsivePixels.size8,
  },
  readoutLeft: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  readoutRange: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  readoutSub: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  readoutRate: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size20,
    color: Colors.LavenderPurple,
  },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ResponsivePixels.size8,
  },
  yAxis: {
    height: CHART_HEIGHT,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: ResponsivePixels.size1,
  },
  yLabel: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10,
  },
  plotArea: {
    flex: 1,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: CHART_HEIGHT,
  },
  barsRow: {
    height: CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: ResponsivePixels.size4,
    paddingHorizontal: ResponsivePixels.size2,
  },
  barColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '78%',
    minWidth: ResponsivePixels.size6,
    maxWidth: ResponsivePixels.size28,
    borderTopLeftRadius: ResponsivePixels.size6,
    borderTopRightRadius: ResponsivePixels.size6,
    borderBottomLeftRadius: ResponsivePixels.size2,
    borderBottomRightRadius: ResponsivePixels.size2,
  },
  barGap: {
    width: '64%',
    minWidth: ResponsivePixels.size5,
    maxWidth: ResponsivePixels.size22,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: ResponsivePixels.size4,
  },
  xAxisRow: {
    flexDirection: 'row',
    marginTop: ResponsivePixels.size6,
  },
  xLabelSlot: {
    flex: 1,
    alignItems: 'center',
  },
  xLabel: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size9_5,
  },
  summaryCaption: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size16,
  },
  emptyText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
  },
});
