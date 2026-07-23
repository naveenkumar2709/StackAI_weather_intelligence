import React from "react";
import { ForecastResponse, UnitSystem } from "../types";
import { getUVIndexCategory, getWindDirection, formatTimeStr } from "../utils/weatherUtils";
import {
  Gauge,
  Compass,
  Sparkles,
  Eye,
  Cloud,
  Droplets,
  Sunrise,
  Sunset,
  ShieldAlert,
} from "lucide-react";

interface WeatherDetailsGridProps {
  weather: ForecastResponse;
  unitSystem: UnitSystem;
}

export const WeatherDetailsGrid: React.FC<WeatherDetailsGridProps> = ({
  weather,
  unitSystem,
}) => {
  const current = weather.current;
  const daily = weather.daily;
  const hourly = weather.hourly;

  const isImperial = unitSystem === "imperial";
  const speedUnit = isImperial ? "mph" : "km/h";

  const uvMax = daily?.uv_index_max?.[0] ?? 0;
  const uvCat = getUVIndexCategory(uvMax);

  const windDir = current.wind_direction_10m;
  const windCardinal = getWindDirection(windDir);

  const dewPoint = hourly?.dew_point_2m?.[0] ?? 12;
  const tempUnit = isImperial ? "°F" : "°C";

  return (
    <div
      id="weather-details-grid-card"
      className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 backdrop-blur-xl text-white shadow-xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-white">Atmospheric Diagnostics</h3>
          <p className="text-xs text-slate-400">Detailed meteorological metrics and instrument gauges</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Barometer Pressure Widget */}
        <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-teal-400" /> Barometric Pressure
            </span>
            <span className="text-xs font-mono text-teal-400 font-bold">
              {Math.round(current.pressure_msl)} hPa
            </span>
          </div>

          <div className="my-4">
            <div className="w-full h-3 rounded-full bg-slate-900 overflow-hidden relative border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-sky-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, ((current.pressure_msl - 960) / 100) * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>960 (Low)</span>
              <span>1013 (Std)</span>
              <span>1060 (High)</span>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            {current.pressure_msl >= 1013
              ? "Stable air mass with calm atmospheric pressure."
              : "Falling pressure — storm or cloudiness likely."}
          </p>
        </div>

        {/* Wind Vector Compass Widget */}
        <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-sky-400" /> Wind Direction
            </span>
            <span className="text-xs font-mono text-sky-400 font-bold">
              {windCardinal} ({windDir}°)
            </span>
          </div>

          <div className="my-3 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-2 border-slate-700 flex items-center justify-center relative bg-slate-900/80 shadow-inner">
              <span className="text-[9px] font-bold text-slate-500 absolute top-1">N</span>
              <span className="text-[9px] font-bold text-slate-500 absolute bottom-1">S</span>
              <span className="text-[9px] font-bold text-slate-500 absolute left-1">W</span>
              <span className="text-[9px] font-bold text-slate-500 absolute right-1">E</span>

              {/* Rotating Arrow Needle */}
              <div
                className="w-1 h-10 bg-gradient-to-t from-transparent via-sky-400 to-sky-400 rounded-full transition-transform duration-700"
                style={{ transform: `rotate(${windDir}deg)` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-300 text-center">
            Blowing from {windCardinal} at {Math.round(current.wind_speed_10m)} {speedUnit}
          </p>
        </div>

        {/* UV Exposure Gauge Widget */}
        <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> UV Sun Protection
            </span>
            <span className={`text-xs font-bold ${uvCat.colorClass}`}>
              {uvMax.toFixed(1)} - {uvCat.label}
            </span>
          </div>

          <div className="my-4">
            <div className="w-full h-3 rounded-full bg-slate-900 overflow-hidden relative border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (uvMax / 12) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>0 Low</span>
              <span>6 High</span>
              <span>12+ Extreme</span>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            {uvMax > 5
              ? "Sunscreen (SPF 30+) & sunglasses recommended during midday."
              : "Minimal UV exposure — safe for prolonged outdoors."}
          </p>
        </div>

      </div>
    </div>
  );
};
