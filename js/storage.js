class StorageManager {
    constructor() {
        this.cacheKey = WEATHER_CONFIG.cacheKey;
        this.favoritesKey = WEATHER_CONFIG.favoritesKey;
        this.lastCityKey = WEATHER_CONFIG.lastCityKey;
        this.preferredUnitKey = WEATHER_CONFIG.preferredUnitKey;
    }

    loadCachedWeather(city) {
        try {
            const raw = localStorage.getItem(`${this.cacheKey}:${city}`);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (Date.now() - parsed.timestamp > WEATHER_CONFIG.cacheDuration) {
                localStorage.removeItem(`${this.cacheKey}:${city}`);
                return null;
            }
            return parsed.data;
        } catch (error) {
            console.warn('Could not read weather cache', error);
            return null;
        }
    }

    saveCachedWeather(city, data) {
        try {
            const payload = { data, timestamp: Date.now() };
            localStorage.setItem(`${this.cacheKey}:${city}`, JSON.stringify(payload));
        } catch (error) {
            console.warn('Could not save weather cache', error);
        }
    }

    getFavorites() {
        try {
            return JSON.parse(localStorage.getItem(this.favoritesKey) || '[]');
        } catch {
            return [];
        }
    }

    saveFavorites(favorites) {
        localStorage.setItem(this.favoritesKey, JSON.stringify(favorites));
    }

    getLastCity() {
        return localStorage.getItem(this.lastCityKey) || WEATHER_CONFIG.defaultCity;
    }

    saveLastCity(city) {
        localStorage.setItem(this.lastCityKey, city);
    }

    getPreferredUnit() {
        return localStorage.getItem(this.preferredUnitKey) || 'celsius';
    }

    savePreferredUnit(unit) {
        localStorage.setItem(this.preferredUnitKey, unit);
    }
}
