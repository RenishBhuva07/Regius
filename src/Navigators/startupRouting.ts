import AsyncStorage from '@react-native-async-storage/async-storage';

export const ONBOARDING_COMPLETED_KEY = '@regius_onboarding_completed_v1';
export const GUEST_ACCESS_KEY = '@regius_guest_access_v1';

export type StartupRoute = 'Intro' | 'Login' | 'MainTabs';

export interface StartupRoutingState {
  onboardingValue: string | null;
  guestValue: string | null;
  isAuthenticated: boolean;
}

/**
 * Resolves the initial post-splash route.
 * Legacy bypass installs have onboarding='true' and guest=null; keep them on MainTabs.
 */
export function resolveStartupRoute({
  onboardingValue,
  guestValue,
  isAuthenticated,
}: StartupRoutingState): StartupRoute {
  if (isAuthenticated) {
    return 'MainTabs';
  }
  if (onboardingValue !== 'true') {
    return 'Intro';
  }
  if (guestValue === 'true' || guestValue === null) {
    return 'MainTabs';
  }
  return 'Login';
}

export async function loadAndResolveStartupRoute(
  isAuthenticated: boolean,
): Promise<StartupRoute> {
  try {
    const [onboardingValue, guestValue] = await Promise.all([
      AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY),
      AsyncStorage.getItem(GUEST_ACCESS_KEY),
    ]);

    const route = resolveStartupRoute({
      onboardingValue,
      guestValue,
      isAuthenticated,
    });

    // Upgrade legacy bypass installs to explicit guest access without touching local data.
    if (!isAuthenticated && onboardingValue === 'true' && guestValue === null) {
      await AsyncStorage.setItem(GUEST_ACCESS_KEY, 'true').catch(() => {});
    }

    return route;
  } catch {
    return isAuthenticated ? 'MainTabs' : 'Intro';
  }
}

export async function persistOnboardingForAuth(): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true'),
    AsyncStorage.getItem(GUEST_ACCESS_KEY).then(existing => {
      if (existing !== 'true') {
        return AsyncStorage.setItem(GUEST_ACCESS_KEY, 'false');
      }
      return undefined;
    }),
  ]).catch(() => {});
}

export async function persistGuestAccess(): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true'),
    AsyncStorage.setItem(GUEST_ACCESS_KEY, 'true'),
  ]).catch(() => {});
}
