class WeatherService {
    constructor(storageManager) {
        this.storage = storageManager;
        this.baseUrl = WEATHER_CONFIG.forecastEndpoint;
    }

    async getCitySuggestions(query) {
        if (!query) return [];

        try {
            const url = `${WEATHER_CONFIG.geocodingEndpoint}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
            const response = await fetch(url);
            if (!response.ok) return [];
            const data = await response.json();
            return (data.results || []).map((result) => this.normalizeGeocodingResult(result));
        } catch (error) {
            console.warn('Geocoding lookup failed', error);
            return [];
        }
    }

    async getWeatherForCity(city) {
        const cityName = typeof city === 'string' ? city : city?.name;
        const normalizedName = (cityName || '').trim().toLowerCase();
        const cacheKey = normalizedName || 'weather';
        const cached = this.storage.loadCachedWeather(cacheKey);
        if (cached) return cached;

        let resolvedCity = city;
        if (typeof city === 'string' || !city?.latitude || !city?.longitude) {
            const suggestions = await this.getCitySuggestions(cityName);
            const match = suggestions[0];
            if (!match) throw new Error('No matching city found.');
            resolvedCity = {
                name: match.name,
                country: match.country,
                latitude: match.latitude,
                longitude: match.longitude
            };
        }

        try {
            const url = `${this.baseUrl}?latitude=${resolvedCity.latitude}&longitude=${resolvedCity.longitude}&hourly=temperature_2m,weathercode,relative_humidity_2m,surface_pressure&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5&current_weather=true`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Unable to fetch weather data.');
            const data = await response.json();
            const normalized = this.normalizeWeatherData(data, resolvedCity);
            this.storage.saveCachedWeather(cacheKey, normalized);
            return normalized;
        } catch (error) {
            console.warn('Weather fetch failed', error);
            throw new Error('Weather service is temporarily unavailable. Please try again in a moment.');
        }
    }

    async getWeatherByName(cityName) {
        return this.getWeatherForCity(cityName);
    }

    normalizeGeocodingResult(result) {
        return {
            name: result.name,
            country: result.country,
            latitude: result.latitude,
            longitude: result.longitude
        };
    }

    normalizeNominatimResult(result) {
        const parts = (result.display_name || '').split(',').map((part) => part.trim()).filter(Boolean);
        return {
            name: parts[0] || result.name || 'Unknown place',
            country: parts[parts.length - 1] || result.address?.country || '',
            latitude: Number(result.lat),
            longitude: Number(result.lon)
        };
    }

    normalizeWeatherData(data, city) {
        const current = data.current_weather;
        const daily = data.daily;
        const hourly = data.hourly;
        const dailyForecast = (daily.time || []).map((date, index) => ({
            date,
            weatherCode: daily.weathercode[index],
            tempMax: daily.temperature_2m_max[index],
            tempMin: daily.temperature_2m_min[index]
        }));

        return {
            city,
            current: {
                temperature: current?.temperature,
                windspeed: current?.windspeed,
                weathercode: current?.weathercode,
                time: current?.time,
                humidity: this.getHourlyValue(hourly?.relative_humidity_2m, 0),
                pressure: this.getHourlyValue(hourly?.surface_pressure, 0)
            },
            forecast: dailyForecast,
            units: data.daily_units || {}
        };
    }

    getHourlyValue(values, index) {
        return values?.[index] ?? null;
    }
}
