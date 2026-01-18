import * as Notifications from 'expo-notifications';
import StorageService from './StorageService';
import DynamicContentService from './DynamicContentService';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class SmartNotificationService {
  
  async setupNotifications() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Notification permissions not granted');
      return false;
    }

    return true;
  }

  async scheduleDailyNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    const profile = await StorageService.getUserProfile();
    const times = profile?.notificationTimes || {
      morning: new Date(2024, 0, 1, 7, 0),
      afternoon: new Date(2024, 0, 1, 14, 0),
      evening: new Date(2024, 0, 1, 21, 0),
    };

    // Morning
    await this.scheduleAINotification(
      times.morning.getHours(),
      times.morning.getMinutes(),
      'morning'
    );

    // Afternoon
    await this.scheduleAINotification(
      times.afternoon.getHours(),
      times.afternoon.getMinutes(),
      'afternoon'
    );

    // Evening
    await this.scheduleAINotification(
      times.evening.getHours(),
      times.evening.getMinutes(),
      'evening'
    );

    // Weekend challenge (Saturday 10 AM)
    await this.scheduleWeekendChallenge();
  }

  async scheduleAINotification(hour, minute, timeOfDay) {
    // Generate AI content once per scheduling
    const message = await DynamicContentService.getNotificationMessage(
      timeOfDay,
      'daily_reminder'
    );

    const title = timeOfDay === 'morning' ? '🌅 Good Morning!' :
                  timeOfDay === 'afternoon' ? '💪 Stay Strong' :
                  '🌙 Evening Check-in';

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body: message,
        sound: true,
        data: { screen: 'Check-In', timeOfDay },
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
  }

  async scheduleWeekendChallenge() {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🎯 Weekend Challenge Ready',
        body: 'AI created a personalized challenge for you. Check Challenge tab!',
        sound: true,
        data: { screen: 'Challenge' },
      },
      trigger: {
        weekday: 7, // Saturday
        hour: 10,
        minute: 0,
        repeats: true,
      },
    });
  }

  // Send immediate notification with AI-generated content
  async sendImmediateNotification(title, context) {
    const message = await DynamicContentService.getNotificationMessage(
      'immediate',
      context
    );

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body: message,
        sound: true,
        priority: 'high',
      },
      trigger: null,
    });
  }

  // Context-aware health reminder
  async sendHealthReminder(symptom) {
    const message = await DynamicContentService.getHealthReminder(symptom);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💊 Health Reminder',
        body: message,
        sound: true,
        data: { screen: 'Health', symptom },
      },
      trigger: null,
    });
  }

  // Emergency intervention when high-risk detected
  async sendEmergencyIntervention() {
    const stats = await StorageService.getStats();
    const profile = await StorageService.getUserProfile();

    const urgentActions = [
      '🚨 STOP! Do 20 pushups RIGHT NOW',
      '🚨 Step outside immediately. Walk 5 minutes',
      '🚨 Call someone. Anyone. Do it now!',
      '🚨 Cold shower for 2 minutes. Go!',
      '🚨 Your future self is begging you to stop',
    ];

    const action = urgentActions[Math.floor(Math.random() * urgentActions.length)];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'EMERGENCY ALERT',
        body: action,
        sound: true,
        priority: 'max',
        vibrate: [0, 250, 250, 250],
      },
      trigger: null,
    });
  }

  // Regenerate daily notifications every morning with fresh AI content
  async refreshDailyMessages() {
    // Call this once per day to get fresh AI-generated messages
    await DynamicContentService.clearOldCache();
    await this.scheduleDailyNotifications();
  }
}

export default new SmartNotificationService();