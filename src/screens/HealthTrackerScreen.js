import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import StorageService from '../services/StorageService';
import DiseaseTracker from '../services/DiseaseTracker';

export default function HealthTrackerScreen() {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentLogs, setRecentLogs] = useState([]);
  const [selectedTab, setSelectedTab] = useState('log'); // log, history, insights

  useEffect(() => {
    loadRecentLogs();
  }, []);

  const loadRecentLogs = async () => {
    const logs = await StorageService.getHealthLogs();
    setRecentLogs(logs.slice(0, 7)); // Last 7 logs
  };

  const allSymptoms = DiseaseTracker.getAllSymptoms();
  const filteredSymptoms = allSymptoms.filter(s => 
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addSymptom = (symptomName) => {
    if (!selectedSymptoms.find(s => s.name === symptomName)) {
      setSelectedSymptoms([...selectedSymptoms, { name: symptomName, severity: 5 }]);
    }
    setModalVisible(false);
    setSearchQuery('');
  };

  const removeSymptom = (symptomName) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s.name !== symptomName));
  };

  const updateSeverity = (symptomName, severity) => {
    setSelectedSymptoms(
      selectedSymptoms.map(s => 
        s.name === symptomName ? { ...s, severity } : s
      )
    );
  };

  const saveHealthLog = async () => {
    if (selectedSymptoms.length === 0) {
      Alert.alert('No Symptoms', 'Please add at least one symptom to track.');
      return;
    }

    try {
      await StorageService.saveHealthLog({
        symptoms: selectedSymptoms
      });

      Alert.alert('✅ Saved', 'Health log saved successfully!');
      setSelectedSymptoms([]);
      loadRecentLogs();
    } catch (error) {
      Alert.alert('Error', 'Failed to save health log');
    }
  };

  const renderLogTab = () => (
    <>
      {/* Add Symptom Button */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add-circle" size={24} color="#6366F1" />
        <Text style={styles.addButtonText}>Add Symptom</Text>
      </TouchableOpacity>

      {/* Current Symptoms */}
      {selectedSymptoms.length > 0 ? (
        <View style={styles.symptomsContainer}>
          {selectedSymptoms.map((symptom) => (
            <View key={symptom.name} style={styles.symptomCard}>
              <View style={styles.symptomHeader}>
                <Text style={styles.symptomName}>{symptom.name}</Text>
                <TouchableOpacity onPress={() => removeSymptom(symptom.name)}>
                  <Ionicons name="close-circle" size={24} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.severityContainer}>
                <Text style={styles.severityLabel}>
                  Severity: {symptom.severity}/10
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={10}
                  step={1}
                  value={symptom.severity}
                  onValueChange={(value) => updateSeverity(symptom.name, value)}
                  minimumTrackTintColor="#EF4444"
                  maximumTrackTintColor="#E5E7EB"
                  thumbTintColor="#EF4444"
                />
                <View style={styles.severityLabels}>
                  <Text style={styles.severityLabelText}>None</Text>
                  <Text style={styles.severityLabelText}>Severe</Text>
                </View>
              </View>
            </View>
          ))}

          <TouchableOpacity style={styles.saveButton} onPress={saveHealthLog}>
            <Text style={styles.saveButtonText}>Save Today's Health Log</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="medical" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>No symptoms added yet</Text>
          <Text style={styles.emptySubtext}>Tap "Add Symptom" to start tracking</Text>
        </View>
      )}
    </>
  );

  const renderHistoryTab = () => (
    <View>
      {recentLogs.length > 0 ? (
        recentLogs.map((log) => (
          <View key={log.id} style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <Ionicons name="calendar" size={20} color="#6366F1" />
              <Text style={styles.historyDate}>
                {new Date(log.date).toLocaleDateString('en-IN', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                })}
              </Text>
            </View>
            <View style={styles.historySymptoms}>
              {log.symptoms?.map((symptom, idx) => (
                <View key={idx} style={styles.historySymptomRow}>
                  <Text style={styles.historySymptomName}>{symptom.name}</Text>
                  <View style={styles.severityBadge}>
                    <Text style={styles.severityBadgeText}>{symptom.severity}/10</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="time" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>No history yet</Text>
        </View>
      )}
    </View>
  );

  const renderInsightsTab = () => (
    <View style={styles.comingSoonCard}>
      <Ionicons name="analytics" size={64} color="#6366F1" />
      <Text style={styles.comingSoonTitle}>Insights Coming Soon!</Text>
      <Text style={styles.comingSoonText}>
        View symptom trends, correlations with relapses, and personalized health recommendations.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'log' && styles.tabActive]}
          onPress={() => setSelectedTab('log')}
        >
          <Text style={[styles.tabText, selectedTab === 'log' && styles.tabTextActive]}>
            Log Symptoms
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'history' && styles.tabActive]}
          onPress={() => setSelectedTab('history')}
        >
          <Text style={[styles.tabText, selectedTab === 'history' && styles.tabTextActive]}>
            History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'insights' && styles.tabActive]}
          onPress={() => setSelectedTab('insights')}
        >
          <Text style={[styles.tabText, selectedTab === 'insights' && styles.tabTextActive]}>
            Insights
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {selectedTab === 'log' && renderLogTab()}
        {selectedTab === 'history' && renderHistoryTab()}
        {selectedTab === 'insights' && renderInsightsTab()}
      </ScrollView>

      {/* Add Symptom Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Symptom</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search symptoms..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <ScrollView style={styles.symptomList}>
              {filteredSymptoms.map((symptom) => (
                <TouchableOpacity
                  key={symptom}
                  style={styles.symptomOption}
                  onPress={() => addSymptom(symptom)}
                >
                  <Text style={styles.symptomOptionText}>{symptom}</Text>
                  <Ionicons name="add-circle-outline" size={24} color="#6366F1" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 4,
    margin: 16,
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#6366F1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#6366F1',
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 8,
  },
  symptomsContainer: {
    gap: 12,
  },
  symptomCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  symptomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  symptomName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  severityContainer: {
    marginTop: 8,
  },
  severityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  severityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityLabelText: {
    fontSize: 12,
    color: '#6B7280',
  },
  saveButton: {
    backgroundColor: '#6366F1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    marginTop: 64,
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
  historyCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  historySymptoms: {
    gap: 8,
  },
  historySymptomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historySymptomName: {
    fontSize: 14,
    color: '#374151',
  },
  severityBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
  comingSoonCard: {
    backgroundColor: '#FFFFFF',
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
  },
  comingSoonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  searchInput: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
  },
  symptomList: {
    maxHeight: 400,
  },
  symptomOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  symptomOptionText: {
    fontSize: 16,
    color: '#374151',
  },
});