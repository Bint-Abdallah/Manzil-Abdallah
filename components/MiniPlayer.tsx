import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import React from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAudio } from '../app/_context/AudioContext';
import { Colors } from '../constants/Colors';

const { width } = Dimensions.get('window');

export default function MiniPlayer() {
    const { currentAudio, isPlaying, isLoading, pauseAudio, resumeAudio, position, duration, seekAudio, unloadAudio } = useAudio();

    if (!currentAudio) return null;

    const formatTime = (millis: number) => {
        const minutes = Math.floor(millis / 60000);
        const seconds = ((millis % 60000) / 1000).toFixed(0);
        return `${minutes}:${Number(seconds) < 10 ? '0' : ''}${seconds}`;
    };

    const handleClose = async () => {
        await unloadAudio();
    };

    return (
        <View style={styles.container}>
            <View style={styles.infoRow}>
                <Text style={styles.title} numberOfLines={1}>{currentAudio.title}</Text>
                <TouchableOpacity onPress={isLoading ? undefined : (isPlaying ? pauseAudio : resumeAudio)} style={styles.playButton} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator size="small" color={Colors.primary} style={{ marginHorizontal: 10 }} />
                    ) : (
                        <Ionicons
                            name={isPlaying ? "pause-circle" : "play-circle"}
                            size={40}
                            color={Colors.primary}
                        />
                    )}
                </TouchableOpacity>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                    <Ionicons name="close-circle" size={28} color="#888" />
                </TouchableOpacity>
            </View>

            <View style={styles.progressRow}>
                <Text style={styles.timeText}>{formatTime(position)}</Text>
                <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={duration}
                    value={position}
                    onSlidingComplete={seekAudio}
                    minimumTrackTintColor={Colors.primary}
                    maximumTrackTintColor="#d3d3d3"
                    thumbTintColor={Colors.primary}
                />
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.cardBackground || '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        padding: 10,
        paddingBottom: 20, // For safe area
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: -2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
        paddingHorizontal: 10,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        flex: 1,
        marginRight: 10,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 5,
    },
    slider: {
        flex: 1,
        height: 40,
        marginHorizontal: 10,
    },
    timeText: {
        fontSize: 12,
        color: '#666',
        width: 40,
        textAlign: 'center',
    },
    playButton: {
        marginRight: 5,
    },
    closeButton: {
        padding: 2,
    },
});
