import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { History } from 'lucide-react-native';

import { Colors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { HabitHistoryEntry } from '../../../Utils/habitInsights';

interface InsightsHistoryCardProps {
  history: HabitHistoryEntry[];
}

const PAGE_SIZE = 20;

const STATUS_BADGE: Record<
  HabitHistoryEntry['status'],
  { label: string; variant: 'green' | 'red' | 'yellow' | 'neutral' }
> = {
  completed: { label: 'Completed', variant: 'green' },
  missed: { label: 'Missed', variant: 'red' },
  pending: { label: 'Pending today', variant: 'yellow' },
  off_schedule_completed: { label: 'Off-schedule', variant: 'green' },
  confirmed_unknown_schedule: { label: 'Confirmed', variant: 'green' },
};

export const InsightsHistoryCard: React.FC<InsightsHistoryCardProps> = ({
  history,
}) => {
  const { cardBg, textPrimary, textSecondary, borderLight } = useAppTheme();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [history.length]);

  const visibleItems = history.slice(0, visibleCount);
  const remaining = history.length - visibleItems.length;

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
          <History
            size={ResponsivePixels.size16}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>History</Text>
        </View>
        <Badge label={`${history.length} entries`} variant="neutral" size="sm" />
      </View>

      {visibleItems.length === 0 ? (
        <Text style={[styles.emptyText, { color: textSecondary }]}>
          No check-ins or missed scheduled dates recorded in this period.
        </Text>
      ) : (
        <View style={styles.list}>
          {visibleItems.map(item => {
            const meta = STATUS_BADGE[item.status];
            return (
              <View
                key={item.id}
                style={[styles.row, { borderColor: borderLight }]}
              >
                <View style={styles.rowLeft}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: item.accentColor },
                    ]}
                  />
                  <View style={styles.rowTextWrap}>
                    <Text
                      style={[styles.habitTitle, { color: textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.habitTitle}
                    </Text>
                    <Text style={[styles.dateText, { color: textSecondary }]}>
                      {item.formattedDate}
                      {item.frequency ? ` · ${item.frequency}` : ''}
                    </Text>
                  </View>
                </View>
                <Badge label={meta.label} variant={meta.variant} size="sm" />
              </View>
            );
          })}

          {remaining > 0 && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setVisibleCount(c => c + 25)}
              style={[styles.loadMoreBtn, { borderColor: borderLight }]}
              accessibilityRole="button"
              accessibilityLabel={`Show ${Math.min(remaining, 25)} older history entries`}
            >
              <Text style={styles.loadMoreText}>
                Show older entries ({remaining} remaining)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1,
    padding: ResponsivePixels.size16,
    gap: ResponsivePixels.size10,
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
  emptyText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
  },
  list: {
    gap: ResponsivePixels.size4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size9,
    borderTopWidth: 1,
    gap: ResponsivePixels.size8,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  dot: {
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
  },
  rowTextWrap: {
    flex: 1,
    gap: ResponsivePixels.size1,
  },
  habitTitle: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size13,
  },
  dateText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  loadMoreBtn: {
    marginTop: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    paddingVertical: ResponsivePixels.size10,
    alignItems: 'center',
  },
  loadMoreText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
    color: Colors.LavenderPurple,
  },
});
