import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Animated,
  Keyboard,
  Pressable,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText, Trash2 } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import {
  Reminder,
  AddReminderInput,
  ReminderModalPrefill,
  useReminders,
} from '../Context/ReminderContext';
import {
  toLocalISODate,
  addDaysToISO,
  formatDisplayDate,
  parseLocalISODate,
  parseTimeStringToDate,
} from '../Utils/taskDateUtils';
import {
  format24hTo12h,
  formatRecurrenceLabel,
  formatRemindBeforeLabel,
  getDefaultReminderTime24h,
  normalizeReminderRecurrence,
  normalizeRemindBeforeMinutes,
  to24HourTime,
} from '../Utils/reminderDateUtils';

import { Fonts } from '../Theme/fonts';
import { Colors, withAlpha } from '../Assets/StyleUtilities/Colors';
import { useAppTheme } from '../Theme/useAppTheme';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { useOptionalVoiceWakeWord } from '../Context/VoiceWakeWordContext';
import FlowBadgePatternSvg from '../Screens/Dashboard/Components/FlowBadgePatternSvg';
import TaskCardAestheticBg from './TaskCardAestheticBg';
import {
  HeartEmblemIcon,
  OfficeBagIcon,
  PictureEmblemIcon,
  SparkleEmblemIcon,
} from '../Common/EmblemIcons';
import { UnifiedSchedulePickerModal } from '../Common/UnifiedSchedulePickerModal';
import {
  CustomCategoryModal,
  CustomCategoryCreated,
} from '../Common/CustomCategoryModal';
import {
  CategoryChipSelector,
  CategoryItem,
  ScheduleTriggerRow,
  QuickDateType,
  ReminderAlertSelector,
  ModalBottomBar,
} from './AddModal';

const DEFAULT_REMINDER_CATEGORIES: CategoryItem[] = [
  {
    id: 'daily',
    label: 'Daily',
    bgColor: Colors.WorkLightBg,
    borderColor: Colors.WorkLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.TaskGoldVivid,
    checkColor: Colors.HabitBurnishedAmber,
    badgeVariant: 'yellow',
    Icon: HeartEmblemIcon,
  },
  {
    id: 'work',
    label: 'Work',
    bgColor: Colors.MindfulLightBg,
    borderColor: Colors.MindfulLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.LavenderPurple,
    checkColor: Colors.MindfulTextAccent,
    badgeVariant: 'purple',
    Icon: OfficeBagIcon,
  },
  {
    id: 'health',
    label: 'Health',
    bgColor: Colors.WellnessLightBg,
    borderColor: Colors.WellnessLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.AccentGreen,
    checkColor: Colors.GreenGracious,
    badgeVariant: 'green',
    Icon: PictureEmblemIcon,
  },
  {
    id: 'events',
    label: 'Events',
    bgColor: Colors.CategoryPeachBg,
    borderColor: Colors.CategoryPeachBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.CategoryOrangeAccent,
    checkColor: Colors.CategoryOrangeCheck,
    badgeVariant: 'orange',
    Icon: SparkleEmblemIcon,
  },
];

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface AddReminderModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateReminder: (data: AddReminderInput) => void;
  onUpdateReminder?: (
    id: string,
    data: Partial<Omit<Reminder, 'id'>>,
  ) => void;
  onDeleteReminder?: (id: string) => void;
  reminderToEdit?: Reminder | null;
  prefill?: ReminderModalPrefill | null;
}

