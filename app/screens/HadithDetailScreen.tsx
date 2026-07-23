import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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

export default function HadithDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const hadithId = Array.isArray(params.hadithId) ? parseInt(params.hadithId[0]) : parseInt(params.hadithId as string);

    const hadith = hadithsData.find(h => h.id === hadithId);

    if (!hadith) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>Hadith introuvable</Text>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={{ color: Colors.primary }}>Retour</Text>
                </TouchableOpacity>
            </View>
        );
    }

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
                    <Text style={styles.headerTitle}>Hadith {hadith.hadithNumber}</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.title}>{hadith.title}</Text>
                    <Text style={styles.narrator}>{hadith.narrator}</Text>
                    <Text style={styles.arabicText}>{hadith.textAr}</Text>
                    <View style={styles.divider} />
                    <Text style={styles.text}>{hadith.text}</Text>
                    <Text style={styles.source}>{hadith.source}</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 18,
        color: Colors.text,
        marginBottom: 20,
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
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.secondary,
    },
    content: {
        padding: 20,
    },
    card: {
        backgroundColor: Colors.cardBackground,
        borderRadius: 15,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderTopWidth: 4,
        borderTopColor: Colors.secondary,
    },
    narrator: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: 10,
        textAlign: 'center',
    },
    arabicText: {
        fontSize: 24,
        color: Colors.text,
        lineHeight: 40,
        marginBottom: 20,
        textAlign: 'right',
        fontFamily: 'NotoNaskhArabic_400Regular', // Using the font available in project
        writingDirection: 'rtl',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.secondary,
        marginVertical: 20,
        opacity: 0.3,
    },
    text: {
        fontSize: 18,
        color: Colors.text,
        lineHeight: 28,
        textAlign: 'justify',
        marginBottom: 15,
    },
    source: {
        fontSize: 12,
        color: 'gray',
        textAlign: 'right',
        fontStyle: 'italic',
    },
});
