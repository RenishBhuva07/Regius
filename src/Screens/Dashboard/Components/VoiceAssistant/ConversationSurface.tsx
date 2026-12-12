import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Fonts } from '../../../../Theme/fonts';
import { Colors, withAlpha } from '../../../../Assets/StyleUtilities/Colors';
import { VoiceAssistantTheme } from './types';
import { VoiceAssistantState } from '../../../../Services/Voice/VoiceStateMachine';
import { PendingClarification } from '../../../../Services/Voice/VoiceTypes';
import { ClarificationPrompt } from './ClarificationPrompt';
import { Badge, BadgeVariant } from '../../../../Common/Badge';
import { VoiceWaveVisualizer } from './VoiceWaveVisualizer';
import { Check } from 'lucide-react-native';
import ResponsivePixels from '../../../../Assets/StyleUtilities/ResponsivePixels';

export interface ConversationSurfaceProps {
  state: VoiceAssistantState;
  assistantName: string;
  liveTranscript?: string | null;
  lastSpokenCommand?: string | null;
  confirmedActionTitle?: string | null;
  confirmedActionBody?: string | null;
  resultSummary?: string | null;
  spokenResponseText?: string | null;
  greetingText?: string | null;
  activeVoiceName?: string | null;
  pendingClarification?: PendingClarification | null;
  errorMessage?: string | null;
  micUnavailableReason?: string | null;
  theme: VoiceAssistantTheme;
  showSuggestions?: boolean;
  onSelectSuggestion?: (command: string) => void;
  onSelectClarificationOption?: (option: string) => void;
}

export interface SuggestionItem {
  label: string;
  category: 'task' | 'reminder' | 'habit';
}

export const QUICK_SUGGESTIONS: SuggestionItem[] = [
  { label: 'Add task to play badminton at 5 PM', category: 'task' },
  { label: 'Remind me to call Mom at 7 PM', category: 'reminder' },
  { label: 'Log 20-min meditation', category: 'habit' },
  { label: 'Show my tasks for today', category: 'task' },
];

function getConfirmationBadgeText(title?: string | null): string {
  if (!title) return 'Action Completed';
  const lower = title.toLowerCase();
  if (lower.includes('reminder')) return 'Reminder Scheduled';
  if (lower.includes('habit')) return 'Habit Logged';
  if (lower.includes('task')) return 'Task Added';
  if (lower.includes('event') || lower.includes('schedule'))
    return 'Event Scheduled';
  if (lower.includes('focus')) return 'Focus Block Updated';
  return 'Confirmed';
}

function getStatusBadgeConfig(
  state: VoiceAssistantState,
  hasLiveTranscript: boolean,
): { label: string; variant: BadgeVariant } {
  switch (state) {
    case 'listening':
      return {
        label: hasLiveTranscript
          ? 'TRANSCRIPTION LIVE'
          : 'LISTENING • SPEAK NOW',
        variant: 'purple',
      };
    case 'processing':
    case 'processingTranscript':
    case 'understanding':
    case 'generatingResponse':
      return {
        label: 'SIA IS THINKING',
        variant: 'yellow',
      };
    case 'executing':
    case 'executingAction':
      return {
        label: 'APPLYING ACTION',
        variant: 'yellow',
      };
    case 'speaking':
    case 'responding':
      return {
        label: 'SIA IS SPEAKING',
        variant: 'purple',
      };
    case 'greeting':
    case 'wakeWordDetected':
      return {
        label: 'SIA NEURAL READY',
        variant: 'purple',
      };
    case 'success':
    case 'completed':
      return {
        label: 'ACTION CONFIRMED',
        variant: 'green',
      };
    case 'unrecognized':
      return {
        label: 'TRY AGAIN',
        variant: 'orange',
      };
    case 'error':
      return {
        label: 'NEEDS ATTENTION',
        variant: 'red',
      };
    default:
      return {
        label: 'SIA ASSISTANT',
        variant: 'neutral',
      };
  }
}

