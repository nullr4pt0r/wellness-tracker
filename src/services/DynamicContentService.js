import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageService from './StorageService';

class DynamicContentService {
  
  async getDailyChallenge() {
    const today = new Date().toDateString();
    const storageKey = `challenge_${today}`;
    const cached = await AsyncStorage.getItem(storageKey);
    
    if (cached) {
      const parsed = JSON.parse(cached);
      // Validate expiry (though the key relies on date, this adds extra safety)
      if (new Date(parsed.expiresAt) > new Date()) {
        return parsed;
      }
    }

    // Generate new challenge with AI
    const challenge = await this.generateChallenge();
    
    // Add Metadata for management
    const enrichedChallenge = {
      ...challenge,
      id: Date.now().toString(),
      date: today,
      isCompleted: false,
      // Set expiry to 11:59:59 PM today
      expiresAt: new Date(new Date().setHours(23, 59, 59, 999)).toISOString()
    };

    await AsyncStorage.setItem(storageKey, JSON.stringify(enrichedChallenge));
    return enrichedChallenge;
  }

  // NEW: Mark the current day's challenge as complete
  async completeDailyChallenge(challenge) {
    const today = new Date().toDateString();
    const storageKey = `challenge_${today}`;
    
    const updatedChallenge = {
      ...challenge,
      isCompleted: true,
      completedAt: new Date().toISOString()
    };

    await AsyncStorage.setItem(storageKey, JSON.stringify(updatedChallenge));
    return updatedChallenge;
  }

  // NEW: Get history of completed challenges
  async getChallengeHistory() {
    try {
      // We look for keys starting with challenge_
      const keys = await AsyncStorage.getAllKeys();
      const challengeKeys = keys.filter(k => k.startsWith('challenge_'));
      
      const pairs = await AsyncStorage.multiGet(challengeKeys);
      const history = pairs
        .map(([key, value]) => JSON.parse(value))
        .filter(item => item.isCompleted) // Only return completed ones
        .sort((a, b) => new Date(b.date) - new Date(a.date)); // Newest first

      return history;
    } catch (error) {
      console.error('Error fetching history', error);
      return [];
    }
  }

  async generateChallenge() {
    const settings = await StorageService.getAPISettings();
    const profile = await StorageService.getUserProfile();
    const stats = await StorageService.getStats();
    const healthLogs = await StorageService.getHealthLogs();
    
    const recentSymptoms = healthLogs.slice(0, 3)
      .flatMap(log => log.symptoms?.map(s => s.name) || [])
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 3);

