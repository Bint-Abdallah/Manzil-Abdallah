import { Asset } from 'expo-asset';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import {
    documentDirectory,
    downloadAsync,
    getInfoAsync,
    makeDirectoryAsync
} from 'expo-file-system/legacy';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

let TrackPlayer: any;
let Capability: any = {};
let State: any = { None: 'none', Playing: 'playing', Paused: 'paused', Stopped: 'stopped', Buffering: 'buffering', Ready: 'ready' };
let usePlaybackState: any = () => ({ state: 'none' });
let useProgress: any = () => ({ position: 0, duration: 0 });

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
    try {
        const TP = require('react-native-track-player');
        TrackPlayer = TP.default;
        Capability = TP.Capability;
        State = TP.State;
        usePlaybackState = TP.usePlaybackState;
        useProgress = TP.useProgress;
    } catch (e) {
        console.warn('TrackPlayer not available even in non-Expo-Go environment');
    }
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
    const { position, duration } = useProgress(500);

    const [isLoading, setIsLoading] = useState(false);
    const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
    const [currentAudio, setCurrentAudio] = useState<{ id: string; title: string } | null>(null);
    const [isPlayerReady, setIsPlayerReady] = useState(false);

    const loadingIdRef = useRef<string | null>(null);
    const isPlaying = playbackState?.state === State.Playing;

    const isBuffering = playbackState?.state === State.Buffering ||
        playbackState?.state === 'loading' ||
        playbackState?.state === 'buffering';
    const computedIsLoading = isLoading || isBuffering;
    const computedLoadingAudioId = isLoading ? loadingAudioId : (isBuffering ? (currentAudio?.id ?? null) : null);

    useEffect(() => {
        const setupPlayer = async () => {
            if (!TrackPlayer) return;
            try {
                await TrackPlayer.setupPlayer();
                await TrackPlayer.updateOptions({
                    capabilities: [
                        Capability.Play,
                        Capability.Pause,
                        Capability.Stop,
                        Capability.SeekTo,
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
        if (!TrackPlayer || !isPlayerReady) {
            console.warn('Audio is disabled in Expo Go. Use a development build.');
            return;
        }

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
                    const cacheDir = (documentDirectory || '') + 'audios/';
                    const dirInfo = await getInfoAsync(cacheDir);
                    if (!dirInfo.exists) {
                        await makeDirectoryAsync(cacheDir, { intermediates: true });
                    }

                    const fileName = `cached_${audio.id.replace(/[^a-z0-9]/gi, '_')}.mp3`;
                    const localUri = cacheDir + fileName;
                    const fileInfo = await getInfoAsync(localUri);

                    if (fileInfo.exists) {
                        url = localUri;
                    } else {
                        // Play remote but start download in background
                        downloadAsync(url, localUri).catch(e => console.error('Cache failed', e));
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
        if (TrackPlayer) await TrackPlayer.pause();
    };

    const resumeAudio = async () => {
        if (TrackPlayer) await TrackPlayer.play();
    };

    const seekAudio = async (pos: number) => {
        if (TrackPlayer) await TrackPlayer.seekTo(pos / 1000); // pos is in ms, TrackPlayer uses seconds
    };

    const unloadAudio = async () => {
        loadingIdRef.current = null;
        setLoadingAudioId(null);
        setIsLoading(false);
        setCurrentAudio(null);
        if (TrackPlayer) await TrackPlayer.reset();
    };

    return (
        <AudioContext.Provider value={{
            isPlaying,
            isLoading: computedIsLoading,
            loadingAudioId: computedLoadingAudioId,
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
