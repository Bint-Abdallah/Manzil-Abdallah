import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    InteractionManager,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { MushafTheme, MushafThemeColors } from '../../constants/Colors';
import quranArFrData from '../../data/quran_ar_fr.json';
import quranPages from '../../data/quran_pages.json';
import quranTextData from '../../data/quran_uthmani_tashkeel.json';
import { useAudio } from '../_context/AudioContext';
let Event: any = {};
let useTrackPlayerEvents: any = () => { };

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
    try {
        const TP = require('react-native-track-player');
        Event = TP.Event;
        useTrackPlayerEvents = TP.useTrackPlayerEvents;
    } catch (e) {
        // TrackPlayer not available
    }
}
// TrackPlayer not imported directly here to avoid crash in Expo Go

// Type definitions
interface PageData {
    page: number;
    content: {
        surah: number;
        start: number;
        end: number;
    }[];
}

interface QuranText {
    chapter: number;
    verse: number;
    text: string;
}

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

interface FontOption {
    key: 'NotoNaskhArabic' | 'Lateef' | 'ScheherazadeNew' | 'UthmanicHafs';
    label: string;
    regular: string;
    bold: string;
}

const FONT_OPTIONS: FontOption[] = [
    { key: 'NotoNaskhArabic', label: 'Naskh', regular: 'NotoNaskhArabic_400Regular', bold: 'NotoNaskhArabic_700Bold' },
    { key: 'Lateef', label: 'Lateef', regular: 'Lateef_400Regular', bold: 'Lateef_700Bold' },
    { key: 'ScheherazadeNew', label: 'Scheherazade', regular: 'ScheherazadeNew_400Regular', bold: 'ScheherazadeNew_700Bold' },
    { key: 'UthmanicHafs', label: 'Hafs (Mushaf)', regular: 'UthmanicHafs', bold: 'UthmanicHafs' },
];

interface ThemeOption {
    key: 'light' | 'sepia' | 'dark';
    label: string;
    swatch: string;
}

const THEME_OPTIONS: ThemeOption[] = [
    { key: 'light', label: 'Clair', swatch: MushafTheme.light.paper },
    { key: 'sepia', label: 'Sépia', swatch: MushafTheme.sepia.paper },
    { key: 'dark', label: 'Sombre', swatch: MushafTheme.dark.paper },
];

const FONT_STORAGE_KEY = 'MUSHAF_FONT_KEY';
const THEME_STORAGE_KEY = 'MUSHAF_THEME_MODE';

const { width, height } = Dimensions.get('window');

// Surah names in Arabic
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

const getSurahVerseCount = (surahId: number): number => {
    return surahVerseCounts[surahId] || 0;
};

const BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

// Juz start pages
const juzStartPages: number[] = [
    1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
    201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
    402, 422, 442, 462, 482, 502, 522, 542, 562, 582
];

const getJuzForPage = (page: number): number => {
    for (let i = juzStartPages.length - 1; i >= 0; i--) {
        if (page >= juzStartPages[i]) return i + 1;
    }
    return 1;
};

const getPageForSurah = (surahId: number): number => {
    const page = quranPages.find(p =>
        p.content.some(c => c.surah === surahId && c.start === 1)
    );
    return page ? page.page : 1;
};

// Lazy initialization of Quran map
let quranMap: Map<string, string> | null = null;

const getQuranMap = (): Map<string, string> => {
    if (!quranMap) {
        quranMap = new Map<string, string>();
        (quranTextData as any).quran.forEach((item: QuranText) => {
            quranMap!.set(`${item.chapter}:${item.verse}`, item.text);
        });
    }
    return quranMap;
};

// Lazy initialization of Translation map
let translationMap: Map<string, string> | null = null;

const getTranslationMap = (): Map<string, string> => {
    if (!translationMap) {
        translationMap = new Map<string, string>();
        (quranArFrData as any).forEach((surah: any) => {
            surah.verses.forEach((verse: any) => {
                translationMap!.set(`${surah.id}:${verse.id}`, verse.translation);
            });
        });
    }
    return translationMap;
};

const toArabicNumeral = (num: number): string => {
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    return num.toString().split('').map(d => arabicDigits[parseInt(d)]).join('');
};

// ─── Native Page Component ───────────────────────────────────────
const PageComponent = React.memo(({ item, fontSize, targetSurahId, showTranslation, playingVerseKey, onVerseClick, onBack, onOpenSettings, theme, fontOption }: {
    item: PageData;
    fontSize: number;
    targetSurahId?: number;
    showTranslation: boolean;
    playingVerseKey: string | null;
    onVerseClick: (surahId: number, verseId: number) => void;
    onBack: () => void;
    onOpenSettings: () => void;
    theme: MushafThemeColors;
    fontOption: FontOption;
}) => {
    const juzNumber = getJuzForPage(item.page);
    const surahName = surahNames[item.content[0].surah];
    const map = getQuranMap();
    const transMap = getTranslationMap();
    const scrollViewRef = useRef<ScrollView>(null);
    const targetYRef = useRef<number | null>(null);
    const hasScrolled = useRef(false);

    // Build verse elements for this page
    const pageElements: React.ReactNode[] = [];

    item.content.forEach((block, blockIdx) => {
        // Surah header when verse 1 starts on this page
        if (block.start === 1) {
            pageElements.push(
                <View
                    key={`header-${block.surah}`}
                    style={styles.surahHeader}
                    onLayout={(e) => {
                        if (targetSurahId && block.surah === targetSurahId) {
                            targetYRef.current = e.nativeEvent.layout.y;
                            if (!hasScrolled.current && scrollViewRef.current) {
                                hasScrolled.current = true;
                                setTimeout(() => {
                                    scrollViewRef.current?.scrollTo({ y: targetYRef.current! - 10, animated: false });
                                }, 100);
                            }
                        }
                    }}
                >
                    <View style={[styles.surahOrnament, { backgroundColor: theme.surahHeaderBg, borderColor: theme.frameGold }]}>
                        <Text style={[styles.ornamentStar, { color: theme.frameGold }]}>✦</Text>
                    </View>
                    <View style={[styles.surahFrame, { backgroundColor: theme.paper, borderColor: theme.frameGold }]}>
                        <View style={[styles.surahInnerLine, { backgroundColor: theme.border }]} />
                        <Text style={[styles.surahTitle, { color: theme.text, fontFamily: fontOption.bold }]}>سُورَةُ {surahNames[block.surah]}</Text>
                        <View style={[styles.surahInnerLine, { backgroundColor: theme.border }]} />
                    </View>
                    <View style={[styles.surahOrnament, { backgroundColor: theme.surahHeaderBg, borderColor: theme.frameGold }]}>
                        <Text style={[styles.ornamentStar, { color: theme.frameGold }]}>✦</Text>
                    </View>
                </View>
            );
            // Bismillah (except Al-Fatiha and At-Tawbah)
            if (block.surah !== 1 && block.surah !== 9) {
                pageElements.push(
                    <Text key={`bism-${block.surah}`} style={[styles.bismillah, { fontSize: fontSize * 0.9, color: theme.bismillah, fontFamily: fontOption.bold }]}>
                        {BISMILLAH}
                    </Text>
                );
            }
        }

        if (showTranslation) {
            // In translation mode, we render each verse as a separate block
            for (let v = block.start; v <= block.end; v++) {
                const arabicText = map.get(`${block.surah}:${v}`);
                const transText = transMap.get(`${block.surah}:${v}`);
                const isPlaying = playingVerseKey === `${block.surah}:${v}`;

                if (arabicText) {
                    pageElements.push(
                        <TouchableOpacity
                            key={`v-block-${block.surah}-${v}`}
                            activeOpacity={0.7}
                            onPress={() => onVerseClick(block.surah, v)}
                            style={[
                                styles.translationVerseBlock,
                                { borderBottomColor: theme.border },
                                isPlaying && { backgroundColor: theme.highlight },
                            ]}
                        >
                            <Text style={[styles.arabicTextSub, { fontSize, color: theme.text, fontFamily: fontOption.regular }, isPlaying && styles.playingArabicText]}>
                                {arabicText}
                                <Text style={[styles.verseMarker, { fontSize: fontSize * 0.7, color: theme.verseMarker }]}>
                                    {` ۝${toArabicNumeral(v)} `}
                                </Text>
                            </Text>
                            {transText && (
                                <Text style={[styles.translationText, { fontSize: fontSize * 0.6, color: theme.text + 'B3' }]}>
                                    {transText}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                }
            }
        } else {
            // Normal Mushaf mode — rendered as a single Text with nested spans for justify
            const verseSpans: React.ReactNode[] = [];
            for (let v = block.start; v <= block.end; v++) {
                const text = map.get(`${block.surah}:${v}`);
                const isPlaying = playingVerseKey === `${block.surah}:${v}`;

                if (text) {
                    verseSpans.push(
                        <Text
                            key={`v-${block.surah}-${v}`}
                            style={{ fontSize, fontFamily: fontOption.regular, color: isPlaying ? '#ff6b00' : theme.text }}
                            onPress={() => onVerseClick(block.surah, v)}
                        >
                            {text}
                        </Text>
                    );
                    verseSpans.push(
                        <Text
                            key={`m-${block.surah}-${v}`}
                            style={[styles.verseMarker, { fontSize: fontSize * 0.7, color: theme.verseMarker }]}
                            onPress={() => onVerseClick(block.surah, v)}
                        >
                            {` ۝${toArabicNumeral(v)} `}
                        </Text>
                    );
                }
            }

            pageElements.push(
                <Text key={`block-${blockIdx}`} style={styles.versesBlock}>
                    {verseSpans}
                </Text>
            );
        }
    });

    return (
        <View style={[styles.pageWrapper, { width, backgroundColor: theme.background }]}>
            {/* Header bar */}
            <View style={[styles.headerBar, { backgroundColor: theme.header, borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={onBack} style={styles.headerIconBtn}>
                    <Ionicons name="arrow-back" size={20} color={theme.headerText} />
                </TouchableOpacity>
                <Text style={[styles.headerText, { color: theme.headerText }]}>سورة {surahName}</Text>
                <View style={styles.headerRightGroup}>
                    <TouchableOpacity onPress={onOpenSettings} style={styles.headerIconBtn}>
                        <Ionicons name="settings-outline" size={20} color={theme.headerText} />
                    </TouchableOpacity>
                    <Text style={[styles.headerText, { color: theme.headerText }]}>الجزء {toArabicNumeral(juzNumber)}</Text>
                </View>
            </View>

            {/* Scrollable content */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.pageScroll}
                contentContainerStyle={styles.pageContent}
                showsVerticalScrollIndicator={false}
            >
                {pageElements}
            </ScrollView>

            {/* Footer bar */}
            <View style={[styles.footerBar, { backgroundColor: theme.header, borderTopColor: theme.border }]}>
                <Text style={[styles.pageNumber, { color: theme.headerText }]}>{toArabicNumeral(item.page)}</Text>
            </View>
        </View>
    );
});

// ─── Main Screen ─────────────────────────────────────────────────
export default function MushafReaderScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const flatListRef = useRef<FlatList>(null);
    const [fontSize, setFontSize] = useState<number>(28);
    const [showTranslation, setShowTranslation] = useState(false);

    // Audio via Context
    const {
        playAudio: contextPlayAudio,
        isPlaying,
        currentAudio,
        unloadAudio,
        pauseAudio,
        resumeAudio,
        isLoading: isLoadingAudio
    } = useAudio();

    const [playingVerseKey, setPlayingVerseKey] = useState<string | null>(null);
    const [selectedReciter, setSelectedReciter] = useState<Reciter>(RECITERS[0]);
    const selectedReciterRef = useRef<Reciter>(RECITERS[0]);
    const [showReciterModal, setShowReciterModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [fontKey, setFontKey] = useState<FontOption['key']>('NotoNaskhArabic');
    const [themeMode, setThemeMode] = useState<ThemeOption['key']>('light');

    const theme = MushafTheme[themeMode];
    const fontOption = FONT_OPTIONS.find(f => f.key === fontKey) ?? FONT_OPTIONS[0];

    useEffect(() => {
        (async () => {
            try {
                const savedFont = await AsyncStorage.getItem(FONT_STORAGE_KEY);
                if (savedFont && FONT_OPTIONS.some(f => f.key === savedFont)) {
                    setFontKey(savedFont as FontOption['key']);
                }
                const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
                if (savedTheme && THEME_OPTIONS.some(t => t.key === savedTheme)) {
                    setThemeMode(savedTheme as ThemeOption['key']);
                }
            } catch (e) {
                // ignore
            }
        })();
    }, []);

    const handleSelectFont = useCallback((key: FontOption['key']) => {
        setFontKey(key);
        AsyncStorage.setItem(FONT_STORAGE_KEY, key).catch(() => { });
    }, []);

    const handleSelectTheme = useCallback((key: ThemeOption['key']) => {
        setThemeMode(key);
        AsyncStorage.setItem(THEME_STORAGE_KEY, key).catch(() => { });
    }, []);

    // TrackPlayer Events for Auto-play
    useTrackPlayerEvents([Event.PlaybackQueueEnded], (event: any) => {
        if (event.type === Event.PlaybackQueueEnded && playingVerseKey) {
            const [sId, vId] = playingVerseKey.split(':').map(Number);
            playNextVerse(sId, vId);
        }
    });

    // Update internal state when context audio changes
    useEffect(() => {
        if (currentAudio) {
            setPlayingVerseKey(currentAudio.id);
        } else {
            setPlayingVerseKey(null);
        }
    }, [currentAudio]);

    // Sync ref with state
    useEffect(() => {
        selectedReciterRef.current = selectedReciter;
    }, [selectedReciter]);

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

    const stopAudio = async () => {
        await unloadAudio();
        setPlayingVerseKey(null);
    };

    const playVerse = async (surahId: number, verseId: number, reciterIdOverride?: string) => {
        try {
            const reciterId = reciterIdOverride || selectedReciterRef.current.id;
            const verseKey = `${surahId}:${verseId}`;
            setPlayingVerseKey(verseKey);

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
            console.error('Error playing audio:', error);
            setPlayingVerseKey(null);
        }
    };

    const getAbsoluteVerseId = (surahId: number, verseId: number): number => {
        let total = 0;
        for (let i = 1; i < surahId; i++) {
            total += getSurahVerseCount(i);
        }
        return total + verseId;
    };

    const playNextVerse = (surahId: number, verseId: number) => {
        const nextVerse = verseId + 1;
        if (nextVerse <= getSurahVerseCount(surahId)) {
            playVerse(surahId, nextVerse);
        } else if (surahId < 114) {
            playVerse(surahId + 1, 1);
        } else {
            stopAudio();
        }
    };

    const handleAudioToggle = () => {
        if (isPlaying) {
            pauseAudio();
        } else if (currentAudio) {
            resumeAudio();
        } else if (filteredPages.length > 0) {
            // Start from the current page's first verse
            const firstBlock = filteredPages[currentPageIndex].content[0];
            playVerse(firstBlock.surah, firstBlock.start, selectedReciterRef.current.id);
        }
    };

    const [isReady, setIsReady] = useState(false);
    const [filteredPages, setFilteredPages] = useState<PageData[]>([]);
    const [currentPageIndex, setCurrentPageIndex] = useState(0);
    const initialIndexRef = useRef(0);

    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            try {
                let targetPage = 1;

                if (params.page) {
                    targetPage = parseInt(Array.isArray(params.page) ? params.page[0] : params.page);
                } else if (params.surahId) {
                    const surahId = parseInt(Array.isArray(params.surahId) ? params.surahId[0] : params.surahId);
                    targetPage = getPageForSurah(surahId);
                }

                let minPage = 1;
                let maxPage = 604;

                if (params.startPage) {
                    minPage = parseInt(Array.isArray(params.startPage) ? params.startPage[0] : params.startPage);
                }
                if (params.endPage) {
                    maxPage = parseInt(Array.isArray(params.endPage) ? params.endPage[0] : params.endPage);
                }

                const pagesInRange = quranPages.filter(p => p.page >= minPage && p.page <= maxPage);
                // Reverse for RTL reading direction
                const reversed = [...pagesInRange].reverse();
                setFilteredPages(reversed);

                const targetIndex = reversed.findIndex(p => p.page === targetPage);
                const validIndex = targetIndex !== -1 ? targetIndex : 0;
                initialIndexRef.current = validIndex;
                setCurrentPageIndex(validIndex);

                // Pre-build the quran map
                getQuranMap();

                setIsReady(true);
            } catch (error) {
                console.error('Error initializing MushafReaderScreen:', error);
                setIsReady(true);
            }
        });

        return () => task.cancel();
    }, []);

    const handleIncreaseFont = useCallback(() => {
        setFontSize(prev => Math.min(prev + 2, 50));
    }, []);

    const handleDecreaseFont = useCallback(() => {
        setFontSize(prev => Math.max(prev - 2, 16));
    }, []);

    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setCurrentPageIndex(viewableItems[0].index ?? 0);
        }
    }).current;

    const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    // Extract targetSurahId from params
    const targetSurahId = params.surahId
        ? parseInt(Array.isArray(params.surahId) ? params.surahId[0] : params.surahId)
        : undefined;

    const handleVerseClick = useCallback((surahId: number, verseId: number) => {
        router.push({
            pathname: '/screens/VerseDetailScreen',
            params: { surahId: surahId.toString(), verseId: verseId.toString() }
        });
    }, [router]);

    const handleOpenSettings = useCallback(() => {
        setShowSettingsModal(true);
    }, []);

    const renderPage = useCallback(({ item }: { item: PageData }) => (
        <PageComponent
            item={item}
            fontSize={fontSize}
            targetSurahId={targetSurahId}
            showTranslation={showTranslation}
            playingVerseKey={playingVerseKey}
            onVerseClick={handleVerseClick}
            onBack={() => router.back()}
            onOpenSettings={handleOpenSettings}
            theme={theme}
            fontOption={fontOption}
        />
    ), [fontSize, targetSurahId, showTranslation, playingVerseKey, handleVerseClick, router, handleOpenSettings, theme, fontOption]);

    const getItemLayout = useCallback((_: any, index: number) => ({
        length: width,
        offset: width * index,
        index,
    }), []);

    if (!isReady) {
        return (
            <View style={[styles.container, styles.loadingContainer]}>
                <StatusBar hidden={true} />
                <ActivityIndicator size="large" color="#1E4D2B" />
                <Text style={styles.loadingText}>Chargement du Coran...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar hidden={true} />

            <FlatList
                ref={flatListRef}
                data={filteredPages}
                renderItem={renderPage}
                keyExtractor={(item) => item.page.toString()}
                horizontal={true}
                pagingEnabled={true}
                showsHorizontalScrollIndicator={false}
                initialScrollIndex={initialIndexRef.current}
                getItemLayout={getItemLayout}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                maxToRenderPerBatch={2}
                windowSize={3}
                initialNumToRender={1}
                // removeClippedSubviews corrompt la hierarchie de vues sous Fabric
                // (ReactClippingViewManager -> "child already has a parent") et fait
                // planter l'app sur Android. Ne pas reactiver.
                removeClippedSubviews={false}
                decelerationRate="fast"
                snapToInterval={width}
                snapToAlignment="start"
            />

            {/* Settings Modal */}
            <Modal
                visible={showSettingsModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowSettingsModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSettingsModal(false)}
                >
                    <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={[styles.settingsModalContainer, { backgroundColor: theme.paper }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Paramètres de lecture</Text>
                            <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
                                <Ionicons name="close" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={[styles.settingsRow, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.settingsLabel, { color: theme.text }]}>Taille du texte</Text>
                            <View style={styles.settingsFontControls}>
                                <TouchableOpacity onPress={handleDecreaseFont} style={[styles.controlBtn, { backgroundColor: theme.background, borderColor: theme.border }]}>
                                    <Text style={[styles.controlText, { color: theme.primary }]}>A-</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleIncreaseFont} style={[styles.controlBtn, { backgroundColor: theme.background, borderColor: theme.border }]}>
                                    <Text style={[styles.controlText, { color: theme.primary }]}>A+</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={[styles.settingsColumn, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.settingsLabel, { color: theme.text, marginBottom: 12 }]}>Police d'écriture</Text>
                            <View style={styles.fontOptionsRow}>
                                {FONT_OPTIONS.map((f) => {
                                    const isSelected = f.key === fontKey;
                                    return (
                                        <TouchableOpacity
                                            key={f.key}
                                            onPress={() => handleSelectFont(f.key)}
                                            style={[
                                                styles.fontOptionChip,
                                                { backgroundColor: theme.background, borderColor: isSelected ? theme.primary : theme.border },
                                            ]}
                                        >
                                            <Text style={{ fontFamily: f.regular, fontSize: 20, color: theme.text, marginBottom: 4 }}>ابجد</Text>
                                            <Text style={[styles.fontOptionLabel, { color: isSelected ? theme.primary : theme.text }]}>{f.label}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        <View style={[styles.settingsColumn, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.settingsLabel, { color: theme.text, marginBottom: 12 }]}>Thème de lecture</Text>
                            <View style={styles.fontOptionsRow}>
                                {THEME_OPTIONS.map((t) => {
                                    const isSelected = t.key === themeMode;
                                    return (
                                        <TouchableOpacity
                                            key={t.key}
                                            onPress={() => handleSelectTheme(t.key)}
                                            style={[
                                                styles.themeOptionChip,
                                                { borderColor: isSelected ? theme.primary : theme.border },
                                            ]}
                                        >
                                            <View style={[styles.themeSwatch, { backgroundColor: t.swatch }]} />
                                            <Text style={[styles.fontOptionLabel, { color: isSelected ? theme.primary : theme.text }]}>{t.label}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        <View style={[styles.settingsRow, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.settingsLabel, { color: theme.text }]}>Afficher la traduction</Text>
                            <TouchableOpacity
                                onPress={() => setShowTranslation(!showTranslation)}
                                style={[styles.controlBtn, { backgroundColor: theme.background, borderColor: theme.border }, showTranslation && { backgroundColor: theme.primary, borderColor: theme.primary }]}
                            >
                                <Ionicons name="language" size={20} color={showTranslation ? "#ffffff" : theme.primary} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.settingsRow}
                            onPress={() => {
                                setShowSettingsModal(false);
                                setShowReciterModal(true);
                            }}
                        >
                            <Text style={[styles.settingsLabel, { color: theme.text }]}>Récitateur</Text>
                            <View style={styles.reciterItemContent}>
                                <Image source={selectedReciter.image} style={styles.reciterAvatarSmall} />
                                <Text style={[styles.settingsReciterName, { color: theme.primary }]}>{selectedReciter.name}</Text>
                                <Ionicons name="chevron-forward" size={20} color={theme.primary} />
                            </View>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Reciter Modal */}
            <Modal
                visible={showReciterModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowReciterModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowReciterModal(false)}
                >
                    <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()} style={[styles.reciterModalContainer, { backgroundColor: theme.paper }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Choisir un récitateur</Text>
                            <TouchableOpacity onPress={() => setShowReciterModal(false)}>
                                <Ionicons name="close" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {RECITERS.map((reciter) => (
                                <TouchableOpacity
                                    key={reciter.id}
                                    style={[styles.reciterItem, { borderBottomColor: theme.border }, selectedReciter.id === reciter.id && { backgroundColor: theme.highlight }]}
                                    onPress={async () => {
                                        setSelectedReciter(reciter);
                                        selectedReciterRef.current = reciter;
                                        setShowReciterModal(false);
                                        try {
                                            if (isPlaying || currentAudio) stopAudio();
                                            await AsyncStorage.setItem('SELECTED_RECITER_ID', reciter.id);
                                        } catch (e) {
                                            console.error('Failed to save selected reciter', e);
                                        }
                                        if (filteredPages.length > 0) {
                                            const firstBlock = filteredPages[currentPageIndex].content[0];
                                            playVerse(firstBlock.surah, firstBlock.start, reciter.id);
                                        }
                                    }}
                                >
                                    <View style={styles.reciterItemContent}>
                                        <Image source={reciter.image} style={styles.reciterAvatar} />
                                        <View style={styles.reciterInfoText}>
                                            <Text style={[styles.reciterName, { color: theme.text }, selectedReciter.id === reciter.id && { color: theme.primary }]}>{reciter.name}</Text>
                                            <Text style={[styles.reciterSubName, { color: theme.text + '99' }]}>{reciter.subName}</Text>
                                        </View>
                                    </View>
                                    {selectedReciter.id === reciter.id && (
                                        <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Audio Player Bar */}
            {(isPlaying || isLoadingAudio || currentAudio) && (
                <View style={[styles.audioPlayerBar, { backgroundColor: theme.paper, borderColor: theme.border }]}>
                    <View style={styles.audioInfo}>
                        <Text style={[styles.playingReciter, { color: theme.primary }]}>{selectedReciter.name}</Text>
                        <Text style={[styles.playingAyah, { color: theme.text }]}>{playingVerseKey ? `Verset ${playingVerseKey.split(':')[1]}` : 'Chargement...'}</Text>
                    </View>
                    <View style={styles.audioControls}>
                        <TouchableOpacity onPress={handleAudioToggle} style={styles.playBtn}>
                            {isLoadingAudio ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Ionicons name={isPlaying ? "pause" : "play"} size={28} color="#ffffff" />
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={stopAudio} style={[styles.stopBtn, { backgroundColor: theme.background, borderColor: theme.border }]}>
                            <Ionicons name="stop" size={24} color={theme.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#1E4D2B',
        fontWeight: '500',
    },

    // Page layout
    pageWrapper: {
        height: '100%',
        backgroundColor: '#ffffff',
    },
    headerBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
        paddingHorizontal: 15,
        paddingBottom: 6,
        borderBottomWidth: 2,
        borderBottomColor: '#d4b896',
        backgroundColor: '#ffffff',
    },
    headerText: {
        fontFamily: 'Amiri_400Regular',
        fontSize: 16,
        color: '#8b6914',
    },
    headerRightGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerIconBtn: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pageScroll: {
        flex: 1,
    },
    pageContent: {
        paddingHorizontal: 12,
        paddingTop: 10,
        paddingBottom: 60,
    },
    footerBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#d4b896',
        backgroundColor: '#ffffff',
    },
    pageNumber: {
        fontFamily: 'Amiri_400Regular',
        fontSize: 16,
        color: '#8b6914',
    },

    // Surah header
    surahHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
        paddingHorizontal: 5,
    },
    surahOrnament: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fcf6e0',
        borderWidth: 1.5,
        borderColor: '#8b6914',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
    },
    ornamentStar: {
        fontSize: 18,
        color: '#8b6914',
    },
    surahFrame: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 50,
        backgroundColor: '#fdfbf7',
        borderTopWidth: 2,
        borderBottomWidth: 2,
        borderColor: '#8b6914',
        marginHorizontal: -8,
        zIndex: 1,
        paddingVertical: 4,
    },
    surahInnerLine: {
        width: '90%',
        height: 1,
        backgroundColor: '#d4b896',
        opacity: 0.5,
    },
    surahTitle: {
        fontFamily: 'Amiri_700Bold',
        fontSize: 26,
        color: '#1c1c1c',
        paddingVertical: 2,
    },

    // Bismillah
    bismillah: {
        fontFamily: 'Amiri_700Bold',
        color: '#1c1c1c',
        textAlign: 'center',
        marginBottom: 15,
    },

    // Verses
    versesBlock: {
        fontFamily: 'NotoNaskhArabic_400Regular',
        textAlign: 'center',
        lineHeight: 65,
        marginBottom: 10,
        writingDirection: 'rtl',
        includeFontPadding: false,
    },
    verseMarker: {
        fontFamily: 'Amiri_400Regular',
        color: '#8b6914',
    },

    controlBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#d4b896',
    },
    controlText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#8b6914',
    },
    controlBtnActive: {
        backgroundColor: '#8b6914',
        borderColor: '#8b6914',
    },

    // Translation styles
    translationVerseBlock: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0e6d6',
        width: '100%',
    },
    arabicTextSub: {
        fontFamily: 'NotoNaskhArabic_400Regular',
        textAlign: 'right',
        lineHeight: 50,
        color: '#1c1c1c',
        marginBottom: 10,
    },
    translationText: {
        fontFamily: 'Amiri_400Regular',
        color: '#4a4a4a',
        textAlign: 'left',
        lineHeight: 24,
        paddingHorizontal: 5,
    },

    // Highlighting styles
    playingVerseHighlightBlock: {
        backgroundColor: '#fff9e6',
        borderRadius: 8,
    },
    playingArabicText: {
        color: '#ff6b00',
    },

    // Modal Styles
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
    settingsModalContainer: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 30,
    },
    settingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    settingsLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1c1c1c',
    },
    settingsFontControls: {
        flexDirection: 'row',
        gap: 10,
    },
    settingsColumn: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    fontOptionsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    fontOptionChip: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    fontOptionLabel: {
        fontSize: 11,
        fontWeight: '600',
    },
    themeOptionChip: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        gap: 6,
    },
    themeSwatch: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.15)',
    },
    reciterAvatarSmall: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 8,
    },
    settingsReciterName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#8b6914',
        marginRight: 8,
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

    // Audio Player Bar
    audioPlayerBar: {
        position: 'absolute',
        bottom: 80,
        left: 20,
        right: 20,
        backgroundColor: '#ffffff',
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: '#d4b896',
    },
    audioInfo: {
        flex: 1,
    },
    playingReciter: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E4D2B',
    },
    playingAyah: {
        fontSize: 12,
        color: '#8b6914',
    },
    audioControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    playBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#1E4D2B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fdf6e0',
        borderWidth: 1,
        borderColor: '#d4b896',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
