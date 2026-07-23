import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import hadithsData from '../../data/hadiths.json';

type Hadith = {
    id: number;
    hadithNumber: number;
    title: string;
    source: string;
    text: string;
    textAr: string;
    narrator: string;
};

export default function HadithListScreen() {
    const [hadiths, setHadiths] = useState<Hadith[]>([]);
    const router = useRouter();

    useEffect(() => {
        setHadiths(hadithsData);
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTopRow}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="arrow-back" size={24} color={Colors.secondary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>40 Hadiths</Text>
                    <View style={{ width: 24 }} />
                </View>
                <Text style={styles.headerSubtitle}>Imam An-Nawawi</Text>
            </View>
            <FlatList
                data={hadiths}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                numColumns={2}
                key={2} // Force re-render for grid
                columnWrapperStyle={styles.columnWrapper}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => router.push({ pathname: '/screens/HadithDetailScreen', params: { hadithId: item.id } } as any)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.cardHeader}>
                            <View style={styles.numberBadge}>
                                <Text style={styles.number}>{item.hadithNumber}</Text>
                            </View>
                            <Text style={styles.gameTitle} numberOfLines={3}>{item.title}</Text>
                        </View>
                    </TouchableOpacity>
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
        marginBottom: 10,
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
        fontSize: 16,
        color: Colors.textLight,
        opacity: 0.8,
    },
    listContent: {
        padding: 15,
    },
    card: {
        backgroundColor: Colors.cardBackground,
        borderRadius: 16,
        padding: 12,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        flex: 1,
        marginHorizontal: 5,
        minHeight: 120, // Uniform height
        alignItems: 'center',
        justifyContent: 'center', // Center content
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 5,
    },
    cardHeader: {
        alignItems: 'center',
        width: '100%',
    },
    numberBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    number: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    gameTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.text,
        textAlign: 'center',
        lineHeight: 18,
    },
    narrator: {
        fontSize: 10,
        color: Colors.textLight,
        marginTop: 5,
        textAlign: 'center',
    },
});
