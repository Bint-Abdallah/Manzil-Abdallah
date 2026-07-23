import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { prayerTimesService } from './PrayerTimesService';

const RAMADAN_CATEGORY = 'ramadan-reminder';
const PRAYER_CATEGORY = 'prayer-reminder';
const DAILY_SURAH_CATEGORY = 'daily-surah-reminder';

// iOS caps custom notification sounds at 30s, so we use a short excerpt there
// and the full Adhan on Android where no such limit applies.
const ADHAN_SOUND = Platform.OS === 'ios' ? 'adhan_ios.wav' : 'adhan_android.mp3';
const PRAYER_CHANNEL_ID = 'prayer-adhan';

const PRAYER_MESSAGES: Record<string, string[]> = {
    Fajr: [
        "Le silence de l'aube est le meilleur moment pour confier tes secrets à Allah... ✨",
        "Réveille ton cœur avant que le soleil ne se lève. C'est l'heure du Fajr 🌅",
        "La prière est meilleure que le sommeil. Lève-toi pour le Fajr et commence ta journée sous la protection d'Allah 🛡️",
    ],
    Dhuhr: [
        "Une pause spirituelle au milieu de ta journée ? C'est l'heure du Dhuhr ☕",
        "Dépose ton fardeau quelques minutes. Le Dhuhr est là pour recharger ton âme 🔋",
        "Ton Créateur t'invite à une pause spirituelle. Ne sois pas en retard pour le Dhuhr ✉️"
    ],
    Asr: [
        "Ne laisse pas la journée filer sans ta dose de sérénité. C'est l'heure de l'Asr ⏳",
        "Laisse la paix t'envahir avant que le jour ne décline. C'est l'instant de l'Asr 🕊️",
        "Le temps presse, mais ta prière compte plus. L'Asr t'appelle 🕰️",
        "Prends le temps de souffler et de te recentrer vers l'Essentiel. L'heure de l'Asr est là 🍃"
    ],
    Maghrib: [
        "Une étape de plus vers la réussite de ta journée. C'est l'heure du Maghrib 🏁",
        "Le soleil se couche, emportant avec lui les actions du jour. Prie le Maghrib avec un cœur reconnaissant 🌇",
        "Clôture ta journée par la gratitude. L'heure du Maghrib a sonné 🍂"
    ],
    Isha: [
        "Termine ta journée en beauté avec la prière de l'Isha 🌟",
        "Confie tes soucis à Allah avant de fermer les yeux. C'est l'heure de l'Isha 🌌",
        "La plus belle conclusion d'une journée réussie, c'est une prière d'Isha apaisée ⭐"
    ]
};

const KAHF_MESSAGES = [
    "Qu'Allah accepte vos œuvres en ce vendredi. N'oubliez pas la lecture de la Sourate Al-Kahf.",
    "C'est vendredi, prenez quelques instants pour lire la Sourate Al-Kahf. Qu'Allah vous comble de Ses bénédictions.",
    "Bon vendredi ! N'oubliez pas votre lecture de la Sourate Al-Kahf aujourd'hui.",
    "Accordez quelques minutes à votre Seigneur en ce vendredi. Pensez à lire la Sourate Al-Kahf.",
    "Prenez un moment pour lire la Sourate Al-Kahf. Qu'Allah accepte vos œuvres.",
    "Qu'Allah bénisse votre vendredi. N'oubliez pas la lecture de la Sourate Al-Kahf.",
    "Commencez votre vendredi avec le rappel d'Allah. Pensez à lire la Sourate Al-Kahf.",
    "Qu'Allah fasse descendre Sa miséricorde sur vous en ce vendredi. Bonne lecture de la Sourate Al-Kahf."
];

const PROPHET_BLESSING_MESSAGES = [
    "🌿 Assalamu alaykum. En ce vendredi, multipliez les prières sur le Prophète ﷺ.",
    "🌿 Bon vendredi ! N'oubliez pas d'envoyer vos salutations et vos bénédictions sur le Prophète ﷺ.",
    "🌿 Faites vivre votre vendredi en multipliant les prières sur le Prophète ﷺ.",
    "🌿 Quelques instants de votre journée pour invoquer les bénédictions d'Allah sur Son Messager ﷺ.",
    "🌿 Le vendredi est une occasion précieuse. Pensez à prier sur le Prophète ﷺ.",
    "🌿 Qu'Allah accepte vos invocations. Multipliez aujourd'hui les prières sur le Prophète ﷺ.",
    "🌿 En ce jour béni, ne laissez pas passer l'occasion de prier sur le Prophète ﷺ.",
    "🌿 Votre rappel du vendredi : dites souvent « Allahumma salli 'ala Muhammad » ﷺ.",
    "🌿 Chaque prière sur le Prophète ﷺ est une source de récompense. N'oubliez pas d'en multiplier aujourd'hui.",
    "🌿 Que votre vendredi soit rempli de bénédictions. Multipliez les prières sur le Prophète Muhammad ﷺ."
];

const MULK_MESSAGES = [
    "Avant de dormir, prenez quelques minutes pour lire la Sourate Al-Mulk. Il est rapporté qu'elle intercède en faveur de celui qui la récite.",
    "Terminez votre journée avec la Sourate Al-Mulk. Elle est rapportée comme une protection contre le châtiment de la tombe.",
    "Faites de la Sourate Al-Mulk votre compagnon de chaque nuit. Le Prophète ﷺ encourageait sa récitation.",
    "Votre rappel du soir : la Sourate Al-Mulk est rapportée comme intercédant pour son lecteur. Prenez quelques minutes pour la réciter."
];

class NotificationService {
    private isConfigured = false;

    async configure() {
        if (this.isConfigured) return;

        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
                shouldShowBanner: true,
                shouldShowList: true,
            }),
        });

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('reminders', {
                name: 'Reminders',
                importance: Notifications.AndroidImportance.HIGH,
                sound: 'default',
                vibrationPattern: [0, 250, 250, 250],
            });

            // Separate channel so prayer times can play the Adhan while other
            // reminders keep the default notification sound.
            await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL_ID, {
                name: 'Adhan',
                importance: Notifications.AndroidImportance.HIGH,
                sound: ADHAN_SOUND,
                vibrationPattern: [0, 250, 250, 250],
            });
        }

        this.isConfigured = true;
    }

    async requestPermissions(): Promise<boolean> {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        return finalStatus === 'granted';
    }

    async scheduleAllNotifications() {
        const hasPermission = await this.requestPermissions();
        if (!hasPermission) return;

        await this.configure();

        // Cancel everything first to avoid duplicates
        await Notifications.cancelAllScheduledNotificationsAsync();

        // 1. Schedule Prayer Reminders for the next 7 days
        await this.schedulePrayerReminders();

        // 2. Schedule Daily Surah Reminder
        await this.scheduleDailySurahReminder();

        // 3. Schedule Friday Reminders (Al-Kahf and Salawat)
        await this.scheduleFridayReminders();

        // 4. Schedule Daily Mulk Reminder at Night
        await this.scheduleDailyMulkReminder();
    }

    async schedulePrayerReminders() {
        const locationData = await prayerTimesService.fetchCoordinates();
        if (!locationData || !locationData.coords) return;

        const coords = locationData.coords;
        const cityName = locationData.city || 'votre position';

        const now = new Date();
        const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(now.getDate() + i);
            const prayerTimes = prayerTimesService.getPrayerTimes(date, coords);

            if (!prayerTimes) continue;

            const times = [
                { name: 'Fajr', time: prayerTimes.fajr },
                { name: 'Dhuhr', time: prayerTimes.dhuhr },
                { name: 'Asr', time: prayerTimes.asr },
                { name: 'Maghrib', time: prayerTimes.maghrib },
                { name: 'Isha', time: prayerTimes.isha },
            ];

            for (const { name, time } of times) {
                if (time < now) continue;

                const messages = PRAYER_MESSAGES[name];
                const randomMessage = messages[Math.floor(Math.random() * messages.length)];

                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: `🕌 Prière de ${name} à ${cityName}`,
                        body: randomMessage,
                        data: { category: PRAYER_CATEGORY },
                        sound: ADHAN_SOUND,
                    },
                    trigger: {
                        type: Notifications.SchedulableTriggerInputTypes.DATE,
                        date: time,
                        channelId: PRAYER_CHANNEL_ID,
                    },
                });
            }
        }
    }

    async scheduleDailySurahReminder() {
        // Schedule for 10:00 AM every day
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "📖 Sourate du Jour",
                body: "N'oubliez pas de lire la sourate recommandée aujourd'hui !",
                data: { category: DAILY_SURAH_CATEGORY },
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: 10,
                minute: 0,
                channelId: 'reminders',
            },
        });
    }

    async scheduleFridayReminders() {
        const kahfMessage = KAHF_MESSAGES[Math.floor(Math.random() * KAHF_MESSAGES.length)];
        const blessingMessage = PROPHET_BLESSING_MESSAGES[Math.floor(Math.random() * PROPHET_BLESSING_MESSAGES.length)];

        // Surah Al-Kahf at 10:00 AM every Friday
        // In Expo Notifications, weekday 1 = Sunday, 6 = Friday
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "📖 Vendredi Béni",
                body: kahfMessage,
                data: { category: 'friday-kahf-reminder' },
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: 6, 
                hour: 10,
                minute: 0,
                channelId: 'reminders',
            },
        });

        // Prophet Blessings at 17:00 (5:00 PM) every Friday
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "🌿 Salawat du Vendredi",
                body: blessingMessage,
                data: { category: 'friday-blessings-reminder' },
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: 6,
                hour: 17,
                minute: 0,
                channelId: 'reminders',
            },
        });
    }

    async scheduleDailyMulkReminder() {
        const mulkMessage = MULK_MESSAGES[Math.floor(Math.random() * MULK_MESSAGES.length)];

        // Surah Al-Mulk at 22:00 (10:00 PM) every day
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "🌙 Rappel du Soir",
                body: mulkMessage,
                data: { category: 'daily-mulk-reminder' },
                sound: 'default',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: 22,
                minute: 0,
                channelId: 'reminders',
            },
        });
    }

    async scheduleRamadanReminders(dayNumber: number) {
        await this.configure();
        const hasPermission = await this.requestPermissions();
        if (!hasPermission) return;

        // Reminder times: 10am, 2pm, 5pm, 8pm, 10pm
        const reminderHours = [10, 14, 17, 20, 22];
        const now = new Date();

        for (const hour of reminderHours) {
            const triggerDate = new Date();
            triggerDate.setHours(hour, 0, 0, 0);

            if (triggerDate <= now) continue;

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "🌙 Programme Ramadan",
                    body: `N'oubliez pas votre lecture du jour ${dayNumber} !`,
                    data: { category: RAMADAN_CATEGORY, day: dayNumber },
                    sound: 'default',
                },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.DATE,
                    date: triggerDate,
                    channelId: 'reminders',
                },
            });
        }
    }

    async cancelRamadanReminders(day?: number) {
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        for (const item of scheduled) {
            if (item.content.data?.category === RAMADAN_CATEGORY) {
                if (day === undefined || item.content.data.day === day) {
                    await Notifications.cancelScheduledNotificationAsync(item.identifier);
                }
            }
        }
    }
}

export const notificationService = new NotificationService();
