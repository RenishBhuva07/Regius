import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { HabitInsightsObservation } from '../../../Utils/habitInsights';

interface InsightsObservationsCardProps {
  observations: HabitInsightsObservation[];
}

export const InsightsObservationsCard: React.FC<
  InsightsObservationsCardProps
> = ({ observations }) => {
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
      <View style={styles.headerLeft}>
        <Sparkles
          size={ResponsivePixels.size16}
          color={Colors.LavenderPurple}
          strokeWidth={2.2}
        />
        <Text style={[styles.title, { color: textPrimary }]}>Insights</Text>
      </View>

      {observations.length === 0 ? (
        <Text style={[styles.emptyText, { color: textSecondary }]}>
          More verified scheduled check-ins are needed before drawing patterns.
        </Text>
      ) : (
        <View style={styles.list}>
          {observations.map(obs => {
            const dotColor =
              obs.tone === 'positive'
                ? Colors.GreenGracious
                : obs.tone === 'attention'
                ? Colors.EventTextAccent
                : Colors.LavenderPurple;
            return (
              <View
                key={obs.id}
                style={[
                  styles.obsBox,
                  {
                    backgroundColor: isDarkMode
                      ? withAlpha(Colors.PureWhite, 0.04)
                      : Colors.CreamSurfaceAlt,
                    borderColor: borderLight,
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
                <Text style={[styles.obsText, { color: textPrimary }]}>
                  {obs.text}
                </Text>
              </View>
            );
          })}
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
    lineHeight: ResponsivePixels.size18,
  },
  list: {
    gap: ResponsivePixels.size8,
  },
  obsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size10,
  },
  dot: {
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
    marginTop: ResponsivePixels.size5,
  },
  obsText: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size18,
  },
});
