import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
  DeviceEventEmitter,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, House, CheckSquare, Bell, Flame } from 'lucide-react-native';

import { DashboardScreen } from '../Screens/Dashboard';
import TasksScreen from '../Screens/Tasks/TasksScreen';
import RemindersScreen from '../Screens/Reminders/RemindersScreen';
import { HabitsScreen } from '../Screens/Habits';
import { Colors } from '../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { useTheme } from '../Theme/ThemeContext';
import { Typography } from '../Theme/Typographys';
import { Fonts } from '../Theme/fonts';
import PlusActionSheet from './PlusActionSheet';
import FocusedTabPatternSvg from './FocusedTabPatternSvg';
import BottomTabPatternSvg from './BottomTabPatternSvg';
import PlusButtonPatternSvg from './PlusButtonPatternSvg';
import { useTaskReminder } from '../Context/TaskReminderContext';
import { useReminders } from '../Context/ReminderContext';
import { useVoiceWakeWord } from '../Context/VoiceWakeWordContext';
import AddTaskModal from '../Components/AddTaskModal';
import AddReminderModal from '../Components/AddReminderModal';
import AddHabitModal from '../Components/AddHabitModal';

// Dimensions

const { width: SW } = Dimensions.get('window');

const H_MARGIN = ResponsivePixels.size20; // left/right float gap
const BAR_W = SW - H_MARGIN * 2;
const BAR_H = ResponsivePixels.size64;
const CORNER_R = ResponsivePixels.size34;

const NOTCH_W = ResponsivePixels.size40; // half-width of notch opening
const NOTCH_DEEP = ResponsivePixels.size24; // depth of curve
const CP = ResponsivePixels.size18; // bezier control-point spread

const BTN_SIZE = ResponsivePixels.size54;
const BTN_RING = ResponsivePixels.size8; // cream ring around button
const BTN_FLOAT = ResponsivePixels.size22; // how far center of button floats above bar top

const SIDE_PADDING = ResponsivePixels.size10; // breathing room from rounded pill caps
const TAB_SLOT_W = (BAR_W - SIDE_PADDING * 2) / 5; // equal width for all 5 slots
const TAB_INNER_W = Math.min(ResponsivePixels.size66, Math.floor(TAB_SLOT_W));
const TAB_INNER_H = ResponsivePixels.size50;

// Curved bottom tab bar with center notch and pattern
const BAR_BORDER_W = 4; // cream border matching plus button halo

const CurvedBar: React.FC = () => {
  return (
    <BottomTabPatternSvg
      width={BAR_W}
      height={BAR_H}
      cornerR={CORNER_R}
      notchW={NOTCH_W}
      notchDeep={NOTCH_DEEP}
      cp={CP}
      borderW={BAR_BORDER_W}
    />
  );
};

// Tab definitions

const LEFT_TABS = [
  { name: 'Dashboard', label: "Today's", Icon: House },
  { name: 'Tasks', label: 'Tasks', Icon: CheckSquare },
];
const RIGHT_TABS = [
  { name: 'Reminders', label: 'Reminders', Icon: Bell },
  { name: 'Habits', label: 'Habits', Icon: Flame },
];
const ALL_TABS = [...LEFT_TABS, ...RIGHT_TABS];

const TAB_SLOTS: Record<string, number> = {
  Dashboard: 0,
  Tasks: 1,
  Reminders: 3,
  Habits: 4,
};

const getTabX = (slot: number): number =>
  SIDE_PADDING + slot * TAB_SLOT_W + (TAB_SLOT_W - TAB_INNER_W) / 2;

// Custom tab bar

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const safeBot = Math.max(insets.bottom, ResponsivePixels.size8);

  // Height the nav system reserves: bar + button float + safe area
  const totalH =
    BAR_H + BTN_FLOAT + (BTN_SIZE + BTN_RING) / 2 + safeBot + ResponsivePixels.size4;

  const { openTaskModal, openReminderModal, openHabitModal } =
    useTaskReminder();
  const {
    hasNotificationPermission,
    hasExactAlarmPermission,
    openPermissionSheet,
  } = useReminders();
  const { triggerWakeWord } = useVoiceWakeWord();

  const scaleAnims = React.useRef(
    ALL_TABS.map(() => new Animated.Value(1)),
  ).current;

  const currentRouteName = state.routes[state.index]?.name;
  const initialSlot = TAB_SLOTS[currentRouteName] ?? 0;
  const indicatorX = React.useRef(
    new Animated.Value(getTabX(initialSlot)),
  ).current;

  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isWrapperExpanded, setIsWrapperExpanded] = React.useState(false);

  const plusScale = React.useRef(new Animated.Value(1)).current;
  const plusRotate = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const routeName = state.routes[state.index]?.name;
    const slot = TAB_SLOTS[routeName] ?? 0;
    Animated.spring(indicatorX, {
      toValue: getTabX(slot),
      friction: 14,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [state.index, state.routes, indicatorX]);

  const animateTab = (i: number) => {
    Animated.sequence([
      Animated.timing(scaleAnims[i], {
        toValue: 0.93,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnims[i], {
        toValue: 1,
        friction: 6,
        tension: 260,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const openSheet = () => {
    setIsWrapperExpanded(true);
    setIsSheetOpen(true);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(plusScale, {
          toValue: 0.84,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.spring(plusScale, {
          toValue: 1,
          friction: 4,
          tension: 250,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(plusRotate, {
        toValue: 1,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  React.useEffect(() => {
    const sub = DeviceEventEmitter.addListener('OPEN_QUICK_ADD_SHEET', () => {
      openSheet();
    });
    return () => sub.remove();
  }, []);

  const closeSheet = () => {
    setIsSheetOpen(false);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(plusScale, {
          toValue: 0.88,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.spring(plusScale, {
          toValue: 1,
          friction: 5,
          tension: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(plusRotate, {
        toValue: 0,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const toggleSheet = () => {
    if (isSheetOpen) {
      closeSheet();
    } else {
      openSheet();
    }
  };

  const pressTab = (name: string, focused: boolean, tabIdx: number) => {
    if (isSheetOpen) {
      closeSheet();
    }
    animateTab(tabIdx);
    if (!focused) {
      const slot = TAB_SLOTS[name] ?? 0;
      Animated.spring(indicatorX, {
        toValue: getTabX(slot),
        friction: 14,
        tension: 140,
        useNativeDriver: true,
      }).start();

      const ri = state.routes.findIndex(r => r.name === name);
      const ev = navigation.emit({
        type: 'tabPress',
        target: state.routes[ri].key,
        canPreventDefault: true,
      });
      if (!ev.defaultPrevented) navigation.navigate(name);
    }
  };

  const rotateDeg = plusRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '135deg'],
  });

  const inactiveForeground = isDarkMode
    ? Colors.NavTabInactiveDark
    : Colors.NavTabInactiveLight;

  const renderTab = (
    tab: { name: string; label: string; Icon: React.ComponentType<any> },
    tabIdx: number,
  ) => {
    const ri = state.routes.findIndex(r => r.name === tab.name);
    const focused = state.index === ri;

    return (
      <TouchableOpacity
        key={tab.name}
        activeOpacity={0.8}
        onPress={() => pressTab(tab.name, focused, tabIdx)}
        style={styles.tabItem}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={tab.label}
      >
        <Animated.View
          style={[
            styles.tabInner,
            { transform: [{ scale: scaleAnims[tabIdx] }] },
          ]}
        >
          <tab.Icon
            size={ResponsivePixels.size22}
            color={focused ? Colors.PureWhite : inactiveForeground}
            strokeWidth={focused ? 2.4 : 1.9}
          />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
            maxFontSizeMultiplier={1.15}
            style={[
              styles.label,
              { color: inactiveForeground },
              focused && styles.labelActive,
            ]}
          >
            {tab.label}
          </Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  // Bar card sits at the bottom of totalH wrapper; button floats above bar top
  const barBottom = safeBot;
  const btnCenterY = barBottom + BAR_H + BTN_FLOAT; // from bottom of wrapper
  const btnBottom = btnCenterY - (BTN_SIZE + BTN_RING) / 2;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.floatWrapper,
        isWrapperExpanded
          ? StyleSheet.absoluteFill
          : { bottom: 0, left: 0, right: 0, height: totalH },
      ]}
    >
      {/* ── Background curved card (SVG shape + shadow) ── */}
      <View
        pointerEvents="none"
        style={[
          styles.card,
          styles.shadow,
          { bottom: barBottom, left: H_MARGIN, width: BAR_W, height: BAR_H },
        ]}
      >
        <CurvedBar />
      </View>

      {/* ── Tab buttons row (rendered over background) ── */}
      <View
        pointerEvents="box-none"
        style={[
          styles.card,
          { bottom: barBottom, left: H_MARGIN, width: BAR_W, height: BAR_H },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeIndicator,
            {
              transform: [{ translateX: indicatorX }],
              backgroundColor:
                themeColors.Background ||
                (isDarkMode ? Colors.DarkBackground : Colors.PureWhite),
            },
          ]}
        >
          <FocusedTabPatternSvg width={TAB_INNER_W} height={TAB_INNER_H} />
        </Animated.View>
        <View style={styles.row}>
          {LEFT_TABS.map((t, i) => renderTab(t, i))}
          {/* Center spacer — sits under notch with equal slot width */}
          <View style={{ width: TAB_SLOT_W }} pointerEvents="none" />
          {RIGHT_TABS.map((t, i) => renderTab(t, i + 2))}
        </View>
      </View>

      {/* ── Animated Quick Action Sheet (dim backdrop + action card) ── */}
      <PlusActionSheet
        visible={isSheetOpen}
        onClose={closeSheet}
        onPressNewTask={() => {
          closeSheet();
          openTaskModal();
        }}
        onPressNewReminder={() => {
          closeSheet();
          openReminderModal();
        }}
        onPressNewHabit={() => {
          closeSheet();
          openHabitModal();
        }}
        alertStatusLabel={
          !hasNotificationPermission
            ? 'Notifications off · Fix'
            : !hasExactAlarmPermission
            ? 'Timing may be delayed · Fix'
            : undefined
        }
        onPressAlertStatus={() => {
          closeSheet();
          openPermissionSheet(
            hasNotificationPermission ? 'exact_alarm' : 'notifications',
          );
        }}
        bottomOffset={btnBottom + BTN_SIZE + BTN_RING + 14}
        onDismissed={() => setIsWrapperExpanded(false)}
      />

      {/* ── Floating plus/cross button (outside card to avoid clipping) ── */}
      <View
        style={[
          styles.btnWrap,
          { bottom: btnBottom, left: SW / 2 - (BTN_SIZE + BTN_RING) / 2 },
        ]}
      >
        {/* Halo — visually separates button from bar */}
        <View
          style={[
            styles.btnHalo,
            styles.btnShadow,
            {
              shadowColor: isDarkMode
                ? themeColors.AccentDark || Colors.PureBlack
                : themeColors.Accent || Colors.LavenderPurple,
            },
            isDarkMode && {
              backgroundColor: themeColors.Background || Colors.DarkBackground,
              borderTopColor: themeColors.BorderLight || Colors.CarbonSlate,
              borderLeftColor:
                themeColors.BorderLight || Colors.DarkBorderSubtle,
              borderRightColor:
                themeColors.BorderLight || Colors.DarkBorderSubtle,
              borderBottomColor:
                themeColors.SurfaceAlt || Colors.DarkTabHaloBottom,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.btnCircle,
              { backgroundColor: themeColors.Accent || Colors.LavenderPurple },
              { transform: [{ scale: plusScale }] },
            ]}
          >
            <PlusButtonPatternSvg size={BTN_SIZE} />
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={toggleSheet}
              onLongPress={() => triggerWakeWord()}
              delayLongPress={320}
              style={styles.btnTouch}
              accessibilityRole="button"
              accessibilityLabel={
                isSheetOpen
                  ? 'Close menu'
                  : 'Add new item (Long press for Voice)'
              }
            >
              <Animated.View
                style={[
                  styles.plusIconWrap,
                  { transform: [{ rotate: rotateDeg }] },
                ]}
              >
                <Plus
                  size={ResponsivePixels.size26}
                  color={Colors.PureWhite}
                  strokeWidth={2.6}
                />
              </Animated.View>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

// Navigator

const Tab = createBottomTabNavigator();

const renderTabBar = (props: BottomTabBarProps) => <CustomTabBar {...props} />;

export default function BottomTabNavigator() {
  const { startWakeWordListening } = useVoiceWakeWord();
  const {
    isTaskModalOpen,
    taskModalPrefill,
    closeTaskModal,
    addTask,
    isHabitModalOpen,
    closeHabitModal,
    addHabit,
  } = useTaskReminder();
  const {
    isReminderModalOpen,
    reminderModalPrefill,
    closeReminderModal,
    addReminder,
  } = useReminders();

  React.useEffect(() => {
    startWakeWordListening();
  }, [startWakeWordListening]);

  return (
    <>
      <Tab.Navigator
        tabBar={renderTabBar}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Tasks" component={TasksScreen} />
        <Tab.Screen name="Reminders" component={RemindersScreen} />
        <Tab.Screen name="Habits" component={HabitsScreen} />
      </Tab.Navigator>

      <AddTaskModal
        visible={isTaskModalOpen}
        onClose={closeTaskModal}
        prefillDate={taskModalPrefill?.dueDate}
        prefillCategory={taskModalPrefill?.category}
        onCreateTask={taskData => {
          const created = addTask(taskData);
          closeTaskModal();
          if (created) {
            Toast.show({
              type: 'success',
              text1: 'Task Created',
              text2: `"${created.label}" added to your tasks.`,
            });
          }
        }}
      />

      <AddReminderModal
        visible={isReminderModalOpen}
        onClose={closeReminderModal}
        prefill={reminderModalPrefill}
        onCreateReminder={reminderData => {
          addReminder(reminderData);
          closeReminderModal();
        }}
      />

      <AddHabitModal
        visible={isHabitModalOpen}
        onClose={closeHabitModal}
        onCreateHabit={habitData => {
          addHabit(habitData);
          closeHabitModal();
        }}
      />
    </>
  );
}

// Styles

const styles = StyleSheet.create({
  // Absolute wrapper — floats over screen content
  floatWrapper: {
    position: 'absolute',
    zIndex: 100,
    backgroundColor: Colors.Transparent,
  },

  // Floating card: SVG handles visual shape to avoid clipping
  card: {
    position: 'absolute',
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.09,
        shadowRadius: 20,
      },
      android: { elevation: 12 },
    }),
  },

  // Tab layout
  row: {
    flexDirection: 'row',
    height: BAR_H,
    alignItems: 'center',
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: ResponsivePixels.size2,
  },
  activeIndicator: {
    position: 'absolute',
    top: ResponsivePixels.size6,
    left: 0,
    width: TAB_INNER_W,
    height: TAB_INNER_H,
    borderRadius: ResponsivePixels.size16,
    backgroundColor: Colors.DarkBackground,
    overflow: 'hidden',
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    width: TAB_INNER_W,
    height: TAB_INNER_H,
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size3,
    paddingHorizontal: ResponsivePixels.size2,
    borderRadius: ResponsivePixels.size16,
    position: 'relative',
  },
  label: {
    ...Typography.bodySuperSmallPoppinsSemiBoldLoose,
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10,
    lineHeight: ResponsivePixels.size13,
    includeFontPadding: false,
    textAlign: 'center',
    color: Colors.NavTabInactiveLight,
  },
  labelActive: {
    ...Typography.bodySuperSmallPoppinsSemiBoldLoose,
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10,
    lineHeight: ResponsivePixels.size13,
    includeFontPadding: false,
    textAlign: 'center',
    color: Colors.PureWhite,
  },

  // Plus button
  btnWrap: {
    position: 'absolute',
    zIndex: 110,
  },
  btnHalo: {
    width: BTN_SIZE + BTN_RING,
    height: BTN_SIZE + BTN_RING,
    borderRadius: (BTN_SIZE + BTN_RING) / 2,
    backgroundColor: Colors.CreamBackground,
    borderWidth: 1.5,
    borderTopColor: Colors.PureWhite,
    borderLeftColor: Colors.WarmSandSide,
    borderRightColor: Colors.WarmSandSide,
    borderBottomColor: Colors.WarmHaloBottomBevel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnShadow: {
    ...Platform.select({
      ios: {
        shadowColor: Colors.LavenderPurple,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.45,
        shadowRadius: 12,
      },
      android: { elevation: 16 },
    }),
  },
  btnCircle: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    backgroundColor: Colors.LavenderPurple,
    overflow: 'hidden',
  },
  btnTouch: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusIconWrap: {
    width: ResponsivePixels.size26,
    height: ResponsivePixels.size26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
