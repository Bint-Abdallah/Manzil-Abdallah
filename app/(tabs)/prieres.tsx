import { Ionicons } from '@expo/vector-icons';
import { PrayerTimes } from 'adhan';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    ImageBackground,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { prayerTimesService } from '../../services/PrayerTimesService';

const { width } = Dimensions.get('window');

export default function PrayerTimesScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const [nextPrayer, setNextPrayer] = useState<{ prayer: string; remaining: string } | null>(null);
    const [cityName, setCityName] = useState<string | null>(null);
    const [locationError, setLocationError] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    // Timer for countdown
    useEffect(() => {
        if (!prayerTimes) return;

        updateCountdown(); // Run immediately
        const timer = setInterval(updateCountdown, 60000); // Update every minute
        return () => clearInterval(timer);
    }, [prayerTimes]);

    const loadData = async () => {
        setLoading(true);
        setLocationError(false);
        try {
            const locationData = await prayerTimesService.getCurrentLocation();
            if (locationData && locationData.coords) {
                const times = prayerTimesService.getPrayerTimes(new Date(), locationData.coords);
                setPrayerTimes(times);
                if (locationData.city) {
                    setCityName(locationData.city);
                }
            } else {
                setLocationError(true);
            }
        } catch (e) {
            console.error(e);
            setLocationError(true);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const updateCountdown = () => {
        if (!prayerTimes) return;
        const next = prayerTimesService.getNextPrayer(prayerTimes);
        if (next) {
            const minutes = Math.floor(next.remaining / 60000);
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            setNextPrayer({
                prayer: next.prayer,
                remaining: `${hours}h ${mins}m`
            });
        } else {
            // Check tomorrow's Fajr (simplified for now)
            setNextPrayer({ prayer: 'Fajr (Demain)', remaining: '--' });
        }
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        loadData();
    }, []);

    if (loading && !refreshing) {
        return (
            <View style={styles.centered}>
                <ImageBackground
                    source={require('../../assets/images/islamic_pattern_bg.jpg')}
                    style={styles.background}
                    resizeMode="cover"
                >
                    <LinearGradient
                        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
                        style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                        <Text style={styles.loadingText}>Localisation en cours...</Text>
                    </View>
                </ImageBackground>
            </View>
        );
    }

    if (locationError) {
        return (
            <View style={styles.centered}>
                <ImageBackground
                    source={require('../../assets/images/islamic_pattern_bg.jpg')}
                    style={styles.background}
                    resizeMode="cover"
                >
                    <LinearGradient
                        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
                        style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.errorContainer}>
                        <Ionicons name="location-outline" size={60} color={Colors.primary} />
                        <Text style={styles.errorText}>Impossible de récupérer la position.</Text>
                        <TouchableOpacity style={styles.retryButton} onPress={loadData}>
                            <Text style={styles.retryText}>Réessayer</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                            <Text style={styles.backText}>Retour</Text>
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <ImageBackground
                source={require('../../assets/images/islamic_pattern_bg.jpg')}
                style={styles.background}
                resizeMode="cover"
            >
                <LinearGradient
                    colors={['rgba(255,255,255,0.85)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0.85)']}
                    style={StyleSheet.absoluteFill}
                />

                {/* Header */}
                <Animated.View entering={FadeInUp.delay(100).springify()} style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                        <Ionicons name="arrow-back" size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={{ width: 44 }} />
                </Animated.View>

                <ScrollView
                    contentContainerStyle={styles.content}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Hero Card - Next Prayer */}
                    <Animated.View entering={FadeInUp.delay(200).springify()}>
                        <LinearGradient
                            colors={[Colors.primary, '#1E4D2B', '#0f2916']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.heroCard}
                        >
                            <View style={styles.heroTop}>
                                <Text style={styles.heroTitle}>Horaires de Prière</Text>
                                <Text style={styles.heroSubtitle}>
                                    <Ionicons name="location" size={14} color="#FFF" /> {cityName || 'Localisation...'}
                                </Text>
                            </View>

                            <View style={styles.heroBottom}>
                                <View>
                                    <Text style={styles.nextLabel}>PROCHAINE PRIÈRE</Text>
                                    <Text style={styles.nextPrayerName}>{nextPrayer?.prayer || '--'}</Text>
                                </View>
                                <View style={styles.countdownContainer}>
                                    <Ionicons name="time-outline" size={28} color={Colors.secondary} />
                                    <Text style={styles.countdownText}>{nextPrayer?.remaining || '--'}</Text>
                                </View>
                            </View>
                            <Ionicons name="moon" size={120} color="rgba(255,255,255,0.05)" style={styles.heroBgIcon} />
                        </LinearGradient>
                    </Animated.View>

                    {/* Prayer List */}
                    <View style={styles.listContainer}>
                        {prayerTimes && [
                            { name: 'Fajr', time: prayerTimes.fajr, icon: 'partly-sunny-outline' },
                            { name: 'Lever', time: prayerTimes.sunrise, icon: 'sunny-outline' }, // Shurooq
                            { name: 'Dhuhr', time: prayerTimes.dhuhr, icon: 'sunny' },
                            { name: 'Asr', time: prayerTimes.asr, icon: 'sunny' },
                            { name: 'Maghrib', time: prayerTimes.maghrib, icon: 'moon-outline' },
                            { name: 'Isha', time: prayerTimes.isha, icon: 'moon' },
                        ].map((item, index) => {
                            const isNext = nextPrayer?.prayer === item.name;
                            return (
                                <Animated.View
                                    key={index}
                                    entering={FadeInUp.delay(400 + index * 100).springify()}
                                >
                                    <View style={[styles.prayerRow, isNext && styles.prayerRowActive]}>
                                        <View style={styles.prayerInfo}>
                                            <View style={[styles.iconBox, isNext ? styles.iconBoxActive : null]}>
                                                <Ionicons name={item.icon as any} size={22} color={isNext ? '#FFF' : Colors.primary} />
                                            </View>
                                            <Text style={[styles.prayerName, isNext && styles.prayerNameActive]}>
                                                {item.name}
                                            </Text>
                                        </View>
                                        <Text style={[styles.prayerTime, isNext && styles.prayerTimeActive]}>
                                            {formatTime(item.time)}
                                        </Text>
                                    </View>
                                </Animated.View>
                            );
                        })}
                    </View>
                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    centered: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: Colors.primary,
        fontWeight: '600',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 50,
        marginBottom: 10,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    heroCard: {
        borderRadius: 25,
        padding: 30,
        marginBottom: 30,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
        position: 'relative',
        overflow: 'hidden',
    },
    heroTop: {
        marginBottom: 25,
    },
    heroTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    heroSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 6,
        fontWeight: '500',
    },
    heroBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    heroBgIcon: {
        position: 'absolute',
        right: -30,
        bottom: -30,
    },
    nextLabel: {
        color: Colors.secondary,
        fontSize: 13,
        fontWeight: 'bold',
        marginBottom: 8,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    nextPrayerName: {
        color: '#FFFFFF',
        fontSize: 36,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    countdownContainer: {
        alignItems: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.2)',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 15,
    },
    countdownText: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 2,
    },
    listContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        borderRadius: 25,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    prayerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 15,
        borderRadius: 18,
        marginBottom: 5,
    },
    prayerRowActive: {
        backgroundColor: Colors.secondary + '15', // Light gold highlight
        borderWidth: 1,
        borderColor: Colors.secondary + '40',
    },
    prayerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconBoxActive: {
        backgroundColor: Colors.primary,
    },
    prayerName: {
        fontSize: 18,
        color: '#555',
        fontWeight: '600',
    },
    prayerNameActive: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    prayerTime: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
        fontVariant: ['tabular-nums'],
    },
    prayerTimeActive: {
        color: Colors.primary,
    },
    errorText: {
        marginTop: 20,
        fontSize: 18,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 30,
        fontWeight: '500',
    },
    retryButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 30,
        marginBottom: 15,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    retryText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    backButton: {
        padding: 15,
    },
    backText: {
        color: Colors.text,
        fontSize: 16,
        fontWeight: '500',
    }
});
