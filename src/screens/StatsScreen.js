import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/StorageService';
import DiseaseTracker from '../services/DiseaseTracker';
import { ActivityIndicator } from 'react-native';
import HealthInsightsTab from '../components/HealthInsights';
import HealthCalculator from '../services/HealthCalculator';

const { width } = Dimensions.get('window');

export default function StatsScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview'); // overview, nutrition, health

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const statsData = await StorageService.getStats();
      const profile = await StorageService.getUserProfile();
      setStats(statsData);
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (!stats) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading statistics...</Text>
      </View>
    );
  }

  const healthScore = HealthCalculator.calculateHealthImpactScore({
    totalResets: stats.totalResets,
    currentStreak: stats.currentStreak,
    totalDaysTracked: stats.totalDaysTracked,
  });

  const testosteroneInfo = HealthCalculator.estimateTestosteroneImpact(stats.currentStreak);

  const renderOverviewTab = () => (
    <>
      {/* Health Score Card */}
      <View style={styles.healthScoreCard}>
        <Text style={styles.healthScoreLabel}>Overall Health Score</Text>
        <View style={styles.healthScoreCircle}>
          <Text style={styles.healthScoreNumber}>{healthScore}</Text>
          <Text style={styles.healthScoreOutOf}>/100</Text>
        </View>
        <Text style={[
          styles.healthScoreStatus,
          { color: healthScore >= 70 ? '#10B981' : healthScore >= 40 ? '#F59E0B' : '#EF4444' }
        ]}>
          {healthScore >= 70 ? 'Excellent' : healthScore >= 40 ? 'Good' : 'Needs Improvement'}
        </Text>
      </View>

      {/* Win/Loss Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#ECFDF5' }]}>
          <Ionicons name="trophy" size={32} color="#10B981" />
          <Text style={styles.statNumber}>{stats.daysWon}</Text>
          <Text style={styles.statLabel}>Days Won</Text>
          <Text style={styles.statPercentage}>{stats.winRate}%</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FEE2E2' }]}>
          <Ionicons name="close-circle" size={32} color="#EF4444" />
          <Text style={styles.statNumber}>{stats.daysRelapsed}</Text>
          <Text style={styles.statLabel}>Days Relapsed</Text>
          <Text style={styles.statPercentage}>
            {(100 - parseFloat(stats.winRate)).toFixed(1)}%
          </Text>
        </View>
      </View>

      {/* Tracking Duration */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#6366F1" />
          <Text style={styles.infoText}>
            Tracking for {stats.totalDaysTracked} days
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="trending-up" size={20} color="#10B981" />
          <Text style={styles.infoText}>
            Average streak: {stats.avgStreakLength} days
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="checkmark-done" size={20} color="#6366F1" />
          <Text style={styles.infoText}>
            Total check-ins: {stats.totalCheckIns}
          </Text>
        </View>
      </View>

      {/* Testosterone Status */}
      <View style={styles.testosteroneCard}>
        <Text style={styles.cardTitle}>💪 Testosterone Status</Text>
        <Text style={styles.testosteroneStatus}>{testosteroneInfo.message}</Text>
        <View style={styles.testosteroneBar}>
          <View
            style={[
              styles.testosteroneFill,
              { width: `${Math.min(testosteroneInfo.percentageIncrease * 2, 100)}%` }
            ]}
          />
        </View>
        <Text style={styles.testosteroneNote}>
          {testosteroneInfo.status === 'peak'
            ? '✨ You\'re at peak performance levels!'
            : `🔄 ${testosteroneInfo.status === 'recovering' ? 'Recovery in progress' : 'Levels rising'}`
          }
        </Text>
      </View>
    </>
  );

  const renderNutritionTab = () => {
    const totalNutrients = stats.totalNutrientsLost;
    const dailyNeeds = userProfile
      ? HealthCalculator.calculateDailyNeeds(
        userProfile.weight,
        userProfile.height,
        userProfile.age,
        userProfile.activityLevel
      )
      : null;

    return (
      <>
        {/* Total Nutrients Lost */}
        <View style={styles.nutrientsCard}>
          <Text style={styles.cardTitle}>🧪 Total Nutrients Lost ({stats.totalResets} relapses)</Text>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Zinc</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.zinc} mg</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.zinc / 1.3)} eggs</Text>
          </View>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Protein</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.protein} g</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.protein / 25)} chicken breasts</Text>
          </View>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Calcium</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.calcium} mg</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.calcium / 300)} glasses milk</Text>
          </View>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Magnesium</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.magnesium} mg</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.magnesium / 30)} servings spinach</Text>
          </View>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Vitamin C</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.vitamin_c} mg</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.vitamin_c / 70)} oranges</Text>
          </View>

          <View style={styles.nutrientRow}>
            <Text style={styles.nutrientName}>Calories</Text>
            <Text style={styles.nutrientValue}>{totalNutrients.calories} kcal</Text>
            <Text style={styles.nutrientEquiv}>≈ {Math.ceil(totalNutrients.calories / 50)} bananas</Text>
          </View>
        </View>

        {/* Daily Nutritional Needs */}
        {dailyNeeds && (
          <View style={styles.dailyNeedsCard}>
            <Text style={styles.cardTitle}>📊 Your Daily Nutritional Needs</Text>
            <Text style={styles.profileInfo}>
              Based on: {userProfile.weight}kg, {userProfile.height}cm, {userProfile.age}yo, {userProfile.activityLevel} activity
            </Text>

            <View style={styles.needsGrid}>
              <View style={styles.needItem}>
                <Text style={styles.needValue}>{dailyNeeds.calories}</Text>
                <Text style={styles.needLabel}>Calories/day</Text>
              </View>
              <View style={styles.needItem}>
                <Text style={styles.needValue}>{dailyNeeds.protein}g</Text>
                <Text style={styles.needLabel}>Protein</Text>
              </View>
              <View style={styles.needItem}>
                <Text style={styles.needValue}>{dailyNeeds.zinc}mg</Text>
                <Text style={styles.needLabel}>Zinc</Text>
              </View>
              <View style={styles.needItem}>
                <Text style={styles.needValue}>{dailyNeeds.water}ml</Text>
                <Text style={styles.needLabel}>Water</Text>
              </View>
            </View>
          </View>
        )}

        {/* Recovery Meal Plan */}
        <View style={styles.mealPlanCard}>
          <Text style={styles.cardTitle}>🍽️ Post-Relapse Recovery Foods</Text>
          <Text style={styles.mealPlanSubtitle}>Eat these to recover nutrients:</Text>

          <Text style={styles.mealCategory}>Immediate (Within 1 hour):</Text>
          <Text style={styles.mealItem}>• 💧 2 glasses water + electrolytes</Text>
          <Text style={styles.mealItem}>• 🍌 1-2 bananas</Text>
          <Text style={styles.mealItem}>• 🥤 Coconut water</Text>

          <Text style={styles.mealCategory}>Next 24 hours:</Text>
          <Text style={styles.mealItem}>• 🥚 3 boiled eggs (Zinc + Protein)</Text>
          <Text style={styles.mealItem}>• 🥩 100g chicken/fish (Protein + Selenium)</Text>
          <Text style={styles.mealItem}>• 🥛 2 glasses milk (Calcium + Protein)</Text>
          <Text style={styles.mealItem}>• 🥜 Handful pumpkin seeds (Zinc)</Text>
          <Text style={styles.mealItem}>• 🍊 2 oranges (Vitamin C)</Text>
          <Text style={styles.mealItem}>• 🥗 Spinach dal (Iron + Magnesium)</Text>

          <Text style={styles.mealCategory}>Avoid:</Text>
          <Text style={styles.avoidItem}>❌ Junk food, excessive caffeine, alcohol</Text>
        </View>
      </>
    );
  };

  // const renderHealthTab = () => (
  //   <>
  //     <View style={styles.comingSoonCard}>
  //       <Ionicons name="fitness" size={64} color="#6366F1" />
  //       <Text style={styles.comingSoonTitle}>Health Tracking Coming Soon!</Text>
  //       <Text style={styles.comingSoonText}>
  //         Track symptoms, correlate with relapses, and get personalized health insights.
  //       </Text>
  //     </View>
  //   </>
  // );

  //   const renderHealthTab = () => {
  //   const [correlation, setCorrelation] = useState(null);
  //   const [topSymptoms, setTopSymptoms] = useState([]);
  //   const [loading, setLoading] = useState(true);

  //   useEffect(() => {
  //     if (selectedTab === 'health') {
  //       loadHealthData();
  //     }
  //   }, [selectedTab]);

  //   const loadHealthData = async () => {
  //     try {
  //       const healthLogs = await StorageService.getHealthLogs();
  //       const events = await StorageService.getAllEvents();

  //       if (healthLogs.length > 0) {
  //         const corr = DiseaseTracker.analyzeHealthCorrelation(healthLogs, events);
  //         const top = DiseaseTracker.getTopCorrelatedSymptoms(corr, 5);

  //         setCorrelation(corr);
  //         setTopSymptoms(top);
  //       }
  //     } catch (error) {
  //       console.error('Error loading health data:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   if (loading) {
  //     return (
  //       <View style={styles.loadingContainer}>
  //         <ActivityIndicator size="large" color="#6366F1" />
  //         <Text style={styles.loadingText}>Analyzing health data...</Text>
  //       </View>
  //     );
  //   }

  //   if (!correlation || Object.keys(correlation).length === 0) {
  //     return (
  //       <View style={styles.comingSoonCard}>
  //         <Ionicons name="fitness" size={64} color="#6366F1" />
  //         <Text style={styles.comingSoonTitle}>No Health Data Yet</Text>
  //         <Text style={styles.comingSoonText}>
  //           Go to Health Tracker tab to log your symptoms. After a few entries, you'll see correlations here.
  //         </Text>
  //         <TouchableOpacity 
  //           style={styles.goToTrackerButton}
  //           onPress={() => navigation.navigate('Health')}
  //         >
  //           <Text style={styles.goToTrackerButtonText}>Go to Health Tracker</Text>
  //         </TouchableOpacity>
  //       </View>
  //     );
  //   }

  //   return (
  //     <ScrollView>
  //       {/* Top Correlated Symptoms */}
  //       <View style={styles.healthInsightCard}>
  //         <Text style={styles.cardTitle}>🔥 Most Affected by Relapses</Text>
  //         <Text style={styles.cardSubtitle}>
  //           These symptoms worsen significantly after relapses
  //         </Text>

  //         {topSymptoms.map((item, index) => (
  //           <View key={index} style={styles.correlationItem}>
  //             <View style={styles.correlationHeader}>
  //               <Text style={styles.correlationSymptom}>{item.symptom}</Text>
  //               <View style={styles.impactBadge}>
  //                 <Text style={styles.impactBadgeText}>
  //                   +{item.impact} severity
  //                 </Text>
  //               </View>
  //             </View>
  //             <View style={styles.correlationDetails}>
  //               <View style={styles.correlationStat}>
  //                 <Text style={styles.correlationLabel}>On Relapse Days</Text>
  //                 <Text style={[styles.correlationValue, { color: '#EF4444' }]}>
  //                   {item.onRelapse}/10
  //                 </Text>
  //               </View>
  //               <Ionicons name="arrow-forward" size={20} color="#6B7280" />
  //               <View style={styles.correlationStat}>
  //                 <Text style={styles.correlationLabel}>On Clean Days</Text>
  //                 <Text style={[styles.correlationValue, { color: '#10B981' }]}>
  //                   {item.onClean}/10
  //                 </Text>
  //               </View>
  //             </View>
  //           </View>
  //         ))}
  //       </View>

  //       {/* All Symptoms Analysis */}
  //       <View style={styles.healthInsightCard}>
  //         <Text style={styles.cardTitle}>📊 Complete Symptom Analysis</Text>

  //         {Object.entries(correlation).map(([symptom, data]) => {
  //           const isWorsening = data.correlation === 'worsens_with_relapses';
  //           const isImproving = data.correlation === 'improves_with_abstinence';

  //           return (
  //             <View key={symptom} style={styles.symptomAnalysisItem}>
  //               <View style={styles.symptomAnalysisHeader}>
  //                 <Text style={styles.symptomAnalysisName}>{symptom}</Text>
  //                 {isWorsening && (
  //                   <Ionicons name="trending-up" size={20} color="#EF4444" />
  //                 )}
  //                 {isImproving && (
  //                   <Ionicons name="trending-down" size={20} color="#10B981" />
  //                 )}
  //               </View>

  //               <View style={styles.symptomAnalysisStats}>
  //                 <Text style={styles.symptomAnalysisStat}>
  //                   Relapse days: {data.averageSeverityOnRelapseDays}/10
  //                 </Text>
  //                 <Text style={styles.symptomAnalysisStat}>
  //                   Clean days: {data.averageSeverityOnCleanDays}/10
  //                 </Text>
  //                 <Text style={styles.symptomAnalysisStat}>
  //                   Sample: {data.sampleSize.relapseDays + data.sampleSize.cleanDays} logs
  //                 </Text>
  //               </View>

  //               <Text style={[
  //                 styles.correlationBadge,
  //                 isWorsening && styles.correlationBadgeRed,
  //                 isImproving && styles.correlationBadgeGreen
  //               ]}>
  //                 {isWorsening ? '⚠️ Worsens with relapses' : 
  //                  isImproving ? '✅ Improves with abstinence' : 
  //                  '➖ No clear correlation'}
  //               </Text>
  //             </View>
  //           );
  //         })}
  //       </View>

  //       {/* Health Improvement Plan */}
  //       <View style={styles.healthInsightCard}>
  //         <Text style={styles.cardTitle}>💊 Personalized Health Plan</Text>
  //         <Text style={styles.cardSubtitle}>
  //           Based on your top symptoms
  //         </Text>

  //         {topSymptoms.slice(0, 3).map((item) => {
  //           const plan = DiseaseTracker.getHealthImprovementPlan([
  //             { name: item.symptom, severity: parseFloat(item.onRelapse) }
  //           ])[0];

  //           if (!plan) return null;

  //           return (
  //             <View key={item.symptom} style={styles.improvementPlanCard}>
  //               <Text style={styles.improvementSymptom}>{item.symptom}</Text>

  //               {plan.plan.immediate && (
  //                 <>
  //                   <Text style={styles.improvementCategory}>⚡ Immediate Actions:</Text>
  //                   {plan.plan.immediate.map((action, idx) => (
  //                     <Text key={idx} style={styles.improvementItem}>• {action}</Text>
  //                   ))}
  //                 </>
  //               )}

  //               {plan.plan.daily && (
  //                 <>
  //                   <Text style={styles.improvementCategory}>📅 Daily Habits:</Text>
  //                   {plan.plan.daily.map((action, idx) => (
  //                     <Text key={idx} style={styles.improvementItem}>• {action}</Text>
  //                   ))}
  //                 </>
  //               )}

  //               {plan.plan.supplements && (
  //                 <>
  //                   <Text style={styles.improvementCategory}>💊 Supplements:</Text>
  //                   {plan.plan.supplements.map((supp, idx) => (
  //                     <Text key={idx} style={styles.improvementItem}>• {supp}</Text>
  //                   ))}
  //                 </>
  //               )}

  //               {plan.plan.foods && (
  //                 <>
  //                   <Text style={styles.improvementCategory}>🥗 Foods:</Text>
  //                   <Text style={styles.improvementItem}>
  //                     {plan.plan.foods.join(', ')}
  //                   </Text>
  //                 </>
  //               )}
  //             </View>
  //           );
  //         })}
  //       </View>
  //     </ScrollView>
  //   );
  // };

  return (
    <View style={styles.container}>
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'overview' && styles.tabActive]}
          onPress={() => setSelectedTab('overview')}
        >
          <Text style={[styles.tabText, selectedTab === 'overview' && styles.tabTextActive]}>
            Overview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'nutrition' && styles.tabActive]}
          onPress={() => setSelectedTab('nutrition')}
        >
          <Text style={[styles.tabText, selectedTab === 'nutrition' && styles.tabTextActive]}>
            Nutrition
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, selectedTab === 'health' && styles.tabActive]}
          onPress={() => setSelectedTab('health')}
        >
          <Text style={[styles.tabText, selectedTab === 'health' && styles.tabTextActive]}>
            Health
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'nutrition' && renderNutritionTab()}
        {selectedTab === 'health' && (
          <HealthInsightsTab navigation={navigation} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  scrollView: {
    flex: 1,
  },
  healthScoreCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  healthScoreLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  healthScoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    borderColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  healthScoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#6366F1',
  },
  healthScoreOutOf: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  healthScoreStatus: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  statPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366F1',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
  },
  testosteroneCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  testosteroneStatus: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '600',
    marginBottom: 12,
  },
  testosteroneBar: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  testosteroneFill: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  testosteroneNote: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  nutrientsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  nutrientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    flex: 1,
  },
  nutrientValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#EF4444',
    flex: 1,
    textAlign: 'center',
  },
  nutrientEquiv: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
    textAlign: 'right',
  },
  dailyNeedsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  profileInfo: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
  },
  needsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  needItem: {
    width: (width - 64) / 2,
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  needValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6366F1',
  },
  needLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  mealPlanCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  mealPlanSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  mealCategory: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 8,
  },
  mealItem: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
    lineHeight: 20,
  },
  avoidItem: {
    fontSize: 14,
    color: '#EF4444',
    marginBottom: 6,
  },
  comingSoonCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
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
});

// Add these styles to the existing styles object in StatsScreen.js:

const additionalStyles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  goToTrackerButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  goToTrackerButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  healthInsightCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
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

// Merge with existing styles
Object.assign(styles, additionalStyles);