import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import MiniPlayer from '../../components/MiniPlayer';
import { Colors } from '../../constants/Colors';

export default function PDFReaderScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const uri = Array.isArray(params.uri) ? params.uri[0] : params.uri;
    const title = Array.isArray(params.title) ? params.title[0] : params.title;

    const [pdfSource, setPdfSource] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadPdf = async () => {
            if (!uri) return;

            // Just use the URI directly. 
            // Note: If issues arise on iOS with file:// URIs, we might need to revisit this 
            // or use the new expo-file-system API (File/Directory).
            setPdfSource({ uri: uri });
            setIsLoading(false);
        };

        loadPdf();
    }, [uri]);

    if (!uri) {
        return (
            <View style={styles.centerContainer}>
                <Text>Aucune URI PDF fournie</Text>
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
                    <Text style={styles.headerTitle} numberOfLines={1}>{title || 'Lecture'}</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            {isLoading || !pdfSource ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <WebView
                    source={pdfSource}
                    style={styles.webview}
                    startInLoadingState={true}
                    renderLoading={() => (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={Colors.primary} />
                        </View>
                    )}
                    onError={(syntheticEvent) => {
                        const { nativeEvent } = syntheticEvent;
                        console.warn('WebView error: ', nativeEvent);
                    }}
                    originWhitelist={['*']}
                />
            )}
            <MiniPlayer />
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
    header: {
        backgroundColor: Colors.primary,
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        alignItems: 'center',
        marginBottom: 0,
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
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.secondary,
        flex: 1,
        textAlign: 'center',
    },
    webview: {
        flex: 1,
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
    },
});
