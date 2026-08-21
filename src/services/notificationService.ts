import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import { YogaClass } from '@/types';

type NotificationsModule = typeof import('expo-notifications');

let notificationsModule: NotificationsModule | null = null;
let notificationsUnavailable = false;

// expo-notifications throws on import on Android inside Expo Go (push
// registration runs as a module-level side effect). Load it lazily and
// only outside that environment so the rest of the app isn't taken down.
async function getNotifications(): Promise<NotificationsModule | null> {
  if (notificationsUnavailable) return null;
  if (notificationsModule) return notificationsModule;
  if (Platform.OS === 'android' && isRunningInExpoGo()) {
    notificationsUnavailable = true;
    return null;
  }

  try {
    const mod = await import('expo-notifications');
    mod.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    notificationsModule = mod;
    return mod;
  } catch (e) {
    console.warn('expo-notifications unavailable', e);
    notificationsUnavailable = true;
    return null;
  }
}

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const Notifications = await getNotifications();
    if (!Notifications) return false;

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Notification permission error', e);
      return false;
    }
  },

  async scheduleClassReminder(classItem: YogaClass): Promise<string | null> {
    const Notifications = await getNotifications();
    if (!Notifications) return null;

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return null;

    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: `🧘 Upcoming Session: ${classItem.title}`,
          body: `Your class with ${classItem.instructorName} at ${classItem.location} starts soon. Get your mat ready!`,
          data: { classId: classItem.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          repeats: false,
        },
      });
      return identifier;
    } catch (e) {
      console.warn('Failed to schedule class notification', e);
      return null;
    }
  },

  async cancelReminder(notificationId: string) {
    if (Platform.OS === 'web') return;
    const Notifications = await getNotifications();
    if (!Notifications) return;

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (e) {
      console.warn('Failed to cancel notification', e);
    }
  },
};
