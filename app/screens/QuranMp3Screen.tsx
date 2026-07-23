import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { curatedReciters } from '../../data/curatedReciters';
import { QuranAudioService, Reciter } from '../../services/QuranAudioService';

const { width } = Dimensions.get('window');
const numColumns = 3;
const gridPadding = 20;
const itemSpacing = 16;
const itemWidth = (width - gridPadding * 2 - itemSpacing * (numColumns - 1)) / numColumns;

type ReciterWithImage = Reciter & { image: any };

export default function QuranMp3Screen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [reciters, setReciters] = useState<ReciterWithImage[]>([]);

  useEffect(() => {
    loadReciters();
  }, []);

  const loadReciters = async () => {
    setIsLoading(true);
    const allReciters = await QuranAudioService.getReciters();

    const matched = curatedReciters
      .map((curated) => {
        const full = allReciters.find((r) => r.id === curated.id);
        if (!full) return null;
        return { ...full, name: curated.name, image: curated.image };
      })
      .filter((r): r is ReciterWithImage => r !== null);

    setReciters(matched);
    setIsLoading(false);
  };

  const handleSelect = async (reciter: ReciterWithImage) => {
    const { image, ...reciterData } = reciter;
    await QuranAudioService.setSelectedReciter(reciterData);
    router.push('/screens/QuranMp3PlayerScreen' as any);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Coran MP3</Text>
          <Text style={styles.headerSubtitle}>Choisissez un récitateur</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={reciters}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.delay(60 * index).springify()} style={{ width: itemWidth }}>
            <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => handleSelect(item)}>
              <Image source={item.image} style={styles.avatar} />
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontWeight: '500',
  },
  grid: {
    padding: gridPadding,
    paddingBottom: 40,
  },
  row: {
    justifyContent: 'flex-start',
    gap: itemSpacing,
  },
  card: {
    alignItems: 'center',
    marginBottom: 26,
  },
  avatar: {
    width: itemWidth - 12,
    height: itemWidth - 12,
    borderRadius: (itemWidth - 12) / 2,
    borderWidth: 2,
    borderColor: Colors.secondary,
    marginBottom: 8,
  },
  name: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 2,
  },
});
