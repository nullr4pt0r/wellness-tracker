import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/StorageService';

export default function HistoryScreen() {
  const [events, setEvents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const allEvents = await StorageService.getAllEvents();
      setEvents(allEvents);
    } catch (error) {
      Alert.alert('Error', 'Failed to load history');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const renderEvent = ({ item }) => {
    const isReset = item.type === 'RESET';
    const date = new Date(item.timestamp);

    return (
      <View style={[styles.eventCard, isReset && styles.eventCardReset]}>
        <View style={styles.eventHeader}>
          <View style={styles.eventTitleRow}>
            <Ionicons
              name={isReset ? 'refresh-circle' : 'checkmark-circle'}
              size={24}
              color={isReset ? '#EF4444' : '#6366F1'}
            />
            <Text style={styles.eventTitle}>
              {isReset ? 'Reset' : 'Check-In'}
            </Text>
          </View>
          <Text style={styles.eventDate}>
            {date.toLocaleString('en-IN', { 
              timeZone: 'Asia/Kolkata',
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>

        <View style={styles.eventBody}>
          {isReset ? (
            <>
              {item.triggers && item.triggers.length > 0 && (
                <Text style={styles.eventTriggers}>
                  Triggers: {item.triggers.join(', ')}
                </Text>
              )}
              {item.notes && (
                <Text style={styles.eventNotes}>{item.notes}</Text>
              )}
            </>
          ) : (
            <>
              <View style={styles.metricsRow}>
                <Text style={styles.metricText}>
                  Urge: {item.urgeLevel}/10
                </Text>
                <Text style={styles.metricText}>
                  Sleep: {item.sleepQuality}/10
                </Text>
                <Text style={styles.metricText}>
                  Stress: {item.stressLevel}/10
                </Text>
              </View>
              <Text style={styles.eventLocation}>📍 {item.location}</Text>
              {item.socialInteraction && (
                <Text style={styles.eventSocial}>
                  💬 {item.socialInteraction}
                </Text>
              )}
            </>
          )}

          {item.aiInsight && (
            <View style={styles.insightBox}>
              <Text style={styles.insightLabel}>🧠 AI Insight:</Text>
              <Text style={styles.insightText} numberOfLines={3}>
                {item.aiInsight}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {events.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>No history yet</Text>
          <Text style={styles.emptySubtext}>Start tracking your wellness journey</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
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