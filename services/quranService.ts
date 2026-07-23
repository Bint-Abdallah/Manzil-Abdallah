import quranMetadata from '../data/quran_ar_fr.json';
import quranPagesData from '../data/quran_pages.json';
import quranUthmaniData from '../data/quran_uthmani_tashkeel.json';
import { MushafSurah, QuranUthmaniData, Surah, UthmaniVerse } from '../types/surah';

interface PageContent {
    surah: number;
    start: number;
    end: number;
}

interface QuranPage {
    page: number;
    content: PageContent[];
}

class QuranService {
    private uthmaniData: UthmaniVerse[];
    private metadata: Surah[];
    private mushafSurahs: Map<number, MushafSurah>;
    private pages: QuranPage[];

    constructor() {
        this.uthmaniData = (quranUthmaniData as QuranUthmaniData).quran;
        this.metadata = quranMetadata as Surah[];
        this.pages = quranPagesData as QuranPage[];
        this.mushafSurahs = new Map();
        this.initializeMushafData();
    }

    private initializeMushafData() {
        // Group verses by chapter
        const surahMap = new Map<number, UthmaniVerse[]>();

        this.uthmaniData.forEach(verse => {
            if (!surahMap.has(verse.chapter)) {
                surahMap.set(verse.chapter, []);
            }
            surahMap.get(verse.chapter)!.push(verse);
        });

        // Create MushafSurah objects with metadata
        surahMap.forEach((verses, chapterId) => {
            const meta = this.metadata.find(s => s.id === chapterId);
            if (meta) {
                this.mushafSurahs.set(chapterId, {
                    id: chapterId,
                    name: meta.name,
                    transliteration: meta.transliteration,
                    type: meta.type as 'Mecquoise' | 'Médinoise',
                    total_verses: meta.total_verses,
                    verses: verses.sort((a, b) => a.verse - b.verse)
                });
            }
        });
    }

    getSurahById(id: number): MushafSurah | undefined {
        return this.mushafSurahs.get(id);
    }

    getAllSurahs(): MushafSurah[] {
        return Array.from(this.mushafSurahs.values()).sort((a, b) => a.id - b.id);
    }

    getVersesBySurah(surahId: number): UthmaniVerse[] {
        const surah = this.mushafSurahs.get(surahId);
        return surah ? surah.verses : [];
    }

    getVerse(surahId: number, verseNumber: number): UthmaniVerse | undefined {
        const verses = this.getVersesBySurah(surahId);
        return verses.find(v => v.verse === verseNumber);
    }

    getTotalSurahs(): number {
        return this.mushafSurahs.size;
    }

    // Check if surah should display Bismillah (all except Surah 9 - At-Tawbah)
    shouldShowBismillah(surahId: number): boolean {
        return surahId !== 9;
    }

    // Page-based methods
    getPageContent(pageNumber: number): { verses: UthmaniVerse[], surahs: MushafSurah[] } {
        const pageData = this.pages.find(p => p.page === pageNumber);
        if (!pageData) return { verses: [], surahs: [] };

        const verses: UthmaniVerse[] = [];
        const surahs: MushafSurah[] = [];
        const surahIds = new Set<number>();

        pageData.content.forEach(item => {
            const surahVerses = this.getVersesBySurah(item.surah);
            const pageVerses = surahVerses.filter(v => v.verse >= item.start && v.verse <= item.end);
            verses.push(...pageVerses);

            if (!surahIds.has(item.surah)) {
                const surah = this.getSurahById(item.surah);
                if (surah) {
                    surahs.push(surah);
                    surahIds.add(item.surah);
                }
            }
        });

        return { verses, surahs };
    }

    getPageForSurah(surahId: number): number {
        const page = this.pages.find(p => p.content.some(c => c.surah === surahId && c.start === 1));
        // Fallback: finding the first page that contains any content of the surah if start:1 is not found (should not happen for valid surahs)
        if (!page) {
            const firstPage = this.pages.find(p => p.content.some(c => c.surah === surahId));
            return firstPage ? firstPage.page : 1;
        }
        return page.page;
    }

    getEndPageForSurah(surahId: number): number {
        // Find all pages containing content for this surah
        const surahPages = this.pages.filter(p => p.content.some(c => c.surah === surahId));
        if (surahPages.length === 0) return this.getPageForSurah(surahId);

        // Return the last page number
        return surahPages[surahPages.length - 1].page;
    }

    getPageForVerse(surahId: number, verseNumber: number): number {
        // Find the page that contains this verse
        const page = this.pages.find(p =>
            p.content.some(c =>
                c.surah === surahId &&
                verseNumber >= c.start &&
                verseNumber <= c.end
            )
        );

        if (page) return page.page;

        // Fallback: use the start page of the surah if specific verse page not found (shouldn't happen)
        return this.getPageForSurah(surahId);
    }

    getTotalPages(): number {
        return 604;
    }
}

export const quranService = new QuranService();
