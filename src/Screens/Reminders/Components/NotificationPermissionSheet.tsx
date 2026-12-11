import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BellRing, Clock } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Fonts } from '../../../Theme/fonts';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { useAppTheme } from '../../../Theme/useAppTheme';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import type { PermissionSheetMode } from '../../../Context/ReminderContext';

interface NotificationPermissionSheetProps {
  visible: boolean;
  mode?: PermissionSheetMode;
  hasExactAlarmPermission?: boolean;
  onAllow: () => Promise<boolean>;
  onOpenNotificationSettings?: () => Promise<void>;
  onOpenAlarmSettings?: () => Promise<void>;
  onDismiss: () => void;
}

export const NotificationPermissionSheet: React.FC<
  NotificationPermissionSheetProps
> = ({
  visible,
  mode = 'notifications',
  hasExactAlarmPermission = true,
  onAllow,
  onOpenNotificationSettings,
  onOpenAlarmSettings,
  onDismiss,
}) => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();
  const [promptDenied, setPromptDenied] = useState(false);

  useEffect(() => {
    if (visible) {
      setPromptDenied(false);
    }
  }, [visible, mode]);

  const isExactMode = mode === 'exact_alarm';

  const handlePrimaryAction = async () => {
    if (isExactMode) {
      await onOpenAlarmSettings?.();
      return;
    }

    const granted = await onAllow();
    if (!granted) {
      setPromptDenied(true);
      Toast.show({
        type: 'info',
        text1: 'Notifications Disabled',
        text2:
          'Reminder saved locally with no alert. Open Settings to allow notifications.',
      });
    } else if (!hasExactAlarmPermission && Platform.OS === 'android') {
      Toast.show({
        type: 'info',
        text1: 'Notifications Enabled',
        text2: 'Scheduled · may be delayed while exact alarms are off.',
      });
    } else {
      Toast.show({
        type: 'success',
        text1: 'Notifications Enabled',
        text2: 'Reminder alerts can now be delivered.',
      });
    }
  };

  const handleOpenSettings = async () => {
    if (isExactMode) {
      await onOpenAlarmSettings?.();
    } else {
      await onOpenNotificationSettings?.();
    }
  };

  const handleLater = () => {
    onDismiss();
    Toast.show({
      type: 'info',
      text1: isExactMode ? 'Standard Timing Active' : 'Reminder Saved Locally',
      text2: isExactMode
        ? 'Alerts will use standard delivery and may be delayed.'
        : 'Notifications are off — enable access in Settings to receive alerts.',
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleLater}
    >
      <Pressable style={styles.backdrop} onPress={handleLater}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: isDarkMode ? cardBg : Colors.CreamSurfaceAlt,
              borderColor: isDarkMode ? borderLight : Colors.RingBorder,
              paddingBottom: Math.max(insets.bottom, ResponsivePixels.size24),
            },
          ]}
          onPress={e => e.stopPropagation()}
        >
          <View
            style={[
              styles.iconAura,
              isExactMode && {
                backgroundColor: Colors.WorkLightBg,
                borderColor: Colors.WorkLightBorder,
              },
              isDarkMode && {
                backgroundColor: isExactMode
                  ? Colors.WorkDarkIconBg
                  : Colors.WellnessDarkIconBg,
                borderColor: isExactMode
                  ? Colors.AccentAmber
                  : Colors.AccentGreen,
              },
            ]}
          >
            {isExactMode ? (
              <Clock
                size={ResponsivePixels.size28}
                color={Colors.AccentAmber}
                strokeWidth={2.2}
              />
            ) : (
              <BellRing
                size={ResponsivePixels.size28}
                color={Colors.GreenGracious}
                strokeWidth={2.2}
              />
            )}
          </View>

          <Text style={[styles.title, { color: textPrimary }]}>
            {isExactMode ? 'Allow Exact Timing' : 'Never Miss a Moment'}
          </Text>
          <Text style={[styles.body, { color: textSecondary }]}>
            {isExactMode
              ? 'Notifications are enabled, so Regius schedules standard alerts that may be delayed by system battery rules. Allow Alarms & reminders in Settings for on-time alerts.'
              : 'Allow notifications so Regius can schedule reminder alerts. When notifications are off, reminders save locally with no alert scheduled.'}
          </Text>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={promptDenied && !isExactMode ? handleOpenSettings : handlePrimaryAction}
            style={[
              styles.primaryBtn,
              isDarkMode && { backgroundColor: Colors.LavenderPurple },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              isExactMode
                ? 'Allow Exact Timing'
                : promptDenied
                ? 'Open Notification Settings'
                : 'Allow Notifications'
            }
          >
            <Text style={styles.primaryBtnText}>
              {isExactMode
                ? 'Allow Exact Timing'
                : promptDenied
                ? 'Open Notification Settings'
                : 'Allow Notifications'}
            </Text>
          </TouchableOpacity>

          {!isExactMode && onOpenNotificationSettings && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenSettings}
              style={[
                styles.settingsBtn,
                {
                  borderColor: isDarkMode ? borderLight : Colors.RingBorder,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Notification Settings"
            >
              <Text style={[styles.settingsBtnText, { color: textPrimary }]}>
                Open Notification Settings
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleLater}
            style={styles.secondaryBtn}
            accessibilityRole="button"
            accessibilityLabel={isExactMode ? 'Keep Standard Timing' : 'Maybe Later'}
          >
            <Text style={[styles.secondaryBtnText, { color: textSecondary }]}>
              {isExactMode ? 'Keep Standard Timing' : 'Maybe Later'}
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: withAlpha(Colors.PureBlack, 0.58),
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: ResponsivePixels.size30,
    borderTopRightRadius: ResponsivePixels.size30,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    paddingHorizontal: ResponsivePixels.size24,
    paddingTop: ResponsivePixels.size28,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  iconAura: {
    width: ResponsivePixels.size64,
    height: ResponsivePixels.size64,
    borderRadius: ResponsivePixels.size32,
    backgroundColor: Colors.WellnessLightBg,
    borderWidth: 1.5,
    borderColor: Colors.WellnessLightBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size16,
  },
  title: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size19,
    textAlign: 'center',
    marginBottom: ResponsivePixels.size8,
  },
  body: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13_5,
    lineHeight: ResponsivePixels.size20,
    textAlign: 'center',
    marginBottom: ResponsivePixels.size22,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: Colors.MidnightCharcoal,
    borderRadius: ResponsivePixels.size50,
    paddingVertical: ResponsivePixels.size15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size10,
  },
  primaryBtnText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size14_5,
    color: Colors.PureWhite,
  },
  settingsBtn: {
    width: '100%',
    borderRadius: ResponsivePixels.size50,
    borderWidth: 1,
    paddingVertical: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size8,
  },
  settingsBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
  },
  secondaryBtn: {
    paddingVertical: ResponsivePixels.size10,
    paddingHorizontal: ResponsivePixels.size20,
  },
  secondaryBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
  },
});

export default NotificationPermissionSheet;
