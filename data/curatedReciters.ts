export interface CuratedReciter {
  id: number;
  name: string;
  image: any;
}

// Reciters already illustrated with a local photo in the app, matched to their
// mp3quran.net reciter id so we can still stream from the same source.
export const curatedReciters: CuratedReciter[] = [
  { id: 123, name: 'Mishary Al-Afasy', image: require('../assets/mishary.png') },
  { id: 54, name: 'Abdul Rahman Al-Sudais', image: require('../assets/sudais.png') },
  { id: 102, name: 'Maher Al-Muaiqly', image: require('../assets/maher-al-mueaqly.png') },
  { id: 31, name: 'Saud Al-Shuraim', image: require('../assets/saoud-shuraim.png') },
  { id: 112, name: 'Mohamed Al-Minshawi', image: require('../assets/minshawi.jpg') },
  { id: 30, name: 'Saad Al-Ghamdi', image: require('../assets/saad-al-ghamdi.jpeg') },
  { id: 51, name: 'Abdul Basit Abdul Samad', image: require('../assets/abdulbaset.jpg') },
  { id: 92, name: 'Yasser Al-Dosari', image: require('../assets/yasser.jpeg') },
  { id: 118, name: 'Mahmoud Al-Husary', image: require('../assets/Shaykh_Mahmud_Khalil_al-Husary.webp') },
  { id: 76, name: 'Ali Jaber', image: require('../assets/jaber.jpg') },
  { id: 74, name: 'Ali Al-Huthaifi', image: require('../assets/huthaify.jpg') },
  { id: 59, name: 'Abdullah Al-Matrood', image: require('../assets/matrood.jpg') },
  { id: 107, name: 'Muhammad Al-Luhaidan', image: require('../assets/Muhammad-Al-Luhaidan.jpeg') },
  { id: 160, name: 'Adel Al-Kalbani', image: require('../assets/Adel-Al-Kalbani.png') },
  { id: 254, name: 'Badr Al-Turki', image: require('../assets/badr-al-turki.webp') },
];
