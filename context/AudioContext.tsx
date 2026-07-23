import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

// Dynamically import TrackPlayer to avoid crashes in Expo Go
let TrackPlayer: any = null;
let Capability: any = {};
let State: any = {};
let usePlaybackState: any = () => ({ state: null });
let useProgress: any = () => ({ position: 0, duration: 0 });
let isTrackPlayerAvailable = false;

try {
    const tp = require('react-native-track-player');
    TrackPlayer = tp.default;
    Capability = tp.Capability;
    State = tp.State;
    usePlaybackState = tp.usePlaybackState;
    useProgress = tp.useProgress;
    isTrackPlayerAvailable = true;
} catch (e) {
    console.warn('react-native-track-player not available. Audio features disabled.');
}

type AudioContextType = {
    isPlaying: boolean;
    isLoading: boolean;
    loadingAudioId: string | null;
    currentAudio: { id: string; title: string } | null;
    position: number;
    duration: number;
    playAudio: (audio: { id: string; title: string; source: any }) => Promise<void>;
    pauseAudio: () => Promise<void>;
    resumeAudio: () => Promise<void>;
    seekAudio: (position: number) => Promise<void>;
    unloadAudio: () => Promise<void>;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const useAudio = () => {
    const context = useContext(AudioContext);
    if (!context) {
        throw new Error('useAudio must be used within an AudioProvider');
    }
    return context;
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const playbackState = usePlaybackState();
    const progressData = useProgress(500);
    const position = progressData?.position ?? 0;
    const duration = progressData?.duration ?? 0;

    const [isLoading, setIsLoading] = useState(false);
    const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
    const [currentAudio, setCurrentAudio] = useState<{ id: string; title: string } | null>(null);
    const [isPlayerReady, setIsPlayerReady] = useState(false);

    const loadingIdRef = useRef<string | null>(null);
    const isPlaying = isTrackPlayerAvailable ? playbackState.state === State.Playing : false;

    useEffect(() => {
        if (!isTrackPlayerAvailable) return;

        const setupPlayer = async () => {
            try {
                await TrackPlayer.setupPlayer();
                await TrackPlayer.updateOptions({
                    android: {
                        alwaysPauseOnInterruption: true,
                    },
                    stoppingAppPausesPlayback: false,
                    capabilities: [
                        Capability.Play,
                        Capability.Pause,
                        Capability.Stop,
                        Capability.SeekTo,
                        Capability.JumpForward,
                        Capability.JumpBackward,
                    ],
                    compactCapabilities: [
                        Capability.Play,
                        Capability.Pause,
                        Capability.Stop,
                    ],
                    notificationCapabilities: [
                        Capability.Play,
                        Capability.Pause,
                        Capability.Stop,
                        Capability.SeekTo,
                        Capability.JumpForward,
                        Capability.JumpBackward,
                    ],
                });
                setIsPlayerReady(true);
            } catch (e) {
                console.error("Failed to setup TrackPlayer", e);
            }
        };
        setupPlayer();
    }, []);

    const playAudio = async (audio: { id: string; title: string; source: any }) => {
        if (!isTrackPlayerAvailable || !isPlayerReady) return;

        try {
            // Toggle pause/play for the same audio
            if (currentAudio?.id === audio.id) {
                if (isPlaying) {
                    await TrackPlayer.pause();
                } else {
                    await TrackPlayer.play();
                }
                return;
            }

            // Start loading new audio
            const myLoadingId = audio.id;
            loadingIdRef.current = myLoadingId;
            setLoadingAudioId(myLoadingId);
            setIsLoading(true);
            setCurrentAudio({ id: audio.id, title: audio.title });

            await TrackPlayer.reset();

            let url = '';
            if (audio.source && audio.source.uri && typeof audio.source.uri === 'string') {
                url = audio.source.uri;

                // Cache logic remains
                if (url.startsWith('http')) {
                    const cacheDir = (FileSystem.documentDirectory || '') + 'audios/';
                    const dirInfo = await FileSystem.getInfoAsync(cacheDir);
                    if (!dirInfo.exists) {
                        await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
                    }

                    const fileName = `cached_${audio.id.replace(/[^a-z0-9]/gi, '_')}.mp3`;
                    const localUri = cacheDir + fileName;
                    const fileInfo = await FileSystem.getInfoAsync(localUri);

                    if (fileInfo.exists) {
                        url = localUri;
                    } else {
                        // Play remote but start download in background
                        FileSystem.downloadAsync(url, localUri).catch(e => console.error('Cache failed', e));
                    }
                }
            } else if (typeof audio.source === 'number') {
                const asset = Asset.fromModule(audio.source);
                await asset.downloadAsync();
                url = asset.localUri || asset.uri;
            }

            await TrackPlayer.add({
                id: audio.id,
                url: url,
                title: audio.title,
                artist: 'Manzil Abdallah',
                artwork: require('../../assets/images/logoMA.png'),
            });

            await TrackPlayer.play();

            setIsLoading(false);
            setLoadingAudioId(null);

        } catch (error: any) {
            console.error('Error playing audio with TrackPlayer:', error);
            setIsLoading(false);
            setLoadingAudioId(null);
        }
    };

    const pauseAudio = async () => {
        if (!isTrackPlayerAvailable) return;
        await TrackPlayer.pause();
    };

    const resumeAudio = async () => {
        if (!isTrackPlayerAvailable) return;
        await TrackPlayer.play();
    };

    const seekAudio = async (pos: number) => {
        if (!isTrackPlayerAvailable) return;
        await TrackPlayer.seekTo(pos / 1000); // pos is in ms, TrackPlayer uses seconds
    };

    const unloadAudio = async () => {
        loadingIdRef.current = null;
        setLoadingAudioId(null);
        setIsLoading(false);
        setCurrentAudio(null);
        if (isTrackPlayerAvailable) {
            await TrackPlayer.reset();
        }
    };

    return (
        <AudioContext.Provider value={{
            isPlaying,
            isLoading,
            loadingAudioId,
            currentAudio,
            position: position * 1000, // convert back to ms for compatibility
            duration: duration * 1000, // convert back to ms for compatibility
            playAudio,
            pauseAudio,
            resumeAudio,
            seekAudio,
            unloadAudio
        }}>
            {children}
        </AudioContext.Provider>
    );
};
