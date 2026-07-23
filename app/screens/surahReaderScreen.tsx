import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import quran from '../../data/quran_ar_fr.json';
import { Surah } from '../../types/surah';

export default function SurahReaderScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  let surah: Surah | undefined;

  if (params.surah) {
    try {
      const surahParam = Array.isArray(params.surah) ? params.surah[0] : params.surah;
      surah = JSON.parse(surahParam);
    } catch (e) {
      console.error("Failed to parse surah param", e);
    }
  }

  if (!surah && params.surahId) {
    const id = parseInt(Array.isArray(params.surahId) ? params.surahId[0] : params.surahId);
    surah = (quran as Surah[]).find(s => s.id === id);
  }

  if (!surah) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Sourate introuvable</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.secondary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{surah.transliteration}</Text>
          <Text style={styles.headerSubtitle}>{surah.name} • {surah.total_verses} Versets</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.bismillahContainer}>
          <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</Text>
        </View>
        {surah.verses.map((verse) => (
          <View key={verse.id} style={styles.verseBlock}>
            <View style={styles.verseHeader}>
              <View style={styles.verseNumberBadge}>
                <Text style={styles.verseNumber}>{verse.id}</Text>
              </View>
            </View>
            <Text style={styles.arabic}>{verse.text}</Text>
            <Text style={styles.translation}>{verse.translation}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: 'gray',
    marginBottom: 20,
  },
  backButton: {
    padding: 10,
    backgroundColor: Colors.primary,
    borderRadius: 5,
  },
  backButtonText: {
    color: Colors.textLight,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 50, // Added padding for status bar
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  headerBackButton: {
    padding: 5,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    opacity: 0.8,
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  bismillahContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  bismillah: {
    fontSize: 32,
    color: Colors.primary,
    fontWeight: 'bold',
    fontFamily: 'NotoNaskhArabic_700Bold',
  },
  verseBlock: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  verseHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  verseNumberBadge: {
    backgroundColor: Colors.secondary,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseNumber: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  arabic: {
    fontSize: 32,
    textAlign: 'right',
    color: Colors.text,
    marginBottom: 15,
    lineHeight: 55,
    fontFamily: 'NotoNaskhArabic_400Regular',
  },
  translation: {
    fontSize: 16,
    color: 'gray',
    lineHeight: 24,
    textAlign: 'left',
  },
});
