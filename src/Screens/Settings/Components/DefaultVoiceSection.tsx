import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Animated,
  ActivityIndicator,
  AccessibilityInfo,
  NativeSyntheticEvent,
  NativeScrollEvent,
  useWindowDimensions,
  Alert,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  Play,
  Square,
  Headphones,
  ChevronRight,
  RotateCcw,
} from 'lucide-react-native';
import { Typography } from '../../../Theme/Typographys';
import { Fonts } from '../../../Theme/fonts';
import {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { HeaderActionButton } from '../../../Common/HeaderActionButton';
import { useTheme, isLightColor } from '../../../Theme/ThemeContext';
import { VoiceOption, useSettingsTheme } from './types';
import { KokoroTTSService } from '../../../Services/Kokoro/KokoroTTSService';
import { VoiceAvatar } from '../VoiceStudio/Components/VoiceAvatar';
import { getVoiceVisualTheme } from '../VoiceStudio/voiceThemes';
import { RegiusCopy } from '../../../Utils/regiusCopy';

interface DefaultVoiceSectionProps {
  selectedVoice: VoiceOption;
  voices: VoiceOption[];
  onSelectVoice: (voice: VoiceOption) => void;
  onOpenVoiceStudio: () => void;
  isPlayingPreview: boolean;
  isPreparingPreview?: boolean;
  playingVoiceId: string | null;
  onTogglePreview: (voiceId: string) => void;
  waveAnims?: Animated.Value[];
  speechSpeed?: number;
  onChangeSpeechSpeed?: (speed: number) => void;
  autoSpeakReplies: boolean;
  onToggleAutoSpeakReplies: (val: boolean) => void;
  onResetDefaults?: () => void;
}

export const DefaultVoiceSection: React.FC<DefaultVoiceSectionProps> = ({
  selectedVoice,
  voices,
  onSelectVoice,
  onOpenVoiceStudio,
  isPlayingPreview,
  isPreparingPreview = false,
  playingVoiceId,
  onTogglePreview,
  autoSpeakReplies,
  onToggleAutoSpeakReplies,
  onResetDefaults,
}) => {
  const {
    isDarkMode,
    cardBg,
    surfaceAlt,
    textPrimary,
    textSecondary,
    canvasTextPrimary,
    borderLight,
    accent,
  } = useSettingsTheme();
  const { activeThemeId } = useTheme();
  const { fontScale } = useWindowDimensions();

  const themeAccent =
    activeThemeId === 'cyprus_sand'
      ? isDarkMode
        ? StaticColors.CyprusTealLight
        : StaticColors.CyprusTeal
      : accent;

  const isCardLight = isLightColor(cardBg);
  const trayBgColor = isCardLight
    ? StaticColors.CreamSurfaceMuted
    : surfaceAlt || StaticColors.DarkSurfaceAlt;
  const trayBorderColor = isCardLight
    ? StaticColors.RingBorder
    : StaticColors.CarbonSlate;

  const selectedVoiceTheme = getVoiceVisualTheme(selectedVoice.kokoroVoiceId);
  const isCurrentVoicePlaying =
    isPlayingPreview && playingVoiceId === selectedVoice.id;
  const isCurrentVoicePreparing =
    isPreparingPreview && playingVoiceId === selectedVoice.id;

  const [onDeviceAvailable, setOnDeviceAvailable] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [traySize, setTraySize] = useState({ width: 0, height: 0 });
  const [contentWidth, setContentWidth] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const pickerScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const itemLayoutsRef = useRef<Record<string, { x: number; width: number }>>(
    {},
  );
  const hasAutoScrolledOnEntryRef = useRef(false);
  const scrollOffsetRef = useRef(0);

  const updateEdgeCues = useCallback(
    (offsetX: number, viewW: number, totalW: number) => {
      if (viewW <= 0 || totalW <= viewW + 4) {
        setCanScrollLeft(false);
        setCanScrollRight(false);
        return;
      }
      setCanScrollLeft(offsetX > 4);
      setCanScrollRight(offsetX + viewW < totalW - 4);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    KokoroTTSService.isOnDeviceVoiceAvailable(selectedVoice.kokoroVoiceId)
      .then(avail => {
        if (active) setOnDeviceAvailable(avail);
      })
      .catch(() => {
        if (active) setOnDeviceAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [selectedVoice.kokoroVoiceId]);

  useEffect(() => {
    let active = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(enabled => {
        if (active && typeof enabled === 'boolean') {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => {
        if (active) setReduceMotion(enabled);
      },
    );
    return () => {
      active = false;
      sub?.remove?.();
    };
  }, []);

  // Scroll saved voice into view once on entry if offscreen; never snap back afterward
  useEffect(() => {
    if (hasAutoScrolledOnEntryRef.current) return;
    if (traySize.width <= 0 || contentWidth <= 0) return;

    const layout = itemLayoutsRef.current[selectedVoice.id];
    if (!layout) return;

    hasAutoScrolledOnEntryRef.current = true;
    const itemRight = layout.x + layout.width;
    if (itemRight > traySize.width || layout.x < 0) {
      const targetX = Math.max(
        0,
        Math.min(
          contentWidth - traySize.width,
          layout.x - (traySize.width - layout.width) / 2,
        ),
      );
      scrollOffsetRef.current = targetX;
      pickerScrollRef.current?.scrollTo({ x: targetX, animated: false });
      updateEdgeCues(targetX, traySize.width, contentWidth);
    } else {
      updateEdgeCues(scrollOffsetRef.current, traySize.width, contentWidth);
    }
  }, [selectedVoice.id, traySize.width, contentWidth, updateEdgeCues]);

  const handlePickerScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      const viewW = e.nativeEvent.layoutMeasurement.width;
      const totalW = e.nativeEvent.contentSize.width;
      scrollOffsetRef.current = x;
      updateEdgeCues(x, viewW, totalW);
    },
    [updateEdgeCues],
  );

  const capabilityCopy = onDeviceAvailable
    ? RegiusCopy.voice.capabilityReady
    : RegiusCopy.voice.capabilityPreviewsOnly;
  const playbackFeedback = isCurrentVoicePreparing
    ? `Preparing ${selectedVoice.name} preview…`
    : isCurrentVoicePlaying
    ? `Playing ${selectedVoice.name} preview`
    : null;

  const isLargeText = fontScale > 1.2;

  const renderVoicePickerItem = (voice: VoiceOption) => {
    const isSelected = voice.id === selectedVoice.id;
    const voiceTheme = getVoiceVisualTheme(voice.kokoroVoiceId);
    const isVoicePlaying = isPlayingPreview && playingVoiceId === voice.id;

    return (
      <TouchableOpacity
        key={voice.id}
        activeOpacity={0.82}
        onLayout={e => {
          const { x, width } = e.nativeEvent.layout;
          itemLayoutsRef.current[voice.id] = { x, width };
        }}
        style={[
          styles.roundVoiceItem,
          isLargeText && styles.roundVoiceItemLargeText,
        ]}
        onPress={() => onSelectVoice(voice)}
        accessibilityRole="button"
        accessibilityLabel={voice.name}
        accessibilityState={{ selected: isSelected }}
      >
        <View
          style={[
            styles.pickerRingSlot,
            {
              borderColor: isSelected ? themeAccent : 'transparent',
            },
          ]}
        >
          <VoiceAvatar
            kokoroVoiceId={voice.kokoroVoiceId}
            size={ResponsivePixels.size46}
            ringColor={voiceTheme.primaryAccent}
            ringWidth={1.5}
            fallbackBgColor={voice.bgColor}
            fallbackIconColor={voiceTheme.primaryAccent}
            isSpeaking={isVoicePlaying}
            speakingPrimaryColor={voiceTheme.primaryAccent}
            speakingSecondaryColor={voiceTheme.secondaryAccent}
            reduceMotion={reduceMotion}
          />
        </View>

        <Text
          style={[
            styles.roundVoiceName,
            {
              color: isSelected ? themeAccent : textPrimary,
              fontFamily: isSelected
                ? Fonts.poppins.semiBold
                : Fonts.poppins.medium,
            },
          ]}
          numberOfLines={isLargeText ? 2 : 1}
        >
          {voice.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Section Header: Title + Voice Studio CTA */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Headphones
            size={ResponsivePixels.size18}
            color={themeAccent}
            strokeWidth={2.4}
          />
          <Text
            style={[styles.sectionTitle, { color: canvasTextPrimary }]}
            numberOfLines={2}
          >
            {RegiusCopy.voice.sectionTitle}
          </Text>
        </View>

        <HeaderActionButton
          label={RegiusCopy.voice.studioAction}
          icon={ChevronRight}
          iconPosition="right"
          onPress={onOpenVoiceStudio}
          accessibilityLabel="Open Voice Studio"
        />
      </View>

      {/* Active Voice Bento Card */}
      <View
        style={[
          styles.activeVoiceCard,
          {
            backgroundColor: cardBg,
            borderColor:
              activeThemeId === 'cyprus_sand'
                ? StaticColors.CyprusBorderDarkCard
                : isDarkMode
                ? withAlpha(StaticColors.PureWhite, 0.12)
                : StaticColors.PureWhite,
            borderBottomColor:
              activeThemeId === 'cyprus_sand'
                ? StaticColors.SandstoneBorder
                : isDarkMode
                ? StaticColors.DarkSurfaceDeep
                : StaticColors.WarmStoneBorder,
            shadowColor:
              activeThemeId === 'cyprus_sand'
                ? withAlpha(StaticColors.CyprusTeal, 0.16)
                : isDarkMode
                ? StaticColors.PureBlack
                : withAlpha(StaticColors.LavenderPurple, 0.16),
          },
        ]}
      >
        {/* 1. Portrait-led Current Voice Row */}
        <View style={styles.voiceTopRow}>
          <VoiceAvatar
            kokoroVoiceId={selectedVoice.kokoroVoiceId}
            size={ResponsivePixels.size56}
            ringColor={selectedVoiceTheme.primaryAccent}
            ringWidth={2}
            fallbackBgColor={selectedVoice.bgColor}
            fallbackIconColor={selectedVoiceTheme.primaryAccent}
            isSpeaking={isCurrentVoicePlaying}
            speakingPrimaryColor={selectedVoiceTheme.primaryAccent}
            speakingSecondaryColor={selectedVoiceTheme.secondaryAccent}
            reduceMotion={reduceMotion}
          />

          <View style={styles.voiceMeta}>
            <Text style={[styles.voiceNameText, { color: textPrimary }]}>
              {selectedVoice.name}
            </Text>
            <Text style={[styles.voiceSubtitle, { color: textSecondary }]}>
              {selectedVoice.tag} · {selectedVoice.accent}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.playPauseCircleBtn,
              {
                backgroundColor: isCurrentVoicePlaying
                  ? withAlpha(
                      selectedVoiceTheme.primaryAccent,
                      isDarkMode ? 0.24 : 0.14,
                    )
                  : withAlpha(
                      selectedVoiceTheme.primaryAccent,
                      isDarkMode ? 0.14 : 0.1,
                    ),
                borderColor: withAlpha(
                  selectedVoiceTheme.primaryAccent,
                  isCurrentVoicePlaying ? 0.9 : 0.45,
                ),
              },
            ]}
            onPress={() => onTogglePreview(selectedVoice.id)}
            accessibilityRole="button"
            accessibilityLabel={
              isCurrentVoicePlaying
                ? `Stop ${selectedVoice.name} preview`
                : `Preview ${selectedVoice.name}`
            }
            accessibilityState={{ busy: isCurrentVoicePreparing }}
          >
            {isCurrentVoicePreparing ? (
              <ActivityIndicator
                size="small"
                color={selectedVoiceTheme.primaryAccent}
              />
            ) : isCurrentVoicePlaying ? (
              <Square
                size={ResponsivePixels.size14}
                color={selectedVoiceTheme.primaryAccent}
                fill={selectedVoiceTheme.primaryAccent}
              />
            ) : (
              <Play
                size={ResponsivePixels.size14}
                color={selectedVoiceTheme.primaryAccent}
                fill={selectedVoiceTheme.primaryAccent}
                style={styles.playIconOffset}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* 2. Compact Capability & Playback Status */}
        <View style={styles.capabilityRow}>
          <Headphones
            size={ResponsivePixels.size12}
            color={textSecondary}
            strokeWidth={2.2}
          />
          <Text style={[styles.capabilityText, { color: textSecondary }]}>
            {playbackFeedback || capabilityCopy}
          </Text>
        </View>

        {/* 3. Recessed Portrait Picker Tray for All Seven Voices */}
        <View
          onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setTraySize({ width, height });
            updateEdgeCues(scrollOffsetRef.current, width, contentWidth);
          }}
          style={[
            styles.pickerTray,
            {
              backgroundColor: trayBgColor,
              borderColor: trayBorderColor,
            },
          ]}
        >
          {/* Decorative inner depth: top shadow + bottom highlight */}
          {traySize.width > 0 && traySize.height > 0 && (
            <View
              pointerEvents="none"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={StyleSheet.absoluteFill}
            >
              <Svg width={traySize.width} height={traySize.height}>
                <Defs>
                  <LinearGradient
                    id="trayTopShadow"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <Stop
                      offset="0%"
                      stopColor={StaticColors.PureBlack}
                      stopOpacity={isCardLight ? 0.08 : 0.34}
                    />
                    <Stop
                      offset="100%"
                      stopColor={StaticColors.PureBlack}
                      stopOpacity={0}
                    />
                  </LinearGradient>
                  <LinearGradient
                    id="trayBottomHighlight"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <Stop
                      offset="0%"
                      stopColor={StaticColors.PureWhite}
                      stopOpacity={0}
                    />
                    <Stop
                      offset="100%"
                      stopColor={StaticColors.PureWhite}
                      stopOpacity={isCardLight ? 0.72 : 0.08}
                    />
                  </LinearGradient>
                </Defs>
                <Rect
                  x={0}
                  y={0}
                  width={traySize.width}
                  height={ResponsivePixels.size16}
                  fill="url(#trayTopShadow)"
                />
                <Rect
                  x={0}
                  y={Math.max(0, traySize.height - ResponsivePixels.size8)}
                  width={traySize.width}
                  height={ResponsivePixels.size8}
                  fill="url(#trayBottomHighlight)"
                />
              </Svg>
            </View>
          )}

          <ScrollView
            ref={pickerScrollRef}
            horizontal
            directionalLockEnabled={true}
            showsHorizontalScrollIndicator={false}
            onScroll={handlePickerScroll}
            scrollEventThrottle={16}
            onContentSizeChange={w => {
              setContentWidth(w);
              updateEdgeCues(scrollOffsetRef.current, traySize.width, w);
            }}
            contentContainerStyle={styles.voicePillsScrollContent}
          >
            {voices.map(renderVoicePickerItem)}
          </ScrollView>

          {/* Subtle edge fade cues only on sides with more content */}
          {canScrollLeft && traySize.height > 0 && (
            <View
              pointerEvents="none"
              style={[styles.edgeCue, styles.edgeCueLeft]}
            >
              <Svg width={ResponsivePixels.size18} height={traySize.height}>
                <Defs>
                  <LinearGradient
                    id="trayLeftFade"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop
                      offset="0%"
                      stopColor={trayBgColor}
                      stopOpacity={0.92}
                    />
                    <Stop
                      offset="100%"
                      stopColor={trayBgColor}
                      stopOpacity={0}
                    />
                  </LinearGradient>
                </Defs>
                <Rect
                  x={0}
                  y={0}
                  width={ResponsivePixels.size18}
                  height={traySize.height}
                  fill="url(#trayLeftFade)"
                />
              </Svg>
            </View>
          )}

          {canScrollRight && traySize.height > 0 && (
            <View
              pointerEvents="none"
              style={[styles.edgeCue, styles.edgeCueRight]}
            >
              <Svg width={ResponsivePixels.size18} height={traySize.height}>
                <Defs>
                  <LinearGradient
                    id="trayRightFade"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop
                      offset="0%"
                      stopColor={trayBgColor}
                      stopOpacity={0}
                    />
                    <Stop
                      offset="100%"
                      stopColor={trayBgColor}
                      stopOpacity={0.92}
                    />
                  </LinearGradient>
                </Defs>
                <Rect
                  x={0}
                  y={0}
                  width={ResponsivePixels.size18}
                  height={traySize.height}
                  fill="url(#trayRightFade)"
                />
              </Svg>
            </View>
          )}
        </View>

        {/* 4. Spoken Responses Toggle */}
        <View
          style={[styles.voiceTogglesBlock, { borderTopColor: borderLight }]}
        >
          <View style={styles.toggleRow}>
            <View style={styles.toggleMeta}>
              <Text style={[styles.toggleTitle, { color: textPrimary }]}>
                {RegiusCopy.voice.spokenResponsesTitle}
              </Text>
              <Text style={[styles.toggleDesc, { color: textSecondary }]}>
                {RegiusCopy.voice.spokenResponsesDesc}
              </Text>
            </View>
            <Switch
              value={autoSpeakReplies}
              onValueChange={onToggleAutoSpeakReplies}
              trackColor={{
                false: StaticColors.FogGrey,
                true: themeAccent,
              }}
              thumbColor={StaticColors.PureWhite}
              accessibilityLabel={RegiusCopy.voice.spokenResponsesTitle}
              accessibilityState={{ checked: autoSpeakReplies }}
            />
          </View>
        </View>

        {/* 5. Restore Voice Defaults Action */}
        {onResetDefaults && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.insideResetRow, { borderTopColor: borderLight }]}
            onPress={() => {
              Alert.alert(
                RegiusCopy.voice.restoreConfirmTitle,
                RegiusCopy.voice.restoreConfirmMessage,
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Restore',
                    onPress: () => onResetDefaults(),
                  },
                ],
              );
            }}
            accessibilityRole="button"
            accessibilityLabel={RegiusCopy.voice.restoreDefaults}
          >
            <RotateCcw
              size={ResponsivePixels.size12}
              color={themeAccent}
              strokeWidth={2.2}
            />
            <Text style={[styles.insideResetText, { color: themeAccent }]}>
              {RegiusCopy.voice.restoreDefaults}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: ResponsivePixels.size24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: ResponsivePixels.size8,
    columnGap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size12,
  },
  sectionTitleWithIcon: {
    flex: 1,
    minWidth: ResponsivePixels.size160,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  sectionTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size17,
    flexShrink: 1,
  },
  activeVoiceCard: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: ResponsivePixels.size16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  voiceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  voiceMeta: {
    flex: 1,
    justifyContent: 'center',
    gap: ResponsivePixels.size2,
  },
  voiceNameText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size18,
  },
  voiceSubtitle: {
    ...Typography.bodySmallPoppinsRegular,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size17,
  },
  playPauseCircleBtn: {
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  playIconOffset: {
    marginLeft: ResponsivePixels.size2,
  },
  capabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
    marginTop: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size12,
  },
  capabilityText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size16,
    flex: 1,
  },
  pickerTray: {
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  voicePillsScrollContent: {
    paddingHorizontal: ResponsivePixels.size12,
    paddingTop: ResponsivePixels.size12,
    paddingBottom: ResponsivePixels.size12,
    gap: ResponsivePixels.size8,
  },
  roundVoiceItem: {
    alignItems: 'center',
    width: ResponsivePixels.size64,
  },
  roundVoiceItemLargeText: {
    width: ResponsivePixels.size76,
  },
  pickerRingSlot: {
    borderRadius: ResponsivePixels.size32,
    borderWidth: 2,
    padding: ResponsivePixels.size2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundVoiceName: {
    fontSize: ResponsivePixels.size11,
    marginTop: ResponsivePixels.size4,
    textAlign: 'center',
  },
  edgeCue: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: ResponsivePixels.size18,
  },
  edgeCueLeft: {
    left: 0,
  },
  edgeCueRight: {
    right: 0,
  },
  voiceTogglesBlock: {
    marginTop: ResponsivePixels.size14,
    paddingTop: ResponsivePixels.size12,
    borderTopWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleMeta: {
    flex: 1,
    paddingRight: ResponsivePixels.size12,
  },
  toggleTitle: {
    ...Typography.bodyMediumPoppinsSemiBold,
    fontSize: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size2,
  },
  toggleDesc: {
    ...Typography.bodySmallPoppinsRegular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size16,
  },
  insideResetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size6,
    marginTop: ResponsivePixels.size12,
    paddingTop: ResponsivePixels.size10,
    borderTopWidth: 1,
  },
  insideResetText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
    color: StaticColors.LavenderPurple,
  },
});

export default DefaultVoiceSection;
