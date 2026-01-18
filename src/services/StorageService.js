import AsyncStorage from '@react-native-async-storage/async-storage';
import HealthCalculator from './HealthCalculator';

class StorageService {
  // Save event (reset or check-in)
  async saveEvent(event) {
    try {
      const events = await this.getAllEvents();
      const newEvent = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...event
      };
      events.unshift(newEvent);
      await AsyncStorage.setItem('events', JSON.stringify(events));
      return newEvent;
    } catch (error) {
      console.error('Error saving event:', error);
      throw error;
    }
  }

  // Get all events
  async getAllEvents() {
    try {
      const events = await AsyncStorage.getItem('events');
      return events ? JSON.parse(events) : [];
    } catch (error) {
      console.error('Error getting events:', error);
      return [];
    }
  }

  // Calculate current streak
  async getCurrentStreak() {
    try {
      const events = await this.getAllEvents();
      const resetEvents = events.filter(e => e.type === 'RESET');
      
      if (resetEvents.length === 0) {
        return 0;
      }

      const lastReset = new Date(resetEvents[0].timestamp);
      const now = new Date();
      const diffTime = Math.abs(now - lastReset);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays;
    } catch (error) {
      console.error('Error calculating streak:', error);
      return 0;
    }
  }

  // Get total resets
  async getTotalResets() {
    try {
      const events = await this.getAllEvents();
      return events.filter(e => e.type === 'RESET').length;
    } catch (error) {
      return 0;
    }
  }

  // Get best streak
  async getBestStreak() {
    try {
      const events = await this.getAllEvents();
      const resetEvents = events.filter(e => e.type === 'RESET');
      
      if (resetEvents.length < 2) {
        return await this.getCurrentStreak();
      }

      let maxStreak = 0;
      for (let i = 0; i < resetEvents.length - 1; i++) {
        const date1 = new Date(resetEvents[i].timestamp);
        const date2 = new Date(resetEvents[i + 1].timestamp);
        const diff = Math.abs(date1 - date2);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        maxStreak = Math.max(maxStreak, days);
      }

      return maxStreak;
    } catch (error) {
      return 0;
    }
  }

  // Save/Get API settings
  async saveAPISettings(provider, apiKey) {
    try {
      await AsyncStorage.setItem('ai_provider', provider);
      await AsyncStorage.setItem('api_key', apiKey);
    } catch (error) {
      console.error('Error saving API settings:', error);
    }
  }

  async getAPISettings() {
    try {
      const provider = await AsyncStorage.getItem('ai_provider') || 'GEMINI';
      const apiKey = await AsyncStorage.getItem('api_key') || '';
      return { provider, apiKey };
    } catch (error) {
      return { provider: 'GEMINI', apiKey: '' };
    }
  }

  async saveUserProfile(profile) {
  try {
    await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
  } catch (error) {
    console.error('Error saving profile:', error);
  }
}

async getUserProfile() {
  try {
    const profile = await AsyncStorage.getItem('user_profile');
    return profile ? JSON.parse(profile) : null;
  } catch (error) {
    return null;
  }
}

async saveHealthLog(healthLog) {
  try {
    const logs = await this.getHealthLogs();
    const newLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...healthLog
    };
    logs.unshift(newLog);
    await AsyncStorage.setItem('health_logs', JSON.stringify(logs));
    return newLog;
  } catch (error) {
    console.error('Error saving health log:', error);
    throw error;
  }
}

async getHealthLogs() {
  try {
    const logs = await AsyncStorage.getItem('health_logs');
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    return [];
  }
}

async getStats() {
  try {
    const events = await this.getAllEvents();
    const resets = events.filter(e => e.type === 'RESET');
    const checkIns = events.filter(e => e.type === 'CHECK_IN');
    
    // Calculate first tracking date
    const firstEvent = events[events.length - 1];
    const firstDate = firstEvent ? new Date(firstEvent.timestamp) : new Date();
    const totalDaysTracked = Math.floor((new Date() - firstDate) / (1000 * 60 * 60 * 24));
    
    // Calculate days won vs days relapsed
    const daysRelapsed = resets.length;
    const daysWon = Math.max(0, totalDaysTracked - daysRelapsed);
    
    // Calculate total nutrients lost
    const totalNutrientsLost = HealthCalculator.calculateNutrientsLost(daysRelapsed);
    
    // Get current streak
    const currentStreak = await this.getCurrentStreak();
    
    return {
      totalDaysTracked,
      daysWon,
      daysRelapsed,
      currentStreak,
      totalResets: daysRelapsed,
      totalCheckIns: checkIns.length,
      totalNutrientsLost,
      winRate: totalDaysTracked > 0 ? ((daysWon / totalDaysTracked) * 100).toFixed(1) : 0,
      avgStreakLength: resets.length > 0 ? (totalDaysTracked / resets.length).toFixed(1) : totalDaysTracked,
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return null;
  }
}

}

export default new StorageService();