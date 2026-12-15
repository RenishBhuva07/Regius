import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Modal, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
  }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => false),
    navigate: mockNavigate,
  })),
}));

jest.mock('../src/Navigators/Navigator', () => ({
  navigate: (...args: any[]) => mockNavigate(...args),
  goBack: () => mockGoBack(),
}));

jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
}));

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(async () => {}),
    updateOptions: jest.fn(async () => {}),
    reset: jest.fn(async () => {}),
    add: jest.fn(async () => {}),
    play: jest.fn(async () => {}),
    stop: jest.fn(async () => {}),
    pause: jest.fn(async () => {}),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    getPlaybackState: jest.fn(async () => ({ state: 'none' })),
  },
  Capability: { Play: 0, Pause: 1, Stop: 2 },
  Event: {
    PlaybackQueueEnded: 'playback-queue-ended',
    PlaybackState: 'playback-state',
    PlaybackError: 'playback-error',
  },
  State: {
    None: 'none',
    Playing: 'playing',
    Paused: 'paused',
    Stopped: 'stopped',
    Ended: 'ended',
  },
}));

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
  };
});

import { ThemeScreen } from '../src/Screens/Theme/ThemeScreen';
import {
  ThemeProvider,
  THEME_PRESETS,
  getThemeFourSwatches,
} from '../src/Theme/ThemeContext';
import { MilestoneProvider } from '../src/Context/MilestoneContext';
import { TaskReminderProvider } from '../src/Context/TaskReminderContext';
import { PremiumProvider } from '../src/Context/PremiumContext';
import { DAILY_QUOTES } from '../src/Services/DailyQuotes/dailyQuotesData';

const ProvidersWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <PremiumProvider>
    <TaskReminderProvider>
      <MilestoneProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </MilestoneProvider>
    </TaskReminderProvider>
  </PremiumProvider>
);

const flushPromises = () =>
  new Promise<void>(resolve => setTimeout(resolve, 0));

const extractText = (node: any): string => {
  if (!node) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join(' ');
  if (node.type === 'Text' && node.children) {
    return node.children.map(extractText).join('');
  }
  if (node.children) return node.children.map(extractText).join(' ');
  return '';
};

