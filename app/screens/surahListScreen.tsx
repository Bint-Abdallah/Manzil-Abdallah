import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import SurahNumberBadge from '../../components/SurahNumberBadge';
import { Colors } from '../../constants/Colors';
import quran from '../../data/quran_ar_fr.json';
import { Surah } from '../../types/surah';

export default function SurahListScreen() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const router = useRouter();

  useEffect(() => {
    setSurahs(quran as Surah[]);
  }, []);

  const handleOpenSurah = (surahId: number) => {
    try {
      console.log('Opening surah:', surahId);
      router.push({ pathname: '/screens/MushafReaderScreen', params: { surahId } } as any);
    } catch (error: any) {
      console.error('Navigation error:', error);
      Alert.alert('Erreur', 'Impossible d\'ouvrir la sourate. ' + (error?.message || ''));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.secondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Saint Coran</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.headerSubtitle}>Sélectionnez une sourate</Text>
      </View>
      <FlatList
        data={surahs}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleOpenSurah(item.id)}
          >
            <View style={styles.numberBadgeWrapper}>
              <SurahNumberBadge number={item.id} size={40} />
            </View>
            <View style={styles.infoContainer}>
              <View style={styles.titleRow}>
                <Text style={styles.transliteration}>{item.transliteration}</Text>
                <Text style={styles.arabicName}>{item.name}</Text>
              </View>
              <View style={styles.detailsRow}>
                <Text style={styles.detailsText}>{item.type} • {item.total_verses} Versets</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.primary} style={{ opacity: 0.5 }} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    opacity: 0.8,
  },
  listContent: {
    padding: 15,
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  numberBadgeWrapper: {
    marginRight: 15,
  },
  infoContainer: {
    flex: 1,
    marginRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  transliteration: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  arabicName: {
    fontSize: 22,
    color: Colors.primary,
    fontFamily: 'NotoNaskhArabic_700Bold',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsText: {
    fontSize: 12,
    color: 'gray',
    textTransform: 'capitalize',
  },
});
