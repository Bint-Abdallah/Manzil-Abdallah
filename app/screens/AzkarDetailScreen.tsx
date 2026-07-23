import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { getCategoryStyle, HusnCategory, HusnItem } from '../../data/husnTypes';

const husnData: { English: HusnCategory[] } = require('../../data/husn_grouped_fr.json');
const FAVORITES_KEY = 'AZKAR_FAVORITES';

// Some entries in the source data wrap the whole text in redundant
// parentheses (sometimes doubled, e.g. "((...))"), possibly followed by
// trailing punctuation. Strip only parentheses/brackets found at the very
// start and very end of the text, leaving any in the middle untouched.
const stripOuterParens = (text: string): string => {
    const trimmed = text.trim();
    // Only touch the ends when the text actually starts wrapped in a
    // parenthesis/bracket — otherwise a legitimate note like "(3 fois)"
    // sitting at the end of a normal sentence would get stripped too.
    if (!/^[([]/.test(trimmed)) return trimmed;
    let result = trimmed.replace(/^[([]+\s*/, '');
    result = result.replace(/\s*[)\]]+\s*([.…]*)$/, '$1');
    return result.trim();
};

export default function AzkarDetailScreen() {
  const router = useRouter();
  const { categoryId } = useLocalSearchParams();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const category = useMemo(() => {
    return husnData.English.find(c => String(c.ID) === String(categoryId));
  }, [categoryId]);

  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
      if (raw) {
        try {
          setFavorites(new Set(JSON.parse(raw)));
        } catch (e) {
          // ignore corrupt storage
        }
      }
    });
  }, []);

  const toggleFavorite = (key: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(next))).catch(() => { });
      return next;
    });
  };

  const shareItem = async (arabicText: string, translation: string) => {
    try {
      await Share.share({
        message: translation ? `${arabicText}\n\n${translation}` : arabicText,
      });
    } catch (e) {
      // ignore
    }
  };

  if (!category) {
    return (
      <View style={styles.errorContainer}>
        <Text style={{ color: '#666' }}>Catégorie introuvable.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: Colors.primary, fontWeight: 'bold' }}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const style = getCategoryStyle(category.TITLE);

  const renderItem = ({ item, index }: { item: HusnItem; index: number }) => {
    const arabicText = stripOuterParens(item.ARABIC_TEXT || item.Text || '');
    const phonetic = stripOuterParens(item.LANGUAGE_ARABIC_TRANSLATED_TEXT || '');
    const translation = stripOuterParens(item.TRANSLATED_TEXT || '');
    const repeat = item.REPEAT || 1;
    const favKey = `${category.ID}-${item.ID ?? index}`;
    const isFavorite = favorites.has(favKey);

    // Detect and separate Bismillah from main arabic text
    const BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ';
    const hasBismillah = arabicText.startsWith(BISMILLAH);
    const mainArabic = hasBismillah ? arabicText.replace(BISMILLAH, '').trim() : arabicText;

    return (
      <Animated.View
        entering={FadeInUp.delay(60 + index * 30).springify()}
        style={styles.card}
      >
        {/* Top row: index + actions */}
        <View style={styles.cardTopRow}>
          <Text style={[styles.indexText, { color: style.color }]}>#{index + 1}</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={() => toggleFavorite(favKey)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorite ? style.color : '#94A3B8'}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareItem(arabicText, translation)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="share-outline" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Category / subtitle pill */}
        {(item.SUBTITLE || category.TITLE) && (
          <View style={[styles.subtitlePill, { backgroundColor: style.color }]}>
            <Text style={styles.subtitlePillText} numberOfLines={1}>
              {(item.SUBTITLE || category.TITLE).toUpperCase()}
            </Text>
          </View>
        )}

        {/* Arabic Text */}
        {arabicText.length > 0 && (
          <View style={hasBismillah ? styles.surahArabicContainer : styles.arabicContainer}>
            {hasBismillah && (
              <Text style={styles.bismillahText}>{BISMILLAH}</Text>
            )}
            <Text style={styles.arabicText}>{mainArabic}</Text>
          </View>
        )}

        {/* Phonetic */}
        {phonetic.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Phonétique</Text>
            <Text style={styles.phoneticText}>{phonetic}</Text>
          </View>
        )}

        {/* Translation */}
        {translation.length > 0 && (
          <View style={[styles.section, { marginTop: phonetic.length > 0 ? 12 : 0 }]}>
            <Text style={styles.sectionLabel}>Traduction</Text>
            <Text style={styles.translationText}>{translation}</Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          <View style={[styles.repeatPill, { backgroundColor: style.color }]}>
            <Text style={styles.repeatPillText}>{repeat}</Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Colored Header */}
      <LinearGradient
        colors={[style.color, style.color + 'BB']}
        style={styles.headerGradient}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Ionicons name={style.icon as any} size={30} color="#FFF" />
          <View style={{ width: 40 }} />
        </View>
        <Text style={styles.headerTitle} numberOfLines={2}>{category.TITLE}</Text>
        <Text style={styles.headerSubtitle}>
          {category.TEXT.length} {category.TEXT.length > 1 ? 'invocations' : 'invocation'}
        </Text>
      </LinearGradient>

      <FlatList
        data={category.TEXT}
        keyExtractor={(item, i) => `${item.ID ?? i}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerGradient: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 6,
    lineHeight: 32,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  listContent: { padding: 16, paddingBottom: 50 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  indexText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  subtitlePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 14,
  },
  subtitlePillText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  arabicContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
  },
  surahArabicContainer: {
    backgroundColor: 'transparent',
    padding: 0,
    paddingBottom: 10,
  },
  bismillahText: {
    fontFamily: 'NotoNaskhArabic_700Bold',
    fontSize: 22,
    color: '#B45309',
    textAlign: 'center',
    marginBottom: 14,
    letterSpacing: 1,
  },
  arabicText: {
    fontFamily: 'NotoNaskhArabic_700Bold',
    fontSize: 26,
    color: Colors.primary,
    textAlign: 'right',
    lineHeight: 50,
  },
  section: {},
  sectionLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  phoneticText: {
    fontSize: 14,
    color: '#475569',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  translationText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  repeatPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatPillText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