describe('ThemeScreen Compact Visual Gallery Suite', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Vibration, 'vibrate').mockImplementation(jest.fn());
    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValue('classic_light');
    jest.spyOn(AsyncStorage, 'setItem').mockResolvedValue(undefined);
  });

  it('renders restored header subtitle, palette count badge, and theme quote footer', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    const text = extractText(tree.toJSON());
    expect(text).toContain('Prestige Themes');
    expect(text).toContain('Bespoke Luxury Color Systems');
    expect(text).toContain('6 Palettes');
    expect(text).toContain('Today’s Flow');
    expect(text).toContain('Morning Strategy Review');
    expect(DAILY_QUOTES.themes.some(q => text.includes(q))).toBe(true);
  });

  it('renders all 6 canonical theme names without hex codes or taglines in tiles', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    const text = extractText(tree.toJSON());
    THEME_PRESETS.forEach(theme => {
      expect(text).toContain(theme.name);
      expect(text).not.toContain(theme.tagline);
      theme.palette.forEach(color => {
        expect(text).not.toContain(color.hex.toUpperCase());
      });
    });
  });

  it('browsing Obsidian Night updates preview without changing applied Warm Cream theme until Apply is tapped', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    // Initially Warm Cream is applied
    expect(extractText(tree.toJSON())).toContain('Applied');

    // Tap Obsidian Night tile to preview
    const obsidianTile = tree.root.findByProps({
      accessibilityLabel: 'Obsidian Night',
    });
    await act(async () => {
      obsidianTile.props.onPress();
    });

    const afterPreviewText = extractText(tree.toJSON());
    expect(afterPreviewText).toContain('Previewing');
    expect(afterPreviewText).toContain('Apply theme');
    // Outer theme still Warm Cream (Active) and AsyncStorage.setItem not called
    expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(
      '@regius_active_theme_id',
      'classic_dark',
    );

    // Apply Obsidian Night
    const applyBtn = tree.root.findByProps({
      accessibilityLabel: 'Apply Obsidian Night theme',
    });
    await act(async () => {
      await applyBtn.props.onPress();
      await flushPromises();
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@regius_active_theme_id',
      'classic_dark',
    );
    const afterApplyText = extractText(tree.toJSON());
    expect(afterApplyText).toContain('Applied');
    expect(afterApplyText).not.toContain('Apply theme');
  });

  it('previews locked themes with milestone requirement and opens milestone roadmap', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    const cyprusTile = tree.root.findByProps({
      accessibilityLabel: 'Cyprus Sand, Locked, unlocks at Level 2',
    });
    await act(async () => {
      cyprusTile.props.onPress();
    });

    const text = extractText(tree.toJSON());
    expect(text).toContain('Unlocks at Level 2 • Focused Vanguard');
    expect(text).toContain('View milestone');

    const viewMilestoneBtn = tree.root.findByProps({
      accessibilityLabel: 'View milestone for Cyprus Sand',
    });
    await act(async () => {
      viewMilestoneBtn.props.onPress();
    });

    expect(mockNavigate).toHaveBeenCalledWith('MilestoneRoadmapScreen');
  });

  it('filters gallery tabs while preserving the browsed preview', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    // Browse Obsidian Night
    const obsidianTile = tree.root.findByProps({
      accessibilityLabel: 'Obsidian Night',
    });
    await act(async () => {
      obsidianTile.props.onPress();
    });

    // Switch filter to Rewards (4)
    const rewardsTab = tree.root.findByProps({
      accessibilityLabel: 'Filter Rewards (4)',
    });
    await act(async () => {
      rewardsTab.props.onPress();
    });

    const text = extractText(tree.toJSON());
    expect(text).toContain('All (6)');
    expect(text).toContain('Unlocked (2)');
    expect(text).toContain('Rewards (4)');
    // Preview remains Obsidian Night even though it's not in the Rewards filter
    expect(text).toContain('Apply theme');
    expect(text).toContain('Obsidian Night');
  });

  it('opens palette showcase modal with accurate state for applied, available, and locked themes', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    // 1. Applied theme (Warm Cream)
    const warmDetailsBtn = tree.root.findByProps({
      accessibilityLabel: 'View palette details for Warm Cream',
    });
    await act(async () => {
      warmDetailsBtn.props.onPress();
    });

    let modalText = extractText(tree.toJSON());
    expect(modalText).toContain('Current theme');
    expect(modalText).toContain('Palette colors');
    expect(modalText).toContain('Canvas');
    expect(modalText).toContain('#FFFCE3');
    expect(modalText).not.toContain('View Milestone Journey');

    const closeBtn1 = tree.root.findByProps({
      accessibilityLabel: 'Close palette details',
    });
    await act(async () => {
      closeBtn1.props.onPress();
    });

    // 2. Available theme (Obsidian Night) - must NOT show Ready to apply panel or Tier 0 / Req: 1 Coin
    const obsidianTile = tree.root.findByProps({
      accessibilityLabel: 'Obsidian Night',
    });
    await act(async () => {
      obsidianTile.props.onPress();
    });

    const obsidianDetailsBtn = tree.root.findByProps({
      accessibilityLabel: 'View palette details for Obsidian Night',
    });
    await act(async () => {
      obsidianDetailsBtn.props.onPress();
    });

    const modalNode = tree.root.findByType(Modal);
    modalText = modalNode
      .findAllByType('Text' as any)
      .map((n: any) => n.children.join(''))
      .join(' ');
    expect(modalText).toContain('Palette colors');
    expect(modalText).toContain('Apply theme');
    expect(modalText).toContain('#121417');
    expect(modalText).not.toContain('Ready to apply');
    expect(modalText).not.toContain('Available in your collection');
    expect(modalText).not.toContain('Advanced Tier');
    expect(modalText).not.toContain('Req: 1 Coin');
    expect(modalText).not.toContain('TIER 0');

    const closeBtn2 = tree.root.findByProps({
      accessibilityLabel: 'Close palette details',
    });
    await act(async () => {
      closeBtn2.props.onPress();
    });

    // 3. Locked theme (Cyprus Sand)
    const cyprusTile = tree.root.findByProps({
      accessibilityLabel: 'Cyprus Sand, Locked, unlocks at Level 2',
    });
    await act(async () => {
      cyprusTile.props.onPress();
    });

    const cyprusDetailsBtn = tree.root.findByProps({
      accessibilityLabel: 'View palette details for Cyprus Sand',
    });
    await act(async () => {
      cyprusDetailsBtn.props.onPress();
    });

    modalText = extractText(tree.toJSON());
    expect(modalText).toContain('Level 2 • Focused Vanguard');
    expect(modalText).toContain('View Milestone Journey');
  });

  it('updates footer palette illustration dabs when browsing Celestial Azure while Warm Cream remains applied', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ProvidersWrapper>
          <ThemeScreen />
        </ProvidersWrapper>,
      );
      await flushPromises();
    });

    const azureTile = tree.root.findByProps({
      accessibilityLabel: 'Celestial Azure, Locked, unlocks at Level 4',
    });
    await act(async () => {
      azureTile.props.onPress();
    });

    const footerDoodle = tree.root.findByProps({
      browsedThemeId: 'celestial_azure',
    });
    expect(footerDoodle).toBeDefined();

    const azureSwatches = getThemeFourSwatches('celestial_azure');
    const circles = footerDoodle.findAllByType('RNSVGCircle');
    expect(circles).toHaveLength(4);
    const payloads = circles.map((c: any) => c.props.fill.payload);
    azureSwatches.forEach(s => {
      const argb = (0xff000000 | parseInt(s.hex.slice(1), 16)) >>> 0;
      expect(payloads).toContain(argb);
    });
  });
});
