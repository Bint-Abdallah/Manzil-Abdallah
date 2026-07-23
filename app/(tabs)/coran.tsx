import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';

const gridOptions = [
  {
    id: 'quran',
    title: 'Lire le Coran',
    subtitle: 'Réciter & méditer',
    cta: 'Commencer',
    image: require('../../assets/coran.png'),
    route: '/screens/surahListScreen',
  },
  {
    id: 'quranmp3',
    title: 'Coran MP3',
    subtitle: 'Écouter les sourates',
    cta: 'Écouter',
    image: require('../../assets/mp3.jpg'),
    route: '/screens/QuranMp3Screen',
  },
];

const featuredOption = {
  id: 'ramadan',
  title: 'Programme Ramadan',
  subtitle: 'Suivi quotidien du jeûne',
  route: '/screens/RamadanProgramScreen',
};

export default function QuranHubScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.secondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Coran</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.headerSubtitle}>Lecture, écoute & Ramadan</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.gridRow}>
          {gridOptions.map((option, index) => (
            <Animated.View
              key={option.id}
              entering={FadeInDown.delay(150 + index * 120).springify()}
              style={styles.gridCardFlex}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.gridCard}
                onPress={() => router.push(option.route as any)}
              >
                <View style={styles.gridCardImageWrap}>
                  <View style={styles.gridCardGlow} />
                  <Image source={option.image} style={styles.gridCardImage} resizeMode="contain" />
                </View>
                <Text style={styles.title}>{option.title}</Text>
                <Text style={styles.subtitle}>{option.subtitle}</Text>
                <View style={styles.pillButton}>
                  <Text style={styles.pillButtonText}>{option.cta}</Text>
                  <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(390).springify()}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.featuredCard}
            onPress={() => router.push(featuredOption.route as any)}
          >
            <Image
              source={require('../../assets/images/ramadan_illustration.png')}
              style={styles.featuredImage}
              resizeMode="contain"
            />
            <View style={styles.featuredTextBlock}>
              <View style={styles.featuredIconContainer}>
                <Ionicons name="moon" size={20} color={Colors.secondary} />
              </View>
              <Text style={styles.featuredTitle}>{featuredOption.title}</Text>
              <Text style={styles.featuredSubtitle}>{featuredOption.subtitle}</Text>
              <View style={styles.featuredCta}>
                <Text style={styles.featuredCtaText}>Voir le programme</Text>
                <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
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
    marginBottom: 4,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    opacity: 0.8,
  },
  content: {
    padding: 20,
    paddingTop: 10,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  gridCardFlex: {
    flex: 1,
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  gridCardImageWrap: {
    width: '100%',
    height: 140,
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCardGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary + '14',
  },
  gridCardImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
    marginBottom: 14,
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary + '12',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  pillButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  featuredCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 24,
    overflow: 'hidden',
    minHeight: 170,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  featuredImage: {
    width: 150,
    height: 150,
    marginLeft: -10,
  },
  featuredTextBlock: {
    flex: 1,
    paddingVertical: 20,
    paddingRight: 20,
  },
  featuredIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featuredSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginBottom: 16,
  },
  featuredCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.secondary,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 30,
    alignSelf: 'flex-start',
  },
  featuredCtaText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
});
