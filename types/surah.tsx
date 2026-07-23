export interface Verse {
  id: number;
  text: string;
  translation: string;
}

export interface Surah {
  id: number;
  name: string;
  transliteration: string;
  type: string;
  total_verses: number;
  verses: Verse[];
}

// Uthmani data format
export interface UthmaniVerse {
  chapter: number;
  verse: number;
  text: string;
}

export interface QuranUthmaniData {
  quran: UthmaniVerse[];
}

// Grouped surah data for Mushaf reader
export interface MushafSurah {
  id: number;
  name: string;
  transliteration: string;
  type: 'Mecquoise' | 'Médinoise';
  total_verses: number;
  verses: UthmaniVerse[];
}
