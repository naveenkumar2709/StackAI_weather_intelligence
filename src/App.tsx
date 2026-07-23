import React, { useState, useEffect, useCallback } from "react";
import { GeoLocationResult, ForecastResponse, UnitSystem, FavoriteCity } from "./types";
import { fetchWeatherForecast, DEFAULT_CITIES } from "./utils/weatherUtils";
import { Header } from "./components/Header";
import { CurrentWeatherCard } from "./components/CurrentWeatherCard";
import { SevenDayForecast } from "./components/SevenDayForecast";
import { HourlyForecastChart } from "./components/HourlyForecastChart";
import { AIRecommendationsCard } from "./components/AIRecommendationsCard";
import { PopularCities } from "./components/PopularCities";
import { WeatherDetailsGrid } from "./components/WeatherDetailsGrid";
import { AlertTriangle, RefreshCw, WifiOff, Sparkles, MapPin } from "lucide-react";

export default function App() {
  // Saved state from LocalStorage or defaults
  const [currentCity, setCurrentCity] = useState<GeoLocationResult>(() => {
    try {
      const saved = localStorage.getItem("weather_active_city");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Failed to read saved city", e);
    }
    return DEFAULT_CITIES[0]; // Default New York
  });

  const [unitSystem, setUnitSystem] = useState<UnitSystem>(() => {
    try {
      const saved = localStorage.getItem("weather_unit_system");
      if (saved === "metric" || saved === "imperial") return saved;
    } catch (e) {
      console.warn("Failed to read unit system", e);
    }
    return "metric";
  });

  const [favoriteCities, setFavoriteCities] = useState<FavoriteCity[]>(() => {
    try {
      const saved = localStorage.getItem("weather_favorite_cities");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Failed to read favorite cities", e);
    }
    return [
      { id: "5128581", name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
      { id: "2643743", name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278 },
      { id: "1850147", name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
    ];
  });

  const [weatherData, setWeatherData] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Fetch weather forecast whenever currentCity or unitSystem changes
  const loadWeather = useCallback(async (isSilentRefresh = false) => {
    if (!isSilentRefresh) setLoading(true);
    else setIsRefreshing(true);

    setError(null);

    try {
      const data = await fetchWeatherForecast(
        currentCity.latitude,
        currentCity.longitude,
        unitSystem
      );
      setWeatherData(data);
      // Persist active city
      localStorage.setItem("weather_active_city", JSON.stringify(currentCity));
    } catch (err: any) {
      console.error("Error loading weather data:", err);
      setError(
        err?.message || "Failed to fetch weather data. Please check network connection and try again."
      );
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [currentCity, unitSystem]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  // Persist Unit System
  const handleToggleUnit = () => {
    const nextUnit: UnitSystem = unitSystem === "metric" ? "imperial" : "metric";
    setUnitSystem(nextUnit);
    localStorage.setItem("weather_unit_system", nextUnit);
  };

  // Toggle Favorite Status for Current City
  const isCurrentFavorite = favoriteCities.some(
    (f) => f.name.toLowerCase() === currentCity.name.toLowerCase()
  );

  const handleToggleFavorite = () => {
    let updated: FavoriteCity[];
    if (isCurrentFavorite) {
      updated = favoriteCities.filter(
        (f) => f.name.toLowerCase() !== currentCity.name.toLowerCase()
      );
    } else {
      const newFav: FavoriteCity = {
        id: String(currentCity.id || Date.now()),
        name: currentCity.name,
        country: currentCity.country,
        admin1: currentCity.admin1,
        latitude: currentCity.latitude,
        longitude: currentCity.longitude,
      };
      updated = [newFav, ...favoriteCities];
    }
    setFavoriteCities(updated);
    localStorage.setItem("weather_favorite_cities", JSON.stringify(updated));
  };

  const handleRemoveFavorite = (id: string) => {
    const updated = favoriteCities.filter((f) => f.id !== id);
    setFavoriteCities(updated);
    localStorage.setItem("weather_favorite_cities", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white flex flex-col">
      {/* Sticky App Header */}
      <Header
        currentCity={currentCity}
        onSelectCity={(city) => setCurrentCity(city)}
        unitSystem={unitSystem}
        onToggleUnit={handleToggleUnit}
        isFavorite={isCurrentFavorite}
        onToggleFavorite={handleToggleFavorite}
        onRefresh={() => loadWeather(true)}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Error Handling State */}
        {error ? (
          <div className="p-8 rounded-3xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-center max-w-2xl mx-auto space-y-4 my-12 shadow-2xl backdrop-blur-xl">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/40">
              <WifiOff className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Weather Data Unavailable</h3>
              <p className="text-sm text-rose-300 mt-2">{error}</p>
            </div>
            <button
              onClick={() => loadWeather()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-lg transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        ) : loading ? (
          /* Loading State Skeletons */
          <div className="space-y-8 animate-pulse">
            <div className="h-72 bg-slate-900/80 rounded-3xl border border-slate-800" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-slate-900/80 rounded-3xl border border-slate-800" />
              <div className="h-96 bg-slate-900/80 rounded-3xl border border-slate-800" />
            </div>
          </div>
        ) : weatherData ? (
          /* Weather Intelligence Views */
          <>
            {/* Current Weather Primary Card */}
            <CurrentWeatherCard
              city={currentCity}
              weather={weatherData}
              unitSystem={unitSystem}
            />

            {/* AI Recommendations & Intelligence Section */}
            <AIRecommendationsCard
              city={currentCity}
              weather={weatherData}
              unitSystem={unitSystem}
            />

            {/* Two-Column Grid for Charts & 7-Day Forecast */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* 24-Hour Interactive Forecast Chart */}
              <HourlyForecastChart
                hourly={weatherData.hourly}
                unitSystem={unitSystem}
              />

              {/* 7-Day Daily Forecast Cards */}
              <SevenDayForecast
                daily={weatherData.daily}
                unitSystem={unitSystem}
              />
            </div>

            {/* Atmospheric Instrument Details Grid */}
            <WeatherDetailsGrid
              weather={weatherData}
              unitSystem={unitSystem}
            />

            {/* Popular Cities & Saved Shortcuts */}
            <PopularCities
              currentCity={currentCity}
              onSelectCity={(city) => setCurrentCity(city)}
              favoriteCities={favoriteCities}
              onRemoveFavorite={handleRemoveFavorite}
            />
          </>
        ) : null}

      </main>

      {/* App Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-slate-400">Weather Intelligence</span>
            <span>• Powered by Open-Meteo & Gemini AI</span>
          </div>
          <div className="text-slate-600 font-mono text-[11px]">
            Live Global Meteorological Coverage
          </div>
        </div>
      </footer>
    </div>
  );
}