    const prompt = `Generate a personalized daily challenge for a user recovering from porn/masturbation addiction or living his life peacefully and happily based on context provided.

USER CONTEXT:
- Current streak: ${stats?.currentStreak || 0} days
- Age: ${profile?.age || 'unknown'}
- Gender: ${profile?.gender || 'male'}
- Recent symptoms: ${recentSymptoms.join(', ') || 'none'}
- Win rate: ${stats?.winRate || 0}%
- Difficulty: ${stats?.currentStreak < 7 ? 'EASY' : stats?.currentStreak < 30 ? 'MEDIUM' : 'HARD'}

*** STRICT PRIVACY & SAFETY RULES ***
1. **NO FACES / NO SELFIES**: The challenge must NEVER ask the user to photograph themselves or their face.
2. **POV SHOTS ONLY**: The verification photo must be a "Point of View" shot of an object, environment, or the user's hand/feet only.
3. **NO SENSITIVE LOCATIONS**: Do not ask for photos in bathrooms or bedrooms.
4. **ANTI-AI CHEATING**: The task must require interaction with the physical world (e.g., "Hand touching a tree" is better than "A tree").

RESPONSE FORMAT (JSON ONLY):
{
  "title": "Short Title",
  "description": "Instruction (1-2 sentences)",
  "verification": "Exact description of what the object/scene photo should show (e.g., 'Photo of your running shoes on grass')",
  "difficulty": "easy/medium/hard",
  "benefitsSymptom": "Which symptom this helps",
  "expectedDuration": "15 min"
}

EXAMPLES OF GOOD PRIVACY-FIRST CHALLENGES:
- "Cold Shower" -> Verification: "Photo of your hand touching the cold water tap"
- "Read a Book" -> Verification: "Photo of the open book page with your thumb visible"
- "Morning Walk" -> Verification: "Photo of your feet standing on a sidewalk or grass"
- "Drink Water" -> Verification: "Photo of a full glass of water on a table"

Create something creative, not from examples. Consider their symptoms, age, gender and streak level and focus for peace and happy life`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${settings.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          }),
        }
      );
      console.log(prompt);
      const data = await response.json();
      console.log(data);
      const text = data.candidates[0].content.parts[0].text;
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid AI response');
    } catch (error) {
      console.error('Failed to generate challenge:', error);
      // Fallback: simple challenge
      return {
        title: "Touch Grass",
        description: "Go outside and touch grass/plants with your hand",
        verification: "hand touching green grass or plant",
        difficulty: "easy",
        benefitsSymptom: "General wellness",
        expectedDuration: "5 minutes"
      };
    }
  }

  // Generate personalized notifications
  async getNotificationMessage(timeOfDay, context) {
    const settings = await StorageService.getAPISettings();
    const profile = await StorageService.getUserProfile();
    const stats = await StorageService.getStats();
    const healthLogs = await StorageService.getHealthLogs();

    const lastLog = healthLogs[0];
    const currentSymptoms = lastLog?.symptoms?.map(s => `${s.name} (${s.severity}/10)`) || [];

    const prompt = `Generate a motivational push notification message for ${timeOfDay}.

USER DATA:
- Current streak: ${stats?.currentStreak || 0} days
- Age: ${profile?.age || 'unknown'}
- Gender: ${profile?.gender || 'male'}
- Win rate: ${stats?.winRate || 0}%
- Current symptoms: ${currentSymptoms.join(', ') || 'none'}
- Context: ${context || 'general'}

REQUIREMENTS:
1. ${timeOfDay === 'morning' ? 'Energizing and motivational for the day' : 
     timeOfDay === 'afternoon' ? 'Warning about high-risk time, suggest immediate action' :
     'Reflective, encouraging bedtime routine'}
2. Reference their actual stats (streak, symptoms)
3. Max 80 characters
4. Include ONE emoji
5. Actionable or encouraging

Respond with ONLY the notification text, nothing else.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${settings.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          }),
        }
      );

      const data = await response.json();
      return data.candidates[0].content.parts[0].text.trim().replace(/^["']|["']$/g, '');
    } catch (error) {
      // Fallback
      return timeOfDay === 'morning' ? `Day ${stats?.currentStreak || 0}: Keep going! 💪` :
             timeOfDay === 'afternoon' ? 'High-risk hour! Step outside 🚶' :
             'Log your day in Health Tracker 📊';
    }
  }

  // Generate health reminder based on symptoms
  async getHealthReminder(symptomName) {
    const settings = await StorageService.getAPISettings();
    
    const prompt = `User has symptom: "${symptomName}". Generate a helpful health reminder notification.

REQUIREMENTS:
1. Immediate actionable tip
2. Max 80 characters
3. Include ONE emoji
4. Evidence-based

Respond with ONLY the notification text.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${settings.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          }),
        }
      );

      const data = await response.json();
      return data.candidates[0].content.parts[0].text.trim().replace(/^["']|["']$/g, '');
    } catch (error) {
      return `Time to address ${symptomName}. Check Health tab 💊`;
    }
  }

  // Clear old cached content (run daily)
  async clearOldCache() {
    const keys = await AsyncStorage.getAllKeys();
    const challengeKeys = keys.filter(k => k.startsWith('challenge_'));
    const today = new Date().toDateString();
    
    const oldKeys = challengeKeys.filter(k => !k.includes(today));
    await AsyncStorage.multiRemove(oldKeys);
  }
}

export default new DynamicContentService();