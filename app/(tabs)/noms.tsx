import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, LayoutAnimation, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import namesData from '../../data/99_names.json';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Name = {
    id: number;
    arabic: string;
    transliteration: string;
    meaning: string;
    description?: string;
};

export default function NamesListScreen() {
    const [names, setNames] = useState<Name[]>([]);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        setNames(namesData);
    }, []);

    const toggleExpand = (id: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedId(expandedId === id ? null : id);
    };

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
                    <Text style={styles.headerTitle}>99 Noms d'Allah</Text>
                    <View style={{ width: 24 }} />
                </View>
                <Text style={styles.headerSubtitle}>Asma-ul-Husna</Text>
            </View>
            <FlatList
                data={names}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                    const isExpanded = expandedId === item.id;
                    return (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => toggleExpand(item.id)}
                            activeOpacity={0.8}
                        >
                            <View style={styles.cardHeader}>
                                <View style={styles.numberContainer}>
                                    <Text style={styles.number}>{item.id}</Text>
                                </View>
                                <View style={styles.textContainer}>
                                    <Text style={styles.arabic}>{item.arabic}</Text>
                                    <Text style={styles.transliteration}>{item.transliteration}</Text>
                                    <Text style={styles.meaning}>{item.meaning}</Text>
                                </View>
                                <Ionicons
                                    name={isExpanded ? "chevron-up" : "chevron-down"}
                                    size={24}
                                    color={Colors.primary}
                                />
                            </View>
                            {isExpanded && item.description && (
                                <View style={styles.descriptionContainer}>
                                    <View style={styles.divider} />
                                    <Text style={styles.description}>{item.description}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                }}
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
        fontSize: 28,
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
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: Colors.secondary,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    numberContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    number: {
        color: Colors.secondary,
        fontWeight: 'bold',
        fontSize: 14,
    },
    textContainer: {
        flex: 1,
    },
    arabic: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.primary,
        textAlign: 'right',
        marginBottom: 5,
        fontFamily: 'NotoNaskhArabic_700Bold',
    },
    transliteration: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    meaning: {
        fontSize: 14,
        color: 'gray',
        fontStyle: 'italic',
    },
    descriptionContainer: {
        marginTop: 10,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.secondary,
        opacity: 0.3,
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        color: Colors.text,
        lineHeight: 22,
        textAlign: 'justify',
    },
});
