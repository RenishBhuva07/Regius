import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Vibration,
  useWindowDimensions,
  PixelRatio,
  AccessibilityInfo,
  findNodeHandle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../Common/Badge';
import { DailyQuoteFooter } from '../../Common/DailyQuoteFooter';
import { SubScreenHeader } from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import {
  useTheme,
  useAppTheme,
  ThemeOption,
  ThemePresetId,
} from '../../Theme';
import { useMilestones } from '../../Context/MilestoneContext';
import { SettingsBackgroundSvg } from '../Settings/Components/SettingsBackgroundSvg';
import {
  ThemeHeroCard,
  ThemeActionBar,
  ThemeFilterTabs,
  ThemeFilterTab,
  ThemePresetCard,
  ThemeLockedModal,
  ThemePaletteDoodleSvg,
} from './Components';

export const ThemeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const numColumns = windowWidth >= 340 && fontScale < 1.35 ? 2 : 1;
  const shouldReflowHeaderBadge = windowWidth < 360 || fontScale >= 1.3;
  const detailsButtonRef = useRef<any>(null);

  const {
    activeThemeId,
    setActiveThemeId,
    isDarkMode,
    Colors: themeColors,
    themePresets,
    isThemeHydrated,
  } = useTheme();
  const {
    bgMain,
    cardBg,
    textPrimary,
    textSecondary,
    canvasTextSecondary,
    borderLight,
    accent,
  } = useAppTheme();
  const { currentTier, totalCoins, isThemeUnlocked, allTiers, openMilestones } =
    useMilestones();

  const [browsedThemeId, setBrowsedThemeId] =
    useState<ThemePresetId>(activeThemeId);
  const hasUserBrowsedRef = useRef(false);

  const [activeTab, setActiveTab] = useState<ThemeFilterTab>('all');
  const [isApplying, setIsApplying] = useState(false);
  const isApplyingRef = useRef(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [detailsModalTheme, setDetailsModalTheme] =
    useState<ThemeOption | null>(null);

  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  // Sync browsed theme to hydrated applied theme until user browses manually
  useEffect(() => {
    if (isThemeHydrated && !hasUserBrowsedRef.current) {
      setBrowsedThemeId(activeThemeId);
    }
  }, [activeThemeId, isThemeHydrated]);

  const browsedTheme = useMemo(
    () => themePresets.find(t => t.id === browsedThemeId) || themePresets[0],
    [browsedThemeId, themePresets],
  );

  const isBrowsedApplied = browsedTheme.id === activeThemeId;
  const isBrowsedUnlocked = isThemeUnlocked(browsedTheme.id);
  const browsedReqTier = useMemo(
    () => allTiers.find(t => t.level === browsedTheme.requiredTierLevel),
    [allTiers, browsedTheme.requiredTierLevel],
  );

  const unlockedCount = useMemo(
    () => themePresets.filter(t => isThemeUnlocked(t.id)).length,
    [isThemeUnlocked, themePresets],
  );

  const filteredThemes = useMemo(() => {
    return themePresets.filter(theme => {
      const unlocked = isThemeUnlocked(theme.id);
      if (activeTab === 'unlocked') return unlocked;
      if (activeTab === 'locked') return !unlocked;
      return true;
    });
  }, [activeTab, isThemeUnlocked, themePresets]);

  const themeRows = useMemo(() => {
    const rows: ThemeOption[][] = [];
    for (let i = 0; i < filteredThemes.length; i += numColumns) {
      rows.push(filteredThemes.slice(i, i + numColumns));
    }
    return rows;
  }, [filteredThemes, numColumns]);

  const handleSelectPreview = useCallback((theme: ThemeOption) => {
    hasUserBrowsedRef.current = true;
    setBrowsedThemeId(theme.id);
    setApplyError(null);
  }, []);

  const handleApplyThemeOption = useCallback(
    async (targetTheme: ThemeOption): Promise<boolean> => {
      if (isApplyingRef.current) return false;
      if (!isThemeUnlocked(targetTheme.id)) return false;
      if (targetTheme.id === activeThemeId) return true;

      isApplyingRef.current = true;
      setIsApplying(true);
      setApplyError(null);

      try {
        const ok = await setActiveThemeId(targetTheme.id);
        if (ok) {
          Vibration.vibrate(35);
          Toast.show({
            type: 'success',
            text1: 'Theme Applied',
            text2: `Switched to ${targetTheme.name} palette.`,
          });
          return true;
        }
        setApplyError("Couldn't apply theme. Please try again.");
        return false;
      } catch {
        setApplyError("Couldn't apply theme. Please try again.");
        return false;
      } finally {
        isApplyingRef.current = false;
        setIsApplying(false);
      }
    },
    [activeThemeId, isThemeUnlocked, setActiveThemeId],
  );

  const handleApplyBrowsedTheme = useCallback(() => {
    void handleApplyThemeOption(browsedTheme);
  }, [browsedTheme, handleApplyThemeOption]);

  const handleViewMilestone = useCallback(() => {
    openMilestones();
  }, [openMilestones]);

  const handleCloseDetailsModal = useCallback(() => {
    setDetailsModalTheme(null);
    const node = findNodeHandle(detailsButtonRef.current);
    if (node) {
      AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, []);

  const renderHeaderBadge = useCallback(
    () => (
      <Badge
        label={`${themePresets.length} Palettes`}
        variant="yellow"
        size="sm"
        uppercase={false}
      />
    ),
    [themePresets.length],
  );

  const buttonBg =
    themeColors.ButtonBackground ||
    (isDarkMode ? Colors.PureWhite : Colors.MidnightCharcoal);
  const buttonText =
    themeColors.ButtonText ||
    (isDarkMode ? Colors.PureBlack : Colors.PureWhite);

  const progressLine =
    currentTier.level === 0
      ? `${unlockedCount} of ${themePresets.length} unlocked • Level 0: ${currentTier.title}`
      : `${unlockedCount} of ${themePresets.length} unlocked • Level ${currentTier.level}: ${currentTier.title}`;

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SettingsBackgroundSvg />

      <SubScreenHeader
        title="Prestige Themes"
        subtitle="Bespoke Luxury Color Systems"
        scrollY={scrollY}
        isScrolled={isScrolled}
        isAbsolute={false}
        rightAction={shouldReflowHeaderBadge ? undefined : renderHeaderBadge}
        backAccessibilityLabel="Back to Settings"
      />

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + ResponsivePixels.size40 },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {shouldReflowHeaderBadge ? (
          <View style={styles.reflowBadgeRow}>{renderHeaderBadge()}</View>
        ) : null}

        <ThemeHeroCard
          browsedTheme={browsedTheme}
          isApplied={isBrowsedApplied}
          isUnlocked={isBrowsedUnlocked}
          onPressPaletteDetails={setDetailsModalTheme}
          detailsButtonRef={detailsButtonRef}
        />

        <ThemeActionBar
          browsedTheme={browsedTheme}
          isApplied={isBrowsedApplied}
          isUnlocked={isBrowsedUnlocked}
          isApplying={isApplying}
          applyError={applyError}
          reqTier={browsedReqTier}
          totalCoins={totalCoins}
          cardBg={cardBg}
          borderLight={borderLight}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          buttonBg={buttonBg}
          buttonText={buttonText}
          accentColor={accent}
          onApply={handleApplyBrowsedTheme}
          onViewMilestone={handleViewMilestone}
        />

        <ThemeFilterTabs
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          totalThemes={themePresets.length}
          unlockedCount={unlockedCount}
          isDarkMode={isDarkMode}
          cardBg={cardBg}
          borderLight={borderLight}
          textSecondary={textSecondary}
          activeBg={buttonBg}
          activeText={buttonText}
        />

        <View style={styles.galleryGrid}>
          {themeRows.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.gridRow}>
              {row.map(theme => {
                const isBrowsed = browsedTheme.id === theme.id;
                const isApplied = activeThemeId === theme.id;
                const isUnlocked = isThemeUnlocked(theme.id);

                return (
                  <ThemePresetCard
                    key={theme.id}
                    theme={theme}
                    isBrowsed={isBrowsed}
                    isApplied={isApplied}
                    isUnlocked={isUnlocked}
                    isDarkMode={isDarkMode}
                    cardBg={cardBg}
                    borderLight={borderLight}
                    textPrimary={textPrimary}
                    textSecondary={textSecondary}
                    browsedOutlineColor={accent}
                    onSelectPreview={handleSelectPreview}
                  />
                );
              })}
              {numColumns === 2 && row.length === 1 ? (
                <View style={styles.gridSpacer} />
              ) : null}
            </View>
          ))}
        </View>

        <Text
          style={[styles.progressLine, { color: canvasTextSecondary }]}
          accessibilityRole="text"
        >
          {progressLine}
        </Text>

        <DailyQuoteFooter
          screen="themes"
          surface="canvas"
          doodle={<ThemePaletteDoodleSvg browsedThemeId={browsedTheme.id} />}
        />
      </Animated.ScrollView>

      <ThemeLockedModal
        visible={detailsModalTheme !== null}
        theme={detailsModalTheme}
        isApplied={
          detailsModalTheme ? detailsModalTheme.id === activeThemeId : false
        }
        isUnlocked={
          detailsModalTheme ? isThemeUnlocked(detailsModalTheme.id) : false
        }
        isApplying={isApplying}
        applyError={applyError}
        allTiers={allTiers}
        totalCoins={totalCoins}
        isDarkMode={isDarkMode}
        cardBg={cardBg}
        borderLight={borderLight}
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        buttonBg={buttonBg}
        buttonText={buttonText}
        onClose={handleCloseDetailsModal}
        onApplyTheme={async theme => {
          const ok = await handleApplyThemeOption(theme);
          if (ok) {
            handleCloseDetailsModal();
          }
        }}
        onOpenMilestones={() => {
          setDetailsModalTheme(null);
          openMilestones();
        }}
      />
    </View>
  );
};

export default ThemeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: ResponsivePixels.size10,
  },
  reflowBadgeRow: {
    alignItems: 'center',
    marginBottom: ResponsivePixels.size10,
  },
  galleryGrid: {
    paddingHorizontal: ResponsivePixels.size12,
    gap: ResponsivePixels.size12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: ResponsivePixels.size12,
  },
  gridSpacer: {
    flex: 1,
  },
  progressLine: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    textAlign: 'center',
    marginTop: ResponsivePixels.size16,
    paddingHorizontal: ResponsivePixels.size16,
  },
});
