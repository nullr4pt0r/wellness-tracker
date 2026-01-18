import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Make sure these paths match your project structure
import StorageService from '../services/StorageService';
import DiseaseTracker from '../services/DiseaseTracker';

export default function HealthInsightsTab({ navigation }) {
  const [correlation, setCorrelation] = useState(null);
  const [topSymptoms, setTopSymptoms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHealthData();
  }, []);

  const loadHealthData = async () => {
    try {
      const healthLogs = await StorageService.getHealthLogs();
      const events = await StorageService.getAllEvents();
      
      if (healthLogs.length > 0) {
        const corr = DiseaseTracker.analyzeHealthCorrelation(healthLogs, events);
        const top = DiseaseTracker.getTopCorrelatedSymptoms(corr, 5);
        
        setCorrelation(corr);
        setTopSymptoms(top);
      }
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Analyzing health data...</Text>
      </View>
    );
  }

  // State: No Data Found
  if (!correlation || Object.keys(correlation).length === 0) {
    return (
      <View style={styles.comingSoonCard}>
        <Ionicons name="fitness" size={64} color="#6366F1" />
        <Text style={styles.comingSoonTitle}>No Health Data Yet</Text>
        <Text style={styles.comingSoonText}>
          Go to Health Tracker tab to log your symptoms. After a few entries, you'll see correlations here.
        </Text>
        <TouchableOpacity 
          style={styles.goToTrackerButton}
          // Ensure your navigation stack has a screen named 'Health'
          onPress={() => navigation.navigate('Health')}
        >
          <Text style={styles.goToTrackerButtonText}>Go to Health Tracker</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // State: Data Loaded
  return (
    <View style={styles.container}>
      {/* Top Correlated Symptoms */}
      <View style={styles.healthInsightCard}>
        <Text style={styles.cardTitle}>🔥 Most Affected by Relapses</Text>
        <Text style={styles.cardSubtitle}>
          These symptoms worsen significantly after relapses
        </Text>

        {topSymptoms.map((item, index) => (
          <View key={index} style={styles.correlationItem}>
            <View style={styles.correlationHeader}>
              <Text style={styles.correlationSymptom}>{item.symptom}</Text>
              <View style={styles.impactBadge}>
                <Text style={styles.impactBadgeText}>
                  +{item.impact} severity
                </Text>
              </View>
            </View>
            <View style={styles.correlationDetails}>
              <View style={styles.correlationStat}>
                <Text style={styles.correlationLabel}>On Relapse Days</Text>
                <Text style={[styles.correlationValue, { color: '#EF4444' }]}>
                  {item.onRelapse}/10
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#6B7280" />
              <View style={styles.correlationStat}>
                <Text style={styles.correlationLabel}>On Clean Days</Text>
                <Text style={[styles.correlationValue, { color: '#10B981' }]}>
                  {item.onClean}/10
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* All Symptoms Analysis */}
      <View style={styles.healthInsightCard}>
        <Text style={styles.cardTitle}>📊 Complete Symptom Analysis</Text>
        
        {Object.entries(correlation).map(([symptom, data]) => {
          const isWorsening = data.correlation === 'worsens_with_relapses';
          const isImproving = data.correlation === 'improves_with_abstinence';
          
          return (
            <View key={symptom} style={styles.symptomAnalysisItem}>
              <View style={styles.symptomAnalysisHeader}>
                <Text style={styles.symptomAnalysisName}>{symptom}</Text>
                {isWorsening && (
                  <Ionicons name="trending-up" size={20} color="#EF4444" />
                )}
                {isImproving && (
                  <Ionicons name="trending-down" size={20} color="#10B981" />
                )}
              </View>
              
              <View style={styles.symptomAnalysisStats}>
                <Text style={styles.symptomAnalysisStat}>
                  Relapse days: {data.averageSeverityOnRelapseDays}/10
                </Text>
                <Text style={styles.symptomAnalysisStat}>
                  Clean days: {data.averageSeverityOnCleanDays}/10
                </Text>
                {/* <Text style={styles.symptomAnalysisStat}>
                  Sample: {data.sampleSize.relapseDays + data.sampleSize.cleanDays} logs
                </Text>
                */}
              </View>

              <Text style={[
                styles.correlationBadge,
                isWorsening && styles.correlationBadgeRed,
                isImproving && styles.correlationBadgeGreen
              ]}>
                {isWorsening ? '⚠️ Worsens with relapses' : 
                 isImproving ? '✅ Improves with abstinence' : 
                 '➖ No clear correlation'}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Health Improvement Plan */}
      <View style={styles.healthInsightCard}>
        <Text style={styles.cardTitle}>💊 Personalized Health Plan</Text>
        <Text style={styles.cardSubtitle}>
          Based on your top symptoms
        </Text>

        {topSymptoms.slice(0, 3).map((item) => {
          const plan = DiseaseTracker.getHealthImprovementPlan([
            { name: item.symptom, severity: parseFloat(item.onRelapse) }
          ])[0];

          if (!plan) return null;

          return (
            <View key={item.symptom} style={styles.improvementPlanCard}>
              <Text style={styles.improvementSymptom}>{item.symptom}</Text>
              
              {plan.plan.immediate && (
                <>
                  <Text style={styles.improvementCategory}>⚡ Immediate Actions:</Text>
                  {plan.plan.immediate.map((action, idx) => (
                    <Text key={idx} style={styles.improvementItem}>• {action}</Text>
                  ))}
                </>
              )}

              {plan.plan.daily && (
                <>
                  <Text style={styles.improvementCategory}>📅 Daily Habits:</Text>
                  {plan.plan.daily.map((action, idx) => (
                    <Text key={idx} style={styles.improvementItem}>• {action}</Text>
                  ))}
                </>
              )}

              {plan.plan.supplements && (
                <>
                  <Text style={styles.improvementCategory}>💊 Supplements:</Text>
                  {plan.plan.supplements.map((supp, idx) => (
                    <Text key={idx} style={styles.improvementItem}>• {supp}</Text>
                  ))}
                </>
              )}

              {plan.plan.foods && (
                <>
                  <Text style={styles.improvementCategory}>🥗 Foods:</Text>
                  <Text style={styles.improvementItem}>
                    {plan.plan.foods.join(', ')}
                  </Text>
                </>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // We don't want flex: 1 here because it's inside a ScrollView in the parent
    width: '100%',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  comingSoonCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
    marginBottom: 16,
  },
  goToTrackerButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  goToTrackerButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  healthInsightCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
  },
  correlationItem: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  correlationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  correlationSymptom: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  impactBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  impactBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
  correlationDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  correlationStat: {
    alignItems: 'center',
  },
  correlationLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  correlationValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  symptomAnalysisItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingVertical: 12,
  },
  symptomAnalysisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  symptomAnalysisName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  symptomAnalysisStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  symptomAnalysisStat: {
    fontSize: 12,
    color: '#6B7280',
  },
  correlationBadge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  correlationBadgeRed: {
    backgroundColor: '#FEE2E2',
    color: '#EF4444',
  },
  correlationBadgeGreen: {
    backgroundColor: '#DCFCE7',
    color: '#10B981',
  },
  improvementPlanCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  improvementSymptom: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  improvementCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
    marginTop: 12,
    marginBottom: 6,
  },
  improvementItem: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 4,
    lineHeight: 20,
  },
});