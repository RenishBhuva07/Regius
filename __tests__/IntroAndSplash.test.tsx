import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactTestRenderer from 'react-test-renderer';
import SplashScreen from '../src/Screens/Splash/Splash';
import Intro from '../src/Screens/Intro/Intro';
import { LoginScreen } from '../src/Screens/Login';
import {
  GUEST_ACCESS_KEY,
  ONBOARDING_COMPLETED_KEY,
  loadAndResolveStartupRoute,
  resolveStartupRoute,
} from '../src/Navigators/startupRouting';

// Mock SVGs
jest.mock('../src/Assets/Images', () => {
  const reactModule = require('react');
  const View = require('react-native').View;
  const MockSvg = (props: any) => reactModule.createElement(View, props);
  return {
    SVGS: {
      RegiusAvatar: MockSvg,
      FloatHeart: MockSvg,
      FloatPicture: MockSvg,
      OfficeBag: MockSvg,
      HeartBordered: MockSvg,
      PictureBordered: MockSvg,
      Btn: MockSvg,
      BtnIcon: MockSvg,
      IntroHeroIllustration: MockSvg,
    },
  };
});

// Mock lucide icons
jest.mock('lucide-react-native', () => {
  const reactModule = require('react');
  const View = require('react-native').View;
  const MockIcon = (props: any) => reactModule.createElement(View, props);
  return {
    CheckSquare: MockIcon,
    Bell: MockIcon,
    Flame: MockIcon,
    ArrowRight: MockIcon,
    Crown: MockIcon,
    Sparkles: MockIcon,
    X: MockIcon,
  };
});

jest.mock('../src/Common/ToastHelper', () => ({
  ToastHelper: {
    info: jest.fn(),
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock navigation
const mockReplace = jest.fn();
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    replace: mockReplace,
    navigate: mockNavigate,
  }),
}));

// Mock safe area insets
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
  };
});

// Mock async storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(null),
  clear: jest.fn().mockResolvedValue(null),
}));

describe('SplashScreen & Intro Screen Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    ReactTestRenderer.act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('renders SplashScreen with RegiusLogo and tagline without throwing', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<SplashScreen />);
    });

    const root = renderer!.root;
    const textNodes = root.findAllByType(Text);
    const hasTagline = textNodes.some(node =>
      node.props.children?.toString().includes('Mindful Productivity & Flow'),
    );
    expect(hasTagline).toBe(true);
  });

  it('renders Intro screen with all 3 steps (Tasks, Reminders, Habits)', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Intro />);
    });

    const root = renderer!.root;
    const textNodes = root.findAllByType(Text);
    const allText = textNodes.map(n => n.props.children?.toString()).join(' ');

    expect(allText).toContain('Plan Your Day In Details');
    expect(allText).toContain('Never Miss What Matters');
    expect(allText).toContain('Build Lasting Daily Rituals');
    expect(allText).toContain('Skip');
    expect(allText).not.toContain('Regius');
  });

  it('persists onboarding and opens Login (Auth) when Skip is pressed on Intro', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Intro />);
    });

    const root = renderer!.root;
    const skipButton = root.findByProps({ accessibilityLabel: 'Skip intro' });

    await ReactTestRenderer.act(async () => {
      await skipButton.props.onPress();
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      ONBOARDING_COMPLETED_KEY,
      'true',
    );
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(GUEST_ACCESS_KEY, 'false');
    expect(mockReplace).toHaveBeenCalledWith('Login');
  });

  it('advances through steps with Next button and opens Login (Auth) on Get Started', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Intro />);
    });

    const root = renderer!.root;

    // Step 1 -> Step 2
    let nextButton = root.findByProps({ accessibilityLabel: 'Next step' });
    await ReactTestRenderer.act(() => {
      nextButton.props.onPress();
    });
    expect(mockReplace).not.toHaveBeenCalled();

    // Step 2 -> Step 3
    nextButton = root.findByProps({ accessibilityLabel: 'Next step' });
    await ReactTestRenderer.act(() => {
      nextButton.props.onPress();
    });
    expect(mockReplace).not.toHaveBeenCalled();

    // Step 3 (Get Started) -> Login (Auth)
    const getStartedBtn = root.findByProps({
      accessibilityLabel: 'Get Started',
    });
    await ReactTestRenderer.act(async () => {
      await getStartedBtn.props.onPress();
    });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      ONBOARDING_COMPLETED_KEY,
      'true',
    );
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(GUEST_ACCESS_KEY, 'false');
    expect(mockReplace).toHaveBeenCalledWith('Login');
  });

  it('keeps unfinished auth actions disabled and lets Continue as Guest persist offline access', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<LoginScreen />);
    });

    const root = renderer!.root;
    const primaryBtn = root.findByProps({
      accessibilityLabel: 'Primary auth submit',
    });
    const googleBtn = root.findByProps({
      accessibilityLabel: 'Continue with Google unavailable',
    });
    const appleBtn = root.findByProps({
      accessibilityLabel: 'Continue with Apple unavailable',
    });
    const guestBtn = root.findByProps({
      accessibilityLabel: 'Continue as Guest',
    });

    expect(primaryBtn.props.disabled).toBe(true);
    expect(googleBtn.props.disabled).toBe(true);
    expect(appleBtn.props.disabled).toBe(true);

    await ReactTestRenderer.act(async () => {
      await guestBtn.props.onPress();
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      ONBOARDING_COMPLETED_KEY,
      'true',
    );
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(GUEST_ACCESS_KEY, 'true');
    expect(mockReplace).toHaveBeenCalledWith('MainTabs', {
      screen: 'Dashboard',
      params: { justLoggedIn: true },
    });
  });

  describe('Startup Routing Resolution', () => {
    it('routes fresh install (no onboarding, no guest) to Intro', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      const route = await loadAndResolveStartupRoute(false);
      expect(route).toBe('Intro');
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    });

    it('routes completed Intro without guest choice to Login (Auth)', async () => {
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key === ONBOARDING_COMPLETED_KEY) return Promise.resolve('true');
        if (key === GUEST_ACCESS_KEY) return Promise.resolve('false');
        return Promise.resolve(null);
      });
      const route = await loadAndResolveStartupRoute(false);
      expect(route).toBe('Login');
    });

    it('routes returning guest directly to MainTabs', async () => {
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key === ONBOARDING_COMPLETED_KEY) return Promise.resolve('true');
        if (key === GUEST_ACCESS_KEY) return Promise.resolve('true');
        return Promise.resolve(null);
      });
      const route = await loadAndResolveStartupRoute(false);
      expect(route).toBe('MainTabs');
    });

    it('preserves guest access for legacy bypass installs and migrates guest key without clearing data', async () => {
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key === ONBOARDING_COMPLETED_KEY) return Promise.resolve('true');
        return Promise.resolve(null);
      });
      const route = await loadAndResolveStartupRoute(false);
      expect(route).toBe('MainTabs');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        GUEST_ACCESS_KEY,
        'true',
      );
      expect(AsyncStorage.clear).not.toHaveBeenCalled();
      expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
    });

    it('routes authenticated users directly to MainTabs', () => {
      expect(
        resolveStartupRoute({
          onboardingValue: null,
          guestValue: null,
          isAuthenticated: true,
        }),
      ).toBe('MainTabs');
    });
  });
});
