import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import { Dimensions, FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { getCategoryStyle, HusnCategory } from '../../data/husnTypes';

const { width } = Dimensions.get('window');

// Import the dataset
const husnData: { English: HusnCategory[] } = require('../../data/husn_grouped_fr.json');

// Calculate item size for 3 columns with padding
const numColumns = 3;
const padding = 16;
const itemSpacing = 12;
const itemWidth = (width - padding * 2 - itemSpacing * (numColumns - 1)) / numColumns;

export default function AzkarsCategoryScreen() {
  const router = useRouter();

  // Filter out categories that have no TEXT items
  const categories = useMemo(() => {
    return husnData.English.filter(cat => cat.TEXT && cat.TEXT.length > 0);
  }, []);

  const renderCategory = ({ item, index }: { item: HusnCategory; index: number }) => {
    const style = getCategoryStyle(item.TITLE);

    return (
      <Animated.View
        entering={FadeInDown.delay(30 * index).springify()}
        style={styles.cardContainer}
      >
        <TouchableOpacity
          style={[styles.card, { width: itemWidth }]}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: '/screens/AzkarDetailScreen',
              params: { categoryId: String(item.ID) },
            } as any)
          }
        >
          <View style={[styles.iconContainer, { backgroundColor: style.color + '15' }]}>
            <Ionicons name={style.icon as any} size={32} color={style.color} />
          </View>

          <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit>
            {item.TITLE}
          </Text>
          <View style={styles.badgeContainer}>
            <Text style={styles.subtitle}>{item.TEXT.length}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ImageBackground
        source={require('../../assets/images/islamic_pattern_bg.jpg')}
        style={styles.background}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.97)', 'rgba(255,255,255,1)']}
          style={StyleSheet.absoluteFill}
        />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Azkars</Text>
            <Text style={styles.headerSubtitle}>{categories.length} catégories • Hisnul Muslim</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <FlatList
          data={categories}
          keyExtractor={(item) => String(item.ID)}
          renderItem={renderCategory}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={20}
          numColumns={numColumns}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={
            <Animated.View entering={FadeInDown.delay(100)} style={styles.bannerCard}>
              <Text style={styles.bannerIcon}>📖</Text>
              <Text style={styles.bannerText}>
                Invocations authentiques tirées du Coran et de la Sunna
              </Text>
            </Animated.View>
          }
        />
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  background: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    fontWeight: '500',
  },
  listContent: { padding: padding, paddingBottom: 40 },
  columnWrapper: {
    justifyContent: 'flex-start',
    gap: itemSpacing,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  bannerIcon: { fontSize: 28, marginRight: 12 },
  bannerText: {
    flex: 1,
    fontSize: 14,
    color: Colors.primary,
    lineHeight: 20,
    fontWeight: '500',
  },
  cardContainer: { marginBottom: itemSpacing },
  card: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 12,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
    minHeight: 32, // Allow up to 2 lines
  },
  badgeContainer: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
});
