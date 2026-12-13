import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { History } from 'lucide-react-native';

import { Colors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge, BadgeVariant } from '../../../Common/Badge';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';

export interface ModuleHistoryRowItem {
  id: string;
  title: string;
  subtitle: string;
  badgeLabel: string;
  badgeVariant: BadgeVariant;
}

interface ModuleHistoryCardProps {
  title?: string;
  items: ModuleHistoryRowItem[];
  emptyText: string;
}

const PAGE_SIZE = 20;

export const ModuleHistoryCard: React.FC<ModuleHistoryCardProps> = ({
  title = 'History',
  items,
  emptyText,
}) => {
  const { cardBg, textPrimary, textSecondary, borderLight } = useAppTheme();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [items.length]);

  const visibleItems = items.slice(0, visibleCount);
  const remaining = items.length - visibleItems.length;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: cardBg, borderColor: borderLight },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <History
            size={ResponsivePixels.size16}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.title, { color: textPrimary }]}>{title}</Text>
        </View>
        <Badge label={`${items.length} entries`} variant="neutral" size="sm" />
      </View>

      {visibleItems.length === 0 ? (
        <Text style={[styles.emptyText, { color: textSecondary }]}>
          {emptyText}
        </Text>
      ) : (
        <View style={styles.list}>
          {visibleItems.map(item => (
            <View
              key={item.id}
              style={[styles.row, { borderColor: borderLight }]}
            >
              <View style={styles.rowTextWrap}>
                <Text
                  style={[styles.itemTitle, { color: textPrimary }]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={[styles.itemSub, { color: textSecondary }]}>
                  {item.subtitle}
                </Text>
              </View>
              <Badge
                label={item.badgeLabel}
                variant={item.badgeVariant}
                size="sm"
              />
            </View>
          ))}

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
  rowTextWrap: {
    flex: 1,
    gap: ResponsivePixels.size1,
  },
  itemTitle: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size13,
  },
  itemSub: {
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
