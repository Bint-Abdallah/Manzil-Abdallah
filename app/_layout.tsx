import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useFonts } from 'expo-font';
import { Stack } from "expo-router";
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { notificationService } from '../services/NotificationService';
import { ramadanService } from '../services/RamadanService';

let TrackPlayer: any;
let Capability: any = {};
let State: any = {};
let usePlaybackState: any = () => ({ state: 'none' });
let useProgress: any = () => ({ position: 0, duration: 0 });
let PlaybackService: any;

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
  try {
    const TP = require('react-native-track-player');
    TrackPlayer = TP.default;
    Capability = TP.Capability;
    State = TP.State;
    usePlaybackState = TP.usePlaybackState;
    useProgress = TP.useProgress;
    PlaybackService = require('../services/TrackPlayerService').PlaybackService;
  } catch (e) {
    console.warn('TrackPlayer native module failed to load even in non-Expo-Go environment.');
  }
} else {
  console.log('Running in Expo Go: TrackPlayer native module will be skipped.');
}

SplashScreen.preventAutoHideAsync();

// Register the playback service
if (TrackPlayer && PlaybackService) {
  try {
    TrackPlayer.registerPlaybackService(() => PlaybackService);
  } catch (e) {
    console.warn('TrackPlayer registration failed:', e);
  }
}

import { AudioProvider } from './_context/AudioContext';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'NotoNaskhArabic_400Regular': require('../assets/fonts/NotoNaskhArabic-Regular.ttf'),
    'NotoNaskhArabic_700Bold': require('../assets/fonts/NotoNaskhArabic-Bold.ttf'),
    'Amiri_400Regular': require('../assets/fonts/Amiri-Regular.ttf'),
    'Amiri_700Bold': require('../assets/fonts/Amiri-Bold.ttf'),
    'ScheherazadeNew_400Regular': require('../assets/fonts/ScheherazadeNew-Regular.ttf'),
    'ScheherazadeNew_700Bold': require('../assets/fonts/ScheherazadeNew-Bold.ttf'),
    'UthmanicHafs': require('../assets/fonts/UthmanicHafs.ttf'),
    'Lateef_400Regular': require('../assets/fonts/Lateef-Regular.ttf'),
    'Lateef_700Bold': require('../assets/fonts/Lateef-Bold.ttf'),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();

      // Initialize notifications
      const initNotifications = async () => {
        try {
          await notificationService.scheduleAllNotifications();

          // Also update Ramadan missed days if a program exists
          const program = await ramadanService.loadProgram();
          if (program) {
            await ramadanService.updateMissedDays(program);
          }
        } catch (e) {
          console.error('Failed to initialize notifications', e);
        }
      };
      initNotifications();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AudioProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AudioProvider>
    </GestureHandlerRootView>
  );
}
