import axios from 'axios';
import HealthCalculator from '../services/HealthCalculator';

class GeminiProvider {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  }

  isConfigured() {
    return this.apiKey && this.apiKey.length > 0;
  }

  async getAnalysis(request) {
    if (!this.isConfigured()) {
      throw new Error('Gemini API key not configured');
    }

    const prompt = this.buildPrompt(request);

    try {
      const response = await axios.post(
        `${this.apiUrl}?key=${this.apiKey}`,
        {
          contents: [{
            parts: [{ text: prompt }]
          }]
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000
        }
      );

      const text = response.data.candidates[0].content.parts[0].text;
      console.log("prompt : "+prompt);
      console.log("text response: "+text);
      return {
        success: true,
        insight: text,
        riskLevel: this.extractRiskLevel(text)
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to get AI response: ' + error.message);
    }
  }

  buildPrompt(request) {
    const { currentEvent, history, currentStreak, requestType, userProfile, stats, healthLogs } = request;
    
    if (requestType === 'RESET_ANALYSIS') {
      // Calculate nutrients lost
      const nutrientsLost = HealthCalculator.calculateNutrientsLost(1);
      const dailyNeeds = userProfile ? 
        HealthCalculator.calculateDailyNeeds(
          userProfile.weight, 
          userProfile.height, 
          userProfile.age,
          userProfile.activityLevel || 'moderate'
        ) : null;
      
      const recoveryNutrition = dailyNeeds ? 
        HealthCalculator.getRecoveryNutrition(nutrientsLost, dailyNeeds) : null;
      
      return `You are a compassionate AI wellness coach with expertise in behavioral psychology, nutrition, and men's health.

User just relapsed after ${currentStreak} days.
Time: ${new Date(currentEvent.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST

USER HEALTH PROFILE:
${userProfile ? `- Age: ${userProfile.age}, Weight: ${userProfile.weight}kg, Height: ${userProfile.height}cm
- Activity Level: ${userProfile.activityLevel || 'moderate'}
- Pre-existing conditions: ${userProfile.conditions?.join(', ') || 'None'}` : 'Not provided'}

RELAPSE DATA:
- Urge level before: ${currentEvent.urgeLevel}/10
- Triggers: ${currentEvent.triggers?.join(', ') || 'None'}
- Notes: ${currentEvent.notes || 'None'}

OVERALL STATISTICS:
${stats ? `- Total days tracked: ${stats.totalDaysTracked}
- Days won: ${stats.daysWon}
- Days relapsed: ${stats.daysRelapsed}
- Win rate: ${stats.winRate}%
- Total resets: ${stats.totalResets}` : 'Not available'}

NUTRITIONAL IMPACT:
- Nutrients lost this relapse: 
  Zinc: ${nutrientsLost.zinc}mg, Protein: ${nutrientsLost.protein}g,
  Calcium: ${nutrientsLost.calcium}mg, Magnesium: ${nutrientsLost.magnesium}mg,
  Vitamin C: ${nutrientsLost.vitamin_c}mg, Calories: ${nutrientsLost.calories} kcal

${recoveryNutrition ? `RECOVERY NEEDS (Next 24 hours):
- Extra Zinc: ${recoveryNutrition.zinc_boost}mg
- Extra Protein: ${recoveryNutrition.protein_boost}g
- Extra Water: ${recoveryNutrition.water_boost}ml
- Extra Calories: ${recoveryNutrition.calories_boost} kcal` : ''}

RECENT HEALTH SYMPTOMS:
${healthLogs && healthLogs.length > 0 ? 
  healthLogs.slice(0, 3).map(log => 
    `- ${new Date(log.date).toLocaleDateString()}: ${log.symptoms.map(s => `${s.name} (${s.severity}/10)`).join(', ')}`
  ).join('\n') : 'No symptoms tracked'}

Provide:
1. Pattern analysis (timing, triggers, health correlations)
2. Neurological explanation of what happened (dopamine, serotonin)
3. SPECIFIC recovery food plan for next 24 hours (Indian foods preferred)
4. Three immediate actions for next 48 hours
5. Health warning signs to watch for
6. One concrete challenge for today

Keep under 400 words, be direct, compassionate, and scientifically accurate.`;
      
    } else {
      // CHECK_IN_ANALYSIS
      const testosteroneInfo = HealthCalculator.estimateTestosteroneImpact(currentStreak);
      
      return `You are a supportive wellness and health coach.

User is checking in:
Current streak: ${currentStreak} days
Urge level: ${currentEvent.urgeLevel}/10
Sleep quality: ${currentEvent.sleepQuality}/10
Stress level: ${currentEvent.stressLevel}/10
Location: ${currentEvent.location}
Social interactions: ${currentEvent.socialInteraction || 'None'}

${currentEvent.symptoms && currentEvent.symptoms.length > 0 ? 
  `Current symptoms: ${currentEvent.symptoms.map(s => `${s.name} (${s.severity}/10)`).join(', ')}` : ''}

HEALTH TRENDS:
${stats ? `Win rate: ${stats.winRate}%, Average streak: ${stats.avgStreakLength} days` : ''}

Testosterone status: ${testosteroneInfo.message}

Provide:
1. Risk assessment (LOW/MEDIUM/HIGH) based on all factors
2. If urge level > 5 OR symptoms worsening, give immediate intervention
3. One specific activity for next hour
4. Brief health encouragement noting improvements

Keep under 200 words, focus on actionable health advice.`;
    }
  }

  extractRiskLevel(text) {
    const upperText = text.toUpperCase();
    if (upperText.includes('HIGH RISK') || upperText.includes('RISK: HIGH')) {
      return 'HIGH';
    } else if (upperText.includes('MEDIUM RISK') || upperText.includes('RISK: MEDIUM')) {
      return 'MEDIUM';
    }
    return 'LOW';
  }
}

export default GeminiProvider;