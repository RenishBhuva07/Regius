const notifeeMock = {
  createChannel: jest.fn().mockResolvedValue(undefined),
  setNotificationCategories: jest.fn().mockResolvedValue(undefined),
  getNotificationSettings: jest.fn().mockResolvedValue({
    authorizationStatus: 1,
    android: { alarm: 1 },
  }),
  requestPermission: jest.fn().mockResolvedValue({ authorizationStatus: 1 }),
  openNotificationSettings: jest.fn().mockResolvedValue(undefined),
  openAlarmPermissionSettings: jest.fn().mockResolvedValue(undefined),
  createTriggerNotification: jest.fn().mockResolvedValue('mock-notif-id'),
  cancelNotification: jest.fn().mockResolvedValue(undefined),
  cancelDisplayedNotification: jest.fn().mockResolvedValue(undefined),
  getTriggerNotificationIds: jest.fn().mockResolvedValue([]),
  onForegroundEvent: jest.fn().mockReturnValue(jest.fn()),
  onBackgroundEvent: jest.fn(),
};

module.exports = {
  __esModule: true,
  default: notifeeMock,
  AlarmType: {
    SET: 0,
    SET_AND_ALLOW_WHILE_IDLE: 1,
    SET_EXACT: 2,
    SET_EXACT_AND_ALLOW_WHILE_IDLE: 3,
    SET_ALARM_CLOCK: 4,
  },
  AndroidImportance: { HIGH: 4 },
  AndroidCategory: { ALARM: 'alarm', REMINDER: 'reminder' },
  AndroidNotificationSetting: { DISABLED: 0, ENABLED: 1, NOT_SUPPORTED: 2 },
  AuthorizationStatus: { NOT_DETERMINED: -1, DENIED: 0, AUTHORIZED: 1, PROVISIONAL: 2 },
  EventType: { DELIVERED: 3, PRESS: 1, ACTION_PRESS: 2 },
  RepeatFrequency: { DAILY: 1, WEEKLY: 2 },
  TriggerType: { TIMESTAMP: 0 },
};
