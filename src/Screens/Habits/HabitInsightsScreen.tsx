import React from 'react';
import { RegiusInsightsScreen } from '../Insights/RegiusInsightsScreen';

export interface HabitInsightsScreenRouteParams {
  initialHabitId?: string | null;
}

export const HabitInsightsScreen: React.FC = () => (
  <RegiusInsightsScreen defaultTab="habits" />
);

export default HabitInsightsScreen;