export const ConversationSurface: React.FC<ConversationSurfaceProps> = ({
  state,
  assistantName = 'Regius',
  liveTranscript,
  lastSpokenCommand,
  confirmedActionTitle,
  confirmedActionBody,
  resultSummary,
  spokenResponseText,
  greetingText,
  activeVoiceName,
  pendingClarification,
  errorMessage,
  micUnavailableReason,
  theme,
  showSuggestions = false,
  onSelectSuggestion,
  onSelectClarificationOption,
}) => {
  const isCompleted = state === 'completed' || state === 'success';
  const isUnrecognized = state === 'unrecognized';
  const isError = state === 'error';
  const isClarification = state === 'awaitingClarification';
  const isSpeaking = state === 'speaking' || state === 'responding';
  const isGreeting = state === 'greeting' || state === 'wakeWordDetected';
  const isListening = state === 'listening';
  const isThinking =
    state === 'processing' ||
    state === 'processingTranscript' ||
    state === 'understanding' ||
    state === 'executing' ||
    state === 'executingAction' ||
    state === 'generatingResponse';

  const hasLiveTranscript = Boolean(
    liveTranscript && liveTranscript.trim().length > 0,
  );
  const statusBadge = getStatusBadgeConfig(state, hasLiveTranscript);

  // 1. Resolve Primary Conversational Headline
  let headlineText = "Hey, I'm ready.";
  let supportingText: string | null = 'What would you like to get done?';

  if (isGreeting) {
    headlineText = greetingText || `Hey, I'm ${assistantName}.`;
    supportingText = activeVoiceName
      ? `Voice: ${activeVoiceName}`
      : 'Ready when you are.';
  } else if (isListening) {
    if (hasLiveTranscript) {
      headlineText = `“${liveTranscript!.trim()}”`;
      supportingText = 'Listening… pause when done.';
    } else {
      headlineText = "I'm listening.";
      supportingText = 'Speak naturally, then pause when you’re done.';
    }
  } else if (isThinking) {
    headlineText = 'Working on that…';
    supportingText = lastSpokenCommand
      ? `“${lastSpokenCommand}”`
      : 'Processing your request…';
  } else if (isSpeaking) {
    headlineText = spokenResponseText || greetingText || 'I am listening…';
    supportingText = activeVoiceName ? `Voice: ${activeVoiceName}` : null;
  } else if (isCompleted) {
    headlineText = confirmedActionTitle || 'Done!';
    supportingText = confirmedActionBody || resultSummary || null;
  } else if (isUnrecognized) {
    headlineText = "I didn't quite catch that.";
    supportingText = lastSpokenCommand
      ? `Heard: “${lastSpokenCommand}”`
      : 'Try again by typing below or tapping the mic.';
  } else if (isError) {
    headlineText = confirmedActionTitle || 'Could not complete that.';
    supportingText =
      errorMessage || confirmedActionBody || 'Try another command below.';
  } else if (micUnavailableReason) {
    headlineText = "Type a command for Sia.";
    supportingText = micUnavailableReason;
  }

  return (
    <View style={styles.container}>
      {/* Interactive Clarification State */}
      {isClarification ? (
        <ClarificationPrompt
          clarification={pendingClarification}
          lastSpokenCommand={lastSpokenCommand}
          questionText={spokenResponseText}
          theme={theme}
          onSelectOption={onSelectClarificationOption ?? onSelectSuggestion}
        />
      ) : (
        /* Luxury Tactile Bento Capsule Card */
        <View
          style={[
            styles.capsuleCard,
            {
              backgroundColor: theme.isDarkMode
                ? withAlpha(Colors.VoiceCardDarkBg, 0.82)
                : withAlpha(Colors.PureWhite, 0.88),
              borderColor: theme.isDarkMode
                ? withAlpha(Colors.PureWhite, 0.12)
                : withAlpha(Colors.LavenderPurple, 0.16),
              shadowColor: theme.isDarkMode
                ? Colors.PureBlack
                : Colors.LavenderPurple,
            },
          ]}
        >
          {/* Top Status 3D Tactile Badge */}
          <View style={styles.badgeRow}>
            <Badge
              label={statusBadge.label}
              variant={statusBadge.variant}
              size="md"
            />
          </View>

          {/* Dynamic Soundwave Equalizer (when listening or speaking) */}
          {isListening || isSpeaking ? (
            <VoiceWaveVisualizer
              isActive={true}
              isDarkMode={theme.isDarkMode}
            />
          ) : null}

          {/* Main Headline */}
          <Text
            style={[styles.headline, { color: theme.textPrimary }]}
            accessibilityRole="header"
          >
            {headlineText}
          </Text>

          {/* Supporting Instruction / Status */}
          {supportingText ? (
            <Text
              style={[styles.supportingText, { color: theme.textSecondary }]}
            >
              {supportingText}
            </Text>
          ) : null}

          {micUnavailableReason &&
          !isListening &&
          !isSpeaking &&
          !isThinking &&
          supportingText !== micUnavailableReason ? (
            <Text
              style={[
                styles.supportingText,
                { color: theme.warning, marginTop: ResponsivePixels.size6 },
              ]}
            >
              {micUnavailableReason}
            </Text>
          ) : null}

          {/* Action Confirmation Badge */}
          {isCompleted && (confirmedActionTitle || confirmedActionBody) ? (
            <View
              style={[
                styles.confirmationBadge,
                {
                  backgroundColor: theme.isDarkMode
                    ? withAlpha(Colors.ToastSuccessCardBevelLight, 0.14)
                    : withAlpha(Colors.ToastSuccessIcon, 0.08),
                  borderColor: theme.isDarkMode
                    ? withAlpha(Colors.ToastSuccessCardBevelLight, 0.35)
                    : withAlpha(Colors.ToastSuccessIcon, 0.22),
                },
              ]}
            >
              <View
                style={[styles.checkCircle, { backgroundColor: theme.success }]}
              >
                <Check size={ResponsivePixels.size12} color={Colors.PureWhite} strokeWidth={3} />
              </View>
              <Text
                style={[
                  styles.confirmationText,
                  {
                    color: theme.isDarkMode
                      ? Colors.ToastSuccessCardBevelLight
                      : Colors.ToastSuccessIcon,
                  },
                ]}
              >
                {getConfirmationBadgeText(confirmedActionTitle)}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ResponsivePixels.size16,
    paddingTop: 0,
    paddingBottom: ResponsivePixels.size4,
  },
  capsuleCard: {
    width: '100%',
    maxWidth: ResponsivePixels.size380,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ResponsivePixels.size18,
    paddingVertical: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3.5,
  },
  badgeRow: {
    marginBottom: ResponsivePixels.size4,
    alignItems: 'center',
  },
  headline: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size21,
    lineHeight: ResponsivePixels.size26,
    textAlign: 'center',
    letterSpacing: -0.3,
    paddingHorizontal: ResponsivePixels.size6,
    marginTop: ResponsivePixels.size2,
  },
  supportingText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
    textAlign: 'center',
    marginTop: ResponsivePixels.size4,
    maxWidth: '92%',
    paddingHorizontal: ResponsivePixels.size6,
  },
  confirmationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.2,
    marginTop: ResponsivePixels.size12,
    gap: ResponsivePixels.size8,
    maxWidth: '92%',
  },
  checkCircle: {
    width: ResponsivePixels.size18,
    height: ResponsivePixels.size18,
    borderRadius: ResponsivePixels.size9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmationText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    flexShrink: 1,
  },
  suggestionsContainer: {
    width: '100%',
    marginTop: ResponsivePixels.size16,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
  },
  suggestionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1,
    borderBottomWidth: 2,
    gap: ResponsivePixels.size5,
  },
  suggestionSymbol: {
    fontSize: ResponsivePixels.size12,
  },
  suggestionText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
  },
});

export default ConversationSurface;
