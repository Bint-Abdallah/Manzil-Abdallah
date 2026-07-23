import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Dimensions, Image, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInRight, FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';

const { width } = Dimensions.get('window');

import quranData from '../../data/quran_ar_fr.json';

// Helper to get day of year
const getDayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

// Hijri month names in Arabic
const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabi\' al-Awwal', 'Rabi\' al-Thani',
  'Jumada al-Ula', 'Jumada al-Thania', 'Rajab', 'Sha\'ban',
  'Ramadan', 'Shawwal', 'Dhul Qi\'dah', 'Dhul Hijjah'
];

// Gregorian to Hijri conversion (Kuwaiti algorithm)
const getHijriDate = (): string => {
  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth();
  const year = today.getFullYear();

  const jd = Math.floor((11 * year + 3) / 30) + 354 * year + 30 * month
    - Math.floor((month - 1) / 2) + day + 1948440 - 385;

  // Use Intl if available for more accuracy
  try {
    const formatter = new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(today);
    const hijriDay = parts.find(p => p.type === 'day')?.value || '';
    const hijriMonth = parts.find(p => p.type === 'month')?.value || '';
    const hijriYear = parts.find(p => p.type === 'year')?.value || '';
    return `${hijriDay} ${hijriMonth} ${hijriYear} H`;
  } catch (e) {
    // Fallback: simple approximation
    const epoch = 1948439.5;
    const julianDay = Math.floor((1461 * (year + 4800 + Math.floor((month - 14) / 12))) / 4)
      + Math.floor((367 * (month - 2 - 12 * Math.floor((month - 14) / 12))) / 12)
      - Math.floor((3 * Math.floor((year + 4900 + Math.floor((month - 14) / 12)) / 100)) / 4)
      + day - 32075;
    const l = julianDay - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const remainder = l - 10631 * n + 354;
    const j = (Math.floor((10985 - remainder) / 5316)) * (Math.floor((50 * remainder) / 17719))
      + (Math.floor(remainder / 5670)) * (Math.floor((43 * remainder) / 15238));
    const remainderL = remainder - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50))
      - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const hijriM = Math.floor((24 * remainderL) / 709);
    const hijriD = remainderL - Math.floor((709 * hijriM) / 24);
    const hijriY = 30 * n + j - 30;
    const monthName = HIJRI_MONTHS[(hijriM - 1) % 12] || '';
    return `${hijriD} ${monthName} ${hijriY} H`;
  }
};

export default function HomeScreen() {
  const router = useRouter();

  // Dynamic Surah Selection
  const dayOfYear = getDayOfYear();
  // Use day of year to cycle through 114 surahs.
  // (dayOfYear % 114) gives 0-113, so we add 1 for 1-based index if needed,
  // or use as array index if data is 0-indexed.
  // quranData array is 0-indexed (0 = Al-Fatiha).
  const surahIndex = (dayOfYear % 114);
  const dailySurah = quranData[surahIndex];

  const features = [
    {
      id: 'quran',
      title: 'Coran',
      subtitle: 'Lecture, MP3 & Ramadan',
      icon: 'book',
      route: '/(tabs)/coran',
      color: Colors.secondary,
    },

    {
      id: 'azkars',
      title: 'Azkars',
      subtitle: 'Invocations & Rappels',
      icon: 'hands',
      iconSet: 'fa5',
      route: '/(tabs)/azkars',
      color: Colors.primary,
    },
    {
      id: 'hadith',
      title: 'Hadiths',
      subtitle: 'Sagesse Prophétique',
      icon: 'chatbubbles',
      route: '/(tabs)/hadiths',
      color: Colors.primary,
    },

    {
      id: 'tawhid',
      title: 'Tawhid',
      subtitle: 'Monothéisme (Tawhid)',
      icon: 'library',
      route: '/(tabs)/tawhid',
      color: Colors.secondary,
    },
    {
      id: 'prayer',
      title: 'Horaires Prières',
      subtitle: 'Calendrier Salat',
      icon: 'time',
      route: '/(tabs)/prieres',
      color: Colors.secondary,
    },
    {
      id: 'names',
      title: '99 Noms',
      subtitle: 'Asma-ul-Husna',
      icon: 'grid',
      route: '/(tabs)/noms',
      color: Colors.primary,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ImageBackground
        source={require('../../assets/images/islamic_pattern_bg.jpg')}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0.8)']}
          style={StyleSheet.absoluteFill}
        />
        <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
          {/* Header Section */}
          <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.header}>
            <View>
              <Text style={styles.greeting}>Assalamou Alaykoum</Text>
              <Text style={styles.date}>{getHijriDate()}</Text>
            </View>
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={() => router.push('/screens/TasbihScreen' as any)}
            >
              <Image
                source={require('../../assets/tasbih-icon.png')}
                style={styles.tasbihIcon}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Hero Card */}
          <Animated.View entering={FadeInUp.delay(400).springify()}>
            <TouchableOpacity
              style={styles.heroCardShadow}
              onPress={() => router.push({ pathname: '/screens/MushafReaderScreen', params: { surahId: dailySurah.id } } as any)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[Colors.primary, '#14361F', '#0A1F12']} // Deep Green Gradient
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroCard}
              >
                <View style={styles.heroContent}>
                  <View>
                    <Text style={styles.heroLabel}>Sourate du Jour</Text>
                    <Text style={styles.heroTitle}>{dailySurah.transliteration}</Text>
                    <Text style={styles.heroSubtitle}>{dailySurah.type} • {dailySurah.total_verses} Versets</Text>
                  </View>
                  <View style={styles.ornamentContainer}>
                    <Text style={styles.surahArabicName}>{dailySurah.name}</Text>
                    <Ionicons name="ellipse-outline" size={120} color="rgba(255,255,255,0.05)" style={styles.ornamentIcon} />
                  </View>
                </View>
                <View style={styles.heroFooter}>
                  <Text style={styles.readMore}>Lire maintenant</Text>
                  <Ionicons name="arrow-forward-circle" size={24} color={Colors.secondary} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Features Grid */}
          <Animated.Text entering={FadeInRight.delay(600)} style={styles.sectionTitle}>Explorer</Animated.Text>
          <View style={styles.grid}>
            {features.map((feature, index) => (
              <Animated.View
                key={feature.id}
                entering={FadeInUp.delay(700 + index * 100).springify()}
                style={styles.featureWrapper}
              >
                <TouchableOpacity
                  style={styles.featureCard}
                  onPress={() => router.push(feature.route as any)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconContainer, { backgroundColor: feature.color + '15' }]}>
                    {feature.iconSet === 'fa5' ? (
                      <FontAwesome5 name={feature.icon as any} size={24} color={feature.color} />
                    ) : (
                      <Ionicons name={feature.icon as any} size={28} color={feature.color} />
                    )}
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureSubtitle}>{feature.subtitle}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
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
  contentContainer: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800', // Extra bold
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  date: {
    fontSize: 15,
    color: Colors.secondary,
    marginTop: 4,
    fontWeight: '600',
  },
  avatarContainer: {
    padding: 0,
  },
  tasbihIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  heroCardShadow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 35,
    borderRadius: 24,
  },
  heroCard: {
    borderRadius: 24,
    padding: 25,
    overflow: 'hidden',
    position: 'relative',
    height: 180,
    justifyContent: 'center',
  },
  heroContent: {
    zIndex: 1,
  },
  heroLabel: {
    color: Colors.secondary,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    marginBottom: 15,
    fontWeight: '500',
  },

  ornamentContainer: {
    position: 'absolute',
    right: -10,
    bottom: -10,
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  surahArabicName: {
    fontFamily: 'NotoNaskhArabic_400Regular', // Ensure this font is loaded or use default
    fontSize: 80,
    color: 'rgba(255,255,255,0.1)',
    position: 'absolute',
    zIndex: 1,
  },
  ornamentIcon: {
    opacity: 0.1,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 'auto',
  },
  readMore: {
    color: Colors.secondary,
    fontWeight: 'bold',
    marginRight: 8,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 15,
    marginLeft: 5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureWrapper: {
    width: '48%',
    marginBottom: 15,
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 20,
    height: 140,
    justifyContent: 'center',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 6,
  },
  featureSubtitle: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
});
