# 🏛️ Regius — Technical Architecture Specification

> **Document Status**: Active / Single Source of Truth for Engineering Architecture  
> **Target Audience**: Software Engineers, Mobile Architects, AI Coding Agents  
> **Source Documents**: [PRD.md](PRD.md) | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | [AGENTS.md](AGENTS.md) | [FEATURES.md](FEATURES.md)

---

## 1. System Overview & Technology Stack

Regius is built on the modern React Native framework with the **New Architecture** enabled (`RCTNewArchEnabled=true`), targeting iOS and Android with strict TypeScript typing.

```mermaid
graph TD
    subgraph Presentation_Layer [Presentation Layer]
        UI[Screens & Modals]
        Navigation[React Navigation v7\nStack + Bottom Tabs + Curved SVG Dock]
        Orb[Holographic Orb\nLottie Vector Animation]
    end

    subgraph State_Management [State & Context Layer]
        TaskCtx[TaskReminderContext\nTasks, Reminders, Habits]
        VoiceCtx[VoiceWakeWordContext\nVoice Engine & Conversation Coordinator]
        AuthCtx[AuthContext\nSession & Auth State]
        ThemeCtx[ThemeContext\nAdaptive Colors & Tokens]
    end

    subgraph Business_Services [Core Services & Engines]
        VSM[VoiceStateMachine\nState & Session Lifecycle]
        IntentService[IntentRecognitionService\nRegex & Slot Extraction]
        CommandService[VoiceCommandService\nAllowlisted Context Executions]
        WakeService[WakeWordService & Engine\nPhonetic STT Tuning]
        SpeechService[RegiusSpeechService\nGreeting & Response Coordinator]
        KokoroService[KokoroTTSService\nNeural TTS Inference & Cache]
        PlayerService[AudioPlayerService\nTrackPlayer Native Coordinator]
        SettingsService[VoiceSettingsService\nAsyncStorage Persistence]
    end

    subgraph Native_Hardware [Native Device & Runtime Layer]
        Mic[Microphone STT\n@react-native-voice/voice]
        Speaker[Audio Playback\nreact-native-track-player]
        Haptic[Vibration & Haptics]
        Storage[AsyncStorage SQLite Bridge]
        ONNX[onnxruntime-react-native\nJSI Module]
    end

    UI --> Navigation
    Navigation --> State_Management
    State_Management --> Business_Services
    Business_Services --> Native_Hardware
```

### 1.1 Dependency & Toolchain Inventory

| Package / Library                           | Version    | Technical Purpose                                        |
| :------------------------------------------ | :--------- | :------------------------------------------------------- |
| `react`                                     | `19.2.3`   | Core UI library                                          |
| `react-native`                              | `0.87.1`   | Mobile runtime with New Architecture JSI enabled         |
| `typescript`                                | `6.0.3`    | Static type checking and compiler verification           |
| `@react-navigation/native`                  | `^7.5.0`   | Navigation container and routing ref                     |
| `@react-navigation/native-stack`            | `^7.20.0`  | High-performance native stack screen transitions         |
| `@react-navigation/bottom-tabs`             | `^7.20.0`  | Custom curved SVG floating bottom navigation bar         |
| `@react-native-voice/voice`                 | `^3.2.4`   | Background wake word detection & live streaming STT      |
| `react-native-track-player`                 | `^4.1.2`   | Native audio playback engine (`AVPlayer` / `ExoPlayer`)  |
| `onnxruntime-react-native`                  | `^1.24.3`  | On-device neural model inference runtime (JSI patched)   |
| `lottie-react-native`                       | `^7.5.0`   | High-fidelity vector rendering for `Holograph.json`      |
| `lucide-react-native`                       | `^1.56.0`  | Consistent vector iconography                            |
| `react-native-svg`                          | `^15.15.5` | Curved bottom bar rendering and inline SVG illustrations |
| `@react-native-async-storage/async-storage` | `^3.1.1`   | Local SQLite/file key-value persistence                  |
| `react-native-toast-message`                | `^2.5.2`   | Global tactile toast notifications                       |

---

## 2. Repository & Source Directory Structure

```text
Regius/
├── App.tsx                     # Top-level root provider hierarchy
├── index.js                    # Native AppRegistry & TrackPlayer playback registration
├── package.json                # Dependencies, engines (Node >= 22.11.0), and scripts
├── tsconfig.json               # TypeScript strict configuration
├── patches/                    # Patches for onnxruntime JSI and dev-middleware
├── ios/                        # Native Xcode project, Info.plist, Podfile
├── android/                    # Native Android project, Manifest, Gradle config
├── __tests__/                  # Unit and integration test suites
└── src/
    ├── Assets/
    │   ├── Audio/              # Bundled fallback WAV audio assets (af_bella, am_adam, etc.)
    │   ├── Fonts/              # Ranade & Poppins custom typography assets
    │   ├── Images/             # SVGs and vector image components
    │   ├── JsonAnimations/     # Holograph.json Lottie animation
    │   └── StyleUtilities/     # Colors.tsx, ResponsivePixels.tsx
    ├── Common/                 # Shared UI primitives (Badge.tsx, CustomButton.tsx, Toast)
    ├── Components/             # Modal components (AddTaskModal, AddReminderModal, AddHabitModal)
    ├── Context/                # Global React contexts (TaskReminder, VoiceWakeWord, Auth, Premium)
    ├── Navigators/             # AppNavigator.tsx, BottomTabNavigator.tsx, PlusActionSheet.tsx
    ├── Screens/                # Screen implementations (Dashboard, Tasks, Reminders, Habits, Settings, Login, Intro, Splash)
    ├── Services/               # Core business services:
    │   ├── AudioPlayerService.ts      # Native TrackPlayer coordinator
    │   ├── playbackService.ts         # Headless TrackPlayer background receiver
    │   ├── RegiusSpeechService.ts     # Speech synthesis facade and wake greetings
    │   ├── VoiceSettingsService.ts    # AsyncStorage persistence for user settings
    │   ├── DailyQuotes/               # Deterministic PRNG daily footer quotes & midnight rollover
    │   ├── Kokoro/                    # Kokoro-82M neural TTS synthesis & cache
    │   ├── Voice/                     # State machine, intent recognition, command execution
    │   └── WakeWord/                  # Wake word detection engine and presets
    ├── Theme/                  # ThemeContext.tsx, fonts.ts, Typographys.ts
    └── api/                    # Scaffolding for planned backend integrations
```

---

## 3. Application Initialization & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant AppRegistry as AppRegistry (index.js)
    participant TrackPlayer as TrackPlayer Service
    participant App as App.tsx
    participant Providers as Context Hierarchy
    participant Splash as Splash.tsx
    participant AppNav as AppNavigator.tsx
    participant VoiceCtx as VoiceWakeWordProvider

    AppRegistry->>TrackPlayer: registerPlaybackService(playbackService)
    AppRegistry->>App: Mount App Root
    App->>Providers: Mount Theme, Premium, Auth, TaskReminder Providers
    Providers->>AppNav: Evaluate Auth & Splash Timer (2500ms)
    AppNav->>Splash: Render SplashScreen (Animated Avatar & Loop)
    Note over Splash: 2500ms Minimum Time & Onboarding Hydration
    AppNav->>VoiceCtx: Mount VoiceWakeWordProvider
    VoiceCtx->>VoiceCtx: Load VoiceSettings from AsyncStorage
    VoiceCtx->>VoiceCtx: Warm up Voice & Pre-cache Greetings
    AppNav->>AppNav: Set initialRouteName (Intro or MainTabs)
```

### 3.1 Entry Point Execution (`index.js` & `App.tsx`)

1. **Headless Service Registration**: `TrackPlayer.registerPlaybackService(() => playbackService)` is registered at top-level before `AppRegistry.registerComponent`.
2. **Provider Wrapping Order** in [App.tsx](file:///Users/renishbhuva/Documents/Development/React_Native/Regius/App.tsx):
   ```tsx
   <ThemeProvider>
     <PremiumProvider>
       <AuthProvider>
         <TaskReminderProvider>
           <SafeAreaProvider>
             <AppNavigator />
             <Toast config={toastConfig} />
           </SafeAreaProvider>
         </TaskReminderProvider>
       </AuthProvider>
     </PremiumProvider>
   </ThemeProvider>
   ```
3. **Splash Timer & Hydration Gate**: `AppNavigator` enforces a minimum 2500ms display timer for `Splash.tsx` and hydrates `@regius_onboarding_completed_v1` before mounting the main stack with `initialRouteName` set to `MainTabs` or `Intro`, preventing an `Intro` flash for returning users.

---

## 4. Voice Assistant & Multimodal Conversational Architecture

The voice assistant is the architectural centerpiece of Regius. It integrates wake-word detection, speech recognition, a formal state machine, neural speech synthesis, and state execution.

### 4.1 State Machine Lifecycle (`VoiceStateMachine.ts`)

```mermaid
stateDiagram-v2
    [*] --> idle: Initial Mount / Ready
    idle --> wakeWordDetected: "Hey Sia" detected in background STT
    wakeWordDetected --> greeting: Dual haptic burst (50ms)
    greeting --> speaking: Play dynamic Kokoro greeting
    speaking --> listening: Speech playback ends / Mic starts
    listening --> processing: User finished speaking (silence debounce)

    processing --> awaitingClarification: Missing slot (e.g. missing title/time)
    awaitingClarification --> speaking: Speak follow-up question

    processing --> executingAction: Valid command slots recognized
    executingAction --> responding: Execute against TaskReminderContext
    responding --> speaking: Speak verbal confirmation
    speaking --> completed: Playback finished
    completed --> listening: Re-open mic for multi-turn (2.5s delay)

    listening --> speaking: 10s Inactivity ("Are you still there?")
    speaking --> listening: 7s Grace Period
    listening --> idle: Grace timeout / Assistant sheet dismissed

    processing --> unrecognized: Command not recognized
    unrecognized --> speaking: Speak guidance
    speaking --> listening: Return to listening (1.4s delay)
```

### 4.2 Wake Word Detection Engine (`WakeWordDetectionEngine.ts`)

- **Engine**: Consumes `@react-native-voice/voice` continuous background streaming.
- **Native Patch & SFSpeechAudioBufferRecognitionRequest Guard**: Patched via `patch-package` (`patches/@react-native-voice+voice+3.2.4.patch`) to serialize iOS `startSpeech:` invocations onto the main queue, prevent concurrent recognition requests, handle session de-multiplexing safely without terminating new sessions on stale result callbacks, and catch native `NSInternalInconsistencyException` exceptions.
- **Context Mutex & Fast-Refresh Resilience**: `VoiceWakeWordContext.tsx` enforces strict `isStartingRef` exclusion and suppresses redundant voice engine teardowns when already actively listening in idle state.
- **Phonetic STT Tuning**: Because mobile STT engines frequently transcribe names phonetically or imperfectly, the engine evaluates transcripts against compiled regex patterns with extensive phonetic aliases (e.g., `sia`, `siya`, `see ya`, `ceeya`, `cera`, `regius`, `regis`, `reach us`, `ready us`).
- **Cooldown Guard**: Enforces a 2500ms cooldown window between wake triggers to prevent double-firing.
- **Haptic Feedback**: Immediately triggers dual haptic pulses (iOS: 50ms; Android: `[0, 50, 40, 70]`) upon detection.

### 4.3 Neural Text-to-Speech Architecture (`KokoroTTSService.ts`)

The TTS pipeline produces human-grade, natural 24kHz speech using Kokoro-82M:

1. **Persistent Synthesis Cache**: Memory `Map` backed by `AsyncStorage` (`@regius_kokoro_audio_cache_v2`). If a phrase was previously synthesized for the active voice and speed, it resolves in **0ms**.
2. **Background Voice Warmup**: On application startup or when switching voices, `RegiusSpeechService.warmupVoice()` pre-synthesizes wake greetings in the background.
3. **Cloud Neural Inference**: Sends text to HuggingFace Gradio SSE queue endpoint (`https://hexgrad-kokoro-tts.hf.space/gradio_api/queue/`).
4. **Guaranteed Local Fallback**: If remote inference exceeds the timeout threshold (1800ms for greetings, 20s for arbitrary sentences), the system automatically plays the high-quality bundled voice asset from `src/Assets/Audio/` (`af_bella.wav`, `af_nicole.wav`, etc.). Playback **never fails silently**.

### 4.4 Conversational Command Interpretation & Execution

- **`IntentRecognitionService.ts`**: Analyzes spoken text, extracts parameters (title, relative/calendar future dates via `parseNaturalFutureDate`, time, category, priority, frequency), and detects missing required slots.
- **Slot Clarification**: If a required parameter is missing (e.g., user says _"Add a task"_ without a title), the system constructs a `PendingClarification` object and prompts the user verbally.
- **Allowlisted Execution**: `VoiceCommandService.execute()` validates parameters and modifies `TaskReminderContext` using safe, synchronous operations.

---

## 5. State Management & Data Flow Architecture

```mermaid
graph LR
    subgraph Contexts [Global State Contexts]
        TRC[TaskReminderContext]
        VWC[VoiceWakeWordContext]
        AC[AuthContext]
        PC[PremiumContext]
    end

    subgraph Screens [Consumer Screens]
        Dash[DashboardScreen]
        Tasks[TasksScreen]
        Reminders[RemindersScreen]
        Habits[HabitsScreen]
        Settings[SettingsScreen]
        Profile[ProfileScreen]
        VoiceStudio[VoiceStudioScreen]
        WakeWordStudio[WakeWordStudioScreen]
        Lang[LanguageScreen]
        Help[HelpFaqScreen]
        Privacy[PrivacySecurityScreen]
        Assistant[VoiceAssistantSheet]
    end

    TRC -->|tasks, reminders, habits| Dash
    TRC -->|tasks, addTask, toggleTask| Tasks
    TRC -->|reminders, addReminder| Reminders
    TRC -->|habits, toggleHabit, updateHabit, addHabit, deleteHabit| Habits
    VWC -->|assistantState, liveTranscript| Assistant
    VWC -->|triggerWakeWord, openAssistant| Dash
    VWC -->|wakeWordPhrase, isWakeWordEnabled| WakeWordStudio
    AC -->|user, logout| Settings
    Settings --> Profile
    Settings --> VoiceStudio
    Settings --> WakeWordStudio
    Settings --> Lang
    Settings --> Help
    Settings --> Privacy
```

### 5.1 Context Roles & Scopes

1. **`TaskReminderContext`**:
   - Manages canonical state for `tasks` (persisted via `@regius_tasks_v1`), shared `taskCategories` (persisted via `@regius_task_categories_v1`), `reminders`, and `habits`.
   - Uses `src/Utils/taskDateUtils.ts` for timezone-safe local `YYYY-MM-DD` due dates, horizon classification (`overdue`, `today`, `upcoming`, `anytime`), recurring task roll-forward (`daily`, `weekdays`, `weekly`, `monthly`), and today-scoped Dashboard filtering.
   - Exposes modal control functions with optional prefill (`openTaskModal(prefill?)`, `closeTaskModal`), rescheduling (`rescheduleTask`, `rescheduleOverdueToToday`), and item toggle/creation methods.
2. **`VoiceWakeWordContext`**:
   - Maintains the centralized `VoiceStateMachine` instance.
   - Manages the native Voice STT lifecycle and restarts.
   - Coordinates with `RegiusSpeechService` and `AudioPlayerService`.
   - Mounts and controls `VoiceAssistantSheet`.
3. **`VoiceSettingsService`**:
   - Persists user preferences (`selectedVoiceId`, `speechSpeed`, `autoSpeakReplies`, `wakeWordPhrase`, `wakeWordEnabled`) to `AsyncStorage`.
4. **`AuthContext` & `PremiumContext`**:
   - `AuthContext`: Maintains authentication status and session state.
   - `PremiumContext`: Manages Regius Royal subscription state (`isPremium`, `currentPlan`, `subscribedAt`, `expiresAt`, `isTrialActive`, `trialDaysRemaining`), persists to `@regius_subscription_data`, provides `purchasePlan`, `restorePurchases`, and `cancelSubscription` APIs, and powers `SubscriptionScreen` and `SubscriptionSection`.
5. **`MilestoneContext` & `MilestoneService`**:
   - Manages gamification progression and Pro feature entitlements earned via daily task completion, reminder clearance, and habit streaks.
   - Calculates total Regius Coins (+15 Task, +10 Reminder, +20 Habit, +2/day Habit Streak) and evaluates current rank across 7 Milestone Tiers (plus Start).
   - Manages dual-gate Pro access: users unlock bespoke luxury themes (_Cyprus Sand_, _Emerald Velvet_, _Celestial Azure_, _Obsidian Sovereign_) and Pro privileges (Haptic intensity, Wake word studio, Priority TTS) either by leveling up through discipline or via `isPremium: true`.
   - Persists historical metrics to `AsyncStorage` (`@regius_milestone_progression`).
6. **`ThemeContext` & `useAppTheme`**:
   - Manages user theme mode (`isDarkMode: boolean`) and active theme preset (`activeThemeId: string`), persisting state to `@regius_theme_mode` and `@regius_active_theme` in `AsyncStorage`.
   - Exposes universal semantic hook `useAppTheme()` providing reactive color tokens, surface values, and dynamic category palette resolvers.

### 5.2 App-Wide Theme Architecture & Dark Mode Data Flow

```mermaid
graph TD
    subgraph Storage_Layer [Persistence]
        AS[AsyncStorage\n@regius_theme_mode\n@regius_active_theme]
    end

    subgraph Theme_Provider [Theme State Engine]
        TC[ThemeContext.tsx\nisDarkMode, activeThemeId, setDarkMode]
        UAT[useAppTheme.ts\nUniversal Semantic Design Tokens]
    end

    subgraph Native_Shell [Root & Navigation Shell]
        TSB[App.tsx\nThemedStatusBar: dark-content / light-content]
        AN[AppNavigator.tsx\nnavigationTheme: background #121417 / #FFFCE3]
        BTN[BottomTabNavigator.tsx\nDynamic Dock Halo & Indicator]
        PAS[PlusActionSheet.tsx\nDark Gradients & Notch]
    end

    subgraph App_Screens [Screen & Feature Layer]
        Dash[DashboardScreen & DailyBalanceGrid]
        Tasks[TasksScreen & TaskCardItem]
        Reminders[RemindersScreen & ReminderCardItem]
        Habits[HabitsScreen & HabitItemCard]
        Modals[Modals & Chrono Pickers\nAddTask, AddReminder, AddHabit, SchedulePicker]
    end

    AS --> TC
    TC --> UAT
    TC --> TSB
    TC --> AN
    UAT --> BTN
    UAT --> PAS
    UAT --> Dash
    UAT --> Tasks
    UAT --> Reminders
    UAT --> Habits
    UAT --> Modals
```

#### Theme Distribution & Component Binding Lifecycle:

1. **Storage & State Hydration**: On app mount, `ThemeContext` reads `@regius_theme_mode` from `AsyncStorage`. If no preference is stored, it defaults cleanly to light mode (`isDarkMode: false`).
2. **Global Native Shell Synchronization**:
   - **Status Bar**: `App.tsx` hosts a reactive `ThemedStatusBar` that synchronizes `barStyle` (`'light-content'` in dark mode, `'dark-content'` in light mode) and background color without screen flashing.
   - **Navigation Canvas**: `AppNavigator.tsx` builds a dynamic `navigationTheme` passed to `NavigationContainer`, locking `colors.background` to `#121417` in dark mode to eliminate white blips during native-stack screen push/pop transitions.
   - **Curved Bottom Bar Dock**: `BottomTabNavigator.tsx` and `BottomTabPatternSvg.tsx` bind `strokeColor` and halo background to `#121417`, ensuring seamless fusion with screen canvases.
   - **Action Sheet**: `PlusActionSheet.tsx` switches background gradients (`#1A1D24` to `#121417`), top notch fill, and quick action cards to elevated dark surfaces (`#1E2228`).
3. **Screen & List Component Adaptation**:
   - Primary tabs (`DashboardScreen`, `TasksScreen`, `RemindersScreen`, `HabitsScreen`) set root containers to `bgMain` (`#121417`) and section canopy sheets to `surfaceAlt` (`#181B20`).
   - List item cards (`TaskCardItem`, `ReminderCardItem`, `HabitItemCard`, `TimelineItemCard`) dynamically adapt cutout SVG paths (fill `#171A20`, stroke `#2C3035`), floating checkbox surfaces (`#252932`), and secondary metadata pills.
   - Category carousels and filter pills dynamically render deep jewel surfaces (`#2A2416` Works, `#162820` Sport, `#202336` Mindful, `#331F18` Events) with high-contrast active borders.
4. **Creation Modals & Chrono Pickers**:
   - Creation modals (`AddTaskModal`, `AddReminderModal`, `AddHabitModal`) adapt primary card wrappers (`#1E2228`), text inputs (`#171A1F`), section headers (`#FFFFFF`), and context rows (`#2C3035`).
   - Pickers and dialogs (`UnifiedSchedulePickerModal`, `CustomCategoryModal`) switch modal cards to `#1E2228`, divider hairlines to `#2C3035`, and configure native `DateTimePicker` to `themeVariant="dark"` and `textColor="#FFFFFF"`.

---

## 6. Native & Platform Integrations

### 6.1 iOS Platform Specifics

- **Speech & Microphone Permissions**: Specified in `ios/Regius/Info.plist`:
  - `NSMicrophoneUsageDescription`: Hands-free wake word detection and voice commands.
  - `NSSpeechRecognitionUsageDescription`: Speech-to-text processing.
- **Audio Session Handling**: `react-native-track-player` configures `AVAudioSessionCategoryPlayback`. When voice recording ends, a 160ms–300ms pause is enforced to allow `AVAudioSession` to release `playAndRecord` mode cleanly before TrackPlayer plays audio.
- **New Architecture & JSI**: Enabled (`RCTNewArchEnabled = true`). The `onnxruntime-react-native` package includes a custom patch (`patches/onnxruntime-react-native+1.24.3.patch`) ensuring bridge runtime resolution compatibility.

### 6.2 Android Platform Specifics

- **Permissions**: Specified in `android/app/src/main/AndroidManifest.xml`:
  - `android.permission.RECORD_AUDIO`: Runtime permission requested via `PermissionsAndroid.request()` in `VoiceWakeWordContext.tsx`.
  - `android.permission.INTERNET`: For cloud neural TTS synthesis.
- **Haptic Vibration**: Uses `Vibration.vibrate([0, 50, 40, 70])` to produce a tactile double-buzz pattern.

---

## 7. Testing Strategy & Verification Pipeline

Regius enforces automated test verification across conversational flows, state machine transitions, and speech services.

### Test Suite Structure (`__tests__/`)

| Test File                                | Verification Scope                                                     | Tests |
| :--------------------------------------- | :--------------------------------------------------------------------- | :---- |
| `WakeWordDetection.test.ts`              | Regex matching, phonetic alias recognition, cooldown logic             | 12    |
| `VoiceStateMachine.test.ts` / Suite      | Valid state transitions, session isolation, stale callback guards      | 24    |
| `VoiceCommandService.test.ts`            | Intent classification, slot extraction, allowlist execution            | 18    |
| `VoiceConfirmationBuilder.test.ts`       | Verbal confirmation phrasing, error messaging                          | 14    |
| `VoiceAssistantConversationFlow.test.ts` | End-to-end multi-turn dialogue, silence debounce, session reset        | 22    |
| `VoiceAssistantGreetingPlayback.test.ts` | Dynamic greeting resolution, cache hit, audio lifecycle callbacks      | 16    |
| `ConversationalVoiceAssistant.test.ts`   | Slot clarification, cancellation, inactivity timeouts                  | 14    |
| `VoiceAssistantSheet.test.tsx`           | UI sheet rendering, Lottie orb coordination, mic controls              | 10    |
| `DashboardRedesign.test.tsx`             | Metrics, chronological flow, scooped card SVG, scroll layer & logotype | 17    |

### 7.1 Scroll-Reactive Layer Header Architecture (`DashboardScreen.tsx`)

- Uses `useRef(new Animated.Value(0)).current` with `Animated.event` to drive visual transitions without bridge bottlenecks.
- Smoothly animates `backgroundColor` from `#FBF9F3` to `Colors.LavenderPurple` (`#8383D6`), `borderBottomLeftRadius` & `borderBottomRightRadius` from `0` to `24`, `shadowOpacity` from `0` to `0.22`, and `paddingBottom` from `0` to `14px` (`headerPaddingBottom`) for cushion around controls.
- Tracks active threshold state via `isScrolledRef.current` to synchronously toggle `StatusBar` (`dark-content` ↔ `light-content`), `RegiusLogo` (`default` ↔ `light`), and button styling with zero closure lag.
- Employs absolute positioning (`position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100`) and dynamic safe-area insets (`paddingTop: insets.top`) so the scrolling viewport glides behind the rounded bottom layer.

### Build & Verification Commands

```bash
# Static type checking
npx tsc --noEmit

# Unit & integration testing
npm test

# Code quality & formatting
npm run lint
```

---

## 8. Technical Debt, Risks & Proposed Improvements

1. **Task / Reminder Persistence**: `TaskReminderContext` currently initializes from in-memory seed data.  
   _Proposed Improvement_: Hydrate and persist `tasks`, `reminders`, and `habits` to `AsyncStorage` on every mutation.
2. **OS-Level Scheduled Notifications**: The app currently stores reminder times in memory, but no background alarms or native notifications are scheduled.  
   _Proposed Improvement_: Integrate `@notifee/react-native` to schedule local notification triggers.
3. **On-Device ONNX Kokoro TTS**: Cloud synthesis requires network connectivity.  
   _Proposed Improvement_: Bundle Kokoro-82M ONNX model weights and run offline inference via `onnxruntime-react-native`.
4. **Backend API Scaffolding**: `src/api/` folders are currently empty placeholders.  
   _Proposed Improvement_: Implement REST/GraphQL client with JWT authentication and offline-first synchronization.

---

## 9. Modular Component Hierarchy & Codebase Decomposition Architecture

To guarantee long-term maintainability, avoid monolithic multi-thousand-line files, and uphold strict architectural discipline, the Regius codebase follows a strict 3-tier component hierarchy:

```mermaid
graph TD
    subgraph Global_Layer [Tier 1: Global Common Primitives (src/Common/)]
        Emblems[EmblemIcons.tsx\nWorks, Sport, Habits]
        Cutout[CutoutCardSvg.tsx\nAsymmetric Geometry]
        CircProg[CircularProgress.tsx\nSVG Ring]
        Tabs[TactileSegmentedTabs.tsx\nSliding Indicator]
        Sheet[FlowSectionSheet.tsx\nCanopy Bottom Sheet]
        Dock[StickyActionDock.tsx\nFloating Action Anchor]
        Picker[UnifiedSchedulePickerModal.tsx\nSolar & Lunar Chrono]
        Modal[CustomCategoryModal.tsx\nPalette & Emblem Creator]
        Search[SearchInputBar.tsx\nDebounced Search]
        Empty[EmptyStateView.tsx\nTactile Zero-State]
    end

    subgraph Feature_Layer [Tier 2: Cross-Feature Modular Modules (src/Components/)]
        AddModal[AddModal/ Subcomponents\nCategoryChipSelector, ScheduleTriggerRow, PrioritySelector,\nRecurrenceSelector, SubtaskListSection, ReminderAlertSelector]
    end

    subgraph Screen_Layer [Tier 3: Screen-Specific Components (src/Screens/<Screen>/Components/)]
        Dash[Dashboard/\nDashboardHeader, FlowFilterTabs]
        Voice[VoiceStudio/\nVoiceWaveVisualizer, VoiceSpeedSelector, VoiceAutoSpeakCard, VoiceCardItem, VoicePlaygroundCard]
        Wake[WakeWordStudio/\nWakeWordRadarPulse, WakeWordPresetCard, WakeWordCustomInput, WakeWordTester]
        Theme[Theme/\nThemeHeroCard, ThemeFilterTabs, ThemePresetCard, ThemeLockedModal]
        Sub[Subscription/\nRoyalHeroCard, RoyalPerksGrid, SubscriptionPlanItem, SocialProofCard]
        Prof[Profile/\nProfileAvatarHero, ProfileStatsMatrix, ProfileCredentialsForm]
    end

    Screen_Layer --> Feature_Layer
    Screen_Layer --> Global_Layer
    Feature_Layer --> Global_Layer
```

### 9.1 Architecture Rules & Conventions

1. **Leaf Direct Imports**: Leaf components and subcomponents must import primitives directly from specific module paths (e.g., `src/Common/Badge`, `src/Common/CustomButton`) rather than umbrella barrels that pull transitive contexts and native device bridges during unit testing.
2. **Encapsulated Animation Loops**: Components featuring ambient or radar animations (`VoiceWaveVisualizer`, `WakeWordRadarPulse`) must encapsulate their own `Animated.loop` lifecycles keyed to an `isActive: boolean` prop, cleaning up on unmount.
3. **Co-located Types & Strict Typing**: Every extracted component exports a typed interface (e.g. `ThemePresetCardProps`, `RoyalHeroCardProps`) with zero `any` types.
4. **Clean Screen Orchestration**: Top-level screen components act purely as conductors: fetching state from contexts, binding callback handlers, and assembling composable UI sections.
