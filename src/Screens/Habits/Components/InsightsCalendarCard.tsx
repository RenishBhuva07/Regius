import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Calendar,
  Check,
  Clock,
  HelpCircle,
  Minus,
  X,
} from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import {
  CalendarDaySummary,
  CalendarDayVisualStatus,
  formatFullDateISO,
  HabitDayEvaluationStatus,
} from '../../../Utils/habitInsights';
import { parseLocalISODate } from '../../../Utils/taskDateUtils';

interface InsightsCalendarCardProps {
  calendarDays: CalendarDaySummary[];
}

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const STATUS_LABELS: Record<CalendarDayVisualStatus, string> = {
  complete: 'Complete',
  partial: 'Partial',
  missed: 'Missed',
  pending: 'Pending today',
  unscheduled: 'No habit scheduled',
  unknown: 'Unknown history',
  not_started: 'Before tracking',
  future: 'Future',
};

const ENTRY_STATUS_META: Record<
  HabitDayEvaluationStatus,
  { label: string; variant: 'green' | 'orange' | 'red' | 'yellow' | 'neutral' }
> = {
  completed: { label: 'Completed', variant: 'green' },
  missed: { label: 'Missed', variant: 'red' },
  pending: { label: 'Pending', variant: 'yellow' },
  off_schedule_completed: { label: 'Off-schedule', variant: 'green' },
  confirmed_unknown_schedule: { label: 'Confirmed', variant: 'green' },
  unscheduled: { label: 'Rest day', variant: 'neutral' },
  unknown: { label: 'Unknown', variant: 'neutral' },
  not_started: { label: 'Not started', variant: 'neutral' },
  future: { label: 'Future', variant: 'neutral' },
};

export const InsightsCalendarCard: React.FC<InsightsCalendarCardProps> = ({
  calendarDays,
}) => {
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();
  const [showAllDays, setShowAllDays] = useState(false);

  const defaultSelectedISO = useMemo(() => {
    if (calendarDays.length === 0) return null;
    const today = calendarDays.find(d => d.isToday);
    return today ? today.dateISO : calendarDays[calendarDays.length - 1].dateISO;
  }, [calendarDays]);

  const [selectedDateISO, setSelectedDateISO] = useState<string | null>(
    defaultSelectedISO,
  );

  useEffect(() => {
    if (
      !selectedDateISO ||
      !calendarDays.some(d => d.dateISO === selectedDateISO)
    ) {
      setSelectedDateISO(defaultSelectedISO);
    }
  }, [calendarDays, defaultSelectedISO, selectedDateISO]);

  useEffect(() => {
    setShowAllDays(false);
  }, [calendarDays.length]);

  const visibleDays = useMemo(() => {
    if (showAllDays || calendarDays.length <= 42) {
      return calendarDays;
    }
    return calendarDays.slice(-42);
  }, [calendarDays, showAllDays]);

  const gridCells = useMemo(() => {
    if (visibleDays.length === 0) return [];
    const firstParsed = parseLocalISODate(visibleDays[0].dateISO);
    const jsDay = firstParsed ? firstParsed.getDay() : 1;
    const leadingEmpty = jsDay === 0 ? 6 : jsDay - 1;
    const cells: Array<CalendarDaySummary | null> = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push(null);
    }
    for (const d of visibleDays) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [visibleDays]);

  const selectedDay = useMemo(
    () => calendarDays.find(d => d.dateISO === selectedDateISO) || null,
    [calendarDays, selectedDateISO],
  );

  const renderStatusGlyph = (status: CalendarDayVisualStatus) => {
    switch (status) {
      case 'complete':
        return (
          <Check
            size={ResponsivePixels.size10}
            color={Colors.GreenGracious}
            strokeWidth={3}
          />
        );
      case 'partial':
        return <Text style={styles.partialGlyph}>½</Text>;
      case 'missed':
        return (
          <X
            size={ResponsivePixels.size10}
            color={Colors.CategoryRedAccent}
            strokeWidth={3}
          />
        );
      case 'pending':
        return (
          <Clock
            size={ResponsivePixels.size10}
            color={Colors.EventTextAccent}
            strokeWidth={2.5}
          />
        );
      case 'unknown':
        return (
          <HelpCircle
            size={ResponsivePixels.size10}
            color={isDarkMode ? Colors.SteelMist : Colors.SubtitleGray}
            strokeWidth={2.2}
          />
        );
      default:
        return (
          <Minus
            size={ResponsivePixels.size9}
            color={isDarkMode ? Colors.SteelMist : Colors.SubtitleGray}
            strokeWidth={2}
          />
        );
    }
  };

  const getCellStyle = (status: CalendarDayVisualStatus, isSelected: boolean) => {
    const baseBorder = isSelected
      ? Colors.LavenderPurple
      : borderLight;

    switch (status) {
      case 'complete':
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.GreenGracious, 0.2)
            : Colors.BadgeGreenBg,
          borderColor: isSelected
            ? Colors.LavenderPurple
            : withAlpha(Colors.GreenGracious, 0.55),
          borderStyle: 'solid' as const,
        };
      case 'partial':
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.AccentAmber, 0.2)
            : Colors.WorkLightBg,
          borderColor: isSelected
            ? Colors.LavenderPurple
            : withAlpha(Colors.AccentAmber, 0.7),
          borderStyle: 'solid' as const,
        };
      case 'missed':
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.CategoryRedAccent, 0.2)
            : Colors.CategoryRedBg,
          borderColor: isSelected
            ? Colors.LavenderPurple
            : withAlpha(Colors.CategoryRedAccent, 0.55),
          borderStyle: 'solid' as const,
        };
      case 'pending':
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.AccentYellow, 0.14)
            : withAlpha(Colors.AccentYellow, 0.18),
          borderColor: isSelected
            ? Colors.LavenderPurple
            : Colors.EventTextAccent,
          borderStyle: 'dashed' as const,
        };
      case 'unknown':
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.PureWhite, 0.04)
            : withAlpha(Colors.RegiusInk, 0.04),
          borderColor: isSelected
            ? Colors.LavenderPurple
            : isDarkMode
            ? Colors.SteelMist
            : Colors.SubtitleGray,
          borderStyle: 'dashed' as const,
        };
      default:
        return {
          backgroundColor: isDarkMode
            ? withAlpha(Colors.PureWhite, 0.03)
            : Colors.CreamSurfaceMuted,
          borderColor: baseBorder,
          borderStyle: 'solid' as const,
        };
    }
  };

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
          <Calendar
            size={ResponsivePixels.size16}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>
            Consistency Calendar
          </Text>
        </View>
        {calendarDays.length > 42 && (
          <TouchableOpacity
            onPress={() => setShowAllDays(prev => !prev)}
            accessibilityRole="button"
            accessibilityLabel={
              showAllDays ? 'Show recent 6 weeks' : 'Show all days in range'
            }
          >
            <Text style={styles.toggleText}>
              {showAllDays ? 'Recent 6 wks' : `All ${calendarDays.length}d`}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.weekHeaderRow}>
        {WEEKDAY_HEADERS.map((label, idx) => (
          <Text
            key={`wh-${idx}`}
            style={[styles.weekHeaderLabel, { color: textSecondary }]}
          >
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {gridCells.map((cell, idx) => {
          if (!cell) {
            return <View key={`empty-${idx}`} style={styles.cellSlot} />;
          }
          const isSelected = cell.dateISO === selectedDateISO;
          const cellTheme = getCellStyle(cell.status, isSelected);
          return (
            <View key={cell.dateISO} style={styles.cellSlot}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedDateISO(cell.dateISO)}
                accessibilityRole="button"
                accessibilityLabel={`${formatFullDateISO(cell.dateISO)}, ${
                  STATUS_LABELS[cell.status]
                }`}
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.dayCell,
                  cellTheme,
                  isSelected && styles.dayCellSelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    { color: textPrimary },
                    cell.isToday && styles.dayNumberToday,
                  ]}
                >
                  {cell.dayNumber}
                </Text>
                <View style={styles.glyphWrap}>
                  {renderStatusGlyph(cell.status)}
                </View>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* Accessible Legend with shape/icon + label */}
      <View style={styles.legendRow}>
        {(
          [
            ['complete', 'Complete'],
            ['partial', 'Partial'],
            ['missed', 'Missed'],
            ['pending', 'Pending'],
            ['unscheduled', 'No habit'],
            ['unknown', 'Unknown'],
          ] as Array<[CalendarDayVisualStatus, string]>
        ).map(([status, label]) => (
          <View key={status} style={styles.legendItem}>
            <View
              style={[
                styles.legendSwatch,
                getCellStyle(status, false),
              ]}
            >
              {renderStatusGlyph(status)}
            </View>
            <Text style={[styles.legendLabel, { color: textSecondary }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Day Detail Panel */}
      {selectedDay && (
        <View
          style={[
            styles.detailBox,
            {
              backgroundColor: isDarkMode
                ? withAlpha(Colors.PureWhite, 0.04)
                : Colors.CreamSurfaceAlt,
              borderColor: borderLight,
            },
          ]}
        >
          <View style={styles.detailHeader}>
            <Text style={[styles.detailDate, { color: textPrimary }]}>
              {formatFullDateISO(selectedDay.dateISO)}
            </Text>
            <Badge
              label={STATUS_LABELS[selectedDay.status]}
              variant={
                selectedDay.status === 'complete'
                  ? 'green'
                  : selectedDay.status === 'partial' ||
                    selectedDay.status === 'pending'
                  ? 'yellow'
                  : selectedDay.status === 'missed'
                  ? 'red'
                  : 'neutral'
              }
              size="sm"
            />
          </View>

          {selectedDay.entries.length === 0 ? (
            <Text style={[styles.detailEmpty, { color: textSecondary }]}>
              No habits in the current selection.
            </Text>
          ) : (
            <View style={styles.detailList}>
              {selectedDay.entries.map(entry => {
                const meta = ENTRY_STATUS_META[entry.status];
                return (
                  <View key={entry.habitId} style={styles.detailEntryRow}>
                    <View style={styles.detailEntryLeft}>
                      <View
                        style={[
                          styles.habitDot,
                          { backgroundColor: entry.accentColor },
                        ]}
                      />
                      <Text
                        style={[styles.detailHabitName, { color: textPrimary }]}
                        numberOfLines={1}
                      >
                        {entry.habitTitle}
                      </Text>
                    </View>
                    <Badge label={meta.label} variant={meta.variant} size="sm" />
                  </View>
                );
              })}
            </View>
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
    gap: ResponsivePixels.size12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  toggleText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
    color: Colors.LavenderPurple,
  },
  weekHeaderRow: {
    flexDirection: 'row',
  },
  weekHeaderLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellSlot: {
    width: '14.2857%',
    padding: ResponsivePixels.size2,
  },
  dayCell: {
    aspectRatio: 1,
    borderRadius: ResponsivePixels.size10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ResponsivePixels.size2,
  },
  dayCellSelected: {
    borderWidth: 2,
  },
  dayNumber: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10_5,
    lineHeight: ResponsivePixels.size13,
  },
  dayNumberToday: {
    color: Colors.LavenderPurple,
    fontFamily: Fonts.poppins.bold,
  },
  glyphWrap: {
    height: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partialGlyph: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size9,
    color: Colors.BadgeYellowText,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size10,
    paddingTop: ResponsivePixels.size4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
  },
  legendSwatch: {
    width: ResponsivePixels.size18,
    height: ResponsivePixels.size18,
    borderRadius: ResponsivePixels.size6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendLabel: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  detailBox: {
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size8,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size6,
  },
  detailDate: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
  },
  detailEmpty: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
  },
  detailList: {
    gap: ResponsivePixels.size6,
  },
  detailEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  detailEntryLeft: {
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
  detailHabitName: {
    flex: 1,
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12_5,
  },
});
