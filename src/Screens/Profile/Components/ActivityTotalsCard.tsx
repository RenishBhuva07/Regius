import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  BarChart3,
  Bell,
  CheckSquare,
  ChevronRight,
  Flame,
} from 'lucide-react-native';

import { Colors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { HeaderActionButton } from '../../../Common/HeaderActionButton';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import {
  ActivityTotalItem,
  ActivityTotalsSummary,
  InsightsTabKey,
} from '../../../Utils/regiusInsights';

interface ActivityTotalsCardProps {
  summary: ActivityTotalsSummary;
  onPressModule: (tab: Exclude<InsightsTabKey, 'overview'>) => void;
  onPressViewAll: () => void;
}

export const ActivityTotalsCard: React.FC<ActivityTotalsCardProps> = ({
  summary,
  onPressModule,
  onPressViewAll,
}) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  const rows: Array<{
    key: Exclude<InsightsTabKey, 'overview'>;
    title: string;
    item: ActivityTotalItem;
    accent: string;
    iconBg: string;
    Icon: React.ComponentType<any>;
  }> = [
    {
      key: 'tasks',
      title: 'Tasks',
      item: summary.tasks,
      accent: Colors.WorkTextAccent,
      iconBg: isDarkMode ? Colors.WorkDarkBg : Colors.WorkLightBg,
      Icon: CheckSquare,
    },
    {
      key: 'reminders',
      title: 'Reminders',
      item: summary.reminders,
      accent: Colors.LavenderPurple,
      iconBg: isDarkMode ? Colors.MindfulDarkBg : Colors.MindfulLightBg,
      Icon: Bell,
    },
    {
      key: 'habits',
      title: 'Habits',
      item: summary.habits,
      accent: Colors.GreenGracious,
      iconBg: isDarkMode ? Colors.WellnessDarkBg : Colors.WellnessLightBg,
      Icon: Flame,
    },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: textPrimary }]}>
          Activity Totals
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
          const valueLabel = row.item.isHydrated
            ? `${row.item.count} ${row.item.unit}`
            : 'Loading...';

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
              accessibilityLabel={`${row.title}: ${valueLabel}. Open ${row.title} insights`}
            >
              <View style={styles.rowLeft}>
                <View
                  style={[styles.iconWrap, { backgroundColor: row.iconBg }]}
                >
                  <IconComp
                    size={ResponsivePixels.size16}
                    color={row.accent}
                    strokeWidth={2.3}
                  />
                </View>
                <Text style={[styles.rowTitle, { color: textPrimary }]}>
                  {row.title}
                </Text>
              </View>

              <View style={styles.rowRight}>
                <Text
                  style={[
                    styles.rowValue,
                    { color: row.item.isHydrated ? textPrimary : textSecondary },
                  ]}
                >
                  {row.item.isHydrated ? (
                    <>
                      <Text style={styles.rowNumber}>{row.item.count}</Text>{' '}
                      <Text
                        style={[styles.rowUnit, { color: textSecondary }]}
                      >
                        {row.item.unit}
                      </Text>
                    </>
                  ) : (
                    'Loading...'
                  )}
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
    flexWrap: 'wrap',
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
    justifyContent: 'space-between',
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size13,
    gap: ResponsivePixels.size10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
    flexShrink: 0,
  },
  iconWrap: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    borderRadius: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
  rowRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: ResponsivePixels.size6,
  },
  rowValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size13,
  },
  rowNumber: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size15,
  },
  rowUnit: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12_5,
  },
});
