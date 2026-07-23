import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';

let TrackPlayer: any;
let State: any = { Playing: 'playing', Buffering: 'buffering' };

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
  try {
    const TP = require('react-native-track-player');
    TrackPlayer = TP.default;
    State = TP.State;
  } catch (e) {
    console.warn('TrackPlayer not available:', e);
  }
}

const RECITER_STORAGE_KEY = 'quran_mp3_reciter';
const DEFAULT_RECITER_ID = 1; // Ibrahime Al Akhdar as fallback, but we'll fetch default later

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  moshaf: Moshaf[];
}

export interface Moshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  surah_list: string;
}

export interface SurahMeta {
  id: number;
  name_ar: string;
  name_en: string;
  type: string;
  total_verses: number;
}

export const QuranAudioService = {
  async getReciters(): Promise<Reciter[]> {
    try {
      const response = await fetch('https://www.mp3quran.net/api/v3/reciters?language=fr');
      const data = await response.json();
      return data.reciters || [];
    } catch (e) {
      console.error('Error fetching reciters:', e);
      return [];
    }
  },

  async getSelectedReciter(): Promise<Reciter | null> {
    try {
      const stored = await AsyncStorage.getItem(RECITER_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  async setSelectedReciter(reciter: Reciter): Promise<void> {
    try {
      await AsyncStorage.setItem(RECITER_STORAGE_KEY, JSON.stringify(reciter));
    } catch (e) {
      console.error('Error saving reciter:', e);
    }
  },

  getSurahAudioUrl(serverUrl: string, surahId: number): string {
    const paddedId = String(surahId).padStart(3, '0');
    // serverUrl usually has a trailing slash, e.g. "https://server6.mp3quran.net/akdr/"
    const baseUrl = serverUrl.endsWith('/') ? serverUrl : serverUrl + '/';
    return `${baseUrl}${paddedId}.mp3`;
  },

  getPreferredMoshaf(reciter: Reciter): Moshaf | undefined {
    // Some reciters list a non-standard riwaya first (e.g. Mojawwad, Shu'bah).
    // Prefer the standard "Hafs A'n Assem" recitation when available.
    const hafs = reciter.moshaf.find(m => m.name.toLowerCase().includes('hafs'));
    return hafs || reciter.moshaf[0];
  },

  async playSurah(surah: SurahMeta, reciter: Reciter, allSurahs: SurahMeta[]) {
    if (!TrackPlayer) return;

    try {
      const moshaf = this.getPreferredMoshaf(reciter);
      if (!moshaf) return;

      const serverUrl = moshaf.server;
      
      // Stop and clear current queue
      await TrackPlayer.reset();
      
      // We could add just one surah, or add all starting from the selected one
      // For now, let's just play the selected one. If continuous playback is needed,
      // we can add all remaining surahs to the queue.
      const startIndex = allSurahs.findIndex(s => s.id === surah.id);
      if (startIndex === -1) return;
      
      const tracks = allSurahs.slice(startIndex).map((s) => ({
        id: `surah_${s.id}`,
        url: this.getSurahAudioUrl(serverUrl, s.id),
        title: s.name_en,
        artist: reciter.name,
        artwork: 'https://www.mp3quran.net/api/images/mp3quran-logo.png' // Default artwork
      }));

      await TrackPlayer.add(tracks);
      await TrackPlayer.play();
    } catch (e) {
      console.error('Error playing surah:', e);
    }
  }
};
