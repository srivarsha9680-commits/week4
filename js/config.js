const WEATHER_CONFIG = {
    defaultCity: 'London',
    geocodingEndpoint: 'https://geocoding-api.open-meteo.com/v1/search',
    forecastEndpoint: 'https://api.open-meteo.com/v1/forecast',
    cacheDuration: 10 * 60 * 1000,
    cacheKey: 'skycast-cache',
    favoritesKey: 'skycast-favorites',
    lastCityKey: 'skycast-last-city',
    preferredUnitKey: 'skycast-unit'
};
