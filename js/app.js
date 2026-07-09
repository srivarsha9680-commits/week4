const storageManager = new StorageManager();
const weatherService = new WeatherService(storageManager);
const weatherUI = new WeatherUI(weatherService, storageManager);

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const suggestionsEl = document.getElementById('suggestions');
const unitButton = document.getElementById('unitToggle');
const locationButton = document.getElementById('locationButton');

searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const city = searchInput.value.trim();
    if (!city) return;
    suggestionsEl.innerHTML = '';
    await weatherUI.loadWeather(city);
    searchInput.value = '';
});

searchInput.addEventListener('input', (event) => {
    const query = event.target.value.trim();
    weatherUI.handleSuggestions(query);
});

suggestionsEl.addEventListener('click', async (event) => {
    const target = event.target.closest('button[data-city]');
    if (!target) return;
    const city = target.dataset.city;
    suggestionsEl.innerHTML = '';
    searchInput.value = city;
    await weatherUI.loadWeather(city);
});

unitButton.addEventListener('click', () => weatherUI.toggleUnit());

locationButton.addEventListener('click', () => {
    if (!navigator.geolocation) {
        weatherUI.showError('Geolocation is not supported by this browser.');
        return;
    }

    weatherUI.showLoading('Locating you...');
    navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en&format=json`);
            if (!response.ok) throw new Error('Unable to determine your location.');
            const data = await response.json();
            const city = data.results?.[0]?.name || 'Your location';
            await weatherUI.loadWeather(city);
        } catch (error) {
            weatherUI.showError(error.message || 'Unable to determine your location.');
        }
    }, () => {
        weatherUI.showError('Location access was denied.');
    });
});

document.addEventListener('click', (event) => {
    const favorite = event.target.closest('button[data-city]');
    if (favorite && favorite.classList.contains('favorite-chip')) {
        weatherUI.loadWeather(favorite.dataset.city);
    }
});

weatherUI.loadWeather(weatherUI.currentCity);
