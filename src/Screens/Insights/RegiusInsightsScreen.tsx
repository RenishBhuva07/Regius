import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';

import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import {
  SUB_SCREEN_HEADER_HEIGHT,
  SubScreenHeader,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useAppTheme } from '../../Theme/useAppTheme';
import { InsightsRangeKey } from '../../Utils/habitInsights';
import { InsightsTabKey } from '../../Utils/regiusInsights';
import { RegiusInsightsContent } from './Components/RegiusInsightsContent';

export interface RegiusInsightsScreenRouteParams {
  initialTab?: InsightsTabKey;
  initialRange?: InsightsRangeKey;
  initialHabitId?: string | null;
}

export interface RegiusInsightsScreenProps {
  defaultTab?: InsightsTabKey;
}

export const RegiusInsightsScreen: React.FC<RegiusInsightsScreenProps> = ({
  defaultTab = 'overview',
}) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route =
    useRoute<RouteProp<Record<string, RegiusInsightsScreenRouteParams>, string>>();

  const routeTab = route.params?.initialTab ?? defaultTab;
  const routeRange = route.params?.initialRange ?? '30d';
  const routeHabitId = route.params?.initialHabitId ?? null;

  const { bgMain } = useAppTheme();
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const [activeTab, setActiveTab] = useState<InsightsTabKey>(routeTab);
  const [range, setRange] = useState<InsightsRangeKey>(routeRange);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(
    routeHabitId,
  );
  const [subtitle, setSubtitle] = useState('All Modules');

  useEffect(() => {
    setActiveTab(routeTab);
  }, [routeTab]);

  useEffect(() => {
    setRange(routeRange);
  }, [routeRange]);

  useEffect(() => {
    setSelectedHabitId(routeHabitId);
  }, [routeHabitId]);

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SubScreenHeader
        title="Regius Insights"
        subtitle={subtitle}
        scrollY={scrollY}
        isScrolled={isScrolled}
        onPressBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop:
              insets.top + SUB_SCREEN_HEADER_HEIGHT + ResponsivePixels.size10,
            paddingBottom: insets.bottom + ResponsivePixels.size80,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <RegiusInsightsContent
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          range={range}
          onChangeRange={setRange}
          selectedHabitId={selectedHabitId}
          onChangeHabitId={setSelectedHabitId}
          onSubtitleChange={setSubtitle}
        />
      </ScrollView>
    </View>
  );
};

export default RegiusInsightsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size12,
  },
});
