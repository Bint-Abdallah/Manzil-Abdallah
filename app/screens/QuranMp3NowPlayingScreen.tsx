import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import TrackPlayer, { State, usePlaybackState, useProgress } from 'react-native-track-player';
import { Colors } from '../../constants/Colors';
import { curatedReciters } from '../../data/curatedReciters';
import surahsData from '../../data/surahs.json';
import { QuranAudioService, Reciter, SurahMeta } from '../../services/QuranAudioService';

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
};

export default function QuranMp3NowPlayingScreen() {
  const router = useRouter();
  const [reciter, setReciter] = useState<Reciter | null>(null);
  const [surah, setSurah] = useState<SurahMeta | null>(null);

  const playbackState = usePlaybackState();
  const isPlaying = playbackState?.state === State.Playing;
  // State.Loading = chargement initial de la piste, State.Buffering = remise en
  // tampon en cours de lecture. Les deux doivent afficher l'indicateur d'attente.
  const isBuffering =
    playbackState?.state === State.Buffering || playbackState?.state === State.Loading;
  const progress = useProgress(500);

  useEffect(() => {
    loadData();

    const interval = setInterval(loadCurrentSurah, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const saved = await QuranAudioService.getSelectedReciter();
    setReciter(saved);
    await loadCurrentSurah();
  };

  const loadCurrentSurah = async () => {
    try {
      const trackIndex = await TrackPlayer.getCurrentTrack();
      if (trackIndex === null || trackIndex === undefined) return;
      const track = await TrackPlayer.getTrack(trackIndex);
      if (!track) return;
      const surahId = parseInt(String(track.id).replace('surah_', ''), 10);
      const found = (surahsData as SurahMeta[]).find((s) => s.id === surahId);
      if (found) setSurah(found);
    } catch (e) {
      // ignore
    }
  };

  const reciterImage = reciter ? curatedReciters.find((r) => r.id === reciter.id)?.image : null;

  const togglePlay = async () => {
    // Pendant Loading/Buffering la lecture est deja demandee : le bouton doit
    // mettre en pause, sinon un appui relance play() et l'utilisateur ne peut
    // plus arreter une sourate qui met du temps a charger.
    if (isPlaying || isBuffering) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  };

  const skipNext = async () => {
    try {
      await TrackPlayer.skipToNext();
    } catch (e) {
      // no next track
    }
  };

  const skipPrevious = async () => {
    try {
      await TrackPlayer.skipToPrevious();
    } catch (e) {
      // no previous track
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={26} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lecture en cours</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.reciterRow}>
          {reciterImage && <Image source={reciterImage} style={styles.reciterAvatar} />}
          <Text style={styles.reciterName}>{reciter?.name}</Text>
        </View>

        <View style={styles.artworkShadow}>
          {reciterImage ? (
            <Image source={reciterImage} style={styles.artwork} />
          ) : (
            <View style={[styles.artwork, styles.artworkFallback]}>
              <Ionicons name="musical-notes" size={64} color={Colors.secondary} />
            </View>
          )}
        </View>

        <Text style={styles.surahTitle}>
          {surah ? `${surah.id}. ${surah.name_en}` : '—'}
        </Text>
        <Text style={styles.surahArabic}>{surah?.name_ar}</Text>

        <View style={styles.progressSection}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={progress.duration || 1}
            value={progress.position}
            onSlidingComplete={(value) => TrackPlayer.seekTo(value)}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor="#E0E0E0"
            thumbTintColor={Colors.secondary}
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(progress.position)}</Text>
            <Text style={styles.timeText}>{formatTime(progress.duration)}</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity onPress={skipPrevious} style={styles.sideButton}>
            <Ionicons name="play-skip-back" size={28} color={Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlay} style={styles.playButton} activeOpacity={0.85}>
            <Ionicons
              name={isBuffering ? 'hourglass' : isPlaying ? 'pause' : 'play'}
              size={32}
              color="#FFFFFF"
              style={!isPlaying ? { marginLeft: 3 } : undefined}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={skipNext} style={styles.sideButton}>
            <Ionicons name="play-skip-forward" size={28} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 10,
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  reciterAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
  },
  reciterName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  artworkShadow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 30,
  },
  artwork: {
    width: 260,
    height: 260,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: Colors.secondary,
  },
  artworkFallback: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  surahArabic: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 32,
    color: Colors.primary,
    marginBottom: 30,
    textAlign: 'center',
  },
  progressSection: {
    width: '100%',
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 36,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: -4,
  },
  timeText: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 36,
    marginTop: 10,
  },
  sideButton: {
    padding: 10,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
});
