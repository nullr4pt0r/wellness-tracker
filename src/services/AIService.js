import GeminiProvider from '../providers/GeminiProvider';
// import ClaudeProvider from '../providers/ClaudeProvider';
// import GroqProvider from '../providers/GroqProvider';
import StorageService from './StorageService';
import HealthCalculator from './HealthCalculator';

class AIService {
  constructor() {
    this.currentProvider = null;
  }

  async initialize() {
    const { provider, apiKey } = await StorageService.getAPISettings();
    this.switchProvider(provider, apiKey);
  }

  switchProvider(providerName, apiKey) {
    switch (providerName) {
      case 'GEMINI':
        this.currentProvider = new GeminiProvider(apiKey);
        break;
      case 'CLAUDE':
        this.currentProvider = new ClaudeProvider(apiKey);
        break;
      case 'GROQ':
        this.currentProvider = new GroqProvider(apiKey);
        break;
      default:
        this.currentProvider = new GeminiProvider(apiKey);
    }
  }

//   async getAnalysis(event, history, streak) {
//     if (!this.currentProvider) {
//       await this.initialize();
//     }

//     try {
//       const response = await this.currentProvider.getAnalysis({
//         currentEvent: event,
//         history: history.slice(0, 10),
//         currentStreak: streak,
//         requestType: event.type === 'RESET' ? 'RESET_ANALYSIS' : 'CHECKIN_ANALYSIS'
//       });
//       return response;
//     } catch (error) {
//       console.error('AI Service Error:', error);
//       return {
//         success: false,
//         error: error.message || 'Failed to get AI analysis'
//       };
//     }
//   }

async getAnalysis(event, history, streak, userProfile = null, stats = null, healthLogs = []) {
  if (!this.currentProvider) {
    await this.initialize();
  }

  try {
    const response = await this.currentProvider.getAnalysis({
      currentEvent: event,
      history: history.slice(0, 10),
      currentStreak: streak,
      requestType: event.type === 'RESET' ? 'RESET_ANALYSIS' : 'CHECKIN_ANALYSIS',
      userProfile,
      stats,
      healthLogs: healthLogs.slice(0, 5)
    });
    return response;
  } catch (error) {
    console.error('AI Service Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get AI analysis'
    };
  }
}

  isConfigured() {
    return this.currentProvider && this.currentProvider.isConfigured();
  }
}

export default new AIService();