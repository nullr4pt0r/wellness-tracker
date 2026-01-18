import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import Slider from '@react-native-community/slider';
import StorageService from '../services/StorageService';
import AIService from '../services/AIService';

const TRIGGERS = [
  'Social media (Facebook, Reddit, Instagram)',
  'Discussed romantic/sexual topics',
  'Stress/Anxiety',
  'Boredom',
  'Late night browsing',
  'Weekend/Holiday',
  'Poor sleep',
  'Loneliness',
];

export default function ResetScreen({ navigation }) {
  const [urgeLevel, setUrgeLevel] = useState(0);
  const [selectedTriggers, setSelectedTriggers] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleTrigger = (trigger) => {
    if (selectedTriggers.includes(trigger)) {
      setSelectedTriggers(selectedTriggers.filter(t => t !== trigger));
    } else {
      setSelectedTriggers([...selectedTriggers, trigger]);
    }
  };

  const processReset = async () => {
  setLoading(true);

  try {
    const event = {
      type: 'RESET',
      urgeLevel,
      triggers: selectedTriggers,
      notes,
    };

    // Save event
    const savedEvent = await StorageService.saveEvent(event);

    // Get AI analysis with comprehensive health data
    const events = await StorageService.getAllEvents();
    const streak = await StorageService.getCurrentStreak();
    const userProfile = await StorageService.getUserProfile();
    const stats = await StorageService.getStats();
    const healthLogs = await StorageService.getHealthLogs();
    
    const aiResponse = await AIService.getAnalysis(
      savedEvent, 
      events, 
      streak,
      userProfile,
      stats,
      healthLogs
    );

    if (aiResponse.success) {
      savedEvent.aiInsight = aiResponse.insight;
      await StorageService.saveEvent(savedEvent);

      // Show comprehensive recovery plan
      Alert.alert(
        '📊 Reset Complete - Recovery Plan Ready',
        'AI has analyzed your pattern with nutrition and health data. Check Stats tab for detailed recovery plan.',
        [
          {
            text: 'View Recovery Plan',
            onPress: () => navigation.navigate('Stats')
          },
          {
            text: 'View AI Insights',
            onPress: () => navigation.navigate('Dashboard')
          }
        ]
      );
    } else {
      Alert.alert('Reset Saved', 'Data saved locally.');
    }

    // Clear form
    setUrgeLevel(0);
    setSelectedTriggers([]);
    setNotes('');

  } catch (error) {
    Alert.alert('Error', 'Failed to reset: ' + error.message);
  } finally {
    setLoading(false);
  }
};

  const handleReset = async () => {
    Alert.alert(
      'Confirm Reset',
      'This will reset your streak counter. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);

            try {
              const event = {
                type: 'RESET',
                urgeLevel,
                triggers: selectedTriggers,
                notes,
              };

              // Save event
              const savedEvent = await StorageService.saveEvent(event);

              // Get AI analysis
              const events = await StorageService.getAllEvents();
              const streak = await StorageService.getCurrentStreak();
              
              const aiResponse = await AIService.getAnalysis(savedEvent, events, streak);

              if (aiResponse.success) {
                savedEvent.aiInsight = aiResponse.insight;
                await StorageService.saveEvent(savedEvent);

                Alert.alert(
                  'Reset Complete',
                  'AI has analyzed your pattern. Check Dashboard for insights.',
                  [
                    {
                      text: 'View Insights',
                      onPress: () => navigation.navigate('Dashboard')
                    }
                  ]
                );
              } else {
                Alert.alert('Reset Saved', 'Data saved locally.');
              }

              // Clear form
              setUrgeLevel(0);
              setSelectedTriggers([]);
              setNotes('');

            } catch (error) {
              Alert.alert('Error', 'Failed to reset: ' + error.message);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.warningCard}>
        <Text style={styles.warningText}>
          ⚠️ This is data collection, not failure. Each reset helps AI understand your patterns better.
        </Text>
      </View>

      {/* Urge Level */}
      <View style={styles.section}>
        <Text style={styles.label}>Urge Level Before: {urgeLevel}/10</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={10}
          step={1}
          value={urgeLevel}
          onValueChange={setUrgeLevel}
          minimumTrackTintColor="#EF4444"
          maximumTrackTintColor="#E5E7EB"
          thumbTintColor="#EF4444"
        />
      </View>

      {/* Triggers */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What triggered this?</Text>
        {TRIGGERS.map((trigger) => (
          <TouchableOpacity
            key={trigger}
            style={[
              styles.triggerButton,
              selectedTriggers.includes(trigger) && styles.triggerButtonSelected
            ]}
            onPress={() => toggleTrigger(trigger)}
          >
            <Text
              style={[
                styles.triggerButtonText,
                selectedTriggers.includes(trigger) && styles.triggerButtonTextSelected
              ]}
            >
              {trigger}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Notes */}
      <View style={styles.section}>
        <Text style={styles.label}>What happened?</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Be specific about timeline, thoughts, environment..."
          multiline
          numberOfLines={6}
          value={notes}
          onChangeText={setNotes}
        />
      </View>

      {/* Reset Button */}
      <TouchableOpacity
        style={[styles.resetButton, loading && styles.resetButtonDisabled]}
        onPress={handleReset}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.resetButtonText}>Reset Counter & Get AI Analysis</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderContainer: {
    marginBottom: 24,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  inputContainer: {
    marginBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#374151',
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  submitButton: {
    backgroundColor: '#6366F1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    margin: 16,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    margin: 16,
  },
  resetButtonDisabled: {
    opacity: 0.5,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  warningText: {
    color: '#92400E',
    fontSize: 14,
    lineHeight: 20,
  },
  triggerButton: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  triggerButtonSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  triggerButtonText: {
    color: '#6B7280',
    fontSize: 14,
  },
  triggerButtonTextSelected: {
    color: '#6366F1',
    fontWeight: '600',
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  eventCardReset: {
    borderLeftColor: '#EF4444',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  eventDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  eventBody: {
    gap: 8,
  },
  eventTriggers: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '500',
  },
  eventNotes: {
    fontSize: 14,
    color: '#374151',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metricText: {
    fontSize: 14,
    color: '#6B7280',
  },
  eventLocation: {
    fontSize: 14,
    color: '#6B7280',
  },
  eventSocial: {
    fontSize: 14,
    color: '#6B7280',
  },
  insightBox: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  insightLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  listContent: {
    paddingVertical: 16,
  },
});