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
import { Picker } from '@react-native-picker/picker';
import Slider from '@react-native-community/slider';
import StorageService from '../services/StorageService';
import AIService from '../services/AIService';

export default function CheckInScreen({ navigation }) {
  const [urgeLevel, setUrgeLevel] = useState(0);
  const [sleepQuality, setSleepQuality] = useState(0);
  const [stressLevel, setStressLevel] = useState(0);
  const [socialInteraction, setSocialInteraction] = useState('');
  const [location, setLocation] = useState('Home');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const event = {
        type: 'CHECK_IN',
        urgeLevel,
        sleepQuality,
        stressLevel,
        socialInteraction,
        location,
      };

      // Save event
      const savedEvent = await StorageService.saveEvent(event);

      // Get AI analysis
      const events = await StorageService.getAllEvents();
      const streak = await StorageService.getCurrentStreak();
      
      const aiResponse = await AIService.getAnalysis(savedEvent, events, streak);

      if (aiResponse.success) {
        // Update event with AI insight
        savedEvent.aiInsight = aiResponse.insight;
        await StorageService.saveEvent(savedEvent);

        // Show success with AI insight
        Alert.alert(
          '✅ Check-In Submitted',
          aiResponse.insight.substring(0, 200) + '...',
          [
            {
              text: 'View Full Insight',
              onPress: () => navigation.navigate('Dashboard')
            },
            { text: 'OK' }
          ]
        );
      } else {
        Alert.alert('✅ Check-In Saved', 'Data saved locally. AI analysis unavailable.');
      }

      // Reset form
      setUrgeLevel(0);
      setSleepQuality(0);
      setStressLevel(0);
      setSocialInteraction('');
      setLocation('Home');

    } catch (error) {
      Alert.alert('Error', 'Failed to submit check-in: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How are you feeling?</Text>

        {/* Urge Level */}
        <View style={styles.sliderContainer}>
          <Text style={styles.label}>Current Urge Level: {urgeLevel}/10</Text>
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
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>None</Text>
            <Text style={styles.sliderLabel}>Strong</Text>
          </View>
        </View>

        {/* Sleep Quality */}
        <View style={styles.sliderContainer}>
          <Text style={styles.label}>Sleep Quality: {sleepQuality}/10</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={sleepQuality}
            onValueChange={setSleepQuality}
            minimumTrackTintColor="#6366F1"
            maximumTrackTintColor="#E5E7EB"
            thumbTintColor="#6366F1"
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>Poor</Text>
            <Text style={styles.sliderLabel}>Excellent</Text>
          </View>
        </View>

        {/* Stress Level */}
        <View style={styles.sliderContainer}>
          <Text style={styles.label}>Stress Level: {stressLevel}/10</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={stressLevel}
            onValueChange={setStressLevel}
            minimumTrackTintColor="#F59E0B"
            maximumTrackTintColor="#E5E7EB"
            thumbTintColor="#F59E0B"
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>Calm</Text>
            <Text style={styles.sliderLabel}>High</Text>
          </View>
        </View>

        {/* Social Interaction */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Social Interactions Today</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Any discussions about relationships, dating, etc?"
            multiline
            numberOfLines={4}
            value={socialInteraction}
            onChangeText={setSocialInteraction}
          />
        </View>

        {/* Location */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Current Location/Context</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={location}
              onValueChange={setLocation}
              style={styles.picker}
            >
              <Picker.Item label="Home" value="Home" />
              <Picker.Item label="Work/Office" value="Work" />
              <Picker.Item label="Outside" value="Outside" />
              <Picker.Item label="Alone" value="Alone" />
              <Picker.Item label="With friends/family" value="Social" />
            </Picker>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Check-In</Text>
          )}
        </TouchableOpacity>
      </View>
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