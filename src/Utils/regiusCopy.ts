/**
 * Centralized Regius Voice & Tone copy system.
 * Warm, encouraging, honest, and concise — never manipulative or guilt-inducing.
 */
export const RegiusCopy = {
  settings: {
    title: 'Settings',
    subtitle: 'Regius Preferences & AI Assistant Configurations',
    preferencesSaved: 'Your preferences are saved.',
    preferencesRestored: 'Your original preferences are restored.',
    unexpectedError: 'Something went wrong. Please try again.',
  },
  profile: {
    fallbackName: 'Your Profile',
    viewLabel: 'View',
    viewAccessibilityLabel: 'View profile',
    viewAccessibilityHint: 'Opens your profile details.',
    newUserGreeting: 'Good things begin with you.',
    returningUserGreeting: 'Good to see you again.',
    progressGreeting: "You've been making progress.",
    recentAchievementGreeting: 'A moment to be proud of.',
    statTasksCompleted: 'Tasks Completed',
    statMilestoneRank: 'Milestone Rank',
    statYourVoice: 'Your Voice',
  },
  journey: {
    sectionTitle: 'Your Journey',
    exploreAction: 'Explore Your Journey',
    progressPrefix: 'Your progress:',
    nextMilestonePrefix: 'Next milestone:',
    allMilestonesComplete: 'All milestones reached',
  },
  voice: {
    sectionTitle: 'Your AI Voice',
    studioAction: 'Voice Studio',
    spokenResponsesTitle: 'Spoken Responses',
    spokenResponsesDesc: "Hear your assistant's responses aloud.",
    restoreDefaults: 'Restore Voice Defaults',
    restoreConfirmTitle: 'Restore Voice Defaults?',
    restoreConfirmMessage:
      'This restores your selected voice, speaking speed, and spoken response preferences to their original settings.',
    capabilityReady: 'On-device spoken responses are ready on this device.',
    capabilityPreviewsOnly:
      'Voice previews are available. Spoken responses are currently unavailable on this device.',
    spokenUnavailableHint:
      'Spoken responses require an on-device speech voice on this device.',
  },
  appearance: {
    sectionTitle: 'Appearance',
    exploreAction: 'Explore Themes',
    inUseLabel: 'In Use',
    themeChanged: 'A new look, just for you.',
  },
  language: {
    sectionTitle: 'Preferred Language',
    rowTitle: 'Preferred Language',
    rowDesc: 'Choose your preferred language.',
  },
  notifications: {
    sectionTitle: 'Reminders & Notifications',
    rowTitle: 'Notifications',
    rowDesc: 'Receive alerts for your reminders.',
    systemSettingsHint: 'System notifications are off · Open System Settings',
    spokenRemindersTitle: 'Spoken Reminders',
    spokenRemindersDesc: 'Hear your reminders aloud.',
    spokenUnavailableInfo:
      'Spoken reminders are currently unavailable on this device.',
  },
  storage: {
    sectionTitle: 'Storage & Data',
    clearAudioTitle: 'Clear Temporary Audio',
    clearAudioDesc: 'Free up space without changing your voice preferences.',
    emptyState: 'No temporary audio stored',
    clearSuccess: 'Temporary audio cleared.',
    clearModalTitle: 'Clear Temporary Audio?',
    clearModalDesc:
      'This removes temporary cached speech audio. Your tasks, reminders, milestones, and voice preferences stay intact.',
    clearModalConfirm: 'Clear Audio',
  },
  helpPrivacy: {
    sectionTitle: 'Help & Privacy',
    helpCenterTitle: 'Help Center',
    helpCenterDesc: 'Find answers and helpful tips.',
    privacyTitle: 'Privacy & Your Data',
    privacyDesc: 'Understand how your data is stored and used.',
    privacyPolicyTitle: 'Privacy Policy',
    privacyPolicyDesc: 'Read how Regius handles your information.',
    shareFeedbackTitle: 'Share Feedback',
    shareFeedbackDesc: 'Help us make Regius even better.',
    aboutTitle: 'About Regius',
    aboutDesc: 'Version details, philosophy, and credits.',
  },
  footer: {
    brandName: 'Regius.',
    headline: 'Here for your journey.',
    supporting: 'Built for your goals. Designed around you.',
    craftedIn: 'in Ahmedabad, India',
  },
  tasks: {
    completed: 'One more step forward. Well done!',
    empty: 'A fresh space for your next goal.',
  },
  reminders: {
    created: 'Your reminder is set.',
  },
  milestones: {
    unlocked: 'A new milestone. A moment to celebrate!',
  },
} as const;
