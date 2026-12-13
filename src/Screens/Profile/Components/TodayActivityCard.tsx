import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  BarChart3,
  Bell,
  CheckSquare,
  ChevronRight,
  Flame,
} from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { HeaderActionButton } from '../../../Common/HeaderActionButton';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import {
  InsightsTabKey,
  TodayActivitySummary,
  TodayModuleSnapshot,
} from '../../../Utils/regiusInsights';

interface TodayActivityCardProps {
  summary: TodayActivitySummary;
  onPressModule: (tab: Exclude<InsightsTabKey, 'overview'>) => void;
  onPressViewAll: () => void;
}

export const TodayActivityCard: React.FC<TodayActivityCardProps> = ({
  summary,
  onPressModule,
  onPressViewAll,
}) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  const rows: Array<{
    key: Exclude<InsightsTabKey, 'overview'>;
    title: string;
    snapshot: TodayModuleSnapshot;
    accent: string;
    iconBg: string;
    Icon: React.ComponentType<any>;
  }> = [
    {
      key: 'tasks',
      title: 'Tasks',
      snapshot: summary.tasks,
      accent: Colors.WorkTextAccent,
      iconBg: isDarkMode ? Colors.WorkDarkBg : Colors.WorkLightBg,
      Icon: CheckSquare,
    },
    {
      key: 'reminders',
      title: 'Reminders',
      snapshot: summary.reminders,
      accent: Colors.LavenderPurple,
      iconBg: isDarkMode ? Colors.MindfulDarkBg : Colors.MindfulLightBg,
      Icon: Bell,
    },
    {
      key: 'habits',
      title: 'Habits',
      snapshot: summary.habits,
      accent: Colors.GreenGracious,
      iconBg: isDarkMode ? Colors.WellnessDarkBg : Colors.WellnessLightBg,
      Icon: Flame,
    },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: textPrimary }]}>
          Today’s Activity
        </Text>
        <HeaderActionButton
          label="View All Insights"
          icon={BarChart3}
          iconPosition="right"
          onPress={onPressViewAll}
          accessibilityLabel="View All Insights"
        />
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: borderLight,
          },
        ]}
      >
        {rows.map((row, idx) => {
          const IconComp = row.Icon;
          const countText = row.snapshot.emptyLabel
            ? row.snapshot.emptyLabel
            : `${row.snapshot.completed} of ${row.snapshot.total} completed`;

          return (
            <TouchableOpacity
              key={row.key}
              activeOpacity={0.8}
              onPress={() => onPressModule(row.key)}
              style={[
                styles.row,
                idx > 0 && { borderTopWidth: 1, borderTopColor: borderLight },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${row.title}: ${countText}. ${row.snapshot.scopeLabel}. Open ${row.title} insights`}
            >
              <View style={[styles.iconWrap, { backgroundColor: row.iconBg }]}>
                <IconComp
                  size={ResponsivePixels.size16}
                  color={row.accent}
                  strokeWidth={2.3}
                />
              </View>

              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, { color: textPrimary }]}>
                  {row.title}
                </Text>
                <Text style={[styles.rowScope, { color: textSecondary }]}>
                  {row.snapshot.scopeLabel}
                </Text>
                {row.snapshot.overdueCount > 0 && (
                  <Text style={styles.overdueNote}>
                    {row.snapshot.overdueCount} overdue earlier
                  </Text>
                )}
              </View>

              <View style={styles.rowRight}>
                <Text
                  style={[
                    styles.rowCount,
                    {
                      color: row.snapshot.emptyLabel
                        ? textSecondary
                        : textPrimary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {countText}
                </Text>
                <ChevronRight
                  size={ResponsivePixels.size15}
                  color={textSecondary}
                  strokeWidth={2.2}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: ResponsivePixels.size12,
    gap: ResponsivePixels.size10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  sectionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size15,
  },
  card: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size13,
    gap: ResponsivePixels.size12,
  },
  iconWrap: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    borderRadius: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: ResponsivePixels.size1,
  },
  rowTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
  },
  rowScope: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  overdueNote: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.CategoryRedAccent,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
    maxWidth: '48%',
  },
  rowCount: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    textAlign: 'right',
  },
});
