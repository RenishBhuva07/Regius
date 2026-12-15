import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Play, Square } from 'lucide-react-native';

import { Fonts } from '../../../../Theme/fonts';
import { Colors, withAlpha } from '../../../../Assets/StyleUtilities/Colors';
import { VoiceOption } from '../../Components/types';
import { isLightColor } from '../../../../Theme/ThemeContext';
import ResponsivePixels from '../../../../Assets/StyleUtilities/ResponsivePixels';
import { VoiceAvatar } from './VoiceAvatar';
import { VoicePortraitBackdrop } from './VoicePortraitBackdrop';
import { getVoiceVisualTheme } from '../voiceThemes';

export interface VoiceCardItemProps {
  voice: VoiceOption;
  isSelected: boolean;
  isPreviewing: boolean;
  isPreviewLoading?: boolean;
  onSelectVoice: (voice: VoiceOption) => void;
  onTogglePreview: (voiceId: string) => void;
  isDarkMode?: boolean;
  textPrimary?: string;
  textSecondary?: string;
  borderLight?: string;
  surfaceAlt?: string;
  themeAccent?: string;
  cardBg?: string;
  reduceMotion?: boolean;
}

export const VoiceCardItem: React.FC<VoiceCardItemProps> = React.memo(
  ({
    voice,
    isSelected,
    isPreviewing,
    isPreviewLoading = false,
    onSelectVoice,
    onTogglePreview,
    isDarkMode = false,
    textPrimary = Colors.PureBlack,
    textSecondary = Colors.SubtitleGray,
    borderLight = Colors.RingBorder,
    surfaceAlt = Colors.CreamSurfaceAlt,
    themeAccent = Colors.LavenderPurple,
    cardBg = Colors.PureWhite,
    reduceMotion = false,
  }) => {
    const [cardSize, setCardSize] = useState({ width: 0, height: 0 });

    const isCardLight = cardBg ? isLightColor(cardBg) : !isDarkMode;
    const voiceTheme = getVoiceVisualTheme(voice.kokoroVoiceId);

    const avatarSize = ResponsivePixels.size52;
    const auraMargin = Math.max(6, Math.round(avatarSize * 0.08));
    const avatarFootprint = avatarSize + auraMargin * 2;
    const horizontalPadding = ResponsivePixels.size14;
    const avatarCenterX = horizontalPadding + avatarFootprint / 2;
    const avatarCenterY =
      cardSize.height > 0 ? cardSize.height / 2 : ResponsivePixels.size38;

    return (
      <View
        onLayout={e => {
          const { width, height } = e.nativeEvent.layout;
          if (width !== cardSize.width || height !== cardSize.height) {
            setCardSize({ width, height });
          }
        }}
        style={[
          styles.cardContainer,
          {
            backgroundColor: cardBg,
            borderColor: isSelected ? themeAccent : borderLight,
            borderWidth: isSelected ? 2 : 1.5,
          },
          isCardLight ? styles.cardShadowLight : styles.cardShadowDark,
        ]}
      >
        <VoicePortraitBackdrop
          theme={voiceTheme}
          width={cardSize.width}
          height={cardSize.height}
          centerX={avatarCenterX}
          centerY={avatarCenterY}
          radius={ResponsivePixels.size52}
          quiet={true}
          idPrefix={`card-${voice.id}`}
        />

        <View style={styles.cardRow}>
          <TouchableOpacity
            activeOpacity={0.78}
            style={styles.cardBodyTarget}
            onPress={() => onSelectVoice(voice)}
            accessibilityRole="button"
            accessibilityLabel={`${voice.name}, ${voice.tag}, ${voice.accent}`}
            accessibilityState={{ selected: isSelected }}
          >
            <VoiceAvatar
              kokoroVoiceId={voice.kokoroVoiceId}
              size={avatarSize}
              ringColor={voiceTheme.primaryAccent}
              ringWidth={2}
              fallbackBgColor={surfaceAlt}
              fallbackIconColor={voiceTheme.primaryAccent}
              isSpeaking={isPreviewing}
              speakingPrimaryColor={voiceTheme.primaryAccent}
              speakingSecondaryColor={voiceTheme.secondaryAccent}
              reduceMotion={reduceMotion}
            />

            <View style={styles.voiceMeta}>
              <Text
                style={[
                  styles.voiceName,
                  { color: textPrimary },
                  isSelected && styles.voiceNameSelected,
                ]}
              >
                {voice.name}
              </Text>
              <Text style={[styles.voiceMetaLine, { color: textSecondary }]}>
                {voice.tag} · {voice.accent}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.previewIconBtn,
              {
                backgroundColor: isPreviewing
                  ? withAlpha(
                      voiceTheme.primaryAccent,
                      isCardLight ? 0.16 : 0.24,
                    )
                  : surfaceAlt,
                borderColor: isPreviewing
                  ? voiceTheme.primaryAccent
                  : borderLight,
              },
            ]}
            onPress={() => onTogglePreview(voice.id)}
            accessibilityRole="button"
            accessibilityLabel={
              isPreviewing
                ? `Stop ${voice.name} preview`
                : `Preview ${voice.name}`
            }
            accessibilityState={{ busy: isPreviewLoading }}
          >
            {isPreviewLoading ? (
              <ActivityIndicator
                size="small"
                color={voiceTheme.primaryAccent}
              />
            ) : isPreviewing ? (
              <Square
                size={ResponsivePixels.size14}
                color={voiceTheme.primaryAccent}
                fill={voiceTheme.primaryAccent}
              />
            ) : (
              <Play
                size={ResponsivePixels.size14}
                color={voiceTheme.primaryAccent}
                fill={voiceTheme.primaryAccent}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: ResponsivePixels.size20,
    paddingVertical: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size14,
    overflow: 'hidden',
  },
  cardShadowLight: {
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  cardShadowDark: {
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
  },
  cardBodyTarget: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
    minHeight: ResponsivePixels.size44,
  },
  voiceMeta: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  voiceName: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size15_5,
    letterSpacing: -0.2,
  },
  voiceNameSelected: {
    fontFamily: Fonts.poppins.bold,
  },
  voiceMetaLine: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size17,
  },
  previewIconBtn: {
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VoiceCardItem;