export const AddReminderModal: React.FC<AddReminderModalProps> = ({
  visible,
  onClose,
  onCreateReminder,
  onUpdateReminder,
  onDeleteReminder,
  reminderToEdit,
  prefill,
}) => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, bgMain, cardBg } = useAppTheme();
  const { reminderCategories, addReminderCategory } = useReminders();
  const voiceContext = useOptionalVoiceWakeWord();
  const assistantName = voiceContext?.assistantName || 'Regius';
  const isEditing = !!reminderToEdit;

  // Form State
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderNotes, setReminderNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('daily');
  const [scheduledDateISO, setScheduledDateISO] = useState<string>(() =>
    toLocalISODate(),
  );
  const [scheduledTime24, setScheduledTime24] = useState<string>(() =>
    getDefaultReminderTime24h(),
  );
  const [remindBefore, setRemindBefore] = useState<string>('5 mins before');
  const [repeatCycle, setRepeatCycle] = useState<string>('Never');
  const [voiceNudgeEnabled, setVoiceNudgeEnabled] = useState<boolean>(true);
  const [urgentAlarm, setUrgentAlarm] = useState<boolean>(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const [titleInputHeight, setTitleInputHeight] = useState<number>(48);

  const selectedDate = formatDisplayDate(scheduledDateISO, toLocalISODate());
  const selectedTime = format24hTo12h(scheduledTime24);

  // Native Date & Time Picker State
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showTimePicker, setShowTimePicker] = useState<boolean>(false);
  const [dateValue, setDateValue] = useState<Date>(new Date());
  const [timeValue, setTimeValue] = useState<Date>(() =>
    parseTimeStringToDate(format24hTo12h(getDefaultReminderTime24h())),
  );

  // Dynamic Category State
  const [showAddCategoryModal, setShowAddCategoryModal] =
    useState<boolean>(false);

  // Scroll Reactive Header State
  const scrollY = useRef(new Animated.Value(0)).current;
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  // Animations
  const createAnim = useRef(new Animated.Value(1)).current;
  const noteInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const resetForm = useCallback(() => {
    const today = new Date();
    const todayISO = toLocalISODate(today);
    const defaultTime24 = getDefaultReminderTime24h(today);
    setReminderTitle(prefill?.title || '');
    setReminderNotes('');
    setSelectedCategory(prefill?.category || 'daily');
    setScheduledDateISO(prefill?.scheduledDate || todayISO);
    setScheduledTime24(prefill?.scheduledTime || defaultTime24);
    setDateValue(
      parseLocalISODate(prefill?.scheduledDate || todayISO) || today,
    );
    setTimeValue(
      parseTimeStringToDate(
        format24hTo12h(prefill?.scheduledTime || defaultTime24),
      ),
    );
    setRemindBefore('5 mins before');
    setRepeatCycle('Never');
    setVoiceNudgeEnabled(true);
    setUrgentAlarm(false);
    setIsPlayingPreview(false);
    setTitleInputHeight(48);
    scrollY.setValue(0);
    setIsScrolled(false);
  }, [scrollY, prefill]);

  const handleTitleContentSizeChange = (e: {
    nativeEvent: { contentSize: { height: number; width: number } };
  }) => {
    const nextHeight = Math.ceil(e.nativeEvent.contentSize.height);
    if (nextHeight > 0 && Math.abs(nextHeight - titleInputHeight) >= 2) {
      setTitleInputHeight(nextHeight);
    }
  };

  const handleSelectQuickDate = (type: QuickDateType) => {
    const today = new Date();
    const todayISO = toLocalISODate(today);
    let targetISO = todayISO;

    if (type === 'today') {
      targetISO = todayISO;
    } else if (type === 'tomorrow') {
      targetISO = addDaysToISO(todayISO, 1);
    } else if (type === 'weekend') {
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = dayOfWeek === 6 ? 7 : 6 - dayOfWeek;
      targetISO = addDaysToISO(todayISO, daysUntilSaturday);
    } else if (type === 'next_week') {
      const dayOfWeek = today.getDay();
      const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
      targetISO = addDaysToISO(todayISO, daysUntilMonday);
    }
    setScheduledDateISO(targetISO);
    setDateValue(parseLocalISODate(targetISO) || today);
  };

  useEffect(() => {
    if (visible) {
      if (reminderToEdit) {
        const editDateISO = reminderToEdit.scheduledDate || toLocalISODate();
        const editTime24 =
          reminderToEdit.scheduledTime || to24HourTime(reminderToEdit.time);
        setReminderTitle(reminderToEdit.title);
        setReminderNotes(reminderToEdit.notes || '');
        setSelectedCategory(reminderToEdit.category || 'daily');
        setScheduledDateISO(editDateISO);
        setScheduledTime24(editTime24);
        setDateValue(parseLocalISODate(editDateISO) || new Date());
        setTimeValue(parseTimeStringToDate(format24hTo12h(editTime24)));
        setRemindBefore(
          reminderToEdit.remindBefore ||
            formatRemindBeforeLabel(reminderToEdit.remindBeforeMinutes),
        );
        setRepeatCycle(
          reminderToEdit.recurrence
            ? reminderToEdit.recurrence === 'none'
              ? 'Never'
              : formatRecurrenceLabel(reminderToEdit.recurrence)
            : reminderToEdit.repeat || 'Never',
        );
        setUrgentAlarm(reminderToEdit.urgentAlarm ?? false);
        setVoiceNudgeEnabled(reminderToEdit.voiceNudge ?? true);
        setIsPlayingPreview(false);
        scrollY.setValue(0);
        setIsScrolled(false);
      } else {
        resetForm();
      }
    }
  }, [visible, reminderToEdit, resetForm, scrollY]);

  // DateTimePicker Handlers
  const onDateChange = (_event: any, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selected) {
      setDateValue(selected);
      setScheduledDateISO(toLocalISODate(selected));
    }
  };

  const onTimeChange = (_event: any, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selected) {
      setTimeValue(selected);
      const hh = String(selected.getHours()).padStart(2, '0');
      const mm = String(selected.getMinutes()).padStart(2, '0');
      setScheduledTime24(`${hh}:${mm}`);
    }
  };

  const handlePreviewSound = () => {
    setIsPlayingPreview(true);
    setTimeout(() => {
      setIsPlayingPreview(false);
    }, 1500);
  };

  const handleSave = () => {
    if (!reminderTitle.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Reminder Title Required',
        text2: 'Please enter a title for your reminder before saving.',
      });
      return;
    }

    const scheduledDt = parseLocalISODate(scheduledDateISO);
    if (scheduledDt) {
      const [hh, mm] = scheduledTime24.split(':').map(n => parseInt(n, 10));
      scheduledDt.setHours(hh || 0, mm || 0, 0, 0);
      if (!isEditing && scheduledDt.getTime() < Date.now()) {
        Toast.show({
          type: 'error',
          text1: 'Past Time Selected',
          text2: 'Please choose a future date and time for your reminder.',
        });
        return;
      }
    }

    Animated.sequence([
      Animated.timing(createAnim, {
        toValue: 0.94,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(createAnim, {
        toValue: 1,
        friction: 4,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();

    const recurrence = normalizeReminderRecurrence(repeatCycle);
    const remindBeforeMinutes = normalizeRemindBeforeMinutes(remindBefore);

    const reminderPayload: AddReminderInput = {
      title: reminderTitle.replace(/[\r\n]+/g, ' ').trim(),
      notes: reminderNotes.trim() || undefined,
      category: selectedCategory,
      scheduledDate: scheduledDateISO,
      scheduledTime: scheduledTime24,
      time: selectedTime,
      date: selectedDate,
      recurrence,
      repeat: formatRecurrenceLabel(recurrence),
      remindBeforeMinutes,
      remindBefore,
      sound: 'Gentle Bell',
      urgentAlarm,
      voiceNudge: voiceNudgeEnabled,
    };

    if (isEditing && onUpdateReminder && reminderToEdit) {
      onUpdateReminder(reminderToEdit.id, reminderPayload);
      onClose();
    } else {
      onCreateReminder(reminderPayload);
    }
  };

  const handleDelete = () => {
    if (!reminderToEdit || !onDeleteReminder) return;

    Alert.alert(
      'Delete Reminder',
      `Are you sure you want to delete "${reminderToEdit.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDeleteReminder(reminderToEdit.id);
            Toast.show({
              type: 'info',
              text1: 'Reminder Deleted',
              text2: 'Alert removed from your schedule.',
            });
            onClose();
          },
        },
      ],
    );
  };

  const handleCreateCategory = (newCat: CustomCategoryCreated) => {
    const saved = addReminderCategory(newCat);
    setSelectedCategory(saved.id);
  };

  const categoryList: CategoryItem[] =
    reminderCategories.length > 0
      ? reminderCategories
      : DEFAULT_REMINDER_CATEGORIES;

  const activeCategory =
    categoryList.find(c => c.id === selectedCategory) || categoryList[0];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.canvasContainer,
          isDarkMode && { backgroundColor: bgMain },
        ]}
      >
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          {...(Platform.OS === 'android'
            ? {
                backgroundColor: isDarkMode ? bgMain : Colors.CreamSurfaceAlt,
                translucent: true,
              }
            : {})}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}
        >
          <Animated.ScrollView
            style={styles.scrollArea}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: insets.top + ResponsivePixels.size10,
                paddingBottom:
                  Math.max(insets.bottom, ResponsivePixels.size24) +
                  ResponsivePixels.size96,
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
            onScrollBeginDrag={Keyboard.dismiss}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: scrollY } } }],
              {
                useNativeDriver: false,
                listener: (e: any) => {
                  const offsetY = e.nativeEvent.contentOffset.y;
                  if (offsetY > 15 && !isScrolled) {
                    setIsScrolled(true);
                  } else if (offsetY <= 15 && isScrolled) {
                    setIsScrolled(false);
                  }
                },
              },
            )}
            scrollEventThrottle={16}
          >
            {/* Primary Reminder Card with 2-Layer Wrapper Pattern */}
            <View
              style={[
                styles.primaryCardWrapper,
                isDarkMode && { backgroundColor: cardBg },
                { shadowColor: activeCategory.shadowColor },
              ]}
            >
              {/* Crest badge */}
              <View style={styles.flowHeaderBadge}>
                <FlowBadgePatternSvg />
                <Text style={styles.flowTitle}>
                  {isEditing ? 'Edit Your Reminder' : 'Craft Your Reminder'}
                </Text>
                <Text style={styles.flowSubtitle}>
                  {isEditing
                    ? 'Refine Scheduled Alert & Horizon'
                    : 'Timely Alerts & Punctuality'}
                </Text>
              </View>

              <View
                style={[
                  styles.primaryCard,
                  isDarkMode && { backgroundColor: cardBg },
                  {
                    borderColor: activeCategory.borderColor,
                  },
                ]}
              >
                <TaskCardAestheticBg category={selectedCategory} />

                <View style={styles.primaryCardHeader}>
                  <Text style={styles.cardSectionLabel}>
                    WHAT WOULD YOU LIKE TO BE REMINDED OF?
                  </Text>
                </View>
                <TextInput
                  style={[
                    styles.titleInput,
                    isDarkMode && { color: Colors.PureWhite },
                    titleInputHeight > ResponsivePixels.size48
                      ? { height: titleInputHeight }
                      : null,
                  ]}
                  placeholder="e.g., Client Follow-up Call..."
                  placeholderTextColor={Colors.SteelMist}
                  value={reminderTitle}
                  onChangeText={setReminderTitle}
                  onContentSizeChange={handleTitleContentSizeChange}
                  multiline={true}
                  scrollEnabled={true}
                  rejectResponderTermination={true}
                  autoFocus={true}
                  cursorColor={
                    isDarkMode ? Colors.PureWhite : Colors.MidnightCharcoal
                  }
                  selectionColor={
                    isDarkMode
                      ? withAlpha(Colors.PureWhite, 0.25)
                      : withAlpha(Colors.MidnightCharcoal, 0.25)
                  }
                />

                {/* Memo input */}
                <Pressable
                  style={[
                    styles.contextRow,
                    isDarkMode && { borderColor: Colors.CarbonSlate },
                  ]}
                  onPress={() => noteInputRef.current?.focus()}
                  accessible={false}
                >
                  <View style={styles.contextIconWrap}>
                    <FileText
                      size={ResponsivePixels.size16}
                      color={
                        isDarkMode ? Colors.SteelMist : Colors.MutedSlateSubtext
                      }
                      strokeWidth={2}
                    />
                  </View>
                  <TextInput
                    ref={noteInputRef}
                    style={[
                      styles.contextInput,
                      isDarkMode && { color: Colors.PureWhite },
                    ]}
                    placeholder="Add gentle context or personal memo..."
                    placeholderTextColor={Colors.SteelMist}
                    value={reminderNotes}
                    onChangeText={setReminderNotes}
                    returnKeyType="done"
                    blurOnSubmit={true}
                    cursorColor={
                      isDarkMode ? Colors.PureWhite : Colors.MidnightCharcoal
                    }
                    selectionColor={
                      isDarkMode
                        ? withAlpha(Colors.PureWhite, 0.25)
                        : withAlpha(Colors.MidnightCharcoal, 0.25)
                    }
                  />
                </Pressable>
              </View>
            </View>

            {/* Category Selector */}
            <CategoryChipSelector
              categories={categoryList}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onPressAddCategory={() => setShowAddCategoryModal(true)}
              heading="Category Focus"
            />

            {/* Schedule Section */}
            <ScheduleTriggerRow
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              selectedDueDate={scheduledDateISO}
              onSelectQuickDate={type => {
                Keyboard.dismiss();
                handleSelectQuickDate(type);
              }}
              onPressDate={() => {
                Keyboard.dismiss();
                setShowDatePicker(true);
              }}
              onPressTime={() => {
                Keyboard.dismiss();
                setShowTimePicker(true);
              }}
            />

            {/* Reminder Alert & Repeat Options */}
            <ReminderAlertSelector
              repeatCycle={repeatCycle}
              onSelectRepeatCycle={setRepeatCycle}
              remindBefore={remindBefore}
              onSelectRemindBefore={setRemindBefore}
              soundTitle="Gentle Bell"
              soundSubtitle="Soft Harmonic Chime"
              isPlayingPreview={isPlayingPreview}
              onPreviewSound={handlePreviewSound}
              voiceNudgeEnabled={voiceNudgeEnabled}
              onToggleVoiceNudge={setVoiceNudgeEnabled}
              urgentAlarm={urgentAlarm}
              onToggleUrgentAlarm={setUrgentAlarm}
              assistantName={assistantName}
            />

            {/* Delete Reminder Action (Only when editing) */}
            {isEditing && onDeleteReminder && (
              <View style={styles.deleteSection}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleDelete}
                  style={[
                    styles.deleteCardBtn,
                    isDarkMode && {
                      backgroundColor: Colors.DarkCardBackground,
                      borderColor: Colors.UrgentDarkBorder,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Delete Reminder"
                >
                  <Trash2
                    size={ResponsivePixels.size16}
                    color={Colors.CategoryRedAccent}
                    strokeWidth={2.2}
                  />
                  <Text style={styles.deleteCardBtnText}>Delete Reminder</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.ScrollView>

          {/* Common theme-styled bottom dock */}
          <ModalBottomBar
            onClose={onClose}
            onSubmit={handleSave}
            submitText={isEditing ? 'Save Changes' : 'Create Reminder'}
            createAnim={createAnim}
          />
        </KeyboardAvoidingView>

        {/* Unified Date Picker Modal */}
        <UnifiedSchedulePickerModal
          visible={showDatePicker}
          mode="date"
          value={dateValue}
          minimumDate={new Date()}
          onChange={onDateChange}
          onClose={() => setShowDatePicker(false)}
        />

        {/* Unified Time Picker Modal */}
        <UnifiedSchedulePickerModal
          visible={showTimePicker}
          mode="time"
          value={timeValue}
          onChange={onTimeChange}
          onClose={() => setShowTimePicker(false)}
        />

        {/* Custom Category Creation Modal */}
        <CustomCategoryModal
          visible={showAddCategoryModal}
          onClose={() => setShowAddCategoryModal(false)}
          onCreateCategory={handleCreateCategory}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  canvasContainer: {
    flex: 1,
    backgroundColor: Colors.CreamSurfaceAlt,
  },
  keyboardWrap: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size20,
  },
  flowHeaderBadge: {
    position: 'absolute',
    top: -ResponsivePixels.size24,
    alignSelf: 'center',
    backgroundColor: Colors.NeroBlack,
    paddingHorizontal: ResponsivePixels.size22,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    borderTopColor: Colors.DarkBevelTop,
    borderLeftColor: Colors.DarkBorder,
    borderRightColor: Colors.DarkBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.DarkBevelAbyss,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.DarkShadowAnchor,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 30,
    overflow: 'hidden',
  },
  flowTitle: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size18,
    color: Colors.PureWhite,
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  flowSubtitle: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.CoolSilverSubtitle,
    marginTop: ResponsivePixels.size1,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  primaryCardWrapper: {
    borderRadius: ResponsivePixels.size22,
    backgroundColor: Colors.PureWhite,
    marginTop: ResponsivePixels.size26,
    marginBottom: ResponsivePixels.size22,
    position: 'relative',
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  primaryCard: {
    backgroundColor: Colors.PureWhite,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    paddingHorizontal: ResponsivePixels.size16,
    paddingBottom: ResponsivePixels.size16,
    paddingTop: ResponsivePixels.size36,
    position: 'relative',
    overflow: 'hidden',
  },
  primaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size6,
  },
  cardSectionLabel: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10_5,
    letterSpacing: 0.8,
    color: Colors.MutedSlateSubtext,
  },
  titleInput: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size18,
    lineHeight: ResponsivePixels.size26,
    color: Colors.MidnightCharcoal,
    paddingTop:
      Platform.OS === 'ios' ? ResponsivePixels.size8 : ResponsivePixels.size4,
    paddingBottom:
      Platform.OS === 'ios' ? ResponsivePixels.size8 : ResponsivePixels.size4,
    paddingHorizontal: 0,
    minHeight: ResponsivePixels.size48,
    textAlignVertical: 'top',
    includeFontPadding: false,
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
    marginTop: ResponsivePixels.size10,
    height: ResponsivePixels.size48,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: withAlpha(Colors.PureBlack, 0.06),
    paddingHorizontal: 0,
  },
  contextIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  contextInput: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13_5,
    color: Colors.SlateGraphiteText,
    paddingVertical: 0,
    paddingHorizontal: 0,
    margin: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  deleteSection: {
    marginTop: ResponsivePixels.size18,
    marginBottom: ResponsivePixels.size10,
  },
  deleteCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
    backgroundColor: Colors.PureWhite,
    borderWidth: 1.5,
    borderColor: Colors.CategoryRoseBorder,
    paddingVertical: ResponsivePixels.size13,
    borderRadius: ResponsivePixels.size18,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  deleteCardBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    color: Colors.CategoryRedAccent,
  },
});

export default AddReminderModal;
