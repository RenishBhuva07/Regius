import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  Pressable,
  AccessibilityInfo,
  Easing,
  TextInput,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ScrollView,
} from 'react-native';
import { Send, ClipboardList, BellRing, Flame } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { Fonts } from '../../../Theme/fonts';
import { useTheme } from '../../../Theme/ThemeContext';
import { VoiceAssistantState } from '../../../Services/Voice/VoiceStateMachine';
import {
  DEFAULT_WAKE_WORD_PHRASE,
  DEFAULT_WAKE_WORD_PRESET,
} from '../../../Services/WakeWord/WakeWordPresets';
import { extractNameFromPhrase } from '../../../Services/WakeWord/WakeWordDetectionEngine';

import {
  AssistantHeader,
  AssistantOrb,
  ConversationSurface,
  VoiceInputControls,
  VoiceAcousticDoodleSvg,
  QUICK_SUGGESTIONS,
  SuggestionItem,
  getAssistantTheme,
  normalizeAssistantState,
  AssistantVisualState,
  VoiceAssistantSheetProps,
} from './VoiceAssistant';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export type {
  VoiceAssistantState,
  AssistantVisualState,
  VoiceAssistantSheetProps,
};
export { normalizeAssistantState };

export const VoiceAssistantSheet: React.FC<VoiceAssistantSheetProps> = ({
  visible,
  onClose,
  onActionSelected,
  assistantState = 'listening',
  assistantName: propAssistantName,
  wakeWordPhrase = DEFAULT_WAKE_WORD_PHRASE,
  greetingText,
  activeVoiceName,
  liveTranscript,
  lastSpokenCommand,
  confirmedActionTitle,
  confirmedActionBody,
  resultSummary,
  spokenResponseText,
  pendingClarification,
  errorMessage,
  micUnavailableReason,
  speechFailed: _speechFailed,
  typedCommand: propTypedCommand,
  onChangeTypedCommand,
  onStopListening,
  onOpenSettings,
  onMicPress,
  onSubmitTypedCommand,
  onRetrySpeech: _onRetrySpeech,
  onInterruptSpeech,
}) => {
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const theme = useMemo(() => getAssistantTheme(isDarkMode), [isDarkMode]);
  const currentState = normalizeAssistantState(assistantState);

  // Dynamic assistant identity resolution
  const resolvedAssistantName = useMemo(() => {
    if (propAssistantName) return propAssistantName;
    if (wakeWordPhrase) {
      const extracted = extractNameFromPhrase(wakeWordPhrase);
      if (extracted) return extracted;
    }
    return DEFAULT_WAKE_WORD_PRESET?.name || 'Regius';
  }, [propAssistantName, wakeWordPhrase]);

  // Suggestions toggle & typed command state
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const [localTypedCommand, setLocalTypedCommand] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const typedCommand =
    propTypedCommand !== undefined ? propTypedCommand : localTypedCommand;

  const updateTypedCommand = useCallback(
    (next: string) => {
      if (onChangeTypedCommand) {
        onChangeTypedCommand(next);
      } else {
        setLocalTypedCommand(next);
      }
    },
    [onChangeTypedCommand],
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, e => {
      setKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Presentation Animations
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const trayOpacity = useRef(new Animated.Value(0)).current;
  const trayTranslateY = useRef(
    new Animated.Value(ResponsivePixels.size10),
  ).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(enabled => setReduceMotion(Boolean(enabled)))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => setReduceMotion(Boolean(enabled)),
    );
    return () => {
      sub?.remove?.();
    };
  }, []);

  // Slide-up animation on appearance
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 9,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(SCREEN_HEIGHT);
      backdropAnim.setValue(0);
      setSuggestionsVisible(false);
      setKeyboardHeight(0);
      if (!onChangeTypedCommand) {
        setLocalTypedCommand('');
      }
    }
  }, [visible, slideAnim, backdropAnim, onChangeTypedCommand]);

  // Smooth dismiss animation
  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 220,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  }, [onClose, slideAnim, backdropAnim]);

  const toggleSuggestions = useCallback(() => {
    setSuggestionsVisible(prev => {
      const next = !prev;
      if (next) {
        onStopListening?.();
      }
      return next;
    });
  }, [onStopListening]);

  // Exit prompt-browsing mode whenever Sia enters an active state
  useEffect(() => {
    if (
      currentState !== 'idle' &&
      currentState !== 'unrecognized' &&
      currentState !== 'error'
    ) {
      setSuggestionsVisible(false);
    }
  }, [currentState]);

  // Short fade and gentle rise when the suggestion tray opens
  useEffect(() => {
    if (suggestionsVisible) {
      if (reduceMotion) {
        trayOpacity.setValue(1);
        trayTranslateY.setValue(0);
        return;
      }
      trayOpacity.setValue(0);
      trayTranslateY.setValue(ResponsivePixels.size10);
      Animated.parallel([
        Animated.timing(trayOpacity, {
          toValue: 1,
          duration: 210,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(trayTranslateY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      trayOpacity.setValue(0);
      trayTranslateY.setValue(reduceMotion ? 0 : ResponsivePixels.size10);
    }
  }, [suggestionsVisible, reduceMotion, trayOpacity, trayTranslateY]);

  const handleSubmitTyped = useCallback(() => {
    const trimmed = typedCommand.trim();
    if (!trimmed) return;
    updateTypedCommand('');
    if (onSubmitTypedCommand) {
      onSubmitTypedCommand(trimmed);
    } else if (onActionSelected) {
      onActionSelected(trimmed);
    }
  }, [typedCommand, updateTypedCommand, onSubmitTypedCommand, onActionSelected]);

  const handleSelectExample = useCallback(
    (command: string) => {
      updateTypedCommand(command);
      inputRef.current?.focus();
    },
    [updateTypedCommand],
  );

  const handleSelectClarification = useCallback(
    (option: string) => {
      if (onActionSelected) {
        onActionSelected(option);
      } else if (onSubmitTypedCommand) {
        onSubmitTypedCommand(option);
      }
    },
    [onActionSelected, onSubmitTypedCommand],
  );

  if (!visible && currentState === 'idle') {
    return null;
  }

  const isSpeaking =
    currentState === 'speaking' ||
    currentState === 'responding' ||
    currentState === 'greeting';

  const showPromptStrip = suggestionsVisible;

  const getSuggestionStyle = (category: SuggestionItem['category']) => {
    if (category === 'task') {
      return {
        iconBg: Colors.WorkSoftHighlight,
        iconColor: Colors.BadgeYellowText,
        Icon: ClipboardList,
      };
    }
    if (category === 'reminder') {
      return {
        iconBg: Colors.BadgeGreenBg,
        iconColor: Colors.GreenGracious,
        Icon: BellRing,
      };
    }
    return {
      iconBg: Colors.PerkCoralLightBg,
      iconColor: Colors.SvgCoralMist,
      Icon: Flame,
    };
  };

  const handleMicAction = () => {
    setSuggestionsVisible(false);
    if (isSpeaking && onInterruptSpeech) {
      onInterruptSpeech();
    } else if (onMicPress) {
      onMicPress();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.modalRoot}>
        {/* Dimming Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.7],
              }),
            },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Dismiss voice assistant"
          />
        </Animated.View>

        {/* Sheet surface */}
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: theme.background,
              paddingTop: Math.max(
                insets.top + ResponsivePixels.size6,
                ResponsivePixels.size20,
              ),
              paddingBottom:
                keyboardHeight > 0
                  ? Platform.OS === 'android'
                    ? keyboardHeight + ResponsivePixels.size8
                    : ResponsivePixels.size8
                  : Math.max(
                      insets.bottom + ResponsivePixels.size8,
                      ResponsivePixels.size20,
                    ),
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <KeyboardAvoidingView
            style={styles.keyboardAvoid}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* Background doodles */}
            <VoiceAcousticDoodleSvg
              isDarkMode={theme.isDarkMode}
              state={currentState}
            />

            {/* Header */}
            <AssistantHeader
              assistantName={resolvedAssistantName}
              state={currentState}
              theme={theme}
              onOpenSettings={onOpenSettings}
            />

            {/* Scrollable Content Region */}
            <ScrollView
              style={styles.contentScroll}
              contentContainerStyle={styles.contentScrollInner}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {keyboardHeight === 0 ? (
                <View style={styles.orbWrapper} pointerEvents="none">
                  <AssistantOrb
                    state={currentState}
                    isPaused={showPromptStrip}
                    theme={theme}
                  />
                </View>
              ) : null}

              <View style={styles.conversationWrapper}>
                <ConversationSurface
                  state={currentState}
                  assistantName={resolvedAssistantName}
                  liveTranscript={liveTranscript}
                  lastSpokenCommand={lastSpokenCommand}
                  confirmedActionTitle={confirmedActionTitle}
                  confirmedActionBody={confirmedActionBody}
                  resultSummary={resultSummary}
                  spokenResponseText={spokenResponseText}
                  greetingText={greetingText}
                  activeVoiceName={activeVoiceName}
                  pendingClarification={pendingClarification}
                  errorMessage={errorMessage}
                  micUnavailableReason={micUnavailableReason}
                  theme={theme}
                  showSuggestions={false}
                  onSelectClarificationOption={handleSelectClarification}
                />
              </View>
            </ScrollView>

            {/* Horizontal single-line cloud-inspired voice prompts above the bottom dock */}
            {showPromptStrip ? (
              <Animated.View
                style={[
                  styles.promptsStripWrapper,
                  {
                    opacity: trayOpacity,
                    transform: [{ translateY: trayTranslateY }],
                  },
                ]}
              >
                <ScrollView
                  horizontal
                  style={styles.promptsScroll}
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.promptsStripContent}
                >
                  {QUICK_SUGGESTIONS.map((item, idx) => {
                    const pill = getSuggestionStyle(item.category);
                    const IconComponent = pill.Icon;
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.promptChipShadow,
                          {
                            shadowOpacity: theme.isDarkMode ? 0.26 : 0.14,
                          },
                        ]}
                        accessible
                        accessibilityLabel={`Example prompt: ${item.label}`}
                      >
                        <View
                          style={[
                            styles.promptChip,
                            {
                              borderColor: withAlpha(
                                Colors.LavenderPurple,
                                theme.isDarkMode ? 0.26 : 0.14,
                              ),
                            },
                          ]}
                        >
                          <View
                            pointerEvents="none"
                            style={styles.capsuleTopHighlight}
                          />
                          <View
                            style={[
                              styles.promptIconHalo,
                              { backgroundColor: pill.iconBg },
                            ]}
                          >
                            <IconComponent
                              size={ResponsivePixels.size13}
                              color={pill.iconColor}
                              strokeWidth={2.2}
                            />
                          </View>
                          <Text style={styles.promptText} numberOfLines={1}>
                            {item.label}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </Animated.View>
            ) : null}

            {/* Typed command composer hidden; underlying typed-command state & handlers preserved for later use
            <View style={styles.typedInputWrapper}>
              <View
                style={[
                  styles.typedInputRow,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <TextInput
                  ref={inputRef}
                  value={typedCommand}
                  onChangeText={updateTypedCommand}
                  onSubmitEditing={handleSubmitTyped}
                  returnKeyType="send"
                  placeholder={
                    pendingClarification
                      ? 'Type your reply...'
                      : `Type a command for ${resolvedAssistantName}...`
                  }
                  placeholderTextColor={theme.textMuted}
                  style={[styles.typedInput, { color: theme.textPrimary }]}
                  accessibilityLabel="Type a command for Sia"
                />
                <Pressable
                  onPress={handleSubmitTyped}
                  disabled={!typedCommand.trim()}
                  style={({ pressed }) => [
                    styles.sendBtn,
                    {
                      backgroundColor: typedCommand.trim()
                        ? theme.accent
                        : withAlpha(theme.textMuted, 0.2),
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Send typed command"
                >
                  <Send
                    size={ResponsivePixels.size16}
                    color={typedCommand.trim() ? Colors.PureWhite : theme.textMuted}
                    strokeWidth={2.3}
                  />
                </Pressable>
              </View>
            </View>
            */}

            {/* Controls */}
            <View style={styles.dockContainer}>
              <VoiceInputControls
                state={currentState}
                micUnavailable={Boolean(micUnavailableReason)}
                isPromptsActive={showPromptStrip}
                onMicPress={handleMicAction}
                onClose={handleClose}
                onToggleSuggestions={toggleSuggestions}
                theme={theme}
              />
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: Colors.Transparent,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.PureBlack,
  },
  sheetContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  keyboardAvoid: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
  },
  typedInputWrapper: {
    width: '100%',
    paddingHorizontal: ResponsivePixels.size16,
    paddingBottom: ResponsivePixels.size4,
    zIndex: 20,
    elevation: 20,
  },
  typedInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1,
    paddingLeft: ResponsivePixels.size16,
    paddingRight: ResponsivePixels.size6,
    paddingVertical: ResponsivePixels.size4,
  },
  typedInput: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size8,
  },
  sendBtn: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    borderRadius: ResponsivePixels.size18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentScroll: {
    flex: 1,
    width: '100%',
  },
  contentScrollInner: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: ResponsivePixels.size16,
    paddingTop: ResponsivePixels.size4,
    paddingBottom: ResponsivePixels.size8,
  },
  orbWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ResponsivePixels.size4,
    marginBottom: -ResponsivePixels.size40,
  },
  promptsStripWrapper: {
    width: '100%',
    zIndex: 20,
    overflow: 'visible',
    backgroundColor: Colors.Transparent,
  },
  promptsScroll: {
    overflow: 'visible',
    backgroundColor: Colors.Transparent,
  },
  promptsStripContent: {
    paddingHorizontal: ResponsivePixels.size18,
    paddingTop: ResponsivePixels.size10,
    paddingBottom: ResponsivePixels.size20,
    gap: ResponsivePixels.size16,
    alignItems: 'center',
  },
  promptChipShadow: {
    borderRadius: ResponsivePixels.size24,
    backgroundColor: Colors.PickerTimeSheenMid,
    overflow: 'visible',
    ...Platform.select({
      ios: {
        shadowColor: Colors.PerkLavenderDarkBorder,
        shadowOffset: { width: 0, height: ResponsivePixels.size4 },
        shadowRadius: ResponsivePixels.size14,
      },
      android: {
        shadowColor: Colors.PerkLavenderDarkBorder,
        elevation: 4,
      },
    }),
  },
  promptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PickerTimeSheenMid,
    paddingLeft: ResponsivePixels.size7,
    paddingRight: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size24,
    borderWidth: StyleSheet.hairlineWidth,
    gap: ResponsivePixels.size7,
    overflow: 'hidden',
  },
  capsuleTopHighlight: {
    position: 'absolute',
    top: 0,
    left: ResponsivePixels.size12,
    right: ResponsivePixels.size12,
    height: ResponsivePixels.size1 + 0.5,
    borderRadius: ResponsivePixels.size1,
    backgroundColor: Colors.PureWhite,
  },
  promptIconHalo: {
    width: ResponsivePixels.size22,
    height: ResponsivePixels.size22,
    borderRadius: ResponsivePixels.size11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.VoiceInkText,
    includeFontPadding: false,
  },
  conversationWrapper: {
    width: '100%',
    marginTop: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  dockContainer: {
    width: '100%',
    paddingHorizontal: ResponsivePixels.size16,
    paddingBottom: ResponsivePixels.size6,
  },
});

export default VoiceAssistantSheet;
