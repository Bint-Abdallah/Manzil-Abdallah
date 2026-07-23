import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { QuranAudioService, Reciter } from '../../services/QuranAudioService';

export default function ReciterSelectionModal() {
  const router = useRouter();
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [filteredReciters, setFilteredReciters] = useState<Reciter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const fetchedReciters = await QuranAudioService.getReciters();
    // Sort alphabetically by name
    fetchedReciters.sort((a, b) => a.name.localeCompare(b.name));
    setReciters(fetchedReciters);
    setFilteredReciters(fetchedReciters);

    const saved = await QuranAudioService.getSelectedReciter();
    if (saved) {
      setSelectedId(saved.id);
    }
    setIsLoading(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredReciters(reciters);
      return;
    }
    const lowerQuery = query.toLowerCase();
    setFilteredReciters(
      reciters.filter(r => r.name.toLowerCase().includes(lowerQuery))
    );
  };

  const handleSelect = async (reciter: Reciter) => {
    setSelectedId(reciter.id);
    await QuranAudioService.setSelectedReciter(reciter);
    router.back();
  };

  const renderItem = ({ item }: { item: Reciter }) => {
    const isSelected = selectedId === item.id;
    return (
      <TouchableOpacity 
        style={[styles.item, isSelected && styles.itemSelected]} 
        onPress={() => handleSelect(item)}
      >
        <View style={styles.iconContainer}>
          <Ionicons name="person" size={24} color={isSelected ? Colors.primary : '#94A3B8'} />
        </View>
        <View style={styles.infoContainer}>
          <Text style={[styles.name, isSelected && styles.nameSelected]}>{item.name}</Text>
          <Text style={styles.details}>{item.moshaf[0]?.name || 'Standard'}</Text>
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.title}>Choisir un récitateur</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher (ex: Mishary...)"
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#94A3B8"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={filteredReciters}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          initialNumToRender={20}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  itemSelected: {
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
  },
  nameSelected: {
    color: '#0F172A',
  },
  details: {
    fontSize: 13,
    color: '#64748B',
  },
});
