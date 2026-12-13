import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart3 } from 'lucide-react-native';
import Svg, { Line } from 'react-native-svg';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { ModuleTrendBucket } from '../../../Utils/regiusInsights';

interface ModuleTrendChartCardProps {
  title: string;
  buckets: ModuleTrendBucket[];
  granularity: 'day' | 'week' | 'month';
  unitLabel: string;
}

const CHART_HEIGHT = 116;

export const ModuleTrendChartCard: React.FC<ModuleTrendChartCardProps> = ({
  title,
  buckets,
  granularity,
  unitLabel,
}) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  const defaultId = useMemo(() => {
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (buckets[i].cohortTotal > 0 || buckets[i].count > 0) {
        return buckets[i].id;
      }
    }
    return buckets.length > 0 ? buckets[buckets.length - 1].id : null;
  }, [buckets]);

  const [selectedId, setSelectedId] = useState<string | null>(defaultId);

  useEffect(() => {
    if (!selectedId || !buckets.some(b => b.id === selectedId)) {
      setSelectedId(defaultId);
    }
  }, [buckets, defaultId, selectedId]);

  const selectedBucket = useMemo(
    () => buckets.find(b => b.id === selectedId) || null,
    [buckets, selectedId],
  );

  const maxCount = useMemo(
    () => Math.max(1, ...buckets.map(b => Math.max(b.count, b.cohortTotal))),
    [buckets],
  );

  const granularityLabel =
    granularity === 'day'
      ? 'Daily'
      : granularity === 'week'
      ? 'Weekly'
      : 'Monthly';

  const summaryText = useMemo(() => {
    const totalDone = buckets.reduce((s, b) => s + b.count, 0);
    const totalCohort = buckets.reduce((s, b) => s + b.cohortTotal, 0);
    if (totalCohort === 0 && totalDone === 0) {
      return `${granularityLabel} ${title.toLowerCase()}: no ${unitLabel} recorded in this period.`;
    }
    return `${granularityLabel} ${title.toLowerCase()}: ${totalDone} completed out of ${totalCohort} ${unitLabel} in this period.`;
  }, [buckets, granularityLabel, title, unitLabel]);

  const gridStroke = isDarkMode
    ? withAlpha(Colors.PureWhite, 0.12)
    : withAlpha(Colors.RegiusInk, 0.12);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: cardBg, borderColor: borderLight },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <BarChart3
            size={ResponsivePixels.size16}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>{title}</Text>
        </View>
        <Badge label={granularityLabel} variant="purple" size="sm" />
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
              {selectedBucket.cohortTotal > 0
                ? `${selectedBucket.count} of ${selectedBucket.cohortTotal} ${unitLabel}`
                : `No ${unitLabel} in bucket`}
            </Text>
          </View>
          <Text style={styles.readoutRate}>
            {selectedBucket.ratePercent !== null
              ? `${selectedBucket.ratePercent}%`
              : '—'}
          </Text>
        </View>
      )}

      {buckets.length > 0 && (
        <View
          style={styles.chartWrap}
          accessible
          accessibilityLabel={summaryText}
        >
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
              </Svg>
            </View>

            <View style={styles.barsRow}>
              {buckets.map(bucket => {
                const isSelected = bucket.id === selectedBucket?.id;
                const hasData = bucket.cohortTotal > 0;
                const height = hasData
                  ? Math.max(
                      ResponsivePixels.size6,
                      Math.round(
                        ((bucket.ratePercent ?? 0) / 100) * CHART_HEIGHT,
                      ),
                    )
                  : bucket.count > 0
                  ? Math.max(
                      ResponsivePixels.size6,
                      Math.round((bucket.count / maxCount) * CHART_HEIGHT),
                    )
                  : ResponsivePixels.size12;

                return (
                  <TouchableOpacity
                    key={bucket.id}
                    activeOpacity={0.8}
                    onPress={() => setSelectedId(bucket.id)}
                    style={styles.barColumn}
                    accessibilityRole="button"
                    accessibilityLabel={`${bucket.rangeLabel}: ${bucket.count} of ${bucket.cohortTotal}`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View style={styles.barTrack}>
                      {hasData || bucket.count > 0 ? (
                        <View
                          style={[
                            styles.barFill,
                            {
                              height,
                              backgroundColor: isSelected
                                ? Colors.LavenderPurple
                                : withAlpha(Colors.LavenderPurple, 0.72),
                              borderColor: isSelected
                                ? Colors.AccentYellow
                                : 'transparent',
                              borderWidth: isSelected ? 1.5 : 0,
                            },
                          ]}
                        />
                      ) : (
                        <View
                          style={[
                            styles.barGap,
                            {
                              height,
                              borderColor: isDarkMode
                                ? withAlpha(Colors.PureWhite, 0.2)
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
        {summaryText}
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
    width: '76%',
    minWidth: ResponsivePixels.size6,
    maxWidth: ResponsivePixels.size28,
    borderTopLeftRadius: ResponsivePixels.size6,
    borderTopRightRadius: ResponsivePixels.size6,
    borderBottomLeftRadius: ResponsivePixels.size2,
    borderBottomRightRadius: ResponsivePixels.size2,
  },
  barGap: {
    width: '62%',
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
});
