import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { HIZB_DATA } from '../../data/hizbData';
import { PacingType, ProgramType, RamadanProgram, ramadanService } from '../../services/RamadanService';
import { quranService } from '../../services/quranService';

const { width } = Dimensions.get('window');

export default function RamadanProgramScreen() {
    const router = useRouter();
    const [program, setProgram] = useState<RamadanProgram | null>(null);
    const [loading, setLoading] = useState(true);

    // Setup state
    const [programType, setProgramType] = useState<ProgramType>('full');
    const [pacingType, setPacingType] = useState<PacingType>('days');
    const [inputValue, setInputValue] = useState('30');

    // Partial reading state
    const [startSurah, setStartSurah] = useState(1);
    const [endSurah, setEndSurah] = useState(114);

    // Surah Picker Modal
    const [showSurahPicker, setShowSurahPicker] = useState<'start' | 'end' | null>(null);

    // Get all surahs for the picker
    const allSurahs = quranService.getAllSurahs();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        let savedProgram = await ramadanService.loadProgram();
        if (savedProgram) {
            // Update missed days and shift schedule
            savedProgram = await ramadanService.updateMissedDays(savedProgram);
            setProgram(savedProgram);
        }
        setLoading(false);
    };

    const handleStartProgram = async () => {
        const val = parseInt(inputValue);
        if (isNaN(val) || val <= 0) {
            Alert.alert('Erreur', 'Veuillez entrer un nombre valide.');
            return;
        }

        // Validate limits based on type
        if (pacingType === 'days' && val > 604) {
            Alert.alert('Erreur', 'Le nombre de jours est trop élevé.');
            return;
        }
        if (pacingType === 'juz' && val > 30) {
            Alert.alert('Erreur', 'Il n\'y a que 30 Juz.');
            return;
        }
        if (pacingType === 'hizb' && val > 60) {
            Alert.alert('Erreur', 'Il n\'y a que 60 Hizb.');
            return;
        }

        if (programType === 'partial' && startSurah >= endSurah) {
            Alert.alert('Erreur', 'La sourate de début doit être avant la sourate de fin.');
            return;
        }

        const newProgram = ramadanService.calculateProgram(
            programType,
            pacingType,
            val,
            programType === 'partial' ? startSurah : 1,
            programType === 'partial' ? endSurah : 114
        );

        await ramadanService.saveProgram(newProgram);
        setProgram(newProgram);
    };

    const handleMarkAsCompleted = async (dayNumber: number) => {
        const updated = await ramadanService.markDayAsCompleted(dayNumber);
        if (updated) {
            setProgram({ ...updated });
        }
    };

    const handleReset = () => {
        Alert.alert(
            'Réinitialiser',
            'Voulez-vous vraiment réinitialiser votre programme ? Toute votre progression sera perdue.',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Réinitialiser',
                    style: 'destructive',
                    onPress: async () => {
                        await ramadanService.resetProgram();
                        setProgram(null);
                        // Reset defaults
                        setProgramType('full');
                        setPacingType('days');
                        setInputValue('30');
                    },
                },
            ]
        );
    };

    const getSurahName = (id: number) => {
        const surah = allSurahs.find(s => s.id === id);
        return surah ? surah.transliteration : `Surah ${id}`;
    };

    const renderSurahPicker = () => (
        <Modal
            visible={!!showSurahPicker}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setShowSurahPicker(null)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                        {showSurahPicker === 'start' ? 'Début de lecture' : 'Fin de lecture'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowSurahPicker(null)}>
                        <Text style={styles.closeButton}>Fermer</Text>
                    </TouchableOpacity>
                </View>
                <FlatList
                    data={allSurahs}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={{ padding: 20 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.surahItem}
                            onPress={() => {
                                if (showSurahPicker === 'start') setStartSurah(item.id);
                                else setEndSurah(item.id);
                                setShowSurahPicker(null);
                            }}
                        >
                            <View style={styles.surahItemNumber}>
                                <Text style={styles.surahItemNumberText}>{item.id}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.surahItemName}>{item.transliteration}</Text>
                                <Text style={styles.surahItemArabic}>{item.name}</Text>
                            </View>
                            {((showSurahPicker === 'start' && item.id === startSurah) ||
                                (showSurahPicker === 'end' && item.id === endSurah)) && (
                                    <Ionicons name="checkmark" size={24} color={Colors.primary} />
                                )}
                        </TouchableOpacity>
                    )}
                />
            </View>
        </Modal>
    );

    const renderSetup = () => (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <View style={styles.dashboardHeader}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.primary} />
                </TouchableOpacity>
                <Text style={styles.dashboardTitle}>Configuration</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView
                contentContainerStyle={[styles.setupContainer, { paddingTop: 10 }]}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Image
                        source={require('../../assets/images/ramadan.webp')}
                        style={styles.headerImage}
                        contentFit="contain"
                        transition={500}
                    />
                    <Text style={styles.title}>Nouveau Programme</Text>
                    <Text style={styles.subtitle}>Personnalisez votre objectif Ramadan</Text>
                </View>

                {/* Step 1: Program Type */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>1. Mon Objectif</Text>
                    <View style={styles.toggleRow}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, programType === 'full' && styles.toggleBtnActive]}
                            onPress={() => setProgramType('full')}
                        >
                            <Text style={[styles.toggleBtnText, programType === 'full' && styles.textActive]}>Khatam (Complet)</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, programType === 'partial' && styles.toggleBtnActive]}
                            onPress={() => setProgramType('partial')}
                        >
                            <Text style={[styles.toggleBtnText, programType === 'partial' && styles.textActive]}>Partiel</Text>
                        </TouchableOpacity>
                    </View>

                    {programType === 'partial' && (
                        <View style={styles.partialContainer}>
                            <TouchableOpacity style={styles.pickerButton} onPress={() => setShowSurahPicker('start')}>
                                <Text style={styles.labelSmall}>De :</Text>
                                <Text style={styles.pickerValue}>{getSurahName(startSurah)}</Text>
                            </TouchableOpacity>
                            <View style={styles.arrowIcon}>
                                <Ionicons name="arrow-down" size={20} color="#ccc" />
                            </View>
                            <TouchableOpacity style={styles.pickerButton} onPress={() => setShowSurahPicker('end')}>
                                <Text style={styles.labelSmall}>À :</Text>
                                <Text style={styles.pickerValue}>{getSurahName(endSurah)}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Step 2: Pacing */}
                <View style={[styles.card, { marginTop: 20 }]}>
                    <Text style={styles.cardTitle}>2. Mon Rythme</Text>
                    <View style={styles.pacingGrid}>
                        {(['days', 'pages', 'juz', 'hizb'] as PacingType[]).map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.pacingOption, pacingType === type && styles.pacingOptionActive]}
                                onPress={() => {
                                    setPacingType(type);
                                    // Set reasonable defaults
                                    if (type === 'days') setInputValue('30');
                                    if (type === 'pages') setInputValue('20');
                                    if (type === 'juz') setInputValue('1');
                                    if (type === 'hizb') setInputValue('2');
                                }}
                            >
                                <Text style={[styles.pacingText, pacingType === type && styles.textActive]}>
                                    {type === 'days' ? 'Jours' : type === 'pages' ? 'Pages' : type === 'juz' ? 'Juz' : 'Hizb'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>
                            {pacingType === 'days' ? 'Combien de jours (Total) ?' :
                                pacingType === 'pages' ? 'Pages par jour :' :
                                    pacingType === 'juz' ? 'Juz par jour :' :
                                        'Hizb par jour :'}
                        </Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={inputValue}
                            onChangeText={setInputValue}
                            placeholder="Entrez un nombre"
                            placeholderTextColor="#999999"
                        />
                        <Text style={styles.hint}>
                            {pacingType === 'days' ? 'Ex: 30 pour finir en 1 mois' :
                                pacingType === 'pages' ? 'Ex: 20 pages env.' :
                                    pacingType === 'juz' ? 'Ex: 1 Juz = ~20 pages' :
                                        'Ex: 2 Hizb = 1 Juz'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity onPress={handleStartProgram} activeOpacity={0.8}>
                    <LinearGradient
                        colors={[Colors.primary, '#1E5F36']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.primaryButton}
                    >
                        <Text style={styles.primaryButtonText}>Créer le Programme</Text>
                        <Ionicons name="arrow-forward" size={20} color="white" style={{ marginLeft: 8 }} />
                    </LinearGradient>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
            {renderSurahPicker()}
        </KeyboardAvoidingView >
    );

    const renderDashboard = () => {
        if (!program) return null;

        const completedDays = program.days.filter(d => d.completed).length;
        const progress = completedDays / program.totalDays;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startDate = new Date(program.startDate);
        startDate.setHours(0, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + program.totalDays - 1);

        const formatDateFrench = (date: Date) => {
            const days = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
            const months = ['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
            return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
        };

        return (
            <View style={styles.container}>
                <View style={styles.dashboardHeader}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                        <Ionicons name="arrow-back" size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={styles.dashboardTitleContainer}>
                        <Text style={styles.dashboardTitle}>Mon Suivi</Text>
                        <Text style={styles.dashboardSubtitle}>
                            {program.programType === 'full' ? 'Khatam Complet' : `Sourate ${program.startSurah} - ${program.endSurah}`}
                        </Text>
                    </View>
                    <TouchableOpacity onPress={handleReset} style={styles.iconButton}>
                        <Ionicons name="refresh" size={24} color="#E74C3C" />
                    </TouchableOpacity>
                </View>

                <View style={styles.progressCard}>
                    <View style={styles.progressInfo}>
                        <Text style={styles.progressLabel}>Accompli</Text>
                        <Text style={styles.progressValue}>{Math.round(progress * 100)}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.progressSubtext}>
                            {completedDays}/{program.totalDays} jours
                        </Text>
                        <Text style={styles.progressSubtext}>
                            Fin: {formatDateFrench(endDate)}
                        </Text>
                    </View>
                </View>

                {/* Legend or Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Rythme</Text>
                        <Text style={styles.statValue}>
                            {program.pacingValue} {program.pacingType}
                        </Text>
                    </View>
                    <View style={[styles.statItem, { borderLeftWidth: 1, borderColor: '#eee' }]}>
                        <Text style={styles.statLabel}>Total Pages</Text>
                        <Text style={styles.statValue}>
                            {program.days.reduce((acc, d) => acc + d.pages.length, 0)}
                        </Text>
                    </View>
                </View>

                <FlatList
                    data={program.days}
                    keyExtractor={item => item.day.toString()}
                    numColumns={4}
                    contentContainerStyle={styles.calendarGrid}
                    renderItem={({ item, index }) => {
                        const dayDate = new Date(startDate);
                        dayDate.setDate(startDate.getDate() + index);
                        const isMissed = item.missed;

                        // Calculate if this day is available (Strict Daily Lock)
                        // This day is available if the current date is >= dayDate
                        // We use the same normalize logic (setHours 0,0,0,0)
                        const isFuture = today.getTime() < dayDate.getTime();
                        const isToday = today.getTime() === dayDate.getTime();

                        return (
                            <TouchableOpacity
                                style={[
                                    styles.dayCell,
                                    isToday && styles.dayCellToday,
                                    item.completed && styles.dayCellCompleted,
                                    isMissed && styles.dayCellMissed,
                                    isFuture && styles.dayCellLocked // Optional style for locked days
                                ]}
                                onPress={() => {
                                    // 1. Check for Future Lock
                                    if (isFuture) {
                                        Alert.alert(
                                            'Pas encore disponible',
                                            `Ce jour sera débloqué le ${formatDateFrench(dayDate)}.`
                                        );
                                        return;
                                    }

                                    // 2. Handle Completed Days (Re-read)
                                    if (item.completed) {
                                        Alert.alert(
                                            `Jour ${item.day} (Terminé)`,
                                            'Souhaitez-vous relire ce passage ?',
                                            [
                                                {
                                                    text: 'Bismilah (Relire)',
                                                    onPress: () => router.push({
                                                        pathname: '/screens/MushafReaderScreen',
                                                        params: {
                                                            page: item.pages[0],
                                                            startPage: item.pages[0],
                                                            endPage: item.pages[item.pages.length - 1]
                                                        }
                                                    } as any)
                                                },
                                                { text: 'Annuler', style: 'cancel' }
                                            ]
                                        );
                                        return;
                                    }

                                    // 3. Handle Missed Days
                                    if (item.missed) {
                                        Alert.alert('Jour Manqué', 'Ce jour a été marqué comme manqué.');
                                        return;
                                    }

                                    // 4. Handle Standard Reading
                                    // Determine if we need to pass strict start/end limits (Hizb)
                                    let navigationParams: any = {
                                        page: item.pages[0],
                                        startPage: item.pages[0],
                                        endPage: item.pages[item.pages.length - 1]
                                    };

                                    if (program.pacingType === 'hizb' && item.description && item.description.startsWith('Hizb')) {
                                        // Parse Hizb range from description e.g. "Hizb 1" or "Hizb 1-2"
                                        const cleanDesc = item.description.replace('Hizb ', '');
                                        const parts = cleanDesc.split('-');
                                        const startHizbId = parseInt(parts[0]);
                                        const endHizbId = parts.length > 1 ? parseInt(parts[1]) : startHizbId;

                                        const startHizbData = HIZB_DATA.find(h => h.id === startHizbId);
                                        const endHizbData = HIZB_DATA.find(h => h.id === endHizbId);

                                        if (startHizbData && endHizbData) {
                                            navigationParams.limitStartSurah = startHizbData.startSurah;
                                            navigationParams.limitStartVerse = startHizbData.startVerse;
                                            navigationParams.limitEndSurah = endHizbData.endSurah;
                                            navigationParams.limitEndVerse = endHizbData.endVerse;
                                        }
                                    } else if (program.pacingType === 'juz' && item.description && item.description.startsWith('Juz')) {
                                        // Parse Juz range from description e.g. "Juz 1"
                                        const cleanDesc = item.description.replace('Juz ', '');
                                        const parts = cleanDesc.split('-');
                                        const startJuzId = parseInt(parts[0]);
                                        const endJuzId = parts.length > 1 ? parseInt(parts[1]) : startJuzId;

                                        // 1 Juz = 2 Hizb. Juz 1 = Hizb 1-2. Juz N = Hizb (2N-1) - (2N)
                                        const startHizbId = (startJuzId * 2) - 1;
                                        const endHizbId = endJuzId * 2;

                                        const startHizbData = HIZB_DATA.find(h => h.id === startHizbId);
                                        const endHizbData = HIZB_DATA.find(h => h.id === endHizbId);

                                        if (startHizbData && endHizbData) {
                                            navigationParams.limitStartSurah = startHizbData.startSurah;
                                            navigationParams.limitStartVerse = startHizbData.startVerse;
                                            navigationParams.limitEndSurah = endHizbData.endSurah;
                                            navigationParams.limitEndVerse = endHizbData.endVerse;
                                        }
                                    }

                                    Alert.alert(
                                        `Jour ${item.day}`,
                                        `${item.description ? item.description + '\n' : ''}Pages : ${item.pages[0]} - ${item.pages[item.pages.length - 1]}`,
                                        [
                                            {
                                                text: 'Lire',
                                                onPress: () => router.push({
                                                    pathname: '/screens/MushafReaderScreen',
                                                    params: navigationParams
                                                } as any)
                                            },
                                            { text: 'Terminer', onPress: () => handleMarkAsCompleted(item.day) },
                                            { text: 'Fermer', style: 'cancel' }
                                        ]
                                    );
                                }}
                            >
                                <Text style={[
                                    styles.dayText,
                                    item.completed && styles.dayTextCompleted,
                                    isMissed && styles.dayTextMissed,
                                    isFuture && styles.dayTextLocked
                                ]}>
                                    {item.day}
                                </Text>
                                {/* Lock Icon for Future Days */}
                                {isFuture && (
                                    <Ionicons name="lock-closed" size={12} color="gray" style={{ position: 'absolute', bottom: 4 }} />
                                )}
                                {/* Mini indicator if description exists (like 'Juz 1') */}
                                {item.description && !item.completed && !isMissed && !isFuture && (
                                    <Text style={{ fontSize: 8, color: 'gray', position: 'absolute', bottom: 4 }}>
                                        {item.description.includes('Juz') ? 'J' + item.description.split(' ')[1] : ''}
                                    </Text>
                                )}
                                {item.completed && <Ionicons name="checkmark-circle" size={12} color="white" style={{ position: 'absolute', bottom: 2, right: 2 }} />}
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>
        );
    };

    if (loading) return <View style={styles.container}><Text>Chargement...</Text></View>;

    return (
        <View style={styles.mainContainer}>
            {program ? renderDashboard() : renderSetup()}
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    container: {
        flex: 1,
        paddingTop: 50,
    },
    setupContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 10,
    },
    headerImage: {
        width: 180,
        height: 120,
        marginBottom: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.primary,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: 'gray',
        marginTop: 5,
    },
    card: {
        backgroundColor: Colors.cardBackground,
        borderRadius: 16,
        padding: 20,
        width: '100%',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 15,
    },
    toggleRow: {
        flexDirection: 'row',
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        padding: 4,
    },
    toggleBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    toggleBtnActive: {
        backgroundColor: Colors.primary,
    },
    toggleBtnText: {
        fontWeight: '600',
        color: 'gray',
    },
    textActive: {
        color: 'white',
    },
    partialContainer: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 15,
    },
    pickerButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 15,
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
    },
    pickerValue: {
        fontWeight: 'bold',
        color: Colors.primary,
    },
    labelSmall: {
        fontSize: 14,
        color: 'gray',
    },
    arrowIcon: {
        alignItems: 'center',
        height: 20,
        justifyContent: 'center',
    },
    pacingGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 20,
    },
    pacingOption: {
        flex: 1,
        minWidth: '40%',
        paddingVertical: 12,
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    pacingOptionActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    pacingText: {
        fontWeight: '600',
        color: 'gray',
    },
    inputContainer: {
        marginBottom: 10,
    },
    label: {
        fontSize: 14,
        color: 'gray',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 12,
        fontSize: 18,
        color: '#000000',
        backgroundColor: '#ffffff',
        textAlign: 'center',
    },
    hint: {
        fontSize: 12,
        color: 'gray',
        marginTop: 6,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    primaryButton: {
        // backgroundColor is handled by LinearGradient
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginHorizontal: 20,
        marginTop: 10,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    primaryButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 18,
    },
    // Dashboard Styles
    dashboardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dashboardTitleContainer: {
        alignItems: 'center',
    },
    dashboardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    dashboardSubtitle: {
        fontSize: 12,
        color: 'gray',
    },
    progressCard: {
        backgroundColor: Colors.primary,
        marginHorizontal: 20,
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
    },
    progressInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    progressLabel: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 16,
        fontWeight: '600',
    },
    progressValue: {
        color: Colors.secondary,
        fontSize: 24,
        fontWeight: 'bold',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 4,
        marginBottom: 10,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: Colors.secondary,
        borderRadius: 4,
    },
    progressSubtext: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
    },
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginBottom: 20,
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 12,
        color: 'gray',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    calendarGrid: {
        paddingHorizontal: 15,
        paddingBottom: 40,
    },
    dayCell: {
        width: (width - 60) / 4,
        height: (width - 60) / 4,
        backgroundColor: 'white',
        margin: 5,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f0f0f0',
        elevation: 1,
    },
    dayCellCompleted: {
        backgroundColor: '#27AE60',
        borderColor: '#27AE60',
    },
    dayCellMissed: {
        backgroundColor: '#E74C3C',
        borderColor: '#E74C3C',
    },
    dayCellToday: {
        borderColor: Colors.secondary,
        borderWidth: 2,
        backgroundColor: '#fffff5',
    },
    dayText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    dayTextCompleted: {
        color: 'white',
    },
    dayTextMissed: {
        color: 'white',
    },
    // Modal
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    closeButton: {
        color: Colors.primary,
        fontSize: 16,
    },
    surahItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
    },
    surahItemNumber: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    surahItemNumberText: {
        fontWeight: 'bold',
        color: 'gray',
    },
    surahItemName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    surahItemArabic: {
        fontSize: 14,
        color: 'gray',
        marginTop: 2,
        fontFamily: 'NotoNaskhArabic_700Bold',
    },
    dayCellLocked: {
        backgroundColor: '#f9f9f9',
        borderColor: '#eee',
    },
    dayTextLocked: {
        color: '#ccc',
    },
});
