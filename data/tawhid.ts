export interface TawhidBook {
    id: string;
    title: string;
    arabicTitle: string;
    author: string;
    description: string;
    pdfSource: any;
    audios: {
        id: number;
        title: string;
        source: any;
    }[];
}

export const tawhidBooks: TawhidBook[] = [
    {
        id: 'ussul-uth-thalata',
        title: 'Les Trois Fondements',
        arabicTitle: 'الأصول الثلاثة',
        author: 'Muhammad Ibn Abd al-Wahhab',
        description: 'Un livre essentiel expliquant les trois questions posées dans la tombe : Qui est ton Seigneur ? Quelle est ta religion ? Qui est ton Prophète ?',
        pdfSource: require('./Ussul-uth-thalata/Al-Ussul-ath-Thalata.pdf'),
        audios: [
            { id: 1, title: 'Introduction', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%201.mp3' } },
            { id: 2, title: 'Partie 2', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%202.mp3' } },
            { id: 3, title: 'Partie 3', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%203.mp3' } },
            { id: 4, title: 'Partie 4', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%204.mp3' } },
            { id: 5, title: 'Partie 5', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%205.mp3' } },
            { id: 6, title: 'Partie 6', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%206.mp3' } },
            { id: 7, title: 'Partie 7', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%207.mp3' } },
            { id: 8, title: 'Partie 8', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%208.mp3' } },
            { id: 9, title: 'Partie 9', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%209.mp3' } },
            { id: 10, title: 'Partie 10', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%2010.mp3' } },
            { id: 11, title: 'Partie 11', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%2011.mp3' } },
            { id: 12, title: 'Partie 12', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%2012.mp3' } },
            { id: 13, title: 'Partie 13', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%2013.mp3' } },
            { id: 14, title: 'Partie 14', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Ussul-uth-thalata/Ussul-uth-thalata%2014.mp3' } },
        ]
    },
    {
        id: 'nawakhidul-islam',
        title: 'Les Annulatifs de l\'Islam',
        arabicTitle: 'نواقض الإسلام',
        author: 'Muhammad Ibn Abd al-Wahhab',
        description: 'Un livre important expliquant les dix actes qui annulent l\'Islam et font sortir une personne de la religion.',
        pdfSource: require('./Nawakhidul islam/nawakhidul-islam.pdf'),
        audios: [
            { id: 1, title: 'Introduction', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%201.mp3' } },
            { id: 2, title: 'Partie 2', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%202.mp3' } },
            { id: 3, title: 'Partie 3', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%203.mp3' } },
            { id: 4, title: 'Partie 4', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%204.mp3' } },
            { id: 5, title: 'Partie 5', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%205.mp3' } },
            { id: 6, title: 'Partie 6', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%206.mp3' } },
            { id: 7, title: 'Partie 7', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%207.mp3' } },
            { id: 8, title: 'Partie 8', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%208.mp3' } },
            { id: 9, title: 'Partie 9', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%209.mp3' } },
            { id: 10, title: 'Partie 10', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/Nawakhidul%20islam/nawaakhidul-islam%2010.mp3' } },
        ]
    },
    {
        id: 'soual-wal-jawab-fil-aqida',
        title: '50 Questions-Réponses sur la Aqida',
        arabicTitle: '٥٠ سؤلا وجوابا في العقيدة',
        author: 'Sheikh Muhammad Ibn Salih al-Uthaymin',
        description: 'Un livre de questions-réponses essentielles sur la croyance islamique (Aqida), couvrant les fondements de la foi.',
        pdfSource: require('./SouAl wal diawab fil hakhida/50-questions-aqida.pdf'),
        audios: [
            { id: 1, title: 'Introduction', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%201.mp3' } },
            { id: 2, title: 'Partie 2', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%202.mp3' } },
            { id: 3, title: 'Partie 3', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%203.mp3' } },
            { id: 4, title: 'Partie 4', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%204.mp3' } },
            { id: 5, title: 'Partie 5', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%205.mp3' } },
            { id: 6, title: 'Partie 6', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%206.mp3' } },
            { id: 7, title: 'Partie 7', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%207.mp3' } },
            { id: 8, title: 'Partie 8', source: { uri: 'https://raw.githubusercontent.com/Bint-Abdallah/quran-app-assets/main/SouAl%20wal%20diawab%20fil%20hakhida/SouAl%20wal%20diawab%20fil%20hakhida%208.mp3' } },
        ]
    },
    {
        id: 'Lamiya',
        title: 'Al-Qasida Al-Lamiyyah',
        arabicTitle: 'القصيدة اللامية',
        author: 'Cheikh Al-Islam Ibn Taymiyyah',
        description: 'Un poème célèbre et concis résumant la croyance (Aqida) des gens de la Sunna et du consensus.',
        pdfSource: require('./Lamiyya/lamiyya.pdf'),
        audios: [
        ]
    }
];
