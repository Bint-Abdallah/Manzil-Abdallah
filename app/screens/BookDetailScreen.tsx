import { Ionicons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MiniPlayer from '../../components/MiniPlayer';
import { Colors } from '../../constants/Colors';
import { tawhidBooks } from '../../data/tawhid';
import { useAudio } from '../_context/AudioContext';

export default function BookDetailScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const bookId = Array.isArray(params.bookId) ? params.bookId[0] : params.bookId;
    const book = tawhidBooks.find(b => b.id === bookId);

    const { playAudio, currentAudio, isPlaying, loadingAudioId } = useAudio();

    // Create unique audio ID combining book and audio IDs
    const getUniqueAudioId = (audioId: number) => `${bookId}-${audioId}`;

    const handlePlayAudio = async (audio: any) => {
        try {
            await playAudio({
                id: getUniqueAudioId(audio.id),
                title: `${book?.title} - ${audio.title}`,
                source: audio.source
            });
        } catch (error) {
            console.error('Error playing audio', error);
            Alert.alert('Erreur', 'Impossible de lire l\'audio. ' + (error as any).message);
        }
    };

    const openPdf = async () => {
        if (!book) return;

        try {
            const asset = Asset.fromModule(book.pdfSource);
            await asset.downloadAsync();

            if (!asset.localUri) {
                Alert.alert('Erreur', 'Impossible de télécharger le fichier PDF.');
                return;
            }


            if (Platform.OS === 'android') {
                try {
                    if (await Sharing.isAvailableAsync()) {
                        await Sharing.shareAsync(asset.localUri, {
                            mimeType: 'application/pdf',
                            dialogTitle: book.title,
                            UTI: 'com.adobe.pdf'
                        });
                    } else {
                        Alert.alert('Erreur', 'Le partage n\'est pas disponible sur cet appareil');
                    }
                } catch (e) {
                    console.error(e);
                    Alert.alert('Erreur', 'Impossible d\'ouvrir le PDF sur Android.');
                }
            } else {
                router.push({
                    pathname: '/screens/PDFReaderScreen',
                    params: { uri: asset.localUri, title: book.title }
                });
            }

        } catch (error) {
            console.error('Error opening PDF', error);
            Alert.alert('Erreur', 'Impossible d\'ouvrir le PDF : ' + (error as any).message);
        }
    };

    if (!book) {
        return (
            <View style={styles.centerContainer}>
                <Text>Livre introuvable</Text>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={{ color: Colors.primary }}>Retour</Text>
                </TouchableOpacity>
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
                    <Text style={styles.headerTitle} numberOfLines={1}>{book.title}</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.bookInfo}>
                    <View style={styles.bookIconLarge}>
                        <Ionicons name="book" size={64} color={Colors.primary} />
                    </View>
                    <Text style={styles.titleLarge}>{book.title}</Text>
                    <Text style={styles.arabicTitleLarge}>{book.arabicTitle}</Text>
                    <Text style={styles.authorLarge}>par {book.author}</Text>
                    <Text style={styles.description}>{book.description}</Text>

                    <TouchableOpacity style={styles.readButton} onPress={openPdf}>
                        <Ionicons name="document-text" size={24} color={Colors.textLight} />
                        <Text style={styles.readButtonText}>Lire le livre (PDF)</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Explications Audio</Text>

                {book.audios.map((audio) => {
                    const uniqueId = getUniqueAudioId(audio.id);
                    const isCurrentAudio = currentAudio?.id === uniqueId;
                    const isThisPlaying = isCurrentAudio && isPlaying;
                    const isThisLoading = loadingAudioId === uniqueId;

                    return (
                        <TouchableOpacity
                            key={audio.id}
                            style={[
                                styles.audioCard,
                                isThisPlaying && styles.audioCardActive
                            ]}
                            onPress={() => handlePlayAudio(audio)}
                        >
                            <View style={styles.playIconContainer}>
                                {isThisLoading ? (
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                ) : (
                                    <Ionicons
                                        name={isThisPlaying ? "pause" : "play"}
                                        size={24}
                                        color={isThisPlaying ? Colors.textLight : Colors.primary}
                                    />
                                )}
                            </View>
                            <View style={styles.audioInfo}>
                                <Text style={[
                                    styles.audioTitle,
                                    isThisPlaying && styles.audioTitleActive
                                ]}>{audio.title}</Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
            <MiniPlayer />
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
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.secondary,
        flex: 1,
        textAlign: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    bookInfo: {
        alignItems: 'center',
        marginBottom: 30,
    },
    bookIconLarge: {
        width: 120,
        height: 120,
        borderRadius: 20,
        backgroundColor: 'rgba(30, 77, 43, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    titleLarge: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 5,
    },
    arabicTitleLarge: {
        fontSize: 22,
        color: Colors.primary,
        fontFamily: 'NotoNaskhArabic_700Bold',
        textAlign: 'center',
        marginBottom: 5,
    },
    authorLarge: {
        fontSize: 16,
        color: 'gray',
        fontStyle: 'italic',
        marginBottom: 15,
    },
    description: {
        fontSize: 14,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 22,
    },
    readButton: {
        flexDirection: 'row',
        backgroundColor: Colors.secondary,
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
    readButtonText: {
        color: Colors.textLight,
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 10,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: 15,
        marginTop: 10,
    },
    audioCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    audioCardActive: {
        backgroundColor: Colors.primary,
    },
    playIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    audioInfo: {
        flex: 1,
    },
    audioTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    audioTitleActive: {
        color: Colors.textLight,
    },
});
