import * as FileSystem from 'expo-file-system/legacy';
import { HIZB_DATA } from '../data/hizbData';
import { notificationService } from './NotificationService';
import { quranService } from './quranService';

const STORAGE_FILE = `${FileSystem.documentDirectory}ramadan_program.json`;
const TOTAL_PAGES_QURAN = 604;

export type ProgramType = 'full' | 'partial';
export type PacingType = 'days' | 'pages' | 'juz' | 'hizb';

export interface RamadanDay {
    day: number;
    pages: number[]; // Array of page numbers to read
    completed: boolean;
    missed?: boolean; // True if the day was missed and schedule was shifted
    date: string | null; // ISO date string when completed or scheduled
    description?: string; // Optional description (e.g., "Juz 1", "Surah Al-Baqarah")
}

export interface RamadanProgram {
    startDate: string;
    totalDays: number;
    programType: ProgramType;
    startSurah?: number;
    endSurah?: number;
    pacingType: PacingType;
    pacingValue: number; // Value for the pacing type (e.g., 20 pages, 30 days, 1 juz)
    days: RamadanDay[];
    isInitialized: boolean;
}

class RamadanService {
    async saveProgram(program: RamadanProgram): Promise<void> {
        try {
            await FileSystem.writeAsStringAsync(STORAGE_FILE, JSON.stringify(program));
        } catch (error) {
            console.error('Error saving Ramadan program:', error);
        }
    }

    async loadProgram(): Promise<RamadanProgram | null> {
        try {
            const fileInfo = await FileSystem.getInfoAsync(STORAGE_FILE);
            if (!fileInfo.exists) return null;

            const content = await FileSystem.readAsStringAsync(STORAGE_FILE);
            return JSON.parse(content);
        } catch (error) {
            console.error('Error loading Ramadan program:', error);
            return null;
        }
    }

    async resetProgram(): Promise<void> {
        try {
            const fileInfo = await FileSystem.getInfoAsync(STORAGE_FILE);
            if (fileInfo.exists) {
                await FileSystem.deleteAsync(STORAGE_FILE);
            }
        } catch (error) {
            console.error('Error resetting Ramadan program:', error);
        }
    }

    calculateProgram(
        programType: ProgramType,
        pacingType: PacingType,
        pacingValue: number,
        startSurah: number = 1,
        endSurah: number = 114
    ): RamadanProgram {
        let startPage = 1;
        let endPage = TOTAL_PAGES_QURAN;

        // Determine Start and End Pages based on Program Type
        if (programType === 'partial') {
            startPage = quranService.getPageForSurah(startSurah);
            endPage = quranService.getEndPageForSurah(endSurah);
        }

        const totalPagesToRead = endPage - startPage + 1;
        let totalDays = 0;
        let pagesPerDay = 0;

        // Calculate Logic based on Pacing Type
        if (pacingType === 'days') {
            // User specifies Total Days
            totalDays = pacingValue;
            pagesPerDay = Math.ceil(totalPagesToRead / totalDays);
        } else if (pacingType === 'pages') {
            // User specifies Pages per Day
            pagesPerDay = pacingValue;
            totalDays = Math.ceil(totalPagesToRead / pagesPerDay);
        } else if (pacingType === 'juz') {
            // User specifies Juz per Day (1 Juz = 2 Hizb)
            // We use the Hizb logic but step by pacingValue * 2
            // pagesPerDay = pacingValue * 20; // fallback descriptive - this is now handled in the hizb/juz block
        } else if (pacingType === 'hizb') {
            // User specifies Hizb per Day (approx 10 pages)
            // 1 Hizb approx 10 pages.
            // pagesPerDay = pacingValue * 10; // fallback descriptive - this is now handled in the hizb/juz block
        }

        const days: RamadanDay[] = [];

        if (pacingType === 'hizb' || pacingType === 'juz') {
            // Hizb/Juz-based calculation using defined ranges
            let startHizbIndex = 0;
            let endHizbIndex = 59;

            if (programType === 'partial') {
                const sHizb = HIZB_DATA.findIndex(h => h.endSurah >= startSurah || (h.startSurah === startSurah));
                if (sHizb !== -1) startHizbIndex = sHizb;

                const eHizb = HIZB_DATA.findIndex(h => h.endSurah >= endSurah);
                if (eHizb !== -1) endHizbIndex = eHizb;
            }

            // Determine Step Size
            const hizbsPerDay = pacingType === 'juz' ? pacingValue * 2 : pacingValue;

            const totalHizbsToRead = endHizbIndex - startHizbIndex + 1;
            totalDays = Math.ceil(totalHizbsToRead / hizbsPerDay);

            let currentHizbIdx = startHizbIndex;

            for (let i = 1; i <= totalDays; i++) {
                const dayHizbs = [];
                for (let h = 0; h < hizbsPerDay && currentHizbIdx <= endHizbIndex; h++) {
                    dayHizbs.push(HIZB_DATA[currentHizbIdx]);
                    currentHizbIdx++;
                }

                if (dayHizbs.length > 0) {
                    const dayPagesSet = new Set<number>();
                    dayHizbs.forEach(hizb => {
                        const sPage = quranService.getPageForVerse(hizb.startSurah, hizb.startVerse);
                        const ePage = quranService.getPageForVerse(hizb.endSurah, hizb.endVerse);
                        for (let p = sPage; p <= ePage; p++) {
                            dayPagesSet.add(p);
                        }
                    });

                    const dayPages = Array.from(dayPagesSet).sort((a, b) => a - b);
                    const firstH = dayHizbs[0].id;
                    const lastH = dayHizbs[dayHizbs.length - 1].id;

                    let description = '';
                    if (pacingType === 'hizb') {
                        description = firstH === lastH ? `Hizb ${firstH}` : `Hizb ${firstH}-${lastH}`;
                    } else {
                        // Juz Logic: 2 Hizbs = 1 Juz.
                        // Juz 1 = Hizb 1,2. Juz 2 = Hizb 3,4.
                        // Calculate Juz from Hizb ID: Math.ceil(HizbID / 2)
                        const startJuz = Math.ceil(firstH / 2);
                        const endJuz = Math.ceil(lastH / 2);
                        description = startJuz === endJuz ? `Juz ${startJuz}` : `Juz ${startJuz}-${endJuz}`;
                    }

                    days.push({
                        day: i,
                        pages: dayPages,
                        completed: false,
                        date: null,
                        description: description
                    });
                }
            }
        } else {
            // Standard Page/Juz Logic
            // If pacingType was hizb (but not in this block), totalDays is calc above.
            // But wait, I need to recalc totalDays if NOT hizb, which I did above.
            let dailyCurrentPage = startPage;

            for (let i = 1; i <= totalDays; i++) {
                const dayPages: number[] = [];
                const remainingPages = endPage - dailyCurrentPage + 1;

                let pagesToReadToday = pagesPerDay;
                if (i === totalDays) {
                    pagesToReadToday = remainingPages;
                } else if (remainingPages < pagesPerDay) {
                    pagesToReadToday = remainingPages;
                }


                for (let p = 0; p < pagesToReadToday && dailyCurrentPage <= endPage; p++) {
                    dayPages.push(dailyCurrentPage);
                    dailyCurrentPage++;
                }

                let description = '';
                // Description for days/pages pacing could remain empty or be Page-based

                days.push({
                    day: i,
                    pages: dayPages,
                    completed: false,
                    date: null,
                    description: description
                });
            }
        }

        return {
            startDate: new Date().toISOString(),
            totalDays,
            programType,
            startSurah: programType === 'partial' ? startSurah : 1,
            endSurah: programType === 'partial' ? endSurah : 114,
            pacingType,
            pacingValue,
            days,
            isInitialized: true,
        };
    }

    async markDayAsCompleted(dayNumber: number): Promise<RamadanProgram | null> {
        const program = await this.loadProgram();
        if (!program) return null;

        const dayIndex = program.days.findIndex(d => d.day === dayNumber);
        if (dayIndex !== -1) {
            program.days[dayIndex].completed = true;
            program.days[dayIndex].date = new Date().toISOString();
            await this.saveProgram(program);

            // Cancel notifications for this completed day only
            await notificationService.cancelRamadanReminders(program.days[dayIndex].day);
        }

        return program;
    }

    // Check for missed days and mark them if necessary
    // This will shift the remaining schedule forward
    async updateMissedDays(program: RamadanProgram): Promise<RamadanProgram> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const startDate = new Date(program.startDate);
        startDate.setHours(0, 0, 0, 0);

        let changed = false;

        // We iterate and shift if we find a missed day
        for (let i = 0; i < program.days.length; i++) {
            const day = program.days[i];
            const dayDate = new Date(startDate);
            dayDate.setDate(startDate.getDate() + i);

            // If the day is today and NOT completed, make sure notifications are scheduled
            if (dayDate.getTime() === today.getTime() && !day.completed) {
                // Schedule notifications for today (day.day)
                // We don't await here to not block the UI, or we can catch errors
                notificationService.scheduleRamadanReminders(day.day).catch(e => console.log(e));
            }

            // If the day is in the past, not completed, not already marked as missed,
            // and has pages assigned to it, then it's a newly discovered missed day.
            if (dayDate < today && !day.completed && !day.missed && day.pages.length > 0) {
                changed = true;

                // 1. Mark this day as missed and empty its pages
                const missedPages = [...day.pages];
                day.missed = true;
                day.pages = [];

                // 2. Shift all subsequent days' pages
                let pagesToShift = missedPages;
                for (let j = i + 1; j < program.days.length; j++) {
                    const currentDayPages = [...program.days[j].pages];
                    program.days[j].pages = pagesToShift;
                    pagesToShift = currentDayPages;
                }

                // 3. If there are still pages left to shift, add a new day at the end
                if (pagesToShift.length > 0) {
                    program.days.push({
                        day: program.days.length + 1,
                        pages: pagesToShift,
                        completed: false,
                        missed: false,
                        date: null
                    });
                    program.totalDays = program.days.length;
                }

                // Since we modified the array and might need to check the "new" day i+1 
                // (which now has the pages of the old day i), we don't increment i 
                // in a way that skips it. But actually, the new day i+1 is for tomorrow 
                // or later, so we can continue.
            }
        }

        if (changed) {
            await this.saveProgram(program);
        }
        return program;
    }
}

export const ramadanService = new RamadanService();
