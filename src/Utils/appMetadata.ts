import { Platform } from 'react-native';

/**
 * Application version metadata aligned with native build configs:
 * - iOS: ios/Regius.xcodeproj/project.pbxproj (MARKETING_VERSION = 1.0, CURRENT_PROJECT_VERSION = 1)
 * - Android: android/app/build.gradle (versionName "1.0", versionCode 1)
 * Note: package.json retains React Native template default "0.0.1".
 */
export const APP_METADATA = {
  version: '1.0',
  buildNumber: '1',
  platform: Platform.OS === 'ios' ? 'iOS' : 'Android',
} as const;
