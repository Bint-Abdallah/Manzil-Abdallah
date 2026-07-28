import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player';
import SurahNumberBadge from '../../components/SurahNumberBadge';
import { Colors } from '../../constants/Colors';
import surahsData from '../../data/surahs.json';
import { QuranAudioService, Reciter, SurahMeta } from '../../services/QuranAudioService';

export default function QuranMp3PlayerScreen() {
  const router = useRouter();
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const playbackState = usePlaybackState();
  const isPlaying = playbackState?.state === State.Playing;
  // Idem QuranMp3NowPlayingScreen : Loading (chargement initial) compte aussi.
  const isBuffering =
    playbackState?.state === State.Buffering || playbackState?.state === State.Loading;

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);

  useEffect(() => {
    loadData();

    const interval = setInterval(async () => {
      try {
        const trackIndex = await TrackPlayer.getCurrentTrack();
        if (trackIndex !== null && trackIndex !== undefined) {
          const track = await TrackPlayer.getTrack(trackIndex);
          if (track) {
            setCurrentTrackId(track.id);
          }
        }
      } catch (e) {
        // ignore
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const saved = await QuranAudioService.getSelectedReciter();
    if (!saved) {
      router.back();
      return;
    }
    setSelectedReciter(saved);
    setIsLoading(false);
  };

  const handlePlaySurah = async (surah: SurahMeta) => {
    if (!selectedReciter) return;

    if (currentTrackId !== `surah_${surah.id}`) {
      await QuranAudioService.playSurah(surah, selectedReciter, surahsData as SurahMeta[]);
    }

    router.push('/screens/QuranMp3NowPlayingScreen' as any);
  };

  const renderItem = ({ item, index }: { item: SurahMeta; index: number }) => {
    const isCurrent = currentTrackId === `surah_${item.id}`;

    return (
      <Animated.View entering={FadeInUp.delay(20 + index * 10).springify()}>
        <TouchableOpacity
          style={[styles.card, isCurrent && styles.cardActive]}
          onPress={() => handlePlaySurah(item)}
        >
          <View style={styles.numberBadgeWrapper}>
            <SurahNumberBadge number={item.id} size={40} />
          </View>
          <View style={styles.infoContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.transliteration}>{item.name_en}</Text>
              <Text style={styles.arabicName}>{item.name_ar}</Text>
            </View>
            <View style={styles.detailsRow}>
              <Text style={styles.detailsText}>{item.type} • {item.total_verses} Versets</Text>
            </View>
          </View>
          {isCurrent && isBuffering ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Ionicons
              name={isCurrent && isPlaying ? "pause-circle" : "play-circle"}
              size={28}
              color={isCurrent ? Colors.primary : Colors.primary + '80'}
            />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={{ marginTop: 10, color: '#64748B' }}>Chargement des données...</Text>
      </View>
    );
  }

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
          <Text style={styles.headerTitle} numberOfLines={1}>{selectedReciter?.name || 'Coran MP3'}</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.headerSubtitle}>Sélectionnez une sourate à écouter</Text>
      </View>

      <FlatList
        data={surahsData as SurahMeta[]}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.secondary,
    marginHorizontal: 8,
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
  cardActive: {
    backgroundColor: Colors.primary + '10',
    borderWidth: 1,
    borderColor: Colors.primary + '30',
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
