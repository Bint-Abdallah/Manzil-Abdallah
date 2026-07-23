import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import quranData from '../data/quran_ar_fr.json';

export default function QuranPage() {
  const [verses, setVerses] = useState<any[]>([]);

  useEffect(() => {
    const sourate1 = quranData.find((s: any) => s.id === 1);
    if (sourate1) {
    setVerses(sourate1.verses);
  } else {
    console.warn("Sourate 1 introuvable !");
  }
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={verses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.verse}>
            <Text style={styles.arabic}>{item.text}</Text>
            <Text style={styles.french}>{item.translation}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  verse: {
    marginBottom: 16,
  },
  arabic: {
    fontSize: 24,
    textAlign: 'right',
    color: '#fff',
  },
  french: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 5,
  },
});
