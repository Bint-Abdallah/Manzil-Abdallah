export interface ThemeColors {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textLight: string;
    cardBackground: string;
    border: string;
    tabBar: string;
    icon: string;
    iconInactive: string;
    shadow: string;
}

const common = {
    primary: '#1E4D2B', // Deep Green
    secondary: '#C5A059', // Gold
    accent: '#D4AF37', // Metallic Gold
};

export const Colors: { light: ThemeColors; dark: ThemeColors } & ThemeColors = {
    light: {
        ...common,
        background: '#F8F9FA',
        text: '#1A1A1A',
        textLight: '#FFFFFF',
        cardBackground: '#FFFFFF',
        border: '#E0E0E0',
        tabBar: '#FFFFFF',
        icon: '#1A1A1A',
        iconInactive: '#888888',
        shadow: '#000000',
    },
    dark: {
        ...common,
        background: '#121212',
        text: '#E0E0E0',
        textLight: '#FFFFFF',
        cardBackground: '#1E1E1E',
        border: '#333333',
        tabBar: '#1E1E1E',
        icon: '#E0E0E0',
        iconInactive: '#666666',
        shadow: '#000000',
    },
    // Backward compatibility for screens not yet refactored to use useTheme()
    ...common,
    background: '#F8F9FA',
    text: '#1A1A1A',
    textLight: '#FFFFFF',
    cardBackground: '#FFFFFF',
    border: '#E0E0E0',
    tabBar: '#FFFFFF',
    icon: '#1A1A1A',
    iconInactive: '#888888',
    shadow: '#000000',
};

export interface MushafThemeColors {
    background: string;
    text: string;
    verseMarker: string;
    verseMarkerText: string;
    border: string;
    bismillah: string;
    header: string;
    headerText: string;
    primary: string;
    paper: string;
    highlight: string;
    frameRed: string;
    frameBlack: string;
    frameGold: string;
    surahHeaderBg: string;
}

// Mushaf reading themes
export const MushafTheme: { light: MushafThemeColors; sepia: MushafThemeColors; dark: MushafThemeColors } = {
    light: {
        background: '#FFFFFF',
        text: '#1C1C1C',
        verseMarker: '#8B6914', // Gold-brown for verse numbers
        verseMarkerText: '#FFFFFF',
        border: '#D4B896',
        bismillah: '#1C1C1C',
        header: '#FFFFFF',
        headerText: '#8B6914',
        primary: '#8B6914',
        paper: '#FDFBF7',
        highlight: '#FFF9E6',
        // Frame specific colors
        frameRed: '#8B0000', // Deep red for border lines
        frameBlack: '#1C1C1C',
        frameGold: '#8B6914', // Gold-brown for accents
        surahHeaderBg: '#FCF6E0',
    },
    sepia: {
        background: '#F4ECD8',
        text: '#5B4636',
        verseMarker: '#8B6914',
        verseMarkerText: '#FFFFFF',
        border: '#D4B896',
        bismillah: '#5B4636',
        header: '#F4ECD8',
        headerText: '#5B4636',
        primary: '#8B6914',
        paper: '#FDF6E0',
        highlight: '#FFF9E6',
        frameRed: '#8B0000',
        frameBlack: '#5B4636',
        frameGold: '#D4AF37',
        surahHeaderBg: '#E8DCC4',
    },
    dark: {
        background: '#121212',
        text: '#E8E4D8',
        verseMarker: '#C5A059',
        verseMarkerText: '#1A1A1A',
        border: '#333333',
        bismillah: '#C5A059',
        header: '#1E1E1E',
        headerText: '#E8E4D8',
        primary: '#C5A059',
        paper: '#1E1E1E',
        highlight: '#333333',
        frameRed: '#CF6679',
        frameBlack: '#FFFFFF',
        frameGold: '#D4AF37',
        surahHeaderBg: '#1E1E1E',
    },
};
