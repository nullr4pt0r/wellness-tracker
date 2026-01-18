import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  ScrollView,
  Modal,
  FlatList
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import DynamicContentService from '../services/DynamicContentService';
import StorageService from '../services/StorageService';
import { useTheme } from '../context/ThemeContext';

export default function ChallengeScreen() {
  const { colors } = useTheme();
  const [currentChallenge, setCurrentChallenge] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');
  
  // History State
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState([]);

  useEffect(() => {
    loadChallenge();
  }, []);

  // Timer Effect
  useEffect(() => {
    if (!currentChallenge || currentChallenge.isCompleted) return;

    const timer = setInterval(() => {
      const now = new Date();
      const deadline = new Date(currentChallenge.expiresAt);
      const diff = deadline - now;

      if (diff <= 0) {
        setTimeLeft('Expired');
        clearInterval(timer);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${hours}h ${minutes}m remaining`);
      }
    }, 60000); // Update every minute

    // Initial set
    const now = new Date();
    const deadline = new Date(currentChallenge.expiresAt);
    const diff = deadline - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    setTimeLeft(`${hours}h ${minutes}m remaining`);

    return () => clearInterval(timer);
  }, [currentChallenge]);

  const loadChallenge = async () => {
    try {
      setLoading(true);
      const challenge = await DynamicContentService.getDailyChallenge();
      setCurrentChallenge(challenge);
    } catch (error) {
      Alert.alert('Error', 'Failed to load challenge');
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    const history = await DynamicContentService.getChallengeHistory();
    setHistoryList(history);
    setShowHistory(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5, // Reduced quality for faster API upload
      base64: true,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0]);
      verifyPhoto(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted === false) {
      alert("Camera permission is required!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0]);
      verifyPhoto(result.assets[0]);
    }
  };

  const verifyPhoto = async (photo) => {
    setVerifying(true);

    try {
      const settings = await StorageService.getAPISettings();

      const securityPrompt = `
      You are a strict verification judge. Analyze this image.
      
      The user was asked to: "${currentChallenge.verification}"
      
      CHECK 1: REALISM (Anti-Cheat)
      - Is this an AI-generated image (DALL-E, Midjourney)? Look for "too perfect" lighting, weird artifacts, or cartoonish styles.
      - Is this a stock photo or screenshot?
      - IF AI/FAKE: Fail immediately.
      
      CHECK 2: CONTENT (Privacy-Safe)
      - Does it show the required object/activity?
      - **IGNORE missing faces.** The user does NOT need to be in the photo. A point-of-view (POV) shot is perfect.
      
      RESPONSE FORMAT (String only):
      - If Real & Relevant: "VERIFIED"
      - If AI/Fake: "FAILED: This looks like an AI-generated or stock image. Please take a real photo."
      - If Irrelevant: "FAILED: [Specific missing object]"
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${settings.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: securityPrompt },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: photo.base64
                  }
                }
              ]
            }]
          }),
        }
      );

      const data = await response.json();
      const result = data.candidates[0].content.parts[0].text;

      if (result.toUpperCase().includes('VERIFIED')) {
        // 1. Mark as complete in storage
        const updatedChallenge = await DynamicContentService.completeDailyChallenge(currentChallenge);
        
        // 2. Save event log
        await StorageService.saveEvent({
          type: 'CHALLENGE_COMPLETED',
          challenge: currentChallenge.title,
          timestamp: new Date().toISOString(),
        });

        // 3. Update local state
        setCurrentChallenge(updatedChallenge);
        setPhoto(null);
        
        Alert.alert('🎉 Champion!', `You completed: ${currentChallenge.title}`);
      } else {
        Alert.alert(
          '❌ Not Verified',
          result.replace('FAILED:', '').trim(),
          [{ text: 'Try Again', onPress: () => setPhoto(null) }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Verification failed. Check connection.');
    } finally {
      setVerifying(false);
    }
  };

  // --- Sub-Components ---

  const CompletedView = () => (
    <View style={[styles.completedCard, { backgroundColor: '#ECFDF5', borderColor: '#10B981' }]}>
      <Ionicons name="checkmark-circle" size={64} color="#10B981" />
      <Text style={styles.completedTitle}>Challenge Completed!</Text>
      <Text style={styles.completedDate}>
        {new Date(currentChallenge.completedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
      </Text>
      <Text style={styles.completedSubtitle}>Come back tomorrow for a new challenge.</Text>
    </View>
  );

  const HistoryItem = ({ item }) => (
    <View style={[styles.historyItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.historyHeader}>
        <Text style={[styles.historyDate, { color: colors.textSecondary }]}>{item.date}</Text>
        <View style={styles.badgeSuccess}>
          <Text style={styles.badgeText}>DONE</Text>
        </View>
      </View>
      <Text style={[styles.historyTitle, { color: colors.text }]}>{item.title}</Text>
      <Text style={[styles.historyDesc, { color: colors.textSecondary }]} numberOfLines={1}>
        {item.description}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading Challenge...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.backgroundSecondary }]}>
      
      {/* Header with History Button */}
      <View style={styles.topBar}>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Daily Challenge</Text>
        <TouchableOpacity onPress={loadHistory} style={styles.historyBtn}>
          <Ionicons name="time-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Main Card */}
      <View style={[styles.challengeCard, { backgroundColor: colors.card }]}>
        
        {/* Card Header */}
        <View style={styles.challengeHeader}>
          <View style={styles.iconRow}>
            <Ionicons name="trophy" size={40} color="#F59E0B" />
            {!currentChallenge?.isCompleted && (
              <View style={styles.timerBadge}>
                <Ionicons name="timer-outline" size={14} color="#B45309" />
                <Text style={styles.timerText}>{timeLeft}</Text>
              </View>
            )}
          </View>
          
          <Text style={[styles.challengeTitle, { color: colors.text }]}>
            {currentChallenge?.title}
          </Text>
          
          {!currentChallenge?.isCompleted && (
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>
                {currentChallenge?.difficulty.toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.challengeBody}>
          <Text style={[styles.challengeDescription, { color: colors.text }]}>
            {currentChallenge?.description}
          </Text>

          <View style={[styles.benefitsCard, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="fitness" size={20} color={colors.primary} />
            <Text style={[styles.benefitsText, { color: colors.primary }]}>
              Focus: {currentChallenge?.benefitsSymptom}
            </Text>
          </View>

          {/* Conditional Rendering based on Status */}
          {currentChallenge?.isCompleted ? (
            <CompletedView />
          ) : (
            <>
              <Text style={[styles.durationText, { color: colors.textSecondary }]}>
                Expected time: {currentChallenge?.expectedDuration}
              </Text>
              
              <Text style={[styles.verifLabel, { color: colors.textSecondary }]}>
                Verification: {currentChallenge?.verification}
              </Text>

              {photo ? (
                <View style={styles.photoPreview}>
                  <Image source={{ uri: photo.uri }} style={styles.photo} />
                  {verifying ? (
                    <View style={styles.verifyingOverlay}>
                      <ActivityIndicator size="large" color="#FFFFFF" />
                      <Text style={styles.verifyingText}>AI Verifying...</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.retryButton} onPress={() => setPhoto(null)}>
                      <Text style={styles.retryButtonText}>Retake Photo</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={styles.photoButtons}>
                  <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                    <Ionicons name="camera" size={24} color="#FFFFFF" />
                    <Text style={styles.photoButtonText}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.photoButton, styles.uploadButton]} onPress={pickImage}>
                    <Ionicons name="images" size={24} color="#FFFFFF" />
                    <Text style={styles.photoButtonText}>Upload</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </View>
      </View>

      {/* History Modal */}
      <Modal
        visible={showHistory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistory(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Challenge History</Text>
            <TouchableOpacity onPress={() => setShowHistory(false)}>
              <Ionicons name="close-circle" size={28} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={historyList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HistoryItem item={item} />}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={{ textAlign: 'center', marginTop: 20, color: colors.textSecondary }}>
                No completed challenges yet.
              </Text>
            }
          />
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  screenTitle: { fontSize: 28, fontWeight: 'bold' },
  historyBtn: { padding: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  challengeCard: { borderRadius: 16, padding: 20, marginBottom: 20 },
  challengeHeader: { alignItems: 'center', marginBottom: 20 },
  iconRow: { flexDirection: 'row', alignItems: 'center', width: '100%', justifyContent: 'center' },
  timerBadge: { 
    position: 'absolute', right: 0, top: 0, 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#FEF3C7', padding: 6, borderRadius: 12, gap: 4 
  },
  timerText: { fontSize: 12, fontWeight: 'bold', color: '#B45309' },
  challengeTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 12, textAlign: 'center' },
  difficultyBadge: { backgroundColor: '#E0E7FF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 8 },
  difficultyText: { fontSize: 12, fontWeight: 'bold', color: '#4338CA' },
  
  challengeBody: { gap: 16 },
  challengeDescription: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  benefitsCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8, gap: 8, justifyContent: 'center' },
  benefitsText: { fontSize: 14, fontWeight: '600' },
  durationText: { fontSize: 14, textAlign: 'center' },
  verifLabel: { fontSize: 12, fontStyle: 'italic', textAlign: 'center', marginTop: -8 },
  
  photoButtons: { flexDirection: 'row', gap: 12, marginTop: 10 },
  photoButton: { flex: 1, backgroundColor: '#6366F1', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, gap: 8 },
  uploadButton: { backgroundColor: '#8B5CF6' },
  photoButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  
  photoPreview: { marginTop: 12 },
  photo: { width: '100%', height: 250, borderRadius: 12 },
  verifyingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  verifyingText: { color: '#FFFFFF', marginTop: 12, fontSize: 16 },
  retryButton: { marginTop: 12, backgroundColor: '#EF4444', padding: 12, borderRadius: 8, alignItems: 'center' },
  retryButtonText: { color: '#FFFFFF', fontWeight: '600' },
  
  // Completed View
  completedCard: { padding: 24, borderRadius: 12, alignItems: 'center', borderWidth: 1, marginTop: 10 },
  completedTitle: { fontSize: 20, fontWeight: 'bold', color: '#059669', marginTop: 12 },
  completedDate: { fontSize: 14, color: '#059669', marginTop: 4 },
  completedSubtitle: { fontSize: 14, color: '#6B7280', marginTop: 8, textAlign: 'center' },
  
  // Modal & History
  modalContainer: { flex: 1, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 20 },
  modalTitle: { fontSize: 24, fontWeight: 'bold' },
  historyItem: { padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  historyDate: { fontSize: 12, fontWeight: '600' },
  badgeSuccess: { backgroundColor: '#D1FAE5', paddingHorizontal: 8, borderRadius: 4 },
  badgeText: { fontSize: 10, color: '#059669', fontWeight: 'bold' },
  historyTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  historyDesc: { fontSize: 14 },
});