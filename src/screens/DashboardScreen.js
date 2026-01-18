import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert
} from 'react-native';
import StorageService from '../services/StorageService';
import { useTheme } from '../context/ThemeContext';

export default function DashboardScreen() {
  const [streak, setStreak] = useState(0);
  const [totalResets, setTotalResets] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [latestInsight, setLatestInsight] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useTheme();


  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentStreak = await StorageService.getCurrentStreak();
      const resets = await StorageService.getTotalResets();
      const best = await StorageService.getBestStreak();
      const events = await StorageService.getAllEvents();

      setStreak(currentStreak);
      setTotalResets(resets);
      setBestStreak(best);

      // Get latest AI insight
      const latestEvent = events.find(e => e.aiInsight);
      if (latestEvent) {
        setLatestInsight(latestEvent.aiInsight);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getMilestone = () => {
    if (streak === 1) return '🎯 Day 1 Complete!';
    if (streak === 3) return '🔥 3 Days - Brain rewiring begins!';
    if (streak === 7) return '⭐ 1 Week - Dopamine recovering!';
    if (streak === 14) return '💪 2 Weeks - Major progress!';
    if (streak === 30) return '🏆 30 Days - Milestone!';
    if (streak === 90) return '🎖️ 90 Days - Complete reboot!';
    return null;
  };

  return (

    <ScrollView
      style={[styles.container, { backgroundColor: colors.backgroundSecondary }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={[styles.streakCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>Current Streak</Text>
        <Text style={[styles.streakNumber, { color: colors.primary }]}>{streak}</Text>
        <Text style={[styles.streakDays, { color: colors.textSecondary }]}>Days Clean</Text>
      </View>

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Main Streak Card */}
        <View style={styles.streakCard}>
          <Text style={styles.streakLabel}>Current Streak</Text>
          <Text style={styles.streakNumber}>{streak}</Text>
          <Text style={styles.streakDays}>Days Clean</Text>
        </View>

        {/* Milestone */}
        {getMilestone() && (
          <View style={styles.milestoneCard}>
            <Text style={styles.milestoneText}>{getMilestone()}</Text>
          </View>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Resets</Text>
            <Text style={[styles.statNumber, { color: '#EF4444' }]}>
              {totalResets}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Best Streak</Text>
            <Text style={[styles.statNumber, { color: '#10B981' }]}>
              {bestStreak}
            </Text>
          </View>
        </View>

        {/* AI Insights */}
        {latestInsight ? (
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>🧠 Latest AI Insights</Text>
            <Text style={styles.insightText}>{latestInsight}</Text>
          </View>
        ) : null}

        {/* Quick Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Quick Tips</Text>
          <Text style={styles.tipText}>• Check in regularly to track patterns</Text>
          <Text style={styles.tipText}>• Log triggers immediately when they occur</Text>
          <Text style={styles.tipText}>• Review AI insights for personalized strategies</Text>
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  streakCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  streakLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  streakNumber: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#6366F1',
    marginVertical: 8,
  },
  streakDays: {
    fontSize: 18,
    color: '#6B7280',
  },
  milestoneCard: {
    backgroundColor: '#10B981',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  milestoneText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  insightCard: {
    backgroundColor: '#EEF2FF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366F1',
    marginBottom: 12,
  },
  insightText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  tipsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 20,
  },
});