import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import quranArFrData from '../../data/quran_ar_fr.json';
import quranTextData from '../../data/quran_uthmani_tashkeel.json';
import { useAudio } from '../_context/AudioContext';

const { width } = Dimensions.get('window');

interface Reciter {
    id: string;
    name: string;
    subName: string;
    image: any;
}

const RECITERS: Reciter[] = [
    { id: 'ar.alafasy', name: 'Mishary Alafasy', subName: 'Murattal', image: require('../../assets/mishary.png') },
    { id: 'ar.husary', name: 'Al-Hussary', subName: 'Murattal', image: require('../../assets/Shaykh_Mahmud_Khalil_al-Husary.webp') },
    { id: 'ar.abdurrahmaansudais', name: 'As-Sudais', subName: 'Murattal', image: require('../../assets/sudais.png') },
    { id: 'ar.saoodshuraym', name: 'Ash-Shuraym', subName: 'Murattal', image: require('../../assets/saoud-shuraim.png') },
    { id: 'yasser_dossari', name: 'Yasser Al-Dosari', subName: 'Murattal', image: require('../../assets/yasser.jpeg') },
    { id: 'ar.mahermuaiqly', name: 'Maher Al Mueaqly', subName: 'Murattal', image: require('../../assets/maher-al-mueaqly.png') },
    { id: 'ar.minshawi', name: 'Al-Minshawi', subName: 'Murattal', image: require('../../assets/minshawi.jpg') },
    { id: 'ar.abdulbasitmurattal', name: 'AbdulBaset', subName: 'Murattal', image: require('../../assets/abdulbaset.jpg') },
    { id: 'ar.abdulsamad', name: 'AbdulBaset', subName: 'Mujawwad', image: require('../../assets/abdulbaset.jpg') },
    { id: 'ar.ghamadi', name: 'Saad Al-Ghamdi', subName: 'Murattal', image: require('../../assets/saad-al-ghamdi.jpeg') },
    { id: 'matrood', name: 'Abdullah Al-Matrood', subName: 'Murattal', image: require('../../assets/matrood.jpg') },
    { id: 'ali_jaber', name: 'Ali Jaber', subName: 'Murattal', image: require('../../assets/jaber.jpg') },
    { id: 'ar.hudhaify', name: 'Ali Al-Huthaify', subName: 'Murattal', image: require('../../assets/huthaify.jpg') },
];

const surahNames: { [key: number]: string } = {
    1: 'الفاتحة', 2: 'البقرة', 3: 'آل عمران', 4: 'النساء', 5: 'المائدة',
    6: 'الأنعام', 7: 'الأعراف', 8: 'الأنفال', 9: 'التوبة', 10: 'يونس',
    11: 'هود', 12: 'يوسف', 13: 'الرعد', 14: 'إبراهيم', 15: 'الحجر',
    16: 'النحل', 17: 'الإسراء', 18: 'الكهف', 19: 'مريم', 20: 'طه',
    21: 'الأنبياء', 22: 'الحج', 23: 'المؤمنون', 24: 'النور', 25: 'الفرقان',
    26: 'الشعراء', 27: 'النمل', 28: 'القصص', 29: 'العنكبوت', 30: 'الروم',
    31: 'لقمان', 32: 'السجدة', 33: 'الأحزاب', 34: 'سبأ', 35: 'فاطر',
    36: 'يس', 37: 'الصافات', 38: 'ص', 39: 'الزمر', 40: 'غافر',
    41: 'فصلت', 42: 'الشورى', 43: 'الزخرف', 44: 'الدخان', 45: 'الجاثية',
    46: 'الأحقاف', 47: 'محمد', 48: 'الفتح', 49: 'الحجرات', 50: 'ق',
    51: 'الذاريات', 52: 'الطور', 53: 'النجم', 54: 'القمر', 55: 'الرحمن',
    56: 'الواقعة', 57: 'الحديد', 58: 'المجادلة', 59: 'الحشر', 60: 'الممتحنة',
    61: 'الصف', 62: 'الجمعة', 63: 'المنافقون', 64: 'التغابن', 65: 'الطلاق',
    66: 'التحريم', 67: 'الملك', 68: 'القلم', 69: 'الحاقة', 70: 'المعارج',
    71: 'نوح', 72: 'الجن', 73: 'المزمل', 74: 'المدثر', 75: 'القيامة',
    76: 'الإنسان', 77: 'المرسلات', 78: 'النبأ', 79: 'النازعات', 80: 'عبس',
    81: 'التكوير', 82: 'الإنفطار', 83: 'المطففين', 84: 'الإنشقاق', 85: 'البروج',
    86: 'الطارق', 87: 'الأعلى', 88: 'الغاشية', 89: 'الفجر', 90: 'البلد',
    91: 'الشمس', 92: 'الليل', 93: 'الضحى', 94: 'الشرح', 95: 'التين',
    96: 'العلق', 97: 'القدر', 98: 'البينة', 99: 'الزلزلة', 100: 'العاديات',
    101: 'القارعة', 102: 'التكاثر', 103: 'العصر', 104: 'الهمزة', 105: 'الفيل',
    106: 'قريش', 107: 'الماعون', 108: 'الكوثر', 109: 'الكافرون', 110: 'النصر',
    111: 'المسد', 112: 'الإخلاص', 113: 'الفلق', 114: 'الناس'
};

const surahVerseCounts: { [key: number]: number } = {
    1: 7, 2: 286, 3: 200, 4: 176, 5: 120, 6: 165, 7: 206, 8: 75, 9: 129, 10: 109,
    11: 123, 12: 111, 13: 43, 14: 52, 15: 99, 16: 128, 17: 111, 18: 110, 19: 98, 20: 135,
    21: 112, 22: 78, 23: 118, 24: 64, 25: 77, 26: 227, 27: 93, 28: 88, 29: 69, 30: 60,
    31: 34, 32: 30, 33: 73, 34: 54, 35: 45, 36: 83, 37: 182, 38: 88, 39: 75, 40: 85,
    41: 54, 42: 53, 43: 89, 44: 59, 45: 37, 46: 35, 47: 38, 48: 29, 49: 18, 50: 45,
    51: 60, 52: 49, 53: 62, 54: 55, 55: 78, 56: 96, 57: 29, 58: 22, 59: 24, 60: 13,
    61: 14, 62: 11, 63: 11, 64: 18, 65: 12, 66: 12, 67: 30, 68: 52, 69: 52, 70: 44,
    71: 28, 72: 28, 73: 20, 74: 56, 75: 40, 76: 31, 77: 50, 78: 40, 79: 46, 80: 42,
    81: 29, 82: 19, 83: 36, 84: 25, 85: 22, 86: 17, 87: 19, 88: 26, 89: 30, 90: 20,
    91: 15, 92: 21, 93: 11, 94: 8, 95: 8, 96: 19, 97: 5, 98: 8, 99: 8, 100: 11,
    101: 11, 102: 8, 103: 3, 104: 9, 105: 5, 106: 4, 107: 7, 108: 3, 109: 6, 110: 3,
    111: 5, 112: 4, 113: 5, 114: 6
};

const toArabicNumeral = (num: number): string => {
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    return num.toString().split('').map(d => arabicDigits[parseInt(d)]).join('');
};

export default function VerseDetailScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const surahId = parseInt(params.surahId as string);
    const verseId = parseInt(params.verseId as string);

    const {
        playAudio: contextPlayAudio,
        pauseAudio,
        resumeAudio,
        unloadAudio,
        isPlaying: contextIsPlaying,
        currentAudio,
        isLoading: contextIsLoading
    } = useAudio();

    const [selectedReciter, setSelectedReciter] = useState<Reciter>(RECITERS[0]);
    const [showReciterModal, setShowReciterModal] = useState(false);
    const selectedReciterRef = useRef<Reciter>(RECITERS[0]);

    const verseKey = `${surahId}:${verseId}`;
    const isPlaying = contextIsPlaying && currentAudio?.id === verseKey;
    const isLoadingAudio = contextIsLoading && currentAudio?.id === verseKey;

    useEffect(() => {
        const loadSelectedReciter = async () => {
            try {
                const storedId = await AsyncStorage.getItem('SELECTED_RECITER_ID');
                if (storedId) {
                    const reciter = RECITERS.find(r => r.id === storedId);
                    if (reciter) {
                        setSelectedReciter(reciter);
                        selectedReciterRef.current = reciter;
                    }
                }
            } catch (e) {
                console.error('Failed to load selected reciter', e);
            }
        };
        loadSelectedReciter();
    }, []);

    useEffect(() => {
        selectedReciterRef.current = selectedReciter;
    }, [selectedReciter]);

    const getAbsoluteVerseId = (sId: number, vId: number): number => {
        let total = 0;
        for (let i = 1; i < sId; i++) {
            total += surahVerseCounts[i] || 0;
        }
        return total + vId;
    };

    const handlePlayAudio = async () => {
        try {
            const reciterId = selectedReciterRef.current.id;

            let audioUrl = '';
            const s = surahId.toString().padStart(3, '0');
            const v = verseId.toString().padStart(3, '0');
            
            if (reciterId === 'yasser_dossari') {
                audioUrl = `https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/${s}${v}.mp3`;
            } else if (reciterId === 'matrood') {
                audioUrl = `https://everyayah.com/data/Abdullah_Matroud_128kbps/${s}${v}.mp3`;
            } else if (reciterId === 'ali_jaber') {
                audioUrl = `https://everyayah.com/data/Ali_Jaber_64kbps/${s}${v}.mp3`;
            } else {
                audioUrl = `https://cdn.alquran.cloud/media/audio/ayah/${reciterId}/${getAbsoluteVerseId(surahId, verseId)}`;
            }

            await contextPlayAudio({
                id: verseKey,
                title: `Sourate ${surahNames[surahId]} - Verset ${verseId} (${selectedReciterRef.current.name})`,
                source: { uri: audioUrl }
            });

        } catch (error) {
            console.error('Error playing verse audio:', error);
        }
    };

    const toggleAudio = async () => {
        if (currentAudio?.id === verseKey) {
            if (contextIsPlaying) {
                await pauseAudio();
            } else {
                await resumeAudio();
            }
        } else {
            await handlePlayAudio();
        }
    };

    const stopAudio = async () => {
        await unloadAudio();
    };

    // Data fetching
    const arabicVerse = (quranTextData as any).quran.find((v: any) => v.chapter === surahId && v.verse === verseId)?.text;
    const translation = (quranArFrData as any).find((s: any) => s.id === surahId)?.verses.find((v: any) => v.id === verseId)?.translation;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E4D2B" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Sourate {surahNames[surahId]}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <View style={styles.verseHeader}>
                        <View style={styles.verseBadge}>
                            <Text style={styles.verseBadgeText}>{surahId}:{verseId}</Text>
                        </View>
                        <TouchableOpacity onPress={toggleAudio} style={styles.playBtnCircle}>
                            {isLoadingAudio ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Ionicons name={isPlaying ? "pause" : "play"} size={24} color="#ffffff" />
                            )}
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.arabicText}>{arabicVerse}</Text>
                    <View style={styles.divider} />
                    <Text style={styles.translationText}>{translation}</Text>

                    <TouchableOpacity
                        style={styles.reciterSelector}
                        onPress={() => setShowReciterModal(true)}
                    >
                        <Ionicons name="musical-notes" size={20} color="#8b6914" />
                        <Text style={styles.reciterLabel}>Récitateur : </Text>
                        <Text style={styles.reciterValue}>{selectedReciter.name}</Text>
                        <Ionicons name="chevron-down" size={20} color="#8b6914" style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Reciter Modal */}
            <Modal
                visible={showReciterModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowReciterModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.reciterModalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Choisir un récitateur</Text>
                            <TouchableOpacity onPress={() => setShowReciterModal(false)}>
                                <Ionicons name="close" size={24} color="#1c1c1c" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {RECITERS.map((reciter) => (
                                <TouchableOpacity
                                    key={reciter.id}
                                    style={[styles.reciterItem, selectedReciter.id === reciter.id && styles.selectedReciterItem]}
                                    onPress={async () => {
                                        setSelectedReciter(reciter);
                                        selectedReciterRef.current = reciter;
                                        setShowReciterModal(false);
                                        try {
                                            await AsyncStorage.setItem('SELECTED_RECITER_ID', reciter.id);
                                        } catch (e) {
                                            console.error('Failed to save selected reciter', e);
                                        }
                                        if (isPlaying || currentAudio) stopAudio();
                                    }}
                                >
                                    <View style={styles.reciterItemContent}>
                                        <Image source={reciter.image} style={styles.reciterAvatar} />
                                        <View style={styles.reciterInfoText}>
                                            <Text style={[styles.reciterName, selectedReciter.id === reciter.id && styles.selectedReciterText]}>{reciter.name}</Text>
                                            <Text style={styles.reciterSubName}>{reciter.subName}</Text>
                                        </View>
                                    </View>
                                    {selectedReciter.id === reciter.id && (
                                        <Ionicons name="checkmark-circle" size={24} color="#1E4D2B" />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fdfbf7',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 15,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0e6d6',
    },
    backBtn: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: 'Amiri_700Bold',
        color: '#1E4D2B',
    },
    content: {
        padding: 20,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#f0e6d6',
    },
    verseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    verseBadge: {
        backgroundColor: '#fcf6e0',
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#d4b896',
    },
    verseBadgeText: {
        color: '#8b6914',
        fontWeight: 'bold',
        fontSize: 14,
    },
    playBtnCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#1E4D2B',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#1E4D2B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 4,
    },
    arabicText: {
        fontFamily: 'NotoNaskhArabic_400Regular',
        fontSize: 32,
        textAlign: 'right',
        lineHeight: 60,
        color: '#1c1c1c',
        marginBottom: 20,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0e6d6',
        marginVertical: 20,
    },
    translationText: {
        fontFamily: 'Amiri_400Regular',
        fontSize: 18,
        color: '#4a4a4a',
        lineHeight: 28,
        marginBottom: 30,
    },
    reciterSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fdfbf7',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#d4b896',
    },
    reciterLabel: {
        fontSize: 14,
        color: '#888',
        marginLeft: 10,
    },
    reciterValue: {
        fontSize: 14,
        color: '#8b6914',
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    reciterModalContainer: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '70%',
        paddingBottom: 30,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1c1c1c',
    },
    reciterItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f9f9f9',
    },
    reciterItemContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    reciterAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#f0e6d6',
    },
    reciterInfoText: {
        justifyContent: 'center',
    },
    selectedReciterItem: {
        backgroundColor: '#f6fdf9',
    },
    reciterName: {
        fontSize: 16,
        color: '#1c1c1c',
        fontWeight: '500',
    },
    selectedReciterText: {
        color: '#1E4D2B',
    },
    reciterSubName: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
});
