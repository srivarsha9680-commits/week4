# SkyCast Weather App

SkyCast is a responsive weather dashboard that fetches live weather data from Open-Meteo and displays current conditions plus a 5-day forecast. It includes city search, favorites, temperature unit switching, caching, and graceful error states.

## Features
- Current weather conditions
- 5-day forecast
- City search with suggestions
- Celsius/Fahrenheit toggle
- Favorite cities
- Local storage caching
- Responsive layout

## Setup
1. Open the project folder in a browser, or serve it with a simple static server.
2. No API key is required because the app uses the public Open-Meteo APIs.

## Structure
- index.html
- css/
- js/
- assets/

## Notes
The app uses browser localStorage for caching recent weather results and saved favorites.
