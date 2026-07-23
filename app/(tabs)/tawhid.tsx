import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { tawhidBooks } from '../../data/tawhid';

export default function TawhidListScreen() {
    const router = useRouter();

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
                    <Text style={styles.headerTitle}>Bibliothèque du Tawhid</Text>
                    <View style={{ width: 24 }} />
                </View>
                <Text style={styles.headerSubtitle}>Livres sur le Monothéisme Islamique</Text>
            </View>

            <FlatList
                data={tawhidBooks}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => router.push({ pathname: '/screens/BookDetailScreen', params: { bookId: item.id } })}
                    >
                        <View style={styles.iconContainer}>
                            <Ionicons name="book" size={32} color={Colors.primary} />
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.bookTitle}>{item.title}</Text>
                            <Text style={styles.arabicTitle}>{item.arabicTitle}</Text>
                            <Text style={styles.author}>Par {item.author}</Text>
                        </View>

                        <Ionicons name="chevron-forward" size={20} color={Colors.primary} style={{ opacity: 0.5 }} />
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
        fontSize: 14,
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
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 12,
        backgroundColor: 'rgba(30, 77, 43, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    infoContainer: {
        flex: 1,
        marginRight: 10,
    },
    bookTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    arabicTitle: {
        fontSize: 16,
        color: Colors.primary,
        fontFamily: 'NotoNaskhArabic_700Bold',
        marginBottom: 4,
    },
    author: {
        fontSize: 12,
        color: 'gray',
        fontStyle: 'italic',
    },
});
