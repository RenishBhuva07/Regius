# 📋 Regius — Feature & Integration Registry

> **Document Status**: Active / Single Source of Truth for Feature Implementation  
> **Target Audience**: AI Agents (Antigravity), Engineers, Product Managers  
> **Source Documents**: [PRD.md](PRD.md) | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | [ARCHITECTURE.md](ARCHITECTURE.md) | [AGENTS.md](AGENTS.md)

---

## 1. Quick Feature-to-File Navigation Matrix

Use this lookup table to identify exactly which files, components, hooks, and services to inspect before modifying any feature.

| Feature Area                       | Status        | Primary Component / Screen                                                                                                                                                                                                                                                                                                                        | Service / Context / Engine                                                                                                                                                      | Key Source Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| :--------------------------------- | :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Wake-Word Activation**           | `Implemented` | `BottomTabNavigator.tsx`, `DashboardScreen.tsx`                                                                                                                                                                                                                                                                                                   | `VoiceWakeWordContext.tsx`, `WakeWordService.ts`                                                                                                                                | [VoiceWakeWordContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/VoiceWakeWordContext.tsx), [WakeWordPresets.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/WakeWord/WakeWordPresets.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Holographic Assistant UI**       | `Implemented` | `VoiceAssistantSheet.tsx`, `SiaHolographicOrb.tsx`, `VoiceAcousticDoodleSvg.tsx`, `VoiceWaveVisualizer.tsx`                                                                                                                                                                                                                                       | `VoiceStateMachine.ts`, `Holograph.json`                                                                                                                                        | [VoiceAssistantSheet.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/VoiceAssistantSheet.tsx), [SiaHolographicOrb.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/SiaHolographicOrb.tsx), [VoiceAcousticDoodleSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/VoiceAssistant/VoiceAcousticDoodleSvg.tsx), [VoiceWaveVisualizer.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/VoiceAssistant/VoiceWaveVisualizer.tsx)                                                                                                                                                                                                                   |
| **Dynamic Greetings & TTS**        | `Implemented` | `VoiceAssistantSheet.tsx`                                                                                                                                                                                                                                                                                                                         | `RegiusSpeechService.ts`, `KokoroTTSService.ts`                                                                                                                                 | [RegiusSpeechService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/RegiusSpeechService.ts), [KokoroTTSService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Kokoro/KokoroTTSService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Command Interpretation**         | `Implemented` | `LiveTranscript.tsx`, `AssistantStatus.tsx`                                                                                                                                                                                                                                                                                                       | `IntentRecognitionService.ts`, `VoiceCommandService.ts`                                                                                                                         | [IntentRecognitionService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Voice/IntentRecognitionService.ts), [VoiceCommandService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Voice/VoiceCommandService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Slot Clarification Loop**        | `Implemented` | `ClarificationPrompt.tsx`, `ActionConfirmation.tsx`                                                                                                                                                                                                                                                                                               | `VoiceCommandService.ts`, `VoiceConfirmationBuilder.ts`                                                                                                                         | [VoiceConfirmationBuilder.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Voice/VoiceConfirmationBuilder.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Voice Studio & Profiles**        | `Implemented` | `VoiceStudioModal.tsx`, `DefaultVoiceSection.tsx`                                                                                                                                                                                                                                                                                                 | `VoiceSettingsService.ts`, `VOICES` registry                                                                                                                                    | [SettingsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Settings/SettingsScreen.tsx), [VoiceSettingsService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/VoiceSettingsService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Task Management**                | `Implemented` | `TasksScreen.tsx`, `AddTaskModal.tsx`, `TaskDetailsScreen.tsx`, `UpcomingAgendaStrip.tsx`, `UnifiedSchedulePickerModal.tsx`                                                                                                                                                                                                                       | `TaskReminderContext.tsx`, `taskDateUtils.ts`, `RecurrenceSelector.tsx`, `IntentRecognitionService.ts`                                                                          | [TasksScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Tasks/TasksScreen.tsx), [TaskDetailsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Tasks/TaskDetailsScreen.tsx), [UpcomingAgendaStrip.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Tasks/Components/UpcomingAgendaStrip.tsx), [AddTaskModal.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Components/AddTaskModal.tsx), [TaskReminderContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/TaskReminderContext.tsx), [taskDateUtils.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Utils/taskDateUtils.ts)                                                                                 |
| **Reminder Management**            | `Implemented` | `RemindersScreen.tsx`, `ReminderDetailsScreen.tsx`, `AddReminderModal.tsx`, `OverdueSection.tsx`, `SnoozeBottomSheet.tsx`, `NotificationPermissionSheet.tsx` | `ReminderContext.tsx`, `ReminderService.ts`, `ReminderNotificationService.ts`, `reminderDateUtils.ts` | [RemindersScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Reminders/RemindersScreen.tsx), [ReminderDetailsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Reminders/ReminderDetailsScreen.tsx), [ReminderContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/ReminderContext.tsx), [ReminderNotificationService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Reminders/ReminderNotificationService.ts) |
| **Habit Streak & Details**         | `Implemented` | `HabitsScreen.tsx`, `HabitDetailsScreen.tsx`, `RegiusInsightsScreen.tsx`, `AddHabitModal.tsx`, `HabitItemCard.tsx`                                                                                                                                                                                                 | `TaskReminderContext.tsx`, `habitUtils.ts`, `habitInsights.ts`, `regiusInsights.ts`, Card Swipe Gesture PanResponder                                                          | [HabitsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Habits/HabitsScreen.tsx), [HabitDetailsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Habits/HabitDetailsScreen.tsx), [RegiusInsightsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Insights/RegiusInsightsScreen.tsx), [habitInsights.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Utils/habitInsights.ts), [regiusInsights.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Utils/regiusInsights.ts) |
| **Curated Flow Timeline**          | `Implemented` | `DashboardScreen.tsx`, `TimelineItemCard.tsx`, `FlowBadgePatternSvg.tsx`, `FlowSectionBackgroundSvg.tsx`                                                                                                                                                                                                                                          | 3D Filter Capsules, `TaskReminderContext.tsx`, `FlowBadgePatternSvg` crest & `FlowSectionBackgroundSvg` luxury background                                                       | [DashboardScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/DashboardScreen.tsx), [TimelineItemCard.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/TimelineItemCard.tsx), [FlowBadgePatternSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/FlowBadgePatternSvg.tsx), [FlowSectionBackgroundSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/FlowSectionBackgroundSvg.tsx)                                                                                                                                                                                                                                                                  |
| **Scroll-Reactive Header**         | `Implemented` | `ScreenHeader.tsx`, `SubScreenHeader.tsx`, `useScrollReactiveHeader.ts`, `DashboardScreen.tsx`, `HabitsScreen.tsx`, `LanguageScreen.tsx`, `HelpFaqScreen.tsx`, `PrivacySecurityScreen.tsx`, `SubscriptionScreen.tsx`, `VoiceStudioScreen.tsx`, `WakeWordStudioScreen.tsx`, `ProfileScreen.tsx`, `ThemeScreen.tsx`, `MilestoneFullScreenSheet.tsx` | `Animated.event`, `Colors.LavenderPurple`, Theme SVG background pattern, Title & Subtitle, Dynamic Canopy, Unified `SubScreenHeader` component & `useScrollReactiveHeader` hook | [ScreenHeader.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/ScreenHeader.tsx), [SubScreenHeader.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/SubScreenHeader.tsx), [DashboardScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/DashboardScreen.tsx), [HabitsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Habits/HabitsScreen.tsx), [HeaderPatternSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/HeaderPatternSvg.tsx)                                                                                                                                                                                                                 |
| **Playable Morning Brief**         | `Implemented` | `DailyBriefingCard.tsx`                                                                                                                                                                                                                                                                                                                           | `AudioPlayerService.ts`, `KokoroTTSService.ts`                                                                                                                                  | [DailyBriefingCard.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Dashboard/Components/DailyBriefingCard.tsx), [AudioPlayerService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/AudioPlayerService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Regius Logotype & Crest**        | `Implemented` | `RegiusLogo.tsx`, `DashboardScreen.tsx`                                                                                                                                                                                                                                                                                                           | Crown Crest SVG, `Fonts.transcity` (Transcity Demo), Radiant Sparkle                                                                                                            | [RegiusLogo.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/RegiusLogo.tsx), [index.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/index.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Curved Floating Dock**           | `Implemented` | `BottomTabNavigator.tsx`, `BottomTabPatternSvg.tsx`, `FocusedTabPatternSvg.tsx`, `PlusButtonPatternSvg.tsx`, `PlusActionSheet.tsx`                                                                                                                                                                                                                | Custom SVG Path, Floating Dock Aesthetic Pattern SVG, Focused Tab Indicator Pattern, Plus Button Aesthetic Pattern, React Native Animated                                       | [BottomTabNavigator.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Navigators/BottomTabNavigator.tsx), [BottomTabPatternSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Navigators/BottomTabPatternSvg.tsx), [FocusedTabPatternSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Navigators/FocusedTabPatternSvg.tsx), [PlusButtonPatternSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Navigators/PlusButtonPatternSvg.tsx)                                                                                                                                                                                                                                                                                                                         |
| **3D Upper-Layer Badges**          | `Implemented` | `Badge.tsx`                                                                                                                                                                                                                                                                                                                                       | `Platform.select`, `VARIANT_CONFIGS`                                                                                                                                            | [Badge.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/Badge.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Tactile Floating Toast**         | `Implemented` | `ToastConfig.tsx`, `ToastHelper.ts`, `App.tsx`                                                                                                                                                                                                                                                                                                    | 3D Tactile Badges (`CheckCircle2`, `AlertCircle`, `AlertTriangle`, `Info`), High-contrast surfaces (`#FFFFFF` / `#1E2228`), Semantic Glows, Dynamic Notch Offset                | [ToastConfig.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/ToastConfig.tsx), [ToastHelper.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/ToastHelper.ts), [App.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/App.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Onboarding & Splash**            | `Implemented` | `Splash.tsx`, `Intro.tsx`, `IntroHeroIllustration.tsx`, `SplashAestheticBackgroundSvg.tsx`, `IntroAestheticBackgroundSvg.tsx`, `IntroNextArrowButton.tsx`                                                                                                                                                                                         | `AppNavigator.tsx`, Animated timer gate, Native LaunchScreen, 3D Volumetric Shadows, Artisanal Vector Backgrounds, Theme-Adaptive Hero Illustration, Tactile Sand Controls      | [Splash.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Splash/Splash.tsx), [Intro.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Intro/Intro.tsx), [IntroHeroIllustration.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Assets/Images/SVGs/IntroHeroIllustration.tsx), [SplashAestheticBackgroundSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Splash/Components/SplashAestheticBackgroundSvg.tsx), [IntroAestheticBackgroundSvg.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Intro/Components/IntroAestheticBackgroundSvg.tsx), [IntroNextArrowButton.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Intro/Components/IntroNextArrowButton.tsx) |
| **Local Settings Storage**         | `Implemented` | `SettingsScreen.tsx`                                                                                                                                                                                                                                                                                                                              | `@react-native-async-storage/async-storage`                                                                                                                                     | [VoiceSettingsService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/VoiceSettingsService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Task/Habit Storage**             | `Partial`     | `TaskReminderContext` (`AsyncStorage` for Tasks & Categories; Habits/Reminders in-memory)                                                                                                                                                                                                                                                         | `@regius_tasks_v1`, `@regius_task_categories_v1` (`AsyncStorage`)                                                                                                               | [TaskReminderContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/TaskReminderContext.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **OS Reminder Notifications**      | `Implemented` | `@notifee/react-native` local triggers, channels, snooze, deep linking                                                                                                                                                                                                                                                                            | `ReminderNotificationService.ts`, `ReminderContext.tsx`                                                                                                                         | [ReminderNotificationService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Reminders/ReminderNotificationService.ts), [ReminderContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/ReminderContext.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Personalized Voice Reminders**   | `Implemented` | Butler-like TTS alerts, 80+ category/time scripts, half-duplex sequencing, warm lock-screen body, global toggle                                                                                                                                                                                                                                    | `ReminderVoiceScriptService.ts`, `reminderVoiceTemplates.ts`, `RegiusSpeechService.ts`                                                                                          | [ReminderVoiceScriptService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Reminders/ReminderVoiceScriptService.ts), [reminderVoiceTemplates.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Reminders/reminderVoiceTemplates.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **On-Device ONNX TTS**             | `Partial`     | `KokoroTTSService.ts`                                                                                                                                                                                                                                                                                                                             | `onnxruntime-react-native` (patched, model pending)                                                                                                                             | [KokoroTTSService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Kokoro/KokoroTTSService.ts)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Cloud Backend Sync**             | `Planned`     | `src/api/` folders (controllers/helpers)                                                                                                                                                                                                                                                                                                          | Remote REST / GraphQL sync (empty scaffolding)                                                                                                                                  | [src/api/](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/api)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Subscription Payments**          | `Implemented` | `SubscriptionScreen.tsx`, `SubscriptionSection.tsx`                                                                                                                                                                                                                                                                                               | `PremiumContext.tsx` with persistence, 3 plans, 14-day trial & restore APIs                                                                                                     | [SubscriptionScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Subscription/SubscriptionScreen.tsx), [SubscriptionSection.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Settings/Components/SubscriptionSection.tsx), [PremiumContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/PremiumContext.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Milestone & Pro Unlocks**        | `Implemented` | `MilestoneFullScreenSheet.tsx`, `HowToEarnCoinsScreen.tsx`, `MilestoneSection.tsx`, `ProfileCard.tsx`, `AppearanceSection.tsx`                                                                                                                                                                                                    | `MilestoneContext.tsx`, `MilestoneService.ts`, `ThemeContext.tsx`                                                                                                               | [MilestoneFullScreenSheet.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Milestones/MilestoneFullScreenSheet.tsx), [HowToEarnCoinsScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Milestones/HowToEarnCoinsScreen.tsx), [MilestoneService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Milestone/MilestoneService.ts), [MilestoneContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Context/MilestoneContext.tsx), [MilestoneSection.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Settings/Components/MilestoneSection.tsx)                                                                                                                                                                           |
| **Prestige Themes Screen**         | `Implemented` | `ThemeScreen.tsx`, `ThemeHeroCard.tsx`, `ThemeActionBar.tsx`, `ThemePresetCard.tsx`, `ThemeFilterTabs.tsx`, `ThemeMotifArtwork.tsx`, `ThemeContext.tsx`, `AppearanceSection.tsx` | `THEME_PRESETS`, `getThemeColorTokens`, `AsyncStorage` theme persistence, Milestone level gates, browse-before-apply preview | [ThemeScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Theme/ThemeScreen.tsx), [ThemeContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Theme/ThemeContext.tsx), [AppearanceSection.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Settings/Components/AppearanceSection.tsx) |
| **App-Wide Obsidian Dark Mode**    | `Implemented` | `DashboardScreen.tsx`, `TasksScreen.tsx`, `RemindersScreen.tsx`, `HabitsScreen.tsx`, `AddTaskModal.tsx`, `AddReminderModal.tsx`, `AddHabitModal.tsx`, `CustomCategoryModal.tsx`, `UnifiedSchedulePickerModal.tsx`                                                                                                                                 | `ThemeContext.tsx`, `useAppTheme.ts`, `ThemedStatusBar`, `navigationTheme`                                                                                                      | [useAppTheme.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Theme/useAppTheme.ts), [ThemeContext.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Theme/ThemeContext.tsx), [AppNavigator.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Navigators/AppNavigator.tsx)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Centralized Color Architecture** | `Implemented` | `Colors.tsx` (`Colors`, `IllustrationColors`, `withAlpha`)                                                                                                                                                                                                                                                                                        | `All UI Screens, Common Primitives & Vector SVGs`                                                                                                                               | [Colors.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Assets/StyleUtilities/Colors.tsx), [DESIGN_SYSTEM.md](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/DESIGN_SYSTEM.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Local Profile & Photo Storage**  | `Implemented` | `ProfileScreen.tsx`, `EditProfileScreen.tsx`, `ProfileAvatarHero.tsx`, `ProfileAvatar.tsx`, `ProfileCard.tsx`, `ScreenHeader.tsx`                                                                                                                                                                                                                 | `profileStorage.ts`, `ProfilePhotoService.ts`, `RegiusProfilePhoto` native picker & app-private storage                                                                         | [EditProfileScreen.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Screens/Profile/EditProfileScreen.tsx), [ProfileAvatar.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Common/ProfileAvatar.tsx), [profileStorage.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Utils/profileStorage.ts), [ProfilePhotoService.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Services/Profile/ProfilePhotoService.ts) |
| **Calibrated Responsive Scaling**  | `Implemented` | `ResponsivePixels.tsx`, `Typographys.ts`                                                                                                                                                                                                                                                                                                          | `scaleSize` (`402pt` baseline, `0.65` damping, `[0.85, 1.15]` clamp), fractional & extended tokens across all UI screens, modals, tabs & vector wrappers                        | [ResponsivePixels.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Assets/StyleUtilities/ResponsivePixels.tsx), [Typographys.ts](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/src/Theme/Typographys.ts), [DESIGN_SYSTEM.md](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/DESIGN_SYSTEM.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

---

## 2. Detailed Feature Registry

### 2.1 Voice Assistant & Wake-Word Activation

- **Purpose**: Hands-free acoustic detection of the configured wake phrase to summon the assistant.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Context/VoiceWakeWordContext.tsx`
  - `src/Services/WakeWord/WakeWordService.ts`
  - `src/Services/WakeWord/WakeWordDetectionEngine.ts`
  - `src/Services/WakeWord/WakeWordPresets.ts`
- **Native Modules & Providers**: `@react-native-voice/voice` (Continuous speech recognition loop), `Vibration` (Dual haptics).
- **User-Facing Workflow**:
  1. User speaks _"Hey Sia"_ (or configured preset: Regius, Aria, Nova, Jarvis, Echo).
  2. Background recognition catches acoustic match using phonetic tuning regexes.
  3. Device vibrates with dual haptic feedback.
  4. Audio engine yields 160ms, transitions state to `greeting`, and opens `VoiceAssistantSheet`.
- **Permissions Required**: iOS: `NSMicrophoneUsageDescription`, `NSSpeechRecognitionUsageDescription`; Android: `RECORD_AUDIO`.
- **Fallback Behavior**: Long-press on the center floating plus button (320ms) activates assistant manually if microphone is muted or in noisy environments.
- **Test Coverage**: Tested in `__tests__/WakeWordDetection.test.ts` (12 tests) and `__tests__/VoiceAssistantConversationFlow.test.ts`.

---

### 2.2 Dynamic Greetings & Neural TTS Playback

- **Purpose**: Generate and speak natural, warm vocal greetings and responses in the user's selected neural voice.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Services/RegiusSpeechService.ts`
  - `src/Services/Kokoro/KokoroTTSService.ts`
  - `src/Services/Voice/wakeWordReplies.ts`
  - `src/Services/AudioPlayerService.ts`
  - `src/Assets/Audio/index.ts`
- **Native Modules & Providers**: `react-native-track-player`, HuggingFace Gradio SSE queue endpoint (`https://hexgrad-kokoro-tts.hf.space/`).
- **User-Facing Workflow**:
  1. Assistant selects greeting variation (e.g. _"Hey there! Sia here, ready when you are"_).
  2. Checks local persistent cache for 0ms instant playback.
  3. If uncached, races remote neural inference (1800ms threshold for greetings).
  4. Plays high-quality audio through TrackPlayer; updates Holographic Orb to breathing speaking state.
- **Fallback Behavior**: If network is slow or offline, immediately falls back to bundled voice audio (`src/Assets/Audio/af_bella.wav`, etc.).
- **Test Coverage**: Tested in `__tests__/VoiceAssistantGreetingPlayback.test.ts` (16 tests).

---

### 2.2.1 Deep Dive: End-to-End Voice & Neural TTS System Integration ("Hey Sia" to Spoken Confirmation)

This section provides an exact, step-by-step technical breakdown of how the voice pipeline is wired across native modules, background services, state machine transitions, neural TTS synthesis, and command execution.

#### 1. End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Mic as Native Mic (@react-native-voice/voice)
    participant Engine as WakeWordDetectionEngine
    participant Context as VoiceWakeWordContext
    participant VSM as VoiceStateMachine
    participant Speech as RegiusSpeechService
    participant Kokoro as KokoroTTSService
    participant Player as AudioPlayerService (TrackPlayer)
    participant NLU as IntentRecognitionService
    participant TaskCtx as TaskReminderContext

    User->>Mic: "Hey Sia" (or "Hey Regius")
    Mic->>Engine: Stream transcript: "hey sia", "see ya", etc.
    Engine->>Context: Match detected (phonetic regex)
    Note over Context: Dual Haptic Burst (50ms iOS / patterned Android)
    Context->>Mic: Await stopVoiceEngine() (Pause recording)
    Note over Context: Yield AudioSession (160ms pause)
    Context->>VSM: transitionTo('greeting', sessionId)
    Context->>Speech: getFastWakeGreeting('Sia')
    Speech->>Kokoro: Check Persistent Cache (@regius_kokoro_audio_cache_v2)
    alt Cache Hit (0ms)
        Kokoro-->>Speech: Return cached WAV URL
    else Cache Miss
        Kokoro->>Kokoro: Race Gradio SSE queue (1800ms limit)
        alt Remote Gradio Completes in Time
            Kokoro-->>Speech: Return remote 24kHz WAV URL
        else Remote Timeout or Offline
            Kokoro-->>Speech: Fallback to bundled asset (voice.previewUrl e.g. af_bella.wav)
        end
    end
    Speech->>Player: playWithCallbacks(targetUrl, { onStart, onEnded })
    Player-->>VSM: onStart() -> transitionTo('speaking', sessionId)
    Player->>User: Audio plays through speaker / headphones
    Player-->>Context: onEnded() callback fires
    Context->>Player: AudioPlayerService.stop()
    Note over Context: 300ms audio transition gap
    Context->>VSM: transitionTo('listening', sessionId)
    Context->>Mic: Voice.start('en-US') (Microphone opens)
    User->>Mic: "Schedule sprint review at 3 PM today"
    Mic->>Context: onSpeechPartialResults / onSpeechResults
    Note over Context: 1500ms Silence Debounce Triggered
    Context->>Mic: finalizeUtterance() -> stopVoiceEngine()
    Context->>VSM: transitionTo('processing', sessionId)
    Context->>NLU: VoiceCommandService.interpret(candidate)
    NLU->>Context: Intent: 'ADD_TASK' | 'SCHEDULE_SPRINT'
    Context->>TaskCtx: addTask({ title, date, time })
    TaskCtx-->>Context: Task created successfully
    Context->>VSM: transitionTo('generatingResponse', sessionId)
    Context->>Speech: speakResponse("Added sprint review for 3 PM.")
    Speech->>Kokoro: Synthesize confirmation response
    Speech->>Player: playWithCallbacks(responseWav, { onStart, onEnded })
    Player->>User: Spoken confirmation played
    Player-->>Context: onEnded() -> re-arm listening loop after 2.5s
```

#### 2. Ten-Step End-to-End Implementation Workflow

##### Step 1: Bootstrapping & Audio Engine Registration

- In `index.js`, `TrackPlayer.registerPlaybackService(() => playbackService)` registers headless audio events before root components mount.
- On mount, `AudioPlayerService.setup()` initializes TrackPlayer with `Capability.Play`, `Capability.Pause`, `Capability.Stop`, and `autoHandleInterruptions: true`.
- In `App.tsx`, `AppNavigator` initializes `VoiceWakeWordProvider` after the 2500ms splash display gate, loading user preferences (active voice, speech speed, wake phrase) from `VoiceSettingsService`.

##### Step 2: Background Voice Warmup

- Immediately upon resolving the active voice in `RegiusSpeechService.warmupVoice()`, the app calls `KokoroTTSService.prewarm()`.
- Predefined wake replies (`wakeWordReplies.ts`) are pre-synthesized in the background and stored in `AsyncStorage` (`@regius_kokoro_audio_cache_v2`). When the user later says "Hey Sia", the greeting audio is already cached, resolving in **0ms**.

##### Step 3: Passive Background Wake Word Listening

- In `VoiceWakeWordContext.tsx`, `startWakeWordEngine()` activates `@react-native-voice/voice` in `en-US` continuous listening mode.
- Incoming partial and final transcripts are evaluated in `WakeWordDetectionEngine.ts` against compiled regex patterns.
- **Phonetic STT Tuning**: Because acoustic recognition varies by accent and background noise, the pattern for `Hey Sia` contains extensive phonetic aliases:
  ```typescript
  /\b(?:hey|hay|hi|hello|ok|okay|ay|he)?\s*(?:sia|siya|siri|sierra|see\s+ya|seeya|ceea|ceeya|cia|shia|cyan|syra|cera|seri|seera|saya|shya|cira|sera)\b/i;
  ```
- A **2500ms cooldown timestamp guard** (`lastTriggerTimeRef`) prevents duplicate triggers from multiple partial results.

##### Step 4: Haptic Feedback & Audio Session Muting

- Upon wake detection, the app triggers a dual haptic burst:
  - iOS: `Vibration.vibrate(50)`
  - Android: `Vibration.vibrate([0, 50, 40, 70])`
- `stateMachineRef.current.startNewSession()` generates a unique `sessionId` (e.g., `vas_179234...`).
- The microphone is **immediately paused** via `await stopVoiceEngine()`.
- An explicit **160ms yield pause** (`setTimeout`) allows the native `AVAudioSession` / `AudioRecord` hardware to release recording mode before TrackPlayer initiates playback.

##### Step 5: Dynamic Greeting Resolution & Kokoro TTS Synthesis

- `RegiusSpeechService.getFastWakeGreeting('Sia')` picks a pre-warmed greeting from `wakeWordReplies.ts` (e.g., _"Hey there! Sia here, ready when you are"_).
- `KokoroTTSService.speakGreetingAndWait()` evaluates audio availability:
  1. **Cache Hit**: Plays cached WAV immediately (0ms latency).
  2. **Cache Miss**: Joins the HuggingFace Gradio queue (`https://hexgrad-kokoro-tts.hf.space/gradio_api/queue/join`) and consumes the SSE data stream (`streamGradioQueue()`) with an 1800ms race timeout.
  3. **Guaranteed Local Fallback**: If the network is unreachable or remote synthesis exceeds 1800ms, it falls back instantly to the bundled local audio asset (`src/Assets/Audio/af_bella.wav`).

##### Step 6: Native Audio Playback via TrackPlayer

- `AudioPlayerService.playWithCallbacks()` resets TrackPlayer, adds the playable WAV URL/asset, and starts playback.
- State machine transitions cleanly: `greeting` → `speaking`.
- The central `SiaHolographicOrb` synchronizes its Lottie animation speed to `1.25x` during speech.
- `onEnded()` fires natively when the audio buffer completes. TrackPlayer is explicitly stopped, and a 300ms transition pause is applied.

##### Step 7: Command Listening Session & Utterance Accumulation

- Microphone capture restarts for command capture (`Voice.start('en-US')`).
- State machine transitions to `listening`. `SiaHolographicOrb` adjusts playback speed to `1.35x`.
- In `Voice.onSpeechPartialResults`, candidate transcripts stream in real-time to `liveTranscript` in the UI.
- **Utterance Debounce Timer**: Every speech event resets a 1500ms silence timer (`silenceTimerRef`). Once the user stops speaking for 1.5 seconds, `finalizeUtterance()` triggers.
- **Max Utterance Safety Guard**: A 20-second timeout ensures continuous background noise does not hang the listening state indefinitely.

##### Step 8: Siri-Like Inactivity Lifecycle

- While in `listening` mode, an inactivity timer is armed:
  - **10 Seconds of Silence**: Assistant prompts verbally: _"Are you still there?"_ via Kokoro TTS.
  - **7 Seconds of Grace**: If the user remains silent for 7 additional seconds, the assistant sheet gracefully dismisses and the background wake-word engine re-engages.

##### Step 9: Intent Recognition & Conversational Slot Clarification

- When speech finishes, `stopVoiceEngine()` is awaited, and `VoiceCommandService.interpret()` evaluates the transcript in `IntentRecognitionService.ts`.
- **Parameter Extraction**: Parses titles, dates (`Today`, `Tomorrow`), times (`3:00 PM`), frequencies, and categories.
- **Interactive Clarification**: If a required slot is missing (e.g., user says _"Add a task"_ with no title, or _"Set a reminder"_ with no time):
  1. A `PendingClarification` object is constructed.
  2. State machine transitions: `processing` → `awaitingClarification`.
  3. Kokoro TTS speaks the follow-up question: _"What is the title of the task?"_
  4. Microphone immediately opens to capture the user's answer and complete the command.

##### Step 10: State Execution & Spoken Confirmation Loop

- Allowlisted operations execute synchronously against `TaskReminderContext` (`addTask`, `addReminder`, `toggleHabit`).
- `VoiceConfirmationBuilder.buildConfirmationMessage()` generates natural spoken text (e.g., _"Added sprint review to your tasks for 3:00 PM today."_).
- Kokoro synthesizes and speaks the confirmation via `RegiusSpeechService.speakResponse()`.
- **Multi-Turn Re-arming**: Once confirmation playback completes, a 2.5-second loop timer re-arms `startCommandListeningSession()` so the user can issue follow-up commands without saying "Hey Sia" again.

#### 3. Native Audio Hardware & Thread Safety Guardrails

1. **Half-Duplex Hardware Isolation**:
   - The microphone is **always** stopped before calling `TrackPlayer.play()`.
   - The audio playback engine is **always** stopped before calling `Voice.start()`.
   - This eliminates acoustic feedback loops where the assistant transcribes its own voice output.
2. **Session ID Race Isolation**:
   - Asynchronous callbacks (SSE network arrival, TrackPlayer audio completion, timer expirations) verify `sessionId === currentInteractionIdRef.current`. Stale callbacks from previous sessions are discarded safely.
3. **Persistent Two-Tier TTS Cache**:
   - Audio is cached in-memory (`Map<string, string>`) and mirrored to `AsyncStorage` under `@regius_kokoro_audio_cache_v2`.
   - On load, legacy `data:` or `blob:` URIs are filtered out to prevent iOS AVPlayer buffer errors.
4. **Guaranteed Zero-Silence Fallback**:
   - Every TTS request has a guaranteed local audio path: if remote inference fails or times out, the app immediately plays the corresponding voice preset's local WAV asset (`af_bella`, `af_nicole`, `am_adam`, `am_michael`, `bf_emma`, `bm_george`, `af_heart`).

---

### 2.3 Conversational Command Interpretation & Slot Clarification

- **Purpose**: Parse natural speech into structured productivity commands with parameter extraction and interactive clarification questions.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Services/Voice/IntentRecognitionService.ts`
  - `src/Services/Voice/VoiceCommandService.ts`
  - `src/Services/Voice/VoiceConfirmationBuilder.ts`
  - `src/Services/Voice/VoiceTypes.ts`
  - `src/Screens/Dashboard/Components/VoiceAssistant/ClarificationPrompt.tsx`
- **Supported Intents**:
  - `ADD_TASK`, `COMPLETE_TASK`, `SHOW_TASKS`
  - `ADD_REMINDER`, `SHOW_REMINDERS`
  - `ADD_HABIT`, `LOG_HABIT`, `SHOW_HABITS`
  - `START_FOCUS`, `EXTEND_FOCUS`, `PLAY_BRIEF`, `SCHEDULE_SPRINT`, `RESHUFFLE`
  - `CANCEL`, `GOODBYE`, `WAKE_WORD_ONLY`, `UNRECOGNIZED`
- **User-Facing Workflow**:
  - User says _"Add a task to email the design team"_: Task is created immediately with default date/time.
  - User says _"Add a task"_: Assistant asks _"What is the title of the task?"_, keeps microphone open, captures the user's reply, and finishes creation.
- **Test Coverage**: Tested in `__tests__/VoiceCommandService.test.ts` and `__tests__/VoiceConfirmationBuilder.test.ts`.

---

### 2.4 Voice Profiles & Settings Persistence

- **Purpose**: Customize assistant voice identity, speech speed, wake phrase, and audio feedback.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Services/VoiceSettingsService.ts`
  - `src/Screens/Settings/SettingsScreen.tsx`
  - `src/Screens/Profile/ProfileScreen.tsx` (Redesigned with 2-layer obsidian Sovereign Identity hero bento, 4px ceramic rim, golden solar halo, unified 40x40 3D back button, discipline stats matrix, and floating frosted action dock)
  - `src/Screens/Settings/VoiceStudioScreen.tsx` (Redesigned with 2-layer obsidian Acoustic Console hero bento, 4px ceramic rim, 7-band multi-frequency waveform visualizer, Kokoro-82M neural TTS playground, voice speed dial, and curated persona cards)
  - `src/Screens/Settings/WakeWordStudioScreen.tsx` (Redesigned with 2-layer obsidian Acoustic Radar hero bento, 4px ceramic rim, concentric resonance ring visualizer, hands-free toggle, curated preset variations, custom architect validator, and acoustic simulator)
  - `src/Screens/Language/LanguageScreen.tsx` (Redesigned with signature 2-layer obsidian hero bento, 4px ceramic rim, scroll-reactive layer header with HeaderPatternSvg, dialect filter chips, speech auditioning, elevated 4-facet cards, and sticky frosted action dock)
  - `src/Screens/HelpFaq/HelpFaqScreen.tsx` (Redesigned with 2-layer obsidian VIP Concierge hero bento, 4px ceramic rim, scroll-reactive layer header with HeaderPatternSvg, 4-facet category domain grid, and spring-animated accordion cards with Pro Tips)
  - `src/Screens/PrivacySecurity/PrivacySecurityScreen.tsx` (Redesigned with 2-layer obsidian Zero-Knowledge Vault hero bento, 4px ceramic rim, 3-pillar cryptographic metrics, scroll-reactive header, and data sovereignty controls)
  - `src/Screens/Settings/Components/SettingsHeader.tsx` (Fixed reactive header fixed at top with scroll interpolation, luxury LavenderPurple/deep purple theme transitions, HeaderPatternSvg background aura, and back navigation)
  - `src/Screens/Settings/Components/ProfileCard.tsx` (Signature luxury dark hero bento card matching Rule 5: 4px ceramic white border, deep 18px volumetric shadow, solar gold dawn auras, PRO badge, and bio/metrics display)
  - `src/Screens/Settings/Components/ProfileCardBackgroundSvg.tsx` (Specular dark obsidian bento canvas with celestial stardust & concentric orbits)
  - `src/Screens/Settings/Components/DefaultVoiceSection.tsx` (Cleaned voice preset selector, waveform audio preview, and speech speed pills without overlapping text)
  - `src/Screens/Settings/Components/WakeWordSection.tsx` (Dedicated Wake Word engine section with hands-free trigger toggle, live listening status badge, preset phrase chips, and hardware sensitivity config)
  - `src/Screens/Settings/Components/AppearanceSection.tsx` (Appearance, theme, haptic selector, and App Language navigation)
  - `src/Screens/Settings/Components/AccountSupportSection.tsx` (Support & Account section with Help & FAQs, Privacy & Security navigation, and sign out)
  - `src/Screens/Settings/Components/SettingsBackgroundSvg.tsx` (Extraordinary luxury adaptive ambient background with calibration dials, acoustic wave ribbons, and starlight constellation)
  - `src/Screens/Settings/Components/SettingsFooter.tsx` (Swiggy-inspired brand watermark footer featuring bold "Regius • Crafted with AI & Precision" typography and artisan doodle creativity)
  - `src/Screens/Settings/Components/SettingsWatermarkDoodleSvg.tsx` (Hand-drawn precision cogwheel, AI neural spark, drafting caliper, and acoustic wave doodle illustration)
  - `src/Screens/Settings/Components/types.ts`
- **Persisted Attributes**:
  - `selectedVoiceId`: (Default: `af_bella` • Bella)
  - `speechSpeed`: `0.75x` to `1.5x` (Default: `1.0`)
  - `autoSpeakReplies`: Boolean (Default: `true`)
  - `wakeWordEnabled`: Boolean (Default: `false`)
  - `wakeWordPhrase`: (Default: `Hey Sia`)
- **Storage Backend**: `@react-native-async-storage/async-storage` under keys `@regius_voice_settings`, `@regius_profile_data`, `@regius_app_language`, `@regius_mic_permission_denied_v1`.
- **Microphone & Wake Word Gating**: `RECORD_AUDIO` permission is requested only after an explicit Sia voice action or explicit Wake Word toggle enable. After permission denial, automatic paths (launch, tab focus, app resume) do not re-prompt, and `"Wake Word Enabled"` is shown only once listening has started.
- **Test Coverage**: Verified in `SettingsRedesignSuite.test.tsx` and `VoiceAssistantRefactorSuite.test.tsx`.

---

### 2.5 Task & Productivity Management

- **Purpose**: Full task lifecycle organization by category, priority, and completion status.
- **Status**: `Implemented` (In-memory Context)
- **Source Files**:
  - `src/Screens/Tasks/TasksScreen.tsx` (Reactive scroll header with voice orb, signature Regius obsidian tactile segmented capsule tabs with high-contrast active/inactive typography and extruded 3D gold/emerald badges, centered crest badge, floating half-outside New Task button, and safe bottom clearance for floating tab bar)
  - `src/Screens/Tasks/Components/TaskProductivityBento.tsx` (Signature luxury dark hero bento card matching DailyBriefingCard: bold 4px ceramic white border, deep 18px volumetric shadow elevation, unique dual-rim bordered percentage badge, linear focus indicator bar, frosted glass visible left/done stat pills with glowing dots, solar gold auras, and live focus indicator)
  - `src/Screens/Tasks/Components/TaskCategoryCarousel.tsx` (Signature asymmetric category cards with real-time dynamic task counts and category filtering)
  - `src/Screens/Tasks/Components/TaskCardItem.tsx` (Luxury tactile task card with signature top-right cutout notch, floating corner round checkbox matching DashboardScreen, category icon, clean readable typography without strikethrough cross lines, note snippet, time tag, subtask indicators, 3D priority badges, and voice nudge badge)
  - `src/Screens/Tasks/Components/TaskSectionBackgroundSvg.tsx` (Dynamic luxury aesthetic background with focus chronometer rings, solar gold focus auras, and starlight diamond nodes)
  - `src/Screens/Tasks/AddTaskScreen.tsx`
  - `src/Components/AddTaskModal.tsx` (Half-inside/half-outside black crest badge ('Craft Your Task') matching DashboardScreen; 2-layer volumetric shadow wrapper with TaskCardAestheticBg; vertically centered personal memo context and subtask quick input; DashboardScreen-style floating category checkbox with card accent checkmark; Add New Category creation flow with custom luxury color presets and live preview; Magic Black schedule date/time buttons with celestial orbital background inside restored white container card wrapper; celestial Solar Calendar and Lunar Horology background designs via `PickerAestheticBg.tsx` for native date/time bottom sheets; balanced section spacing; and unified `ModalBottomBar` dock with theme-adaptive background color and `ModalBottomPatternSvg` aesthetic background)
  - `src/Components/PickerAestheticBg.tsx` (Unique luxury celestial SVG backgrounds: Solar Calendar solstice orbits for Date Picker and Lunar Horology chronometer dials for Time Picker)
  - `src/Context/TaskReminderContext.tsx`
- **Categories**: Works (`#FFFCEB`), Sport (`#EDFDF5`), Habits (`#EFF2FE`), Events (`#FFF3E0`).
- **User-Facing Workflow**:
  - Switch between "Task List" and "Completed" segmented tabs with live counts.
  - View real-time completion percentage and motivational progress in the Task Productivity Bento.
  - Filter tasks dynamically by tapping Category cards or "Show All".
  - Tap tactile checkbox to toggle done state with smooth tactile feedback, clean non-strikethrough typography, and toast confirmation.
  - "Complete All" / "Restore All" actions dynamically synchronized across active views.
  - Add task via floating corner CTA button or bento card quick action.
- **Test Coverage**: Tested in `__tests__/TasksRedesign.test.tsx`.
- **Known Limitation**: Data resets on full app reload because persistence to `AsyncStorage` is **Partial** (see Section 3).

---

### 2.6 Reminders & Scheduling

- **Purpose**: View upcoming and completed time-anchored reminders with luxury bento analytics, dynamic category progress, neural Kokoro TTS audio vocalization, and full design system parity with Tasks and Habits.
- **Status**: `Implemented` (UI & Context) / `Planned` (Native Alarms)
- **Source Files**:
  - `src/Screens/Reminders/RemindersScreen.tsx` (Reactive scroll header with Holographic voice orb, signature 2-layer `ReminderScheduleBento`, tactile segmented tabs, `ReminderCategoryCarousel`, curved flow sheet with `FlowBadgePatternSvg` crest badge, and floating `+` button)
  - `src/Screens/Reminders/Components/ReminderScheduleBento.tsx` (2-layer hero bento with 4px border, obsidian canvas, progress percentage frame, live pulsation, next chime countdown, and glass stat pills)
  - `src/Screens/Reminders/Components/ReminderCategoryCarousel.tsx` (Horizontal categories with live alert counts, circular completion progress meters, filter toggle, and "+ Add" button)
  - `src/Screens/Reminders/Components/ReminderCardItem.tsx` (Tactile card with signature top-right cutout notch, floating corner round checkbox matching DashboardScreen, category icon badge, Kokoro TTS speaker trigger, repeat tags, time tags, and strikethrough styling)
  - `src/Screens/Reminders/Components/ReminderSectionBackgroundSvg.tsx` (Responsive luxury curved backdrop with acoustic chime rings and starlight nodes)
  - `src/Screens/Reminders/Components/ReminderEmptyDoodleSvg.tsx` (Custom hand-drawn chime bell and acoustic vibration vector doodle)
  - `src/Screens/Reminders/AddReminderScreen.tsx`
  - `src/Components/AddReminderModal.tsx` (Full luxury design parity with `AddTaskModal`: Centered NeroBlack crest badge with `FlowBadgePatternSvg`, 2-layer volumetric shadow hero card with `TaskCardAestheticBg` starlight lattice, TasksScreen asymmetric category cards with floating checkboxes, 3D tactile quick date chips, wrapped Magic Black schedule buttons, iOS bottom-sheet native pickers with celestial backgrounds, segmented repeat cycle pills, 2x2 alert chips, voice nudge, and unified `ModalBottomBar` dock with theme-adaptive background color and `ModalBottomPatternSvg` aesthetic background)
  - `src/Context/TaskReminderContext.tsx`
- **User-Facing Workflow**:
  - Switch between `Upcoming` and `Completed` tabs with dynamic count badges.
  - Filter across `Daily`, `Work`, `Health`, and `Events` categories with real-time progress indicators.
  - Spoken audio preview via Kokoro TTS speaker button on each reminder.
  - Add reminder with time, date, recurrence (`Daily`, `Once`), and sound preferences.
  - Batch "Select All / Deselect All" reminders.
- **Test Coverage**: Tested in `__tests__/RemindersRedesign.test.tsx` (5 unit tests).
- **Known Limitation**: Reminders are stored in React state. Native push/local notifications require a native notification library (see Section 3).

---

### 2.7 Habit Streak Tracking

- **Purpose**: Build recurring daily routines across Morning, Mindful, and Evening buckets with modern luxury aesthetics.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Habits/HabitsScreen.tsx` (Reactive scroll header, hero bento card, Today's Flow centered black crest badge, floating half-outside New Habit plus button, card swipe integration with details navigation, Swiggy-inspired brand watermark footer with "Your future self is taking notes!" and "Crafted with ❤️ in Ahmedabad, India")
  - `src/Screens/Habits/HabitDetailsScreen.tsx` (Deep habit analytics screen: SubScreenHeader with dual 3D badge & Edit CTA, HabitDetailsBackgroundSvg luxury ambient background canvas, 2-layer luxury Hero Bento card with Ranade typography and fiery streak showcase, 7-day consistency progress matrix cabinet, depth inside box flow circadian ritual protocol cards, interactive Sia neural vocal motivation with dynamic circadian scripts and animated acoustic equalizer via HabitVocalMotivationCard, artisanal wax seal philosophy keepsakes via HabitPhilosophyKeepsakeCard, full light/dark mode adaptation, and standardized StickyBottomButton in sticky action dock)
  - `src/Screens/Habits/Components/HabitDetailsBackgroundSvg.tsx` (Bespoke luxury ambient canvas with dual sunlit/obsidian sheens, celestial orbital rings, radiant category & streak auras, and starlight constellation marks)
  - `src/Screens/Habits/Components/HabitVocalMotivationCard.tsx` (Extraordinary neural vocal motivation surface: 7-bar holographic acoustic equalizer, dynamic circadian psychological motivation scripts, obsidian card backing, and tactile high-fidelity audio controls)
  - `src/Screens/Habits/Components/HabitPhilosophyKeepsakeCard.tsx` (Artisanal manuscript keepsake with 3D floating royal wax seal crest, guilloche vector corners, translucent watermark quotation mark, category wisdom library, and interactive "Inspire Me" shuffle action)
  - `src/Common/StickyBottomButton.tsx` (Standardized sticky bottom action dock button per DESIGN_SYSTEM.md §4.2, unifying ProfileScreen, HabitDetailsScreen, SubscriptionScreen, and LanguageScreen)
  - `src/Screens/Habits/Components/HabitNotesDoodleSvg.tsx` (Extraordinary 3D luxury obsidian journal, floating golden fountain pen actively writing calligraphic notes, Day 21 streak seal badge, and celestial doodle energy arcs)
  - `src/Screens/Habits/Components/HabitSectionBackgroundSvg.tsx` (Dynamic luxury aesthetic background with habit growth rings, solar chronometer ticks, emerald vitality aura, 7-day tracker matrix doodle, journal checklist doodle, calligraphic flourish checkmark, and footer constellation diamonds)
  - `src/Screens/Habits/Components/HabitConsistencyBento.tsx` (Dynamic longest streak calculation, dual 3D badges, 7-day illuminated streak flow with filled/unfilled flame states and responsive geometry via ResponsivePixels)
  - `src/Screens/Habits/Components/HabitItemCard.tsx` (Native `PanResponder` card swipe gesture revealing right-side tactile action buttons for Details and Edit, category accent strip, tactile animated checkmark, standardized 3D `StreakBadge`, 7-day mini history dots, and top-right floating circular edit button)
  - `src/Common/StreakBadge.tsx` (Standardized 3D tactile streak badge with top specular highlight, extruded 3D bottom bevel, warm fire ambient glow, and uppercase stamping across all cards)
  - `src/Screens/Habits/Components/HabitCategoryFilters.tsx` (Category pills with dynamic item count badges)
  - `src/Components/AddHabitModal.tsx` (Full luxury design parity with `AddTaskModal` and `AddReminderModal`: Centered NeroBlack crest badge with `FlowBadgePatternSvg`, `top: -ResponsivePixels.size24`, `fontSize: ResponsivePixels.size18`, 2-layer volumetric shadow hero card with `TaskCardAestheticBg` starlight lattice, TasksScreen asymmetric category cards for Morning/Mindful/Evening with floating checkboxes, 3D tactile frequency chips, wrapped Magic Black time picker with iOS celestial bottom sheet, spoken voice nudge with assistant AI badge, and unified `ModalBottomBar` dock with theme-adaptive background color and `ModalBottomPatternSvg` aesthetic background)
  - `src/Context/TaskReminderContext.tsx` (`addHabit`, `toggleHabit`, `updateHabit`, `deleteHabit`)
- **User-Facing Workflow**:
  - **Two Dedicated Flows**:
    1. **Edit Flow**: Quick editing accessible from the swiped action tray's Edit button, or the top header button in Habit Details.
    2. **Details Flow**: Swiping a habit card to the left smoothly slides the card open with a native spring animation to reveal tactile "Details" and "Edit" action buttons on the right side. Tapping "Details" navigates seamlessly to `HabitDetailsScreen` for deep analytics, 7-day consistency heatmap, ritual protocol, and vocal motivation.
  - Checking habit increments streak count (`streak + 1`) and shows celebratory toast with haptic feedback.
  - Unchecking decrements streak count safely (`Math.max(streak - 1, 0)`).
  - Dynamic Habit Consistency Bento card computes longest active momentum and weekly consistency.
  - Category filters (`All`, `Morning`, `Mindful`, `Evening`) show dynamic habit counts per ritual flow.
  - Habits section features Today's Flow crest badge centered on top border and floating plus button on top-right.
  - Top-right floating edit button on habit cards launches `AddHabitModal` pre-filled for customization and deletion.
  - Swiggy-inspired watermark brand footer at the bottom of the rituals flow with bold editorial typography: _"Your future self is taking notes!"_, sign-off _"Crafted with ❤️ in Ahmedabad, India"_, and extraordinary 3D habit notes doodle illustration, with items and footer typography unified to the exact same 8px horizontal screen edge alignment as `DashboardScreen`.

---

### 2.8 Navigation & Floating Curved Dock

- **Purpose**: Gesture-friendly mobile navigation with an organic curved floating tab bar and quick action drawer.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Navigators/BottomTabNavigator.tsx`
  - `src/Navigators/AppNavigator.tsx`
  - `src/Navigators/PlusActionSheet.tsx`
- **User-Facing Workflow**:
  - 4 primary tabs: Dashboard, Tasks, Reminders, Habits.
  - Center floating plus button with cream halo and deep purple drop shadow.
  - Tap plus button: rotates `135°` and opens `PlusActionSheet` with spring animation.
  - Long press plus button: triggers voice assistant.

---

### 2.9 UI Aesthetics, 3D Badges & Lottie Orb

- **Purpose**: Visual presentation conforming to Modern Warm Luxury standards.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Common/Badge.tsx`
  - `src/Common/CustomButton.tsx`
  - `src/Common/CustomAnimation.tsx`
  - `src/Screens/Dashboard/Components/SiaHolographicOrb.tsx`
  - `src/Screens/Dashboard/DashboardScreen.tsx`
  - `src/Assets/JsonAnimations/Holograph.json`
- **Technical Implementation**:
  - Badges rendered with specular top rims, extruded bottom borders, and colored drop shadows.
  - Holographic orb speed synchronizes with assistant state machine (`1.35x` listening, `1.55x` processing, `1.25x` speaking).
  - Dashboard scroll-reactive header voice button renders a compact `CustomAnimation` of `Holograph.json` with pointer-events passthrough, triggering `openAssistant()` to instantly open Sia into active listening mode upon tap.

---

### 2.10 Dashboard Bento Balance Grid & Curated Flow Timeline

- **Purpose**: Unified daily executive overview summarizing progress across all three core productivity pillars in the **Universal Product Navigation & Metric Sequence Standard**: **1. Tasks** → **2. Reminders** → **3. Habits**.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Dashboard/DashboardScreen.tsx`
  - `src/Screens/Dashboard/Components/DailyBalanceGrid.tsx`
  - `src/Screens/Dashboard/Components/TimelineItemCard.tsx`
  - `src/Screens/Dashboard/Components/DailyBriefingCard.tsx`
  - `src/Screens/Dashboard/Components/FlowBadgePatternSvg.tsx`
  - `src/Screens/Dashboard/Components/FlowSectionBackgroundSvg.tsx`
  - `src/Screens/Dashboard/Components/HeaderPatternSvg.tsx`
  - `src/Screens/Dashboard/Components/LegendaryDoodleSvg.tsx`
- **Standardized Core Pillars (Bento Grid)**:
  - **1. Tasks Card**: Displays completed/total tasks and circular progress percentage graph (`CheckCircle2`, yellow palette `#FFFCEB` / `#FFF5B8` / `#F5C518`). Tapping navigates to `TasksScreen`.
  - **2. Reminders Card**: Displays completed/total reminders and circular progress percentage graph (`Bell`, green palette `#EDFDF5` / `#C6FFDD` / `#52D22E`). Tapping navigates to `RemindersScreen`.
  - **3. Habits Card**: Displays completed/total habits and circular progress percentage graph (`Flame`, purple palette `#EFF2FE` / `#D8DBFF` / `#8383D6`). Tapping navigates to `HabitsScreen`.
- **Chronological Flow Timeline**:
  - Unified timeline automatically sorts scheduled tasks, reminders, and habits in chronological order by time from midnight.
  - **Full-Width Bottom-Extended Section**: The entire Today's Flow section (header badge, filter pills, timeline list, and brand watermark footer) spans full screen width edge-to-edge, extending continuously down to the bottom screen edge (`borderTopLeftRadius: 32`, `borderTopRightRadius: 32`, `borderBottomWidth: 0`, `paddingBottom: insets.bottom + 130`) matching the architectural paradigm of `HabitsScreen` and `TasksScreen`.
  - **Simplified Section Header**: Streamlined to "Today’s Flow" with subtitle "Your day at a glance".
  - **Horizontal Filter Capsule Row**: Smooth horizontal scroll support prevents chip wrapping across diverse screen dimensions (`All Flow`, `Tasks`, `Reminders`, `Habits`).
  - **Signature Inverted Scooped Corner Cutout**: Employs an inverted concave notch (`44×44`) at the top-right corner with smooth quadratic fillets (`R_outer: 12`, `R_inner: 14`) rendered dynamically via SVG.
  - **Outside Floating Round Checkbox**: A tactile circular checkbox (`width: 26`, `height: 26`, `borderRadius: 13`) floats elevated in the carved-out negative space outside the card (`top: 9`, `right: 9`), allowing the container surface to shine through the cutout, with reserved title padding (`paddingRight: 48`).
  - **Category Color Harmony**: Tasks strictly follow the yellow palette (`#FFFCEB` surface, `#FFF5B8` border, `#F5C518` accent, yellow `<Badge />`, `#FFF9D2` time pill) matching Daily Balance; Reminders follow green (`#EDFDF5`); Habits follow purple (`#EFF2FE`).
  - **Persistent Left Category Icon**: The timeline node icon on the left always displays the category icon (`CheckCircle2` for Tasks, `Bell` for Reminders, `Flame` for Habits, `Mic` for Voice Nudges) and is never replaced with a checkbox or completion check.
  - **Empty State Fallback**: Gracefully informs the user if no items match the currently selected filter.
  - **Dynamic Assistant Spoken Daily Briefing**: Spoken text, audio card, tactile 3D ready badge (`${assistantName} is ready`, with tap-to-talk trigger) integrated directly into the `DailyBriefingCard` header row, adhering to standard sequence: `taskCount` → `reminderCount` → `habitCount`. Features 3D dual-layer elevation with specular rim highlight, slate-obsidian player capsule (`#272932` with 1px glass border), and a multi-layered luxury aesthetic SVG background incorporating radial aura glows (Lavender `#9C9CE3`, Golden dawn `#F5C518`, Mint `#52D22E`), 4 concentric acoustic orbital rings, flowing harmonic resonance wave contours, studio audio equalizer watermark bars, 4-pointed luxury starbursts, and constellation micro-dots.
  - **Dynamic Scroll-Reactive Layer Header**:
    - Smoothly transitions from flush `#FBF9F3` cream canvas to primary `LavenderPurple` (`#8383D6`) via `Animated.event`.
    - Features rounded bottom corners (`borderBottomLeftRadius: 24`, `borderBottomRightRadius: 24`) and deep purple floating shadow (`#4A3E8A`), creating a distinct luxury layer overlaying the scroll viewport.
    - Synchronously adapts `<RegiusLogo variant="light" />` (pure white `#FFFFFF`), toggles `StatusBar` to `light-content`, and elevates action buttons into white circular cards while preserving signature icon colors (`#7059C8` for voice mic, `#1B1C19` for settings gear, `#FFFFFF` ring for avatar).
  - **Swiggy-Inspired Brand Watermark Footer & Legendary Doodles**: Positioned gracefully at the bottom of Today's Flow section. Features bold editorial typography (_"Make today a\nlittle legendary!"_, Poppins Bold 38pt, `#8E95A5`, -1.5 letter spacing) and attribution line (_"Crafted with ❤️ in Ahmedabad, India"_), paired alongside `LegendaryDoodleSvg`—an extraordinary 3D tilted Imperial Regius Crown of Triumph with velvet violet cushion dome, faceted emerald diamond, amethyst cabochons, ruby teardrops, classical golden victory laurel wreath, floating 3D crystalline diamond gemstone, electric ambition lightning bolt, celestial 4-point starbursts, and hand-drawn energy doodle arcs.

---

### 2.12 Comprehensive Tasks Screen Redesign

- **Purpose**: Modernize `TasksScreen` into a luxury executive command center matching `HabitsScreen` and `DashboardScreen`.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Tasks/TasksScreen.tsx`
  - `src/Screens/Tasks/Components/TaskProductivityBento.tsx`
  - `src/Screens/Tasks/Components/TaskCategoryCarousel.tsx`
  - `src/Screens/Tasks/Components/TaskCardItem.tsx`
  - `src/Screens/Tasks/Components/TaskSectionBackgroundSvg.tsx`
  - `src/Screens/Tasks/Components/TaskCompleteDoodleSvg.tsx`
- **Technical Implementation**:
  - **Compact Productivity Focus Bar**: 84px single-card bento with circular progress meter, percentage badge, and quick action.
  - **Tactile Segmented Capsule Tabs**: Signature Regius Nero obsidian capsule (`#181A20`) with 3D extruded bevel (`borderBottomWidth: 3`, `#0E1015`), high-contrast bright silver inactive labels (`#E5E7EB`), crisp elevated white active pill, and signature 3D amber/emerald counter badges.
  - **Dynamic Category Carousel**: Horizontal category selector with live task count pills.
  - **Tactile Task Cards**: High-contrast white surfaces, semantic badges, interactive checkboxes, and time pills.
  - **Centered Crest Badge & Section Extension**: Crest header badge (`Today's Tasks`) and top-right floating plus button extending to the bottom screen edge (`paddingBottom: insets.bottom + 130`).
  - **Swiggy-Inspired Footer Watermark & Task Complete Doodles**: Giant, ultra-bold, tight-leading geometric sans typography (`Live\nit up!`, Poppins Bold 60pt, `#8E95A5`, -2 letter spacing) with attribution subline (`Crafted with ❤️ in Ahmedabad, India`), paired alongside the handcrafted `TaskCompleteDoodleSvg` (tilted completed checklist clipboard with green/gold checks, orbital 100% seal, and celebratory starbursts) and non-occluding background watermark auras, with `TaskCardItem` and footer typography unified to the exact same 8px horizontal screen edge alignment as `DashboardScreen`.

---

### 2.13 Daily Footer Quotes Service & Midnight Rollover System

- **Purpose**: Deliver randomized, non-repeating daily editorial quotes at the bottom watermark footer of each primary screen (`Dashboard`, `Tasks`, `Reminders`, `Habits`, `Milestones`), rolling over dynamically at 12:00 AM midnight.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Services/DailyQuotes/dailyQuotesData.ts`
  - `src/Services/DailyQuotes/DailyQuotesService.ts`
  - `src/Services/DailyQuotes/useDailyQuote.ts`
  - `src/Services/DailyQuotes/index.ts`
  - `src/Screens/Dashboard/DashboardScreen.tsx`
  - `src/Screens/Tasks/TasksScreen.tsx`
  - `src/Screens/Reminders/RemindersScreen.tsx`
  - `src/Screens/Habits/HabitsScreen.tsx`
  - `src/Screens/Milestones/MilestoneFullScreenSheet.tsx`
  - `src/Screens/Milestones/Components/MilestoneWatermarkDoodleSvg.tsx`
- **Technical Implementation**:
  - **Screen-Specific Quote Pools**: Dedicated curated pools for each screen (Dashboard: 7 quotes, Tasks: 8 quotes, Reminders: 8 quotes, Habits: 7 quotes, Milestones: 7 quotes).
  - **Deterministic Weekly PRNG Shuffle**: Mulberry32 PRNG seeded with week Sunday date ensures deterministic, non-repeating permutation across all 7 days of any week without async loading flash or storage corruption risk.
  - **Consecutive-Day Collision Prevention**: Enforces cross-week boundary check so Saturday night into Sunday morning midnight transitions never repeat the same quote.
  - **12:00 AM Midnight Rollover**: Reactive hook `useDailyQuote` schedules high-precision timer for upcoming midnight and listens to `AppState` foreground resume events to guarantee instantaneous rollover when date changes.
  - **Design System Typography**: Rendered in Poppins Bold 34pt (`#8E95A5`, dark mode `#5E6472`, `letterSpacing: -1.2`, `lineHeight: 42`), gracefully wrapping naturally across all iOS and Android device widths.

---

### 2.14 Settings Module & Preferences Overhaul

- **Purpose**: Executive settings and configuration center providing fine-grained audio, wake-word, appearance, haptics, and cloud preferences with luxury 3D tactile bento aesthetics.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Settings/SettingsScreen.tsx`
  - `src/Screens/Settings/Components/SettingsHeader.tsx`
  - `src/Screens/Settings/Components/ProfileCard.tsx`
  - `src/Screens/Settings/Components/DefaultVoiceSection.tsx`
  - `src/Screens/Settings/Components/WakeWordSection.tsx`
  - `src/Screens/Settings/Components/AppearanceSection.tsx`
  - `src/Screens/Settings/Components/StorageSection.tsx`
  - `src/Screens/Settings/Components/AccountSupportSection.tsx`
  - `src/Screens/Settings/Components/SettingsFooter.tsx`
  - `src/Screens/Settings/Components/SettingsBackgroundSvg.tsx`
  - `src/Screens/Settings/Components/SettingsWatermarkDoodleSvg.tsx`
  - `src/Common/ProBadge.tsx`
- **Technical Implementation & Enhancements**:
  - **Fixed Reactive Scrolled Header**: Re-architected `SettingsHeader` to float fixed at the top with `position: 'absolute'`, animated corner radius (`0 -> 24px`), dynamic volumetric shadow/elevation, and animated background color transitioning to brand `Colors.LavenderPurple` (`#8383D6`) in light mode and deep midnight purple (`#282048`) in dark mode, layered with `HeaderPatternSvg`. `SettingsScreen` tracks `Animated.event` scroll offsets with synchronized `StatusBar` styling.
  - **Universal ProBadge**: Signature 3D tactile badge with Lucide `Crown` icon, specular top rim, extruded bottom bevel (`#DEAA14`), and gold drop shadow glow. Standardized across `SettingsHeader` and `ProfileCard`.
  - **Profile Card Alignment**: Pro badge positioned directly right of user name. User designation rendered cleanly as professional copy without quotation marks.
  - **Interactive Cloud Sync**: In `StorageSection`, live "Last synced 2m ago" pill paired with interactive 3D "Sync Now" button. Features continuous 360-degree spin animation via `Animated.timing` during sync, updating dynamically to "Last synced just now" with haptic vibration feedback.
  - **Live Haptic Intensity Selector**: In `AppearanceSection`, 3-pill tactile intensity selector (`Subtle` 15ms, `Medium` 35ms, `Crisp` dual-strike pattern) triggering instantaneous live tactile preview.
  - **Guaranteed Non-Overflowing Voice Header & Edge-to-Edge Preset Scroll**: Re-architected flex layout prevents the "Voice Studio" button from being pushed off-screen. Circular voice preset cards scroll seamlessly edge-to-edge within the inner container (`presetsInsideBox` with `overflow: 'hidden'`, `marginHorizontal: -10`, and `paddingHorizontal: 10`).
  - **Circular Voice Presets & Zero Raw IDs**: Voice preset capsules redesigned into circular avatar item glyphs with initials, illuminated accent ring, and floating check badge. Completely eliminated all raw model IDs (`af_bella`, `am_adam`, etc.) across the entire user interface.
  - **Contained Wake Word Threshold Tile & Clean Reset Alignment**: Sensitivity/acoustic threshold testing callout encapsulated into a contained rounded tile (`borderRadius: 12`, border, `surfaceAlt`) aligned with the status badge, eliminating negative margin edge clashes and jagged backgrounds. Reset button positioned harmoniously below a clean border divider.
  - **Unified 3D Card Architecture**: All settings cards adhere to 3D tactile depth rules (`borderWidth: 1.5`, `borderBottomWidth: 3.5`, specular top light rim, extruded bottom border, and volumetric soft shadows).
  - **Theme Lavender Brand Typography & Inline Version Footer**: `SettingsWatermarkDoodleSvg` renders a hand-drawn Royal Regius Crown with neural starbursts and acoustic wave arcs. "Regius" spell styled in theme lavender (`Colors.LavenderPurple` / `#8383D6` and `#9C9CE3`) with increased font size (44pt). The "Production" environment badge is guaranteed strictly inline with version details across all screen widths.
- **Test Coverage**: Tested in `__tests__/SettingsRedesignSuite.test.tsx` (9 unit tests).

### 2.15 Milestone Progression & Pro Feature Unlocking Engine

- **Purpose**: Progression and gamification engine unlocking bespoke luxury themes and Pro capabilities through daily task completion, reminder clearance, and habit consistency.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Milestones/MilestoneFullScreenSheet.tsx` (Redesigned with full-screen center zigzag game road, 3D cylindrical level checkpoint tokens, floating 3D unlocked right sign badges, and level inspection modal)
  - `src/Screens/Milestones/Components/ZigzagGameRoad.tsx` (Serpentine SVG road winding through 5 level checkpoints with painted highway dashes, road mile markers, and 3D level tokens)
  - `src/Screens/Milestones/Components/MilestoneLevelDetailModal.tsx` (2-layer executive bento level inspection dialog with 1-tap theme unlocking & application, XP progress gauge, and privilege perks)
  - `src/Screens/Milestones/Components/ThreeDStatusBadge.tsx` (3D embossed right-sign checkmark badge with dual-tone extrusion, top gloss highlight, and tactile depth)
  - `src/Screens/Milestones/Components/GameRoadCheckpoint.tsx` (Asphalt road bed with painted dashed highway stripes, connecting ramps, and 3D level tokens)
  - `src/Services/Milestone/MilestoneService.ts`
  - `src/Context/MilestoneContext.tsx`
  - `src/Theme/ThemeContext.tsx`
  - `src/Screens/Settings/Components/MilestoneSection.tsx`
  - `src/Screens/Settings/Components/ProfileCard.tsx`
  - `src/Screens/Settings/Components/AppearanceSection.tsx`
  - `src/Screens/Settings/SettingsScreen.tsx`
- **Core Mechanics & Rules**:
  - **Regius Coins Formula**: +15 Coins per Task completed, +10 Coins per Reminder completed, +20 Coins per Habit kept, +2 Coins per day of habit streak.
  - **7-Level Roadmap (plus Start)**:
    - **Start: Regius Explorer (`journey_begins`, 0 Coins)**: Default Warm Cream & Obsidian Night themes.
    - **Level 1: Focus Seeker (`novice_initiate`, 25 Coins)**: Turning attention into intention.
    - **Level 2: Rising Star (`focused_vanguard`, 100 Coins)**: Unlocks _Cyprus Sand Theme_.
    - **Level 3: Momentum Builder (`habitual_artisan`, 300 Coins)**: Unlocks _Emerald Velvet Theme_.
    - **Level 4: Productive Master (`productive_master`, 600 Coins)**: Unlocks _Celestial Azure Theme_.
    - **Level 5: Goal Master (`regius_sovereign`, 1000 Coins)**: Unlocks _Obsidian Sovereign Theme_.
    - **Level 6: Regius Champion (`imperial_luminary`, 1500 Coins)**: Unlocks _Champion Crest Insignia_.
    - **Level 7: Regius Legend (`regius_ascendant`, 2200+ Coins)**: Unlocks _Regius Legend Crown Seal_ (official Regius crown).
  - **Dual-Gate Entitlement Engine**: Checks whether a user has reached the required tier level or is a paid Pro member (`isPremium: true`).
  - **Global Full-Screen Sheet Architecture ("Open from Anywhere")**:
    - `MilestoneFullScreenSheet`: Mounted globally at `App.tsx` root. Opens from any screen, modal, or component via `useMilestones().openMilestoneModal()`. Provides a full-screen executive sheet presentation (`animationType="slide"`), top drag notch, sticky header with close `X`, full adaptive Light (`#FFFCE3`) and Dark (`#121417`) mode styling, game-style highway roadmap with 3D checkpoint tokens, 3D embossed unlocked right signs, and direct 1-tap theme unlocking & application.
    - `ProfileCard`: Displays live Milestone Tier level badge, golden Regius Coins progress bar, and tap handler opening `MilestoneFullScreenSheet`.
    - `MilestoneSection`: 3D tactile bento card highlighting current prestige tier, Regius Coins, and CTA opening `MilestoneFullScreenSheet`.
    - `AppearanceSection`: Bespoke luxury theme selector with live switching and tier-locked badges.
- **Test Coverage**: Tested in `__tests__/MilestoneProgressionEngine.test.tsx` (14 unit tests).

### 2.16 Prestige Themes & Color System Screen

- **Purpose**: Full-screen luxury theme showroom displaying all bespoke standalone color palettes, 4 round color swatches with hex color codes in a single horizontal row, live interactive UI preview, milestone unlock tiers, and active status indicators. Removes binary dark/light mode toggle in favor of distinct standalone themes with automatic canvas luminance detection.
- **Files Owned**:
  - `src/Screens/Theme/ThemeScreen.tsx` (Redesigned with 2-layer obsidian Live Mockup hero bento, 4px ceramic rim, SettingsBackgroundSvg, scroll-reactive header with HeaderPatternSvg, single-line 4-color round swatches with uppercase hex codes, and milestone gating modal)
  - `src/Screens/Theme/index.ts` (Theme screen barrel export)
  - `src/Theme/ThemeContext.tsx` (Standalone theme palettes metadata, 4-color definitions, `createThemePalette` generator, automatic `isDarkMode` calculation, and `@regius_active_theme_id` persistence)
  - `src/Screens/Settings/Components/AppearanceSection.tsx` (Interactive 4-quadrant round circle theme selector with edge-to-edge scroll and direct navigation to `ThemeScreen`)
  - `src/Navigators/AppNavigator.tsx` (Stack screen registration)
- **Key Capabilities**:
  - **4-Quadrant Round Circle Prestige Theme Swatches in Settings**: `AppearanceSection.tsx` features 4-color quadrant round discs (`Canvas`, `Surface`, `Accent`, `Foreground`) with edge-to-edge horizontal scrolling, active accent border with bottom-right check badge, lock overlay, and centered theme typography.
  - **Single-Line 4-Color Round Swatches in ThemeScreen**: Each theme card features exactly 4 round circular color swatches (`width: 38`, `height: 38`, `borderRadius: 19`, 1.5px border, subtle specular depth) aligned horizontally in one row. Each swatch displays its uppercase hexadecimal color code (e.g. `#121417`, `#FFFCE3`, `#D4AF37`) and semantic role label (`Canvas`, `Surface`, `Accent`, `Foreground`). Tapping any swatch emits tactile haptic feedback and displays a toast with color details.
  - **Status Indications**:
    - **Selected Theme**: Highlighted with a luminous accent border, 3D `<Badge label="CURRENT THEME" variant="green" size="sm" />`, and "Active Palette Applied" banner.
    - **Unlocked Theme**: Displayed with 3D `<Badge label="UNLOCKED" variant="neutral" size="sm" />` and 1-tap "Apply Theme" button with tactile vibration.
    - **Locked Theme**: Displayed with 3D `<Badge label="TIER X REQUIRED" variant="purple" size="sm" />`, lock icon, required milestone tier label, and unlock details button.
  - **2-Layer Signature Hero Bento Card**: Compliant with Rule 5. Shows currently active theme, Ranade bold typography, sparkles orb, live interactive mini UI mockup (surface, chip, title, progress bar) rendered dynamically with active theme colors, and milestone progress.
  - **Segmented Filter Tabs**: Filter by "All (6)", "Unlocked", and "Rewards".
  - **Milestone Unlock Modal**: Tapping a locked theme opens a dedicated modal with remaining Regius Coins progress bar, required tier title, and a direct CTA to open all Milestones.
  - **AsyncStorage Persistence**: Theme selection is stored under `@regius_active_theme_id` and persists across app restarts.
  - **5-Tone Accent Shade Architecture & Cyprus Sand Theme Integration**:
    - Complete dynamic shade expansion across all prestige presets: `Accent`, `AccentDeep`, `AccentLight`, `AccentDark`, `AccentAura`.
    - `ScreenHeader.tsx`, `SubScreenHeader.tsx`, `SettingsHeader.tsx`: Scrolled canopy interpolates dynamically to `AccentDeep` (`#002624` in Cyprus Sand dark) replacing hardcoded `#282048`.
    - Curved bottom dock and floating Plus button (`BottomTabPatternSvg.tsx`, `PlusButtonPatternSvg.tsx`, `FocusedTabPatternSvg.tsx`, `BottomTabNavigator.tsx`): Dynamic linear & radial stops (`#0A6B66` -> `#004643` -> `#001A18`) replacing lavender purple.
    - Section sheet background SVGs (`FlowSectionBackgroundSvg.tsx`, `TaskSectionBackgroundSvg.tsx`, `ReminderSectionBackgroundSvg.tsx`, `HabitSectionBackgroundSvg.tsx`, `FlowSectionSheet.tsx`): Full theme responsiveness, replacing light parchment `#FFFDF7` fills with dark teal / obsidian stops in dark modes.
    - Harmonized Category Drop Shadows: In dark mode, card drop shadows (`TaskCardItem.tsx`, `ReminderCardItem.tsx`, `HabitItemCard.tsx`, `TimelineItemCard.tsx`) default to clean depth `#000000` to avoid colored halo clash on dark teal surfaces while highlighting category identity through borders.
    - Dynamic Switches & Capsules: Switches, pills, voice CTA, and audio play buttons in `AppearanceSection.tsx`, `DefaultVoiceSection.tsx`, `WakeWordSection.tsx`, `PrivacySecurityScreen.tsx`, and `DailyBriefingCard.tsx` bound dynamically to active theme tones.
- **Test Coverage**: Tested in `__tests__/ThemeScreen.test.tsx` (6 unit tests).

---

### 2.17 Regius Royal Subscription & Paywall Flow

- **Purpose**: High-converting, mindful luxury subscription flow allowing users to unlock unlimited Kokoro AI voices, all 8 luxury themes, custom wake words, 2x Coins boost, and cloud backup.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Subscription/SubscriptionScreen.tsx` (Redesigned with 2-layer obsidian Imperial Monarch hero bento, 4px ceramic rim, 6-benefit category-themed bento matrix, scroll-reactive header with HeaderPatternSvg, and sticky dawn action dock)
  - `src/Screens/Subscription/index.ts`
  - `src/Screens/Settings/Components/SubscriptionSection.tsx`
  - `src/Context/PremiumContext.tsx`
  - `src/Screens/Settings/SettingsScreen.tsx`
  - `src/Screens/Theme/ThemeScreen.tsx`
  - `src/Navigators/AppNavigator.tsx`
- **Key Capabilities**:
  - **Signature Hero Bento Card**: Adheres strictly to the 2-layer wrapper rule with volumetric shadow and inner ceramic border. Displays dynamic royal state and perks pills.
  - **Interactive Plan Selector**: 3 plans (Annual with 14-day trial & 50% savings, Monthly with 7-day trial, Monarch Lifetime one-time license). Tactile selection with haptic feedback.
  - **Feature Matrix**: 6 category-themed cards displaying full Royal benefits.
  - **Sticky Bottom Action Dock**: Dynamic CTA button with loading feedback, celebratory toast, and store compliance microcopy.
  - **Settings Integration**: Dedicated `SubscriptionSection` placed right below `ProfileCard` showing current tier, status, and direct upgrade link; also accessible via `AccountSupportSection` and `ProfileCard`'s `ProBadge`.
  - **Locked Themes Gating**: ThemeScreen locked modal provides a 1-tap "Unlock Instantly with Royal 👑" button navigating straight to the paywall.
  - **AsyncStorage Persistence**: Hydrates from and saves to `@regius_subscription_data` with support for purchasing, restoring, and canceling subscriptions.
- **Test Coverage**: Tested in `__tests__/SubscriptionFlow.test.tsx` (6 unit tests).

---

### 2.18 Onboarding & 3-Step Product Intro Overhaul

- **Purpose**: Elevate first-time app launch experience with brand-consistent typographic lockup, dark/light mode responsiveness, and a 3-step interactive product onboarding carousel covering the universal hierarchy: Tasks, Reminders, and Habits.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Splash/Splash.tsx`
  - `src/Screens/Intro/Intro.tsx`
  - `src/Assets/Images/SVGs/IntroHeroIllustration.tsx`
  - `__tests__/IntroAndSplash.test.tsx`
- **Key Enhancements**:
  - **SplashScreen Brand Lockup**: Integrated official `RegiusLogo` (XL, crown crest emblem, royal sparkle) replacing raw text; added tagline _"Mindful Productivity & Flow"_; animated avatar entrance and floating badges (`FloatHeart` & `FloatPicture`); removed overlapping fake iOS home indicator bar and dynamically integrated `useTheme()` and `useSafeAreaInsets()`.
  - **3-Step Universal Hierarchy Intro**:
    1. **Step 1: Tasks & Focus** (Gold-Yellow accent `#F5C518`, 3D badge `"1. TASKS & FOCUS"`).
    2. **Step 2: Smart Reminders** (Mint-Green accent `#1B9A72`, 3D badge `"2. SMART REMINDERS"`).
    3. **Step 3: Mindful Habits** (Lavender-Purple accent `#8383D6`, 3D badge `"3. MINDFUL HABITS"`).
  - **Hero SVG & Theme Adaptation**: Replaced the static, hardcoded `#FFFFFF` circle hero illustration with a theme-aware vector component (`IntroHeroIllustration.tsx`) exported via `SVGS.IntroHeroIllustration`. On Dark Mode, it renders a deep obsidian stage disc (`RadialGradient` from `#242831` to `#14161B`) framed by a subtle specular hairline rim and active category ambient aura halo, dark jewel floating badge discs, and an elegant specular contour highlight on the hair silhouette. Alpha masking (`fill="white"` inside `<mask />`) is strictly preserved across both themes, guaranteeing zero clipping regressions.
  - **Header Layout & Controls**: Spans flush from `top: 0, left: 0`; floating top-right "Skip" button honoring safe area insets that persists `@regius_onboarding_completed_v1` and enters `MainTabs` (`Dashboard`) directly.
  - **Gestures & Controls**: Paged `FlatList` with `getItemLayout` for fluid swiping, synchronized spring-animated pill indicators, circular next button (`SVGS.Btn`), and full-pill **"Get Started"** CTA on Step 3 that persists onboarding completion and opens `Dashboard`.
  - **Safe Area & Responsive Layout**: Responsive bottom docking with `useSafeAreaInsets()`, direct guest entry from "Skip" and "Get Started", and startup hydration during Splash so returning users open directly into `MainTabs` without flashing `Intro`.
- **Test Coverage**: Tested in `__tests__/IntroAndSplash.test.tsx` (4 unit tests passing).

### 2.19 Mindful Luxury Authentication Suite (`LoginScreen.tsx`)

- **Purpose**: Deliver an artisanal, warm luxury authentication experience matching `THEME.md` and `DESIGN_SYSTEM.md`, seamlessly handling Sign In, Account Creation, Social Auth, Forgot Password, and Mindful Terms & Privacy covenants.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Screens/Login/LoginScreen.tsx`
  - `src/Screens/Login/Components/LoginSvgs.tsx`
  - `src/Screens/Login/Components/ForgotPasswordModal.tsx`
  - `src/Screens/Login/Components/TermsPrivacyModal.tsx`
  - `__tests__/LoginScreen.test.tsx`
- **Key Enhancements**:
  - **Atmospheric Warm Luxury Background**: Integrated refined `DecorativeHeaderWavesSvg` and `LoginAestheticBackgroundSvg` with warm ambient washes, soft glowing pastel orbs (`#EDFDF5`, `#FFFCEB`, `#D8DBFF`), synchronized `crestCy`, and organic celestial curves framing the status bar and header.
  - **Dynamic Safe Area & Status Bar Scrim Protection**: Implemented `useSafeAreaInsets` dynamic top/bottom insets and a status bar protective scrim preventing text and header assets from colliding with the iOS Dynamic Island, status bar clock, and battery icons during vertical scroll.
  - **Proportionate Screen-Fit Rhythm**: Compacted vertical dimensions (76px crest, 44px switcher, 48px inputs, 44px social buttons) ensuring both `Sign In` and `Create Account` modes fit comfortably on standard mobile screens without cutting off action buttons.
  - **Theme-Harmonized Tactile Checkboxes**: Compliant with `DESIGN_SYSTEM.md` tokens with `#252932` dark surface unchecked (preventing blinding white boxes in Dark Mode) and `#13281E` / `#52D22E` emerald jewel glow when checked.
  - **Royal Crown Crest & Dynamic 3D Badges**: Concentric shield crest with theme-adaptive obsidian disc in Dark Mode, royal purple core, golden crown, and 4-point gold sparkle (`✦`), paired with 3D tactile badges (`WELCOME BACK` in purple for Sign In, `JOIN THE REALM` in yellow for Sign Up).
  - **Tactile Sliding Segmented Tab Control**: Replaced static toggle jumps with a spring-animated sliding indicator pill (`modeSwitchAnim`, `Animated.View`, `tension: 65, friction: 8`) smoothly gliding between "Sign In" and "Create Account".
  - **Squircle Input Architecture**: Form inputs feature `borderRadius: 16`, height `48px`, warm ivory tint (`#FAF8F5`) in light mode / deep charcoal (`#171A1F`) in dark mode, focus glow with `Colors.LavenderPurple` (`#8383D6`), left vector icons (`UserFieldSvg`, `MailFieldSvg`, `LockFieldSvg`), and secure text password toggle (`EyeOpenSvg` / `EyeClosedSvg`).
  - **Checkbox & Mindful Covenant Modals**: Interactive tactile checkbox with green checked state for Sign In ("Remember this device for 30 days"); interactive links for Sign Up ("I agree to the Terms & Privacy Policy") opening the dedicated `TermsPrivacyModal`.
  - **Pill Primary CTA & Social Logins**: Full-pill `borderRadius: 24` CTA button with gold sparkle `✦`, refined bevel, side-by-side full-pill Google and Apple buttons, and centered "Continue as Guest →" link.
- **Test Coverage**: Verified in `__tests__/LoginScreen.test.tsx` (5 unit tests passing).

---

### 2.20 Modular Component Architecture & Unified Primitives System

- **Purpose**: Systematically eliminate monolithic duplication across screen files, isolate UI responsibilities, and create reusable luxury visual building blocks conforming strictly to the Regius Design System.
- **Status**: `Implemented`
- **Source Files**:
  - **Global Primitives (`src/Common/`)**:
    - `EmblemIcons.tsx`: Centralized category vector emblems (`WorksVectorEmblem`, `SportVectorEmblem`, `HabitsVectorEmblem`).
    - `CutoutCardSvg.tsx`: Dynamic asymmetric curved geometry primitive (`borderRadius: 23, borderTopRightRadius: 63`).
    - `CircularProgress.tsx`: High-performance SVG ring progress indicator.
    - `ScheduleButtonBackgroundSvg.tsx`: Tactile pill background with specular highlight and drop shadow.
    - `TactileSegmentedTabs.tsx`: Spring-animated tactile pill filter / switcher with haptic feedback.
    - `FlowSectionSheet.tsx`: Universal bottom sheet container with rounded card canopy.
    - `StickyActionDock.tsx`: Floating dawn bottom action dock with safe-area support.
    - `SearchInputBar.tsx`: Debounced luxury search bar with clear button.
    - `EmptyStateView.tsx`: Tactile empty state view with emblem icon, title, description, and action button.
    - `UnifiedSchedulePickerModal.tsx`: Cross-platform diurnal chrono spinner & solar calendar picker sheet (Day: radiant sun & drifting clouds; Night: iconic crescent moon & multi-sized constellation stars; animated 60 FPS celestial ascent/descent transition).
    - `CustomCategoryModal.tsx`: Self-contained custom category creation modal with preset palettes and emblem selector.
  - **Creation Modal Architecture (`src/Components/AddModal/`)**:
    - `CategoryChipSelector.tsx`: Horizontal tactile category selector with active check and plus button.
    - `ScheduleTriggerRow.tsx`: Date & Time triggers with quick date chips ('Today', 'Tomorrow', 'This Weekend').
    - `PrioritySelector.tsx`: Tactile pill energy weight selector (Low, Medium, High).
    - `SubtaskListSection.tsx`: Actionable steps list with numbered indicators and removal buttons.
    - `ReminderAlertSelector.tsx`: Repeat cadence switcher, 2x2 remind-before grid, sound chime preview, voice nudge toggle, urgent alarm critical switch.
    - `ModalBottomBar.tsx`: Consolidated luxury theme-adaptive bottom action dock with `borderTopLeftRadius: 24`, `borderTopRightRadius: 24`, volumetric upward shadow, dismiss button, and animated hero CTA.
    - `ModalBottomPatternSvg.tsx`: Bottom aesthetic SVG background featuring concentric orbit rings, top curvilinear waves, centered imperial Regius crown motif, gold shimmer and soft-white gradients, astral starlight diamonds, and stardust particles.
  - **Tab Screen Modules (`src/Screens/Dashboard/Components/`)**:
    - `DashboardHeader.tsx`: Scrolled/unscrolled reactive header with `RegiusLogo`, Holograph Lottie assistant button, Settings, and Avatar ring.
    - `FlowFilterTabs.tsx`: 'All Flow', 'Tasks', 'Reminders', 'Habits' tactile pill filter tabs.
  - **Studio & Settings Modules**:
    - `VoiceStudio` (`src/Screens/Settings/VoiceStudio/Components/`): `VoiceWaveVisualizer.tsx`, `VoiceSpeedSelector.tsx`, `VoiceAutoSpeakCard.tsx`, `VoiceCardItem.tsx`, `VoicePlaygroundCard.tsx`.
    - `WakeWordStudio` (`src/Screens/Settings/WakeWordStudio/Components/`): `WakeWordRadarPulse.tsx`, `WakeWordPresetCard.tsx`, `WakeWordCustomInput.tsx`, `WakeWordTester.tsx`.
    - `ThemeScreen` (`src/Screens/Theme/Components/`): `ThemeHeroCard.tsx`, `ThemeFilterTabs.tsx`, `ThemePresetCard.tsx`, `ThemeLockedModal.tsx`.
    - `SubscriptionScreen` (`src/Screens/Subscription/Components/`): `RoyalHeroCard.tsx`, `RoyalPerksGrid.tsx`, `SubscriptionPlanItem.tsx`, `SocialProofCard.tsx`.
    - `ProfileScreen` (`src/Screens/Profile/Components/`): `ProfileAvatarHero.tsx`, `ProfileStatsMatrix.tsx`, `ProfileCredentialsForm.tsx`.
- **Refactoring Impact**:
  - `AddTaskModal.tsx`: Slashed from 2,875 lines to 617 lines (78.5% reduction).
  - `AddReminderModal.tsx`: Slashed from 2,912 lines to 528 lines (81.8% reduction).
  - `AddHabitModal.tsx`: Reduced by 243 lines.
  - `VoiceStudioScreen.tsx`: Slashed from 1,173 lines to 445 lines (62% reduction).
  - `WakeWordStudioScreen.tsx`: Slashed from 1,197 lines to 387 lines (67.6% reduction).
  - `ThemeScreen.tsx`: Slashed from 1,395 lines to 240 lines (82.7% reduction).
  - `SubscriptionScreen.tsx`: Slashed from 939 lines to 350 lines (62.7% reduction).
  - `ProfileScreen.tsx`: Slashed from 796 lines to 235 lines (70.4% reduction).
- **Test Coverage**: All 23 test suites and 254 tests passing with 0 TypeScript compiler errors.
- **Section Header Action Standardization (`HeaderActionButton`)**:
  - Reusable primitive in `src/Common/HeaderActionButton.tsx` replacing inconsistent and un-bordered buttons in section headers.
  - Implemented in `CategoryChipSelector.tsx` ("Add Category"), `DefaultVoiceSection.tsx` ("Voice Studio"), and `WakeWordSection.tsx` ("Configure").
  - Provides full pill (`borderRadius: 20`), Nero background (`#1E2028`), slate border (`#363944`), 14x14 icon disc with translucent aura, Poppins SemiBold 10.5 text (`#F5C518`), and configurable `iconPosition` (`'left' | 'right'`).

---

### 2.25 Standardized Swipe, Details, and Dual-Mode Edit Flows for Tasks & Reminders

- **Purpose**: Parity integration of the luxury Habit interaction model across Tasks and Reminders.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Context/TaskReminderContext.tsx` (`updateTask`, `deleteTask`, `updateReminder`, `deleteReminder`)
  - `src/Components/AddTaskModal.tsx` (`taskToEdit`, `onUpdateTask`, `onDeleteTask`, pre-population, delete confirmation)
  - `src/Components/AddReminderModal.tsx` (`reminderToEdit`, `onUpdateReminder`, `onDeleteReminder`, pre-population, delete confirmation)
  - `src/Screens/Tasks/Components/TaskCardItem.tsx` (swipe gesture with `PanResponder`, revealed 3D Nero `DETAILS` and `EDIT` buttons, header edit button)
  - `src/Screens/Tasks/TasksScreen.tsx` (`onEdit`, `onDetails`, `editingTask`, `handleViewDetails`)
  - `src/Screens/Tasks/TaskDetailsScreen.tsx` (Hero Bento Card, Sia vocal briefing with holographic `MiniAcousticBars`, interactive subtasks checklist with deletion & dynamic category progress, parameters matrix, `StickyBottomButton` dock, delete flow, luxury ambient `TaskDetailsBackgroundSvg`)
  - `src/Screens/Reminders/Components/ReminderCardItem.tsx` (swipe gesture with `PanResponder`, revealed 3D Nero `DETAILS` and `EDIT` buttons, header edit and speak buttons)
  - `src/Screens/Reminders/RemindersScreen.tsx` (`onEdit`, `onDetails`, `editingReminder`, `handleViewDetails`)
  - `src/Screens/Reminders/ReminderDetailsScreen.tsx` (Hero Bento Card, Sia vocal alert with holographic `MiniAcousticBars`, schedule & horizon matrix, sound profile, `StickyBottomButton` dock, delete flow, luxury ambient `ReminderDetailsBackgroundSvg`)
  - `src/Common/MiniAcousticBars.tsx` (Universal 7-bar animated acoustic equalizer for neural audio briefing playback)
  - `src/Screens/Tasks/Components/TaskDetailsBackgroundSvg.tsx` (Ambient stationery canvas and execution glow)
  - `src/Screens/Reminders/Components/ReminderDetailsBackgroundSvg.tsx` (Ambient stationery canvas and concentric chime waves)
  - `src/Navigators/AppNavigator.tsx` (registered `TaskDetailsScreen` and `ReminderDetailsScreen` with `slide_from_right` transitions)
- **User-Facing Workflow**:
  - **Swipe Actions**: Swiping any task or reminder card to the left reveals tactile 3D Nero action buttons for `DETAILS` (navigates to dedicated details screen) and `EDIT` (opens dual-mode modal).
  - **Edit Triggers**: Card editing is triggered smoothly via the swiped action tray's Edit button, or from the details screen header.
  - **Dedicated Details Screens**: Both `TaskDetailsScreen` and `ReminderDetailsScreen` provide executive hero bento cards, Sia AI vocal briefings via Kokoro TTS, live interactive checklist for subtasks, full schedule matrix, destructive delete flows, and `StickyBottomButton` toggle docks.
  - **Dual-Mode Modals**: `AddTaskModal` and `AddReminderModal` now seamlessly support both creation and editing with pre-filled state, "Save Changes" submit text, and in-modal delete options.

---

### 2.26 App-Wide Obsidian Dark Mode & Adaptive Theme Architecture

- **Purpose**: Comprehensive, high-contrast, eye-strain-free luxury Obsidian Dark Theme integrated across all navigation shells, primary tabs, cutout list cards, bento cards, and creation/schedule pickers.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Theme/useAppTheme.ts` (Universal theme hook exposing dynamic design tokens & category palette resolvers)
  - `src/Theme/ThemeContext.tsx` (`isDarkMode`, `activeThemeId`, persistence to `@regius_theme_mode`)
  - `App.tsx` (`ThemedStatusBar` synchronization)
  - `src/Navigators/AppNavigator.tsx` (`navigationTheme` locking container canvas to `#121417` in dark mode)
  - `src/Navigators/BottomTabNavigator.tsx` & `BottomTabPatternSvg.tsx` (Dynamic halo, borders, and dock stroke)
  - `src/Navigators/PlusActionSheet.tsx` (Deep dark gradients `#1A1D24` → `#121417`, notch fill, dark action cards)
  - `src/Common/MainContainer.tsx` & `src/Common/ScreenHeader.tsx` (Scroll interpolation, white titles)
  - `src/Common/FlowSectionSheet.tsx` (Rounded canopy sheet `#181B20`, border `#2C3035`)
  - `src/Screens/Dashboard/DashboardScreen.tsx` & `Components/` (`DailyBalanceGrid`, `FlowFilterTabs`, `TimelineItemCard`, `DashboardHeader`)
  - `src/Screens/Tasks/TasksScreen.tsx` & `Components/` (`TaskCategoryCarousel`, `TaskCardItem`, `TaskProductivityBento`)
  - `src/Screens/Reminders/RemindersScreen.tsx` & `Components/` (`ReminderCategoryCarousel`, `ReminderCardItem`, `ReminderScheduleBento`)
  - `src/Screens/Habits/HabitsScreen.tsx` & `Components/` (`HabitCategoryFilters`, `HabitItemCard`, `HabitConsistencyBento`)
  - `src/Components/AddTaskModal.tsx`, `AddReminderModal.tsx`, `AddHabitModal.tsx` & `AddModal/` subcomponents
  - `src/Common/CustomCategoryModal.tsx` & `src/Common/UnifiedSchedulePickerModal.tsx`
- **User-Facing Workflow**:
  - **Seamless Switching**: When user toggles dark mode in Settings or selects prestige themes, every single screen in the app updates instantaneously without layout jitter or screen flashing.
  - **Artisanal Obsidian Aesthetic**: Avoids stark `#000000` pitch black and generic grey. Uses deep midnight `#121417` for main canvases, `#1E2228` for elevated cards, and `#181B20` for list section sheets.
  - **Cyprus Sand Dual-Tone Architecture**: Implements deep Cyprus Noir canvas (`#004643`) paired with warm Sand Ivory sliding sheets (`FlowSectionSheet` in `#F0EDE5`) across Dashboard ("Today's Flow"), Tasks, Reminders, and Habits. Secondary Settings cards render in Sand Ivory (`#F0EDE5`) with Deep Cyprus ink typography (`#002B28`) and warm borders (`#DDD7CB`), preserving the hero ProfileCard in 2-layer Nero Black structure (`#1E2028`).
  - **Theme-Harmonized Toast Notifications**: Replaces hardcoded purple info toasts with active theme palettes (e.g. Cyprus Noir `#002624` → `#003835` → `#001A18` gradient, Cyprus teal glow `#0A6B66`, Sand ring & accents `#F0EDE5`).
  - **Deep Jewel Category Palettes**: Category cards and filter chips switch to deep jewel backdrops (`#2A2416` Works/Gold, `#162820` Sport/Green, `#202336` Mindful/Purple, `#331F18` Events/Amber) with glowing radiant accents.
  - **Asymmetric Cutout Cards**: Cutout SVG fill adapts to `#171A20` with `#2C3035` perimeter border; floating round checkboxes render deep slate `#252932` (unchecked) or glowing emerald `#13281E` (checked).
  - **Modals & Chrono Pickers**: Creation modals feature `#1E2228` card wrappers, `#171A1F` deep input containers, `#FFFFFF` high-contrast typography, and native dark date/time spinner controls.

---

### 2.27 Calibrated App-Wide Responsive Scaling (`ResponsivePixels`)

- **Purpose**: Maintain exact 1:1 visual fidelity on the iPhone 17 Pro (`402pt`) baseline while scaling UI proportions smoothly across smaller and larger device widths without height-induced font bloat.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Assets/StyleUtilities/ResponsivePixels.tsx` (`getResponsiveScaleFactor`, `scaleSize`, `ResponsivePixels.scale`, `size0`–`size595`, fractional tokens)
  - `src/Theme/Typographys.ts` (All `Typography` preset `fontSize` & `lineHeight` tokens bound to `ResponsivePixels`)
  - All active screens, navigation shells, `src/Common/`, `src/Components/` modals, `App.tsx` (`ThemedToast`), and vector watermark/illustration wrapper dimensions.
- **Architecture & Invariants**:
  - Replaces `RFPercentage(0.135 * N)` with a damped width scaler (`BASELINE_WIDTH = 402`, `SCALE_DAMPING = 0.65`, clamped `[0.85, 1.15]`), eliminating `~1.18×` inflation on tall devices while keeping proportional scaling intact.
  - Preserves thin borders (`borderWidth*`, `strokeWidth`), `1px` hairlines, shadow geometry, `elevation`, and internal SVG `viewBox` primitives unscaled.

---

## 3. Partially Implemented & Planned Features Registry

| Feature Name                    | Status        | Current Reality                                                                         | Required Next Steps                                                            |
| :------------------------------ | :------------ | :-------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| **Task / Reminder Persistence** | `Partial`     | In-memory `useState` in `TaskReminderContext.tsx`.                                      | Add `useEffect` to hydrate from and save to `AsyncStorage`.                    |
| **OS-Level Reminder Alarms**    | `Planned`     | In-memory time strings (`"04:30 PM"`).                                                  | Install and configure `@notifee/react-native` for native scheduling.           |
| **On-Device Kokoro Inference**  | `Partial`     | `onnxruntime-react-native` installed and JSI patched; remote Gradio client active.      | Bundle `kokoro-v0_19.onnx` model weights and wire on-device inference session. |
| **Remote Backend Sync**         | `Planned`     | `src/api/controllers` and `src/api/helpers` exist as empty folders.                     | Implement REST/GraphQL client with JWT authentication.                         |
| **Authentication Flow**         | `Implemented` | `LoginScreen.tsx` with sliding pill tabs, squircle inputs, modals, and `AuthContext`.   | Ready for native OAuth tokens (Apple / Google SDKs) in store release phase.    |
| **In-App Subscription Flow**    | `Implemented` | `SubscriptionScreen`, `SubscriptionSection`, `PremiumContext` with persistence & plans. | Ready for StoreKit / Google Play Billing native bridge in store release phase. |
| **Sub-screen Routes**           | `Implemented` | `Language`, `HelpFaq`, `PrivacySecurity`, `AboutRegius`, `Profile`, `Theme`, `Subscription` completed. | Add any additional sub-screens when requested.                                 |

### 2.28 Premium Settings Experience & Product Personality (`RegiusCopy`, `EncouragementService`, `AboutRegiusScreen`)

- **Purpose**: Transform Settings into a cohesive, emotionally engaging, and honest personal companion experience.
- **Status**: `Implemented`
- **Source Files**:
  - `src/Utils/regiusCopy.ts` (centralized Voice & Tone copy)
  - `src/Services/Milestone/EncouragementService.ts` (deterministic 8-state encouragement resolver)
  - `src/Common/MilestoneEmblem.tsx` (8 distinct milestone emblems: Start + 7 levels)
  - `src/Screens/Settings/Components/SettingsHeader.tsx` (collapsible header with `"Regius Preferences & AI Assistant Configurations"`)
  - `src/Screens/Settings/Components/ProfileCard.tsx` (simplified personal identity card with 3 balanced stats)
  - `src/Screens/Settings/Components/MilestoneSection.tsx` (Regius Constellation Journey with one-time unlock celebration)
  - `src/Screens/Settings/Components/DefaultVoiceSection.tsx`, `AppearanceSection.tsx`, `AiWorkflowSection.tsx`, `StorageSection.tsx`, `AccountSupportSection.tsx`, `SettingsFooter.tsx`
  - `src/Screens/About/AboutRegiusScreen.tsx` (dedicated About Regius screen)
