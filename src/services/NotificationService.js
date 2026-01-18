// import * as Notifications from 'expo-notifications';
// import { Platform } from 'react-native';

// // Configure notification behavior
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: true,
//   }),
// });

// class NotificationService {
//   async setupNotifications() {
//     if (Platform.OS === 'android') {
//       await Notifications.setNotificationChannelAsync('default', {
//         name: 'Wellness Reminders',
//         importance: Notifications.AndroidImportance.MAX,
//         vibrationPattern: [0, 250, 250, 250],
//         lightColor: '#6366F1',
//       });
//     }

//     const { status: existingStatus } = await Notifications.getPermissionsAsync();
//     let finalStatus = existingStatus;
    
//     if (existingStatus !== 'granted') {
//       const { status } = await Notifications.requestPermissionsAsync();
//       finalStatus = status;
//     }
    
//     if (finalStatus !== 'granted') {
//       console.log('Notification permissions not granted');
//       return false;
//     }

//     return true;
//   }

//   async scheduleDailyReminders() {
//     // Cancel existing notifications
//     await Notifications.cancelAllScheduledNotificationsAsync();

//     // Morning reminder (9 AM)
//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title: '🌅 Morning Check-In',
//         body: 'How are you feeling today? Track your wellness.',
//         sound: true,
//       },
//       trigger: {
//         hour: 9,
//         minute: 0,
//         repeats: true,
//       },
//     });

//     // Evening reminder (9 PM)
//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title: '🌙 Evening Reflection',
//         body: 'End your day with a quick check-in.',
//         sound: true,
//       },
//       trigger: {
//         hour: 21,
//         minute: 0,
//         repeats: true,
//       },
//     });

//     console.log('Daily reminders scheduled');
//   }

//   async sendImmediateNotification(title, body) {
//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title,
//         body,
//         sound: true,
//       },
//       trigger: null, // Immediate
//     });
//   }

//   async scheduleWeekendChallenge() {
//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title: '🎯 Weekend Challenge',
//         body: 'Time for your special weekend activity!',
//         sound: true,
//       },
//       trigger: {
//         weekday: 7, // Saturday
//         hour: 10,
//         minute: 0,
//         repeats: true,
//       },
//     });
//   }
// }

// export default new NotificationService();


import SmartNotificationService from './SmartNotificationService';

class NotificationService {
  async setupNotifications() {
    await SmartNotificationService.setupNotifications();
  }

  async scheduleDailyReminders() {
    await SmartNotificationService.scheduleDailyNotifications();
  }

  async scheduleWeekendChallenge() {
    // Already handled in SmartNotificationService
  }

  async showImmediateNotification(title, message) {
    await SmartNotificationService.sendImmediateNotification(title, message);
  }
}

export default new NotificationService();