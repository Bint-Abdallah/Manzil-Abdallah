import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';

const { width } = Dimensions.get('window');

const STORAGE_KEY = 'tasbih_counts';
const CUSTOM_DHIKRS_KEY = 'custom_tasbihs';

interface Dhikr {
    id: string;
    arabic?: string;
    label: string;
    meaning?: string;
    target: number;
    isCustom?: boolean;
}

const DHIKR_LIST: Dhikr[] = [
    { id: 'subhanallah', arabic: 'سُبْحَانَ اللهِ', label: 'SubhanAllah', meaning: 'Gloire à Allah', target: 33 },
    { id: 'alhamdulillah', arabic: 'الحَمْدُ لِلَّهِ', label: 'Alhamdulillah', meaning: 'Louange à Allah', target: 33 },
    { id: 'allahuakbar', arabic: 'اللهُ أَكْبَرُ', label: 'Allahu Akbar', meaning: 'Allah est le Plus Grand', target: 33 },
    { id: 'lailaha', arabic: 'لَا إِلَٰهَ إِلَّا اللهُ', label: 'La ilaha illallah', meaning: 'Pas de divinité sauf Allah', target: 100 },
    { id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللهَ', label: 'Astaghfirullah', meaning: 'Je demande pardon à Allah', target: 100 },
    { id: 'salawat', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', label: 'Salawat', meaning: 'Prière sur le Prophète ﷺ', target: 100 },
];

const BUTTON_SIZE = width * 0.52;

export default function TasbihScreen() {
    const router = useRouter();
    const [count, setCount] = useState(0);
    const [selectedDhikr, setSelectedDhikr] = useState<Dhikr>(DHIKR_LIST[0]);
    const [customDhikrs, setCustomDhikrs] = useState<Dhikr[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [newDhikrLabel, setNewDhikrLabel] = useState('');
    const [newDhikrTarget, setNewDhikrTarget] = useState('33');

    const scale = useSharedValue(1);
    const countsRef = useRef<Record<string, number>>({});
    const isLoaded = useRef(false);

    // Combine preset and custom dhikrs
    const allDhikrs = [...DHIKR_LIST, ...customDhikrs];

    // Load saved counts and custom dhikrs on mount
    useEffect(() => {
        const loadData = async () => {
            try {
                const [countsData, customData] = await Promise.all([
                    AsyncStorage.getItem(STORAGE_KEY),
                    AsyncStorage.getItem(CUSTOM_DHIKRS_KEY)
                ]);

                if (countsData) {
                    countsRef.current = JSON.parse(countsData);
                }

                if (customData) {
                    const parsedCustom = JSON.parse(customData);
                    setCustomDhikrs(parsedCustom);
                }

                // Restore the count for the initially selected dhikr
                setCount(countsRef.current[DHIKR_LIST[0].id] || 0);
            } catch (error) {
                console.error('Error loading tasbih data:', error);
            } finally {
                isLoaded.current = true;
            }
        };

        loadData();
    }, []);

    // Save counts whenever count changes
    useEffect(() => {
        if (!isLoaded.current) return;
        countsRef.current[selectedDhikr.id] = count;
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(countsRef.current)).catch(() => { });
    }, [count, selectedDhikr.id]);

    const progress = Math.min(count / selectedDhikr.target, 1);

    const handleIncrement = useCallback(() => {
        setCount(prev => prev + 1);
        scale.value = withSequence(
            withSpring(0.93, { damping: 2, stiffness: 200 }),
            withSpring(1, { damping: 5, stiffness: 200 })
        );
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
                Vibration.vibrate(10);
            });
        } catch (e) { }
    }, []);

    const handleReset = useCallback(() => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { });
        } catch (e) { }
        setCount(0);
    }, []);

    const handleSelectDhikr = useCallback((dhikr: Dhikr) => {
        // Save current count before switching
        countsRef.current[selectedDhikr.id] = count;
        setSelectedDhikr(dhikr);
        // Restore the count for the newly selected dhikr
        setCount(countsRef.current[dhikr.id] || 0);
    }, [selectedDhikr.id, count]);

    const handleAddCustomDhikr = async () => {
        if (!newDhikrLabel.trim() || !newDhikrTarget) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        const target = parseInt(newDhikrTarget);
        if (isNaN(target) || target <= 0) {
            Alert.alert('Erreur', 'Le nombre doit être supérieur à 0');
            return;
        }

        const newDhikr: Dhikr = {
            id: `custom_${Date.now()}`,
            label: newDhikrLabel.trim(),
            target: target,
            isCustom: true,
        };

        const updatedCustom = [...customDhikrs, newDhikr];
        setCustomDhikrs(updatedCustom);
        await AsyncStorage.setItem(CUSTOM_DHIKRS_KEY, JSON.stringify(updatedCustom));

        setIsModalVisible(false);
        setNewDhikrLabel('');
        setNewDhikrTarget('33');

        // Select the newly created dhikr
        handleSelectDhikr(newDhikr);
    };

    const handleDeleteCustomDhikr = (id: string) => {
        Alert.alert(
            'Supprimer le Tasbih',
            'Êtes-vous sûr de vouloir supprimer ce tasbih personnalisé ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        const updatedCustom = customDhikrs.filter(d => d.id !== id);
                        setCustomDhikrs(updatedCustom);
                        await AsyncStorage.setItem(CUSTOM_DHIKRS_KEY, JSON.stringify(updatedCustom));

                        // If deleted dhikr was selected, switch back to first preset
                        if (selectedDhikr.id === id) {
                            handleSelectDhikr(DHIKR_LIST[0]);
                        }
                    }
                }
            ]
        );
    };

    const animatedButtonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[Colors.primary, '#14361F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="arrow-back" size={24} color={Colors.secondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Tasbih</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={handleReset} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="refresh" size={22} color={Colors.secondary} />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Dhikr Selector */}
            <Animated.View entering={FadeInUp.delay(200).springify()}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.dhikrSelector}
                >
                    {allDhikrs.map((dhikr) => (
                        <TouchableOpacity
                            key={dhikr.id}
                            onLongPress={() => dhikr.isCustom && handleDeleteCustomDhikr(dhikr.id)}
                            style={[
                                styles.dhikrChip,
                                selectedDhikr.id === dhikr.id && styles.dhikrChipActive,
                            ]}
                            onPress={() => handleSelectDhikr(dhikr)}
                        >
                            <Text style={[
                                styles.dhikrChipText,
                                selectedDhikr.id === dhikr.id && styles.dhikrChipTextActive,
                            ]}>
                                {dhikr.label}
                            </Text>
                            {dhikr.isCustom && selectedDhikr.id === dhikr.id && (
                                <TouchableOpacity
                                    onPress={() => handleDeleteCustomDhikr(dhikr.id)}
                                    style={{ marginLeft: 5 }}
                                >
                                    <Ionicons name="close-circle" size={14} color="white" />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </Animated.View>

            {/* Main Content */}
            <View style={styles.content}>

                {/* Arabic Text Display */}
                <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.arabicContainer}>
                    {selectedDhikr.arabic ? (
                        <Text style={styles.arabicText}>{selectedDhikr.arabic}</Text>
                    ) : (
                        <Text style={styles.customLabelText}>{selectedDhikr.label}</Text>
                    )}
                    {selectedDhikr.meaning && (
                        <Text style={styles.meaningText}>{selectedDhikr.meaning}</Text>
                    )}
                </Animated.View>

                {/* Counter Button */}
                <Animated.View style={[styles.counterArea, animatedButtonStyle]}>
                    <View style={styles.counterWrapper}>
                        <TouchableOpacity
                            style={styles.counterButton}
                            onPress={handleIncrement}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={[Colors.primary, '#0D2B16']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.counterGradient}
                            >
                                {/* Decorative rings */}
                                <View style={styles.outerRing}>
                                    <View style={styles.innerRing}>
                                        <Text style={styles.countText}>{count}</Text>
                                        <Text style={styles.targetText}>/ {selectedDhikr.target}</Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Add Button positioned bottom-left */}
                        <TouchableOpacity
                            style={styles.addButtonMini}
                            onPress={() => setIsModalVisible(true)}
                            activeOpacity={0.7}
                        >
                            <LinearGradient
                                colors={[Colors.secondary, '#A68345']}
                                style={styles.addButtonGradient}
                            >
                                <Ionicons name="add" size={24} color="white" />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Bottom Stats */}
                <Animated.View entering={FadeInUp.delay(500)} style={styles.bottomInfo}>
                    {/* Progress Bar */}
                    <View style={styles.statCard}>
                        <View style={styles.statRow}>
                            <View style={styles.statItem}>
                                <Ionicons
                                    name={count >= selectedDhikr.target ? 'checkmark-circle' : 'ellipse-outline'}
                                    size={20}
                                    color={count >= selectedDhikr.target ? Colors.secondary : '#aaa'}
                                />
                                <Text style={[
                                    styles.statLabel,
                                    count >= selectedDhikr.target && { color: Colors.primary, fontWeight: '700' }
                                ]}>
                                    {count >= selectedDhikr.target ? 'Objectif atteint !' : `${selectedDhikr.target - count} restant(s)`}
                                </Text>
                            </View>
                            <Text style={styles.percentText}>{Math.round(progress * 100)}%</Text>
                        </View>
                        <View style={styles.progressBarContainer}>
                            <LinearGradient
                                colors={[Colors.secondary, Colors.primary]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={[styles.progressBar, { width: `${Math.max(progress * 100, 2)}%` }]}
                            />
                        </View>
                    </View>
                </Animated.View>

            </View>

            {/* Custom Dhikr Modal */}
            <Modal
                transparent
                visible={isModalVisible}
                animationType="fade"
                onRequestClose={() => setIsModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nouveau Tasbih</Text>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Titre</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="ex: SubhanAllah"
                                value={newDhikrLabel}
                                onChangeText={setNewDhikrLabel}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Objectif (Nombre)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="33"
                                value={newDhikrTarget}
                                onChangeText={setNewDhikrTarget}
                                keyboardType="number-pad"
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.createButton}
                            onPress={handleAddCustomDhikr}
                        >
                            <Text style={styles.createButtonText}>Créer</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: Colors.secondary,
        letterSpacing: 0.5,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    headerActionButton: {
        padding: 4,
    },
    dhikrSelector: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 10,
    },
    dhikrChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: Colors.cardBackground,
        borderWidth: 1.5,
        borderColor: 'rgba(0,0,0,0.06)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    dhikrChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOpacity: 0.3,
        elevation: 4,
    },
    dhikrChipText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.text,
        opacity: 0.8,
    },
    dhikrChipTextActive: {
        color: 'white',
        opacity: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 30,
    },
    arabicContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    arabicText: {
        fontSize: 40,
        color: Colors.primary,
        fontWeight: '700',
        textAlign: 'center',
        lineHeight: 65,
    },
    customLabelText: {
        fontSize: 28,
        color: Colors.primary,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 8,
    },
    meaningText: {
        fontSize: 15,
        color: '#666',
        marginTop: 2,
        fontStyle: 'italic',
        fontWeight: '500',
    },
    counterArea: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    counterWrapper: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
    },
    addButtonMini: {
        position: 'absolute',
        bottom: -95,
        right: -65,
        width: 60,
        height: 60,
        borderRadius: 25,
        elevation: 10,
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        zIndex: 10,
    },
    addButtonGradient: {
        flex: 1,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    counterButton: {
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        borderRadius: BUTTON_SIZE / 2,
        overflow: 'hidden',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 12,
    },
    counterGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    outerRing: {
        width: BUTTON_SIZE - 20,
        height: BUTTON_SIZE - 20,
        borderRadius: (BUTTON_SIZE - 20) / 2,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    innerRing: {
        width: BUTTON_SIZE - 50,
        height: BUTTON_SIZE - 50,
        borderRadius: (BUTTON_SIZE - 50) / 2,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    countText: {
        fontSize: 64,
        fontWeight: '900',
        color: 'white',
        fontVariant: ['tabular-nums'],
    },
    targetText: {
        fontSize: 18,
        color: Colors.secondary,
        fontWeight: '700',
        marginTop: -6,
        opacity: 0.9,
    },
    bottomInfo: {
        width: '100%',
        paddingHorizontal: 25,
    },
    statCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: 16,
        padding: 18,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statLabel: {
        marginLeft: 8,
        fontSize: 15,
        color: Colors.text,
        fontWeight: '500',
    },
    percentText: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.primary,
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: '#e8e8e8',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 30,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 15 },
        shadowOpacity: 0.15,
        shadowRadius: 30,
        elevation: 15,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: Colors.primary,
    },
    inputGroup: {
        marginBottom: 15,
    },
    inputLabel: {
        fontSize: 14,
        color: 'gray',
        marginBottom: 5,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#F8F9FA',
        borderRadius: 15,
        padding: 15,
        fontSize: 16,
        color: Colors.text,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    createButton: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        padding: 18,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    createButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
});
