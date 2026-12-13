import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Fonts } from '../../../../Theme/fonts';
import { Colors } from '../../../../Assets/StyleUtilities/Colors';
import { VoiceAssistantTheme } from './types';
import { VoiceAssistantState } from '../../../../Services/Voice/VoiceStateMachine';
import ResponsivePixels from '../../../../Assets/StyleUtilities/ResponsivePixels';

export interface AssistantHeaderProps {
  assistantName: string;
  state: VoiceAssistantState;
  theme: VoiceAssistantTheme;
  onOpenSettings?: () => void;
}

export const AssistantHeader: React.FC<AssistantHeaderProps> = ({
  assistantName = 'Regius',
  state: _state,
  theme,
  onOpenSettings: _onOpenSettings,
}) => {
  return (
    <View style={styles.header}>
      {/* Center: Luxury Brand Identity & Status Dot */}
      <View style={styles.centerIdentity}>
        <Text style={[styles.identityTitle, { color: theme.textPrimary }]}>
          {assistantName.toUpperCase()}
        </Text>
        <View style={styles.statusPill}>
          <View style={styles.statusDot} />
          <Text style={[styles.statusText, { color: theme.textSecondary }]}>
            PERSONAL ASSISTANT
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ResponsivePixels.size22,
    paddingVertical: ResponsivePixels.size10,
    width: '100%',
    zIndex: 10,
  },
  centerIdentity: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    letterSpacing: 2.2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4_5,
    marginTop: ResponsivePixels.size2,
  },
  statusDot: {
    width: ResponsivePixels.size5_5,
    height: ResponsivePixels.size5_5,
    borderRadius: ResponsivePixels.size3,
    backgroundColor: Colors.ToastSuccessAccent,
  },
  statusText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size9,
    letterSpacing: 0.8,
  },
});

export default AssistantHeader;
