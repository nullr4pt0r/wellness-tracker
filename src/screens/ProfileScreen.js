import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/StorageService';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = useTheme();

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState('male');
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [conditions, setConditions] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [notificationTime, setNotificationTime] = useState({
    morning: new Date(2024, 0, 1, 7, 0),
    afternoon: new Date(2024, 0, 1, 14, 0),
    evening: new Date(2024, 0, 1, 21, 0),
  });
  const [showTimePicker, setShowTimePicker] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const profile = await StorageService.getUserProfile();
    if (profile) {
      setWeight(profile.weight?.toString() || '');
      setHeight(profile.height?.toString() || '');
      setGender(profile.gender || 'male');
      setActivityLevel(profile.activityLevel || 'moderate');
      setConditions(profile.conditions?.join(', ') || '');

      if (profile.birthDate) {
        setBirthDate(new Date(profile.birthDate));
      }

      if (profile.notificationTimes) {
        setNotificationTime(profile.notificationTimes);
      }
    }

    const settings = await StorageService.getAPISettings();
    setApiKey(settings.apiKey || '');
  };

  const calculateAge = (birthDate) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  const saveProfile = async () => {
    if (!weight || !height || !birthDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const age = calculateAge(birthDate);

    if (age < 13 || age > 100) {
      Alert.alert('Error', 'Please enter a valid birth date');
      return;
    }

    const profile = {
      weight: parseFloat(weight),
      height: parseFloat(height),
      birthDate: birthDate.toISOString(),
      age: age,
      gender: gender,
      activityLevel,
      conditions: conditions ? conditions.split(',').map(c => c.trim()) : [],
      notificationTimes: notificationTime,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      updatedAt: new Date().toISOString(),
    };

    await StorageService.saveUserProfile(profile);

    if (apiKey) {
      await StorageService.saveAPISettings('GEMINI', apiKey);
    }

    Alert.alert('Success', `Profile saved! Age: ${age} years`);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
  };

  const onTimeChange = (event, selectedTime, type) => {
    setShowTimePicker(null);
    if (event.type == 'set' && selectedTime) {
      setNotificationTime(prev => ({
        ...prev,
        [type]: selectedTime
      }));
    }
  };

  const formatTime = (dateValue) => {
    if (!dateValue) return 'Set Time';
    try {
      return new Date(dateValue).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return 'Error';
    }
  };

  return (

    <ScrollView style={[styles.container, { backgroundColor: colors.backgroundSecondary }]}>
      <Text style={[styles.title, { color: colors.text }]}>Health Profile</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Help us personalize your wellness journey
      </Text>

      {/* Basic Info */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>

        {/* Birth Date */}
        <Text style={[styles.label, { color: colors.text }]}>Birth Date * (Month and Year matters)</Text>
        <TouchableOpacity
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={{ color: colors.text }}>
            {birthDate.toLocaleDateString()} ({calculateAge(birthDate)} years old)
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={birthDate}
            mode="date"
            display="default"
            onChange={onDateChange}
            maximumDate={new Date()}
            minimumDate={new Date(1920, 0, 1)}
          />
        )}

        {/* Gender */}
        <Text style={[styles.label, { color: colors.text }]}>Gender *</Text>
        <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <Picker
            selectedValue={gender}
            onValueChange={setGender}
            style={{ color: colors.text }}
          >
            <Picker.Item label="Male" value="male" />
            <Picker.Item label="Female" value="female" />
            <Picker.Item label="Other" value="other" />
          </Picker>
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Weight (kg) *</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          value={weight}
          onChangeText={setWeight}
          keyboardType="numeric"
          placeholder="e.g., 70"
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={[styles.label, { color: colors.text }]}>Height (cm) *</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          value={height}
          onChangeText={setHeight}
          keyboardType="numeric"
          placeholder="e.g., 175"
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={[styles.label, { color: colors.text }]}>Activity Level *</Text>
        <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <Picker
            selectedValue={activityLevel}
            onValueChange={setActivityLevel}
            style={{ color: colors.text }}
          >
            <Picker.Item label="Sedentary (little/no exercise)" value="sedentary" />
            <Picker.Item label="Light (1-2 days/week)" value="light" />
            <Picker.Item label="Moderate (3-5 days/week)" value="moderate" />
            <Picker.Item label="Active (6-7 days/week)" value="active" />
            <Picker.Item label="Very Active (athlete)" value="very_active" />
          </Picker>
        </View>
      </View>

      {/* Notification Settings */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Notification Times</Text>
        <Text style={[styles.helpText, { color: colors.textSecondary }]}>
          Using your timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}
        </Text>

        {/* Morning */}
        <View style={styles.timeRow}>
          <Text style={[styles.label, { color: colors.text }]}>Morning Check-in</Text>
          <TouchableOpacity
            style={[styles.timeButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowTimePicker('morning')}
          >
            <Text style={styles.timeButtonText}>
              {formatTime(notificationTime.morning)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Afternoon */}
        <View style={styles.timeRow}>
          <Text style={[styles.label, { color: colors.text }]}>Afternoon Alert</Text>
          <TouchableOpacity
            style={[styles.timeButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowTimePicker('afternoon')}
          >
            <Text style={styles.timeButtonText}>
               {formatTime(notificationTime.afternoon)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Evening */}
        <View style={styles.timeRow}>
          <Text style={[styles.label, { color: colors.text }]}>Evening Reflection</Text>
          <TouchableOpacity
            style={[styles.timeButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowTimePicker('evening')}
          >
            <Text style={styles.timeButtonText}>
               {formatTime(notificationTime.evening)}
            </Text>
          </TouchableOpacity>
        </View>

        {showTimePicker && (
          <DateTimePicker
            // Ensure we pass a Date object to the picker, or fallback to now
            value={notificationTime[showTimePicker] ? new Date(notificationTime[showTimePicker]) : new Date()}
            mode="time"
            display="default"
            onChange={(e, time) => onTimeChange(e, time, showTimePicker)}
          />
        )}
      </View>

      {/* Health Conditions */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Health Conditions (Optional)</Text>
        <Text style={[styles.helpText, { color: colors.textSecondary }]}>
          Comma-separated. e.g., "Anxiety, Acne, Low Energy"
        </Text>
        <TextInput
          style={[styles.input, { height: 80, borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          value={conditions}
          onChangeText={setConditions}
          multiline
          placeholder="None"
          placeholderTextColor={colors.textSecondary}
        />
      </View>

      {/* Appearance */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name={isDark ? 'moon' : 'sunny'} size={24} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: '#D1D5DB', true: colors.primary }}
          />
        </View>
      </View>

      {/* API Settings */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Settings</Text>
        <Text style={[styles.label, { color: colors.text }]}>Gemini API Key *</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="Paste your free Gemini API key"
          placeholderTextColor={colors.textSecondary}
          secureTextEntry
        />
        <Text style={[styles.helpText, { color: colors.textSecondary }]}>
          Get free key at: aistudio.google.com/apikey
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        onPress={saveProfile}
      >
        <Text style={styles.saveButtonText}>Save Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  helpText: {
    fontSize: 12,
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 24,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});