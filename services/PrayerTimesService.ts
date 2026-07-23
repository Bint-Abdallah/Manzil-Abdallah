import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import * as Location from 'expo-location';

export interface PrayerTimeData {
    fajr: Date;
    sunrise: Date;
    dhuhr: Date;
    asr: Date;
    maghrib: Date;
    isha: Date;
}

class PrayerTimesService {
    private coordinates: Coordinates | null = null;
    private cityName: string | null = null;

    async requestPermissions(): Promise<boolean> {
        const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
        if (existingStatus === 'granted') {
            return true;
        }
        const { status } = await Location.requestForegroundPermissionsAsync();
        return status === 'granted';
    }

    async getCurrentLocation(): Promise<{ coords: Coordinates; city: string | null } | null> {
        try {
            const hasPermission = await this.requestPermissions();
            if (!hasPermission) return null;

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            this.coordinates = new Coordinates(
                location.coords.latitude,
                location.coords.longitude
            );

            // Fetch the city name using reverse geocoding
            let city = null;
            try {
                const geocode = await Location.reverseGeocodeAsync({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                });
                if (geocode && geocode.length > 0) {
                    city = geocode[0].city || geocode[0].region || geocode[0].country || null;
                }
            } catch (err) {
                console.warn('Reverse geocoding failed', err);
            }
            this.cityName = city;

            return { coords: this.coordinates, city: this.cityName };
        } catch (error) {
            console.error('Error getting location:', error);
            return null;
        }
    }

    async fetchCoordinates(): Promise<{ coords: Coordinates; city: string | null } | null> {
        if (this.coordinates) return { coords: this.coordinates, city: this.cityName };
        return await this.getCurrentLocation();
    }

    getPrayerTimes(date: Date = new Date(), coords?: Coordinates): PrayerTimes | null {
        const coordinates = coords || this.coordinates;
        if (!coordinates) return null;

        const params = CalculationMethod.MuslimWorldLeague();
        params.madhab = Madhab.Shafi;

        return new PrayerTimes(coordinates, date, params);
    }

    getNextPrayer(prayerTimes: PrayerTimes): { prayer: string; time: Date; remaining: number } | null {
        const now = new Date();
        const prayers = [
            { name: 'Fajr', time: prayerTimes.fajr },
            { name: 'Sunrise', time: prayerTimes.sunrise }, // Not a prayer but important
            { name: 'Dhuhr', time: prayerTimes.dhuhr },
            { name: 'Asr', time: prayerTimes.asr },
            { name: 'Maghrib', time: prayerTimes.maghrib },
            { name: 'Isha', time: prayerTimes.isha },
        ];

        // Find next prayer
        let nextPrayer = prayers.find(p => p.time > now);

        // If no prayers left today, next is Fajr tomorrow
        if (!nextPrayer) {
            // We need tomorrow's fajr, but for now let's just return null or handle it in UI
            return null;
        }

        const diffMs = nextPrayer.time.getTime() - now.getTime();

        return {
            prayer: nextPrayer.name,
            time: nextPrayer.time,
            remaining: diffMs
        };
    }
}

export const prayerTimesService = new PrayerTimesService();
