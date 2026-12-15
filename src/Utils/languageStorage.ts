import AsyncStorage from '@react-native-async-storage/async-storage';

export const APP_LANGUAGE_KEY = '@regius_app_language';
export const DEFAULT_LANGUAGE_CODE = 'en-US';

export interface SavedLanguagePreference {
  code: string;
  autoDetect: boolean;
}

export async function loadLanguagePreference(): Promise<SavedLanguagePreference> {
  try {
    const saved = await AsyncStorage.getItem(APP_LANGUAGE_KEY);
    if (!saved) {
      return { code: DEFAULT_LANGUAGE_CODE, autoDetect: false };
    }
    try {
      const parsed = JSON.parse(saved);
      return {
        code: typeof parsed?.code === 'string' ? parsed.code : DEFAULT_LANGUAGE_CODE,
        autoDetect: Boolean(parsed?.autoDetect),
      };
    } catch {
      return { code: saved, autoDetect: false };
    }
  } catch {
    return { code: DEFAULT_LANGUAGE_CODE, autoDetect: false };
  }
}

export async function saveLanguagePreference(
  pref: SavedLanguagePreference,
): Promise<void> {
  await AsyncStorage.setItem(APP_LANGUAGE_KEY, JSON.stringify(pref));
}

export function getDisplayLanguageLabel(code: string): string {
  switch (code) {
    case 'en-GB':
      return 'English (UK)';
    case 'en-US':
    default:
      return 'English';
  }
}
