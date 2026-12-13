import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import { Mic, MicOff, X, Sparkles, Square, RotateCcw } from 'lucide-react-native';
import { Colors, withAlpha } from '../../../../Assets/StyleUtilities/Colors';
import { VoiceAssistantTheme } from './types';
import { VoiceAssistantState } from '../../../../Services/Voice/VoiceStateMachine';
import ResponsivePixels from '../../../../Assets/StyleUtilities/ResponsivePixels';

export interface VoiceInputControlsProps {
  state: VoiceAssistantState;
  micUnavailable?: boolean;
  isPromptsActive?: boolean;
  onMicPress?: () => void;
  onClose?: () => void;
  onToggleSuggestions?: () => void;
  theme: VoiceAssistantTheme;
}

export const VoiceInputControls: React.FC<VoiceInputControlsProps> = ({
  state,
  micUnavailable = false,
  isPromptsActive = false,
  onMicPress,
  onClose,
  onToggleSuggestions,
  theme,
}) => {
  const isListening = state === 'listening';
  const isThinking =
    state === 'processing' ||
    state === 'processingTranscript' ||
    state === 'understanding' ||
    state === 'executing' ||
    state === 'executingAction' ||
    state === 'generatingResponse';
  const isSpeaking =
    state === 'speaking' || state === 'responding' || state === 'greeting';
  const isCompleted = state === 'completed' || state === 'success';
  const isErrorOrUnrecognized = state === 'unrecognized' || state === 'error';

  // Double concentric pulsing animated rings for active recording
  const pulseAnim1 = useRef(new Animated.Value(1)).current;
  const pulseOpacity1 = useRef(new Animated.Value(0.45)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;
  const pulseOpacity2 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (isListening) {
      const ring1 = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim1, {
              toValue: 1.35,
              duration: 950,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim1, {
              toValue: 1,
              duration: 250,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulseOpacity1, {
              toValue: 0,
              duration: 950,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseOpacity1, {
              toValue: 0.5,
              duration: 250,
              useNativeDriver: true,
            }),
          ]),
        ]),
      );

      const ring2 = Animated.loop(
        Animated.sequence([
          Animated.delay(200),
          Animated.parallel([
            Animated.sequence([
              Animated.timing(pulseAnim2, {
                toValue: 1.6,
                duration: 1100,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
              }),
              Animated.timing(pulseAnim2, {
                toValue: 1,
                duration: 200,
                easing: Easing.in(Easing.ease),
                useNativeDriver: true,
              }),
            ]),
            Animated.sequence([
              Animated.timing(pulseOpacity2, {
                toValue: 0,
                duration: 1100,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
              }),
              Animated.timing(pulseOpacity2, {
                toValue: 0.35,
                duration: 200,
                useNativeDriver: true,
              }),
            ]),
          ]),
        ]),
      );

      ring1.start();
      ring2.start();
      return () => {
        ring1.stop();
        ring2.stop();
        pulseAnim1.setValue(1);
        pulseOpacity1.setValue(0.45);
        pulseAnim2.setValue(1);
        pulseOpacity2.setValue(0.3);
      };
    } else {
      pulseAnim1.setValue(1);
      pulseOpacity1.setValue(0.45);
      pulseAnim2.setValue(1);
      pulseOpacity2.setValue(0.3);
    }
  }, [isListening, pulseAnim1, pulseOpacity1, pulseAnim2, pulseOpacity2]);

  const secondaryBtnBg = theme.isDarkMode
    ? Colors.DarkCardBackground
    : Colors.PureWhite;
  const secondaryBorder = theme.isDarkMode
    ? withAlpha(Colors.PureWhite, 0.16)
    : Colors.PureWhite;
  const secondaryBottomBorder = theme.isDarkMode
    ? withAlpha(Colors.PureBlack, 0.5)
    : Colors.HomeIndicator;

  // Center Mic button background & icon
  let micBg = theme.accent;
  let micIcon = <Mic size={ResponsivePixels.size28} color={Colors.PureWhite} strokeWidth={2.4} />;
  let micLabel = 'Start speaking';

  if (isListening) {
    micBg = theme.accent;
    micIcon = <Mic size={ResponsivePixels.size28} color={Colors.PureWhite} strokeWidth={2.4} />;
    micLabel = 'Recording active. Tap to finish';
  } else if (isThinking) {
    micBg = theme.isDarkMode
      ? Colors.VoiceMicDarkSurface
      : Colors.VoiceMicNeutralSurface;
    micIcon = <ActivityIndicator size="small" color={theme.accent} />;
    micLabel = 'Processing request';
  } else if (isSpeaking) {
    micBg = theme.isDarkMode
      ? Colors.VoiceMicDarkViolet
      : Colors.VoiceMicLilacSurface;
    micIcon = <Square size={ResponsivePixels.size20} color={theme.accent} fill={theme.accent} />;
    micLabel = 'Interrupt speech';
  } else if (isErrorOrUnrecognized) {
    micBg = theme.accent;
    micIcon = (
      <RotateCcw size={ResponsivePixels.size24} color={Colors.PureWhite} strokeWidth={2.4} />
    );
    micLabel = 'Retry speaking';
  } else if (isCompleted) {
    micBg = micUnavailable
      ? theme.isDarkMode
        ? Colors.VoiceMicDarkSurface
        : Colors.VoiceMicNeutralSurface
      : theme.accent;
    micIcon = micUnavailable ? (
      <MicOff size={ResponsivePixels.size24} color={theme.textMuted} strokeWidth={2.2} />
    ) : (
      <Mic size={ResponsivePixels.size26} color={Colors.PureWhite} strokeWidth={2.4} />
    );
    micLabel = micUnavailable
      ? 'Microphone unavailable. Tap for details'
      : 'Speak another command';
  } else if (micUnavailable) {
    micBg = theme.isDarkMode
      ? Colors.VoiceMicDarkSurface
      : Colors.VoiceMicNeutralSurface;
    micIcon = (
      <MicOff size={ResponsivePixels.size24} color={theme.textMuted} strokeWidth={2.2} />
    );
    micLabel = 'Microphone unavailable. Tap for details';
  }

  return (
    <View style={styles.dockContainer}>
      {/* 1. Left Secondary Action: Magic Voice Prompts Button (hidden when composer-backed suggestions are disabled) */}
      {onToggleSuggestions ? (
        <Pressable
          onPress={onToggleSuggestions}
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: isPromptsActive
                ? withAlpha(theme.accent, theme.isDarkMode ? 0.24 : 0.14)
                : secondaryBtnBg,
              borderColor: isPromptsActive ? theme.accent : secondaryBorder,
              borderBottomColor: isPromptsActive
                ? theme.accent
                : secondaryBottomBorder,
              opacity: pressed ? 0.75 : 1,
              shadowColor: theme.isDarkMode
                ? Colors.PureBlack
                : Colors.LavenderPurple,
            },
          ]}
          hitSlop={{ top: ResponsivePixels.size12, bottom: ResponsivePixels.size12, left: ResponsivePixels.size12, right: ResponsivePixels.size12 }}
          accessibilityRole="button"
          accessibilityLabel={
            isPromptsActive ? 'Hide example prompts' : 'Show example prompts'
          }
        >
          <Sparkles
            size={ResponsivePixels.size21}
            color={isPromptsActive ? theme.accent : theme.textPrimary}
            strokeWidth={2.2}
          />
        </Pressable>
      ) : (
        <View style={styles.secondaryPlaceholder} />
      )}

      {/* 2. Center Primary Action: Futuristic 3D Microphone Button */}
      <View style={styles.micWrapper}>
        {/* Double Active Recording Pulsing Rings */}
        {isListening ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pulseRingOuter,
                {
                  backgroundColor: theme.accent,
                  opacity: pulseOpacity2,
                  transform: [{ scale: pulseAnim2 }],
                },
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pulseRingInner,
                {
                  backgroundColor: theme.accent,
                  opacity: pulseOpacity1,
                  transform: [{ scale: pulseAnim1 }],
                },
              ]}
            />
          </>
        ) : null}

        <Pressable
          onPress={isThinking ? undefined : onMicPress}
          disabled={isThinking}
          style={({ pressed }) => [
            styles.micBtn,
            {
              backgroundColor: micBg,
              shadowColor: micBg,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
          hitSlop={{ top: ResponsivePixels.size10, bottom: ResponsivePixels.size10, left: ResponsivePixels.size10, right: ResponsivePixels.size10 }}
          accessibilityRole="button"
          accessibilityLabel={micLabel}
        >
          {micIcon}
        </Pressable>
      </View>

      {/* 3. Right Secondary Action: 3D Tactile Close Assistant */}
      <Pressable
        onPress={onClose}
        style={({ pressed }) => [
          styles.secondaryBtn,
          {
            backgroundColor: secondaryBtnBg,
            borderColor: secondaryBorder,
            borderBottomColor: secondaryBottomBorder,
            opacity: pressed ? 0.75 : 1,
            shadowColor: theme.isDarkMode
              ? Colors.PureBlack
              : Colors.LavenderPurple,
          },
        ]}
        hitSlop={{ top: ResponsivePixels.size12, bottom: ResponsivePixels.size12, left: ResponsivePixels.size12, right: ResponsivePixels.size12 }}
        accessibilityRole="button"
        accessibilityLabel="Dismiss voice assistant"
      >
        <X size={ResponsivePixels.size21} color={theme.textPrimary} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  dockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingVertical: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size24,
  },
  secondaryBtn: {
    width: ResponsivePixels.size52,
    height: ResponsivePixels.size52,
    borderRadius: ResponsivePixels.size26,
    borderWidth: 1.2,
    borderBottomWidth: 2.6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2.5 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 3.5,
  },
  secondaryPlaceholder: {
    width: ResponsivePixels.size52,
    height: ResponsivePixels.size52,
  },
  micWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ResponsivePixels.size88,
    height: ResponsivePixels.size88,
  },
  pulseRingOuter: {
    position: 'absolute',
    width: ResponsivePixels.size80,
    height: ResponsivePixels.size80,
    borderRadius: ResponsivePixels.size40,
  },
  pulseRingInner: {
    position: 'absolute',
    width: ResponsivePixels.size72,
    height: ResponsivePixels.size72,
    borderRadius: ResponsivePixels.size36,
  },
  micBtn: {
    width: ResponsivePixels.size72,
    height: ResponsivePixels.size72,
    borderRadius: ResponsivePixels.size36,
    borderWidth: 2,
    borderColor: withAlpha(Colors.PureWhite, 0.45),
    borderBottomWidth: 4,
    borderBottomColor: withAlpha(Colors.PureBlack, 0.28),
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 14,
    elevation: 8,
  },
});

export default VoiceInputControls;
