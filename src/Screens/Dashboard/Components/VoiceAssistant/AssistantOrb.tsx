import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  SiaHolographicOrb,
  DEFAULT_HOLOGRAPHIC_ORB_SIZE,
} from '../SiaHolographicOrb';
import { VoiceAssistantState } from '../../../../Services/Voice/VoiceStateMachine';
import { VoiceAssistantTheme } from './types';
import ResponsivePixels from '../../../../Assets/StyleUtilities/ResponsivePixels';

export interface AssistantOrbProps {
  state: VoiceAssistantState;
  size?: number;
  isPaused?: boolean;
  theme?: VoiceAssistantTheme;
}

export const AssistantOrb: React.FC<AssistantOrbProps> = ({
  state,
  size = DEFAULT_HOLOGRAPHIC_ORB_SIZE,
  isPaused = false,
  theme,
}) => {
  return (
    <View style={styles.container} pointerEvents="none">
      <SiaHolographicOrb
        state={state}
        size={size}
        isPaused={isPaused}
        accentColor={theme?.accent}
        isDarkMode={theme?.isDarkMode}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: ResponsivePixels.size4,
  },
});

export default AssistantOrb;
