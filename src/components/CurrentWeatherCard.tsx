import React from "react";
import { GeoLocationResult, ForecastResponse, UnitSystem } from "../types";
import {
  getWeatherCondition,
  getWindDirection,
  getUVIndexCategory,
  formatTimeStr,
} from "../utils/weatherUtils";
import { WeatherIcon } from "./WeatherIcon";
import {
  Wind,
  Droplets,
  Compass,
  Thermometer,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Umbrella,
  Cloud,
  Sparkles,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface CurrentWeatherCardProps {
  city: GeoLocationResult;
  weather: ForecastResponse;
  unitSystem: UnitSystem;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  city,
  weather,
  unitSystem,
}) => {
  const current = weather.current;
  const daily = weather.daily;
  const isImperial = unitSystem === "imperial";

  const condition = getWeatherCondition(current.weather_code, current.is_day);

  const tempUnit = isImperial ? "°F" : "°C";
  const speedUnit = isImperial ? "mph" : "km/h";
  const precipUnit = isImperial ? "in" : "mm";

  const todayMax = daily?.temperature_2m_max?.[0] ?? current.temperature_2m;
  const todayMin = daily?.temperature_2m_min?.[0] ?? current.temperature_2m;
  const precipProb = daily?.precipitation_probability_max?.[0] ?? 0;
  const uvMax = daily?.uv_index_max?.[0] ?? 0;
  const uvCategory = getUVIndexCategory(uvMax);

  const sunrise = daily?.sunrise?.[0] ? formatTimeStr(daily.sunrise[0]) : "N/A";
  const sunset = daily?.sunset?.[0] ? formatTimeStr(daily.sunset[0]) : "N/A";

  const windDir = getWindDirection(current.wind_direction_10m);

  // Visibility conversion (Open-Meteo returns meters)
  const visibilityMeters = weather.hourly?.visibility?.[0] ?? 10000;
  const visibilityVal = isImperial
    ? (visibilityMeters / 1609.34).toFixed(1) + " mi"
    : (visibilityMeters / 1000).toFixed(1) + " km";

  return (
    <div
      id="current-weather-card"
      className={`relative overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900/80 backdrop-blur-xl shadow-2xl p-6 md:p-8 text-white transition-all duration-500`}
    >
      {/* Dynamic Background Glow Effect */}
      <div
        className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-30 pointer-events-none bg-gradient-to-br ${condition.bgGradient}`}
      />

      {/* Main Top Section */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-md border border-sky-500/20">
              Current Conditions
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Updated {formatTimeStr(current.time)}
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mt-2">
            {city.name}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            {[city.admin1, city.country].filter(Boolean).join(", ")}
          </p>
        </div>

        {/* Temperature & Condition Display */}
        <div className="flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 shadow-inner flex items-center justify-center">
            <WeatherIcon name={condition.iconName} className="w-14 h-14 text-sky-400 animate-pulse" />
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl md:text-6xl font-black tracking-tight text-white">
                {Math.round(current.temperature_2m)}
              </span>
              <span className="text-2xl font-bold text-sky-300">{tempUnit}</span>
            </div>

            <div className="text-base font-semibold text-slate-200 mt-0.5 flex items-center gap-2">
              <span>{condition.label}</span>
            </div>

            <div className="text-xs text-slate-400 mt-1 flex items-center gap-3 font-medium">
              <span>
                Feels like <strong className="text-slate-200">{Math.round(current.apparent_temperature)}{tempUnit}</strong>
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center text-amber-400 gap-0.5">
                <ArrowUp className="w-3 h-3" /> {Math.round(todayMax)}°
              </span>
              <span className="flex items-center text-sky-400 gap-0.5">
                <ArrowDown className="w-3 h-3" /> {Math.round(todayMin)}°
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Key Weather Metrics */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mt-6">
        
        {/* Wind Speed & Direction */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Wind className="w-4 h-4 text-sky-400" />
            <span>Wind</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            {Math.round(current.wind_speed_10m)}{" "}
            <span className="text-xs font-normal text-slate-400">{speedUnit}</span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 font-mono">
            <Compass className="w-3 h-3 text-slate-400" />
            <span>{windDir} ({current.wind_direction_10m}°)</span>
          </div>
        </div>

        {/* Humidity */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Droplets className="w-4 h-4 text-blue-400" />
            <span>Humidity</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            {current.relative_humidity_2m}%
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {current.relative_humidity_2m > 70 ? "Humid & sticky" : current.relative_humidity_2m < 30 ? "Dry air" : "Comfortable"}
          </div>
        </div>

        {/* UV Index */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>UV Index</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            {uvMax.toFixed(1)}
          </div>
          <div className="text-[11px] font-semibold mt-0.5">
            <span className={`px-2 py-0.5 rounded-md border text-[10px] ${uvCategory.bgClass} ${uvCategory.colorClass}`}>
              {uvCategory.label}
            </span>
          </div>
        </div>

        {/* Rain / Precipitation Chance */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Umbrella className="w-4 h-4 text-indigo-400" />
            <span>Precipitation</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            {precipProb}%
          </div>
          <div className="text-xs text-slate-400 mt-0.5 font-mono">
            {current.precipitation} {precipUnit} total
          </div>
        </div>

        {/* Surface Pressure */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Gauge className="w-4 h-4 text-teal-400" />
            <span>Pressure</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            {Math.round(current.pressure_msl)} <span className="text-xs font-normal text-slate-400">hPa</span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {current.pressure_msl > 1013 ? "High pressure" : "Low pressure"}
          </div>
        </div>

        {/* Sunrise & Sunset */}
        <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Sunrise className="w-4 h-4 text-orange-400" />
            <span>Sun Schedule</span>
          </div>
          <div className="text-xs font-semibold text-slate-200 flex items-center justify-between mt-1">
            <span className="flex items-center gap-1">
              <Sunrise className="w-3 h-3 text-amber-400" /> {sunrise}
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-200 flex items-center justify-between mt-1">
            <span className="flex items-center gap-1">
              <Sunset className="w-3 h-3 text-rose-400" /> {sunset}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
