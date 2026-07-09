class WeatherUI {
    constructor(weatherService, storageManager) {
        this.weatherService = weatherService;
        this.storage = storageManager;
        this.currentWeatherEl = document.getElementById('currentWeather');
        this.forecastEl = document.getElementById('forecast');
        this.searchInput = document.getElementById('searchInput');
        this.suggestionsEl = document.getElementById('suggestions');
        this.statusEl = document.getElementById('statusMessage');
        this.favoritesEl = document.getElementById('favoritesList');
        this.unitButton = document.getElementById('unitToggle');
        this.locationButton = document.getElementById('locationButton');
        this.currentUnit = this.storage.getPreferredUnit();
        this.favorites = this.storage.getFavorites();
        this.currentCity = this.storage.getLastCity();
        this.renderFavorites();
        this.setUnitButton();
    }

    setUnitButton() {
        this.unitButton.textContent = this.currentUnit === 'celsius' ? '°C' : '°F';
        this.unitButton.classList.toggle('active', true);
    }

    async loadWeather(cityName) {
        this.showLoading(`Loading weather for ${cityName}...`);
        try {
            const data = await this.weatherService.getWeatherByName(cityName);
            this.displayWeather(data);
            this.storage.saveLastCity(data.city.name);
            this.currentCity = data.city.name;
            this.addFavorite(data.city.name);
            this.renderFavorites();
            this.hideStatus();
        } catch (error) {
            const message = error?.message || 'Unable to load weather data.';
            this.showError(message.includes('Failed to fetch') ? 'Weather service is temporarily unavailable. Please try again in a moment.' : message);
        }
    }

    displayWeather(data) {
        const unitLabel = this.currentUnit === 'celsius' ? '°C' : '°F';
        const temp = this.currentUnit === 'celsius' ? data.current.temperature : this.toFahrenheit(data.current.temperature);
        const feelsLike = this.currentUnit === 'celsius' ? data.current.temperature : this.toFahrenheit(data.current.temperature);
        const weatherEmoji = this.getWeatherEmoji(data.current.weathercode);
        const cityName = `${data.city.name}, ${data.city.country}`;

        this.currentWeatherEl.innerHTML = `
      <div class="weather-main">
        <div>
          <h2>${cityName}</h2>
          <p class="condition-text">${this.getWeatherDescription(data.current.weathercode)}</p>
        </div>
        <div class="weather-icon-badge" aria-hidden="true"><span class="weather-emoji">${weatherEmoji}</span></div>
      </div>
      <div class="weather-main">
        <div class="temperature">${Math.round(temp)}${unitLabel}</div>
        <div class="weather-condition">
          <span>Feels like ${Math.round(feelsLike)}${unitLabel}</span>
          <span class="condition-text">Updated ${new Date(data.current.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
        </div>
      </div>
      <div class="weather-details">
        <div class="detail"><span>Humidity</span><strong>${data.current.humidity ?? '--'}%</strong></div>
        <div class="detail"><span>Wind</span><strong>${data.current.windspeed ?? '--'} km/h</strong></div>
        <div class="detail"><span>Pressure</span><strong>${data.current.pressure ?? '--'} hPa</strong></div>
        <div class="detail"><span>Forecast</span><strong>${data.forecast.length} days</strong></div>
      </div>
    `;

        this.forecastEl.innerHTML = data.forecast.map((day) => {
            const maxTemp = this.currentUnit === 'celsius' ? Math.round(day.tempMax) : Math.round(this.toFahrenheit(day.tempMax));
            const minTemp = this.currentUnit === 'celsius' ? Math.round(day.tempMin) : Math.round(this.toFahrenheit(day.tempMin));
            const date = new Date(day.date).toLocaleDateString([], { weekday: 'short' });
            return `
        <div class="forecast-day">
          <div class="day-name">${date}</div>
          <div class="weather-icon-badge"><span class="weather-emoji">${this.getWeatherEmoji(day.weatherCode)}</span></div>
          <div class="temps"><span>${maxTemp}${unitLabel}</span><span>${minTemp}${unitLabel}</span></div>
          <div class="condition-text">${this.getWeatherDescription(day.weatherCode)}</div>
        </div>
      `;
        }).join('');
    }

    showLoading(message) {
        this.statusEl.className = 'status-message loading';
        this.statusEl.textContent = message;
        this.currentWeatherEl.innerHTML = '<div class="loading">Loading weather data...</div>';
        this.forecastEl.innerHTML = '';
    }

    showError(message) {
        this.statusEl.className = 'status-message error';
        this.statusEl.textContent = message;
        this.currentWeatherEl.innerHTML = '<div class="error">Please try another city or check your connection.</div>';
        this.forecastEl.innerHTML = '';
    }

    hideStatus() {
        this.statusEl.className = 'status-message';
        this.statusEl.textContent = '';
    }

    async handleSuggestions(query) {
        if (!query) {
            this.suggestionsEl.innerHTML = '';
            return;
        }

        try {
            const cities = await this.weatherService.getCitySuggestions(query);
            this.suggestionsEl.innerHTML = cities.map((city) => `
        <li>
          <button class="suggestion-item" type="button" data-city="${city.name}">${city.name}, ${city.country}</button>
        </li>
      `).join('');
        } catch {
            this.suggestionsEl.innerHTML = '';
        }
    }

    renderFavorites() {
        if (!this.favorites.length) {
            this.favoritesEl.innerHTML = '<div class="empty-state">Save your favorite cities here.</div>';
            return;
        }

        this.favoritesEl.innerHTML = this.favorites.map((city) => `
      <button class="favorite-chip" type="button" data-city="${city}">${city}</button>
    `).join('');
    }

    addFavorite(city) {
        if (!city || this.favorites.includes(city)) return;
        this.favorites.unshift(city);
        this.favorites = this.favorites.slice(0, 5);
        this.storage.saveFavorites(this.favorites);
    }

    toggleUnit() {
        this.currentUnit = this.currentUnit === 'celsius' ? 'fahrenheit' : 'celsius';
        this.storage.savePreferredUnit(this.currentUnit);
        this.setUnitButton();
        if (this.currentCity) {
            this.loadWeather(this.currentCity);
        }
    }

    toFahrenheit(celsius) {
        return (celsius * 9) / 5 + 32;
    }

    getWeatherEmoji(code) {
        if (code >= 200 && code < 300) return '⛈️';
        if (code >= 300 && code < 600) return '🌧️';
        if (code >= 600 && code < 700) return '❄️';
        if (code === 800) return '☀️';
        if (code === 801 || code === 802) return '⛅';
        return '☁️';
    }

    getWeatherDescription(code) {
        if (code >= 200 && code < 300) return 'Stormy';
        if (code >= 300 && code < 600) return 'Rain';
        if (code >= 600 && code < 700) return 'Snow';
        if (code === 800) return 'Clear sky';
        if (code === 801 || code === 802) return 'Few clouds';
        return 'Cloudy';
    }
}
