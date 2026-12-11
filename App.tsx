import React, { useEffect } from 'react';
import { LogBox, StatusBar, Platform } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AppNavigator from './src/Navigators/AppNavigator';
import { ThemeProvider, useTheme } from './src/Theme/ThemeContext';
import { PremiumProvider } from './src/Context/PremiumContext';
import { AuthProvider } from './src/Context/AuthContext';
import {
  ReminderProvider,
  useReminders,
} from './src/Context/ReminderContext';
import { TaskReminderProvider } from './src/Context/TaskReminderContext';
import { MilestoneProvider } from './src/Context/MilestoneContext';
import { MilestoneFullScreenSheet } from './src/Screens/Milestones';
import NotificationPermissionSheet from './src/Screens/Reminders/Components/NotificationPermissionSheet';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/Common/ToastConfig';
import { Colors } from './src/Assets/StyleUtilities/Colors';
import ResponsivePixels from './src/Assets/StyleUtilities/ResponsivePixels';

const ThemedStatusBar: React.FC = () => {
  const { isDarkMode } = useTheme();
  return (
    <StatusBar
      barStyle={isDarkMode ? 'light-content' : 'dark-content'}
      {...(Platform.OS === 'android'
        ? {
            backgroundColor: Colors.Transparent,
            translucent: true,
          }
        : {})}
    />
  );
};

const ThemedToast: React.FC = () => {
  const insets = useSafeAreaInsets();
  const topOffset =
    Platform.OS === 'ios'
      ? Math.max(
          insets.top + ResponsivePixels.size8,
          ResponsivePixels.size54,
        )
      : Math.max(
          insets.top + ResponsivePixels.size8,
          ResponsivePixels.size28,
        );

  return <Toast config={toastConfig} topOffset={topOffset} />;
};

const ReminderPermissionOverlay: React.FC = () => {
  const {
    isPermissionSheetVisible,
    permissionSheetMode,
    hasExactAlarmPermission,
    requestNotificationPermission,
    openNotificationSettings,
    openAlarmPermissionSettings,
    dismissPermissionSheet,
  } = useReminders();

  return (
    <NotificationPermissionSheet
      visible={isPermissionSheetVisible}
      mode={permissionSheetMode}
      hasExactAlarmPermission={hasExactAlarmPermission}
      onAllow={requestNotificationPermission}
      onOpenNotificationSettings={openNotificationSettings}
      onOpenAlarmSettings={openAlarmPermissionSettings}
      onDismiss={dismissPermissionSheet}
    />
  );
};

function App() {
  useEffect(() => {
    LogBox.ignoreAllLogs(true);
  }, []);

  return (
    <ThemeProvider>
      <PremiumProvider>
        <AuthProvider>
          <ReminderProvider>
            <TaskReminderProvider>
              <MilestoneProvider>
                <SafeAreaProvider>
                  <ThemedStatusBar />
                  <AppNavigator />
                  <MilestoneFullScreenSheet />
                  <ReminderPermissionOverlay />
                  <ThemedToast />
                </SafeAreaProvider>
              </MilestoneProvider>
            </TaskReminderProvider>
          </ReminderProvider>
        </AuthProvider>
      </PremiumProvider>
    </ThemeProvider>
  );
}

export default App;
