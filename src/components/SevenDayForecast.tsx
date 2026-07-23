import React, { useState } from "react";
import { DailyWeatherData, UnitSystem } from "../types";
import {
  getWeatherCondition,
  formatDayName,
  getUVIndexCategory,
  formatTimeStr,
} from "../utils/weatherUtils";
import { WeatherIcon } from "./WeatherIcon";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  Wind,
  Umbrella,
  Sparkles,
  Sunrise,
  Sunset,
} from "lucide-react";

interface SevenDayForecastProps {
  daily: DailyWeatherData;
  unitSystem: UnitSystem;
}

export const SevenDayForecast: React.FC<SevenDayForecastProps> = ({ daily, unitSystem }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0); // Default expand first day

  if (!daily || !daily.time || daily.time.length === 0) return null;

  const isImperial = unitSystem === "imperial";
  const tempUnit = isImperial ? "°F" : "°C";
  const speedUnit = isImperial ? "mph" : "km/h";
  const precipUnit = isImperial ? "in" : "mm";

  // Calculate overall min/max across the 7 days for relative temperature bar scaling
  const globalMin = Math.min(...daily.temperature_2m_min);
  const globalMax = Math.max(...daily.temperature_2m_max);
  const tempRange = Math.max(1, globalMax - globalMin);

  return (
    <div
      id="seven-day-forecast-section"
      className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 backdrop-blur-xl text-white shadow-xl"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-white">7-Day Forecast</h3>
            <p className="text-xs text-slate-400">Click any day for expanded hourly breakdown & details</p>
          </div>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
          {daily.time.length} Days
        </span>
      </div>

      <div className="space-y-3">
        {daily.time.map((timeStr, index) => {
          const isToday = index === 0;
          const { dayName, shortDate } = formatDayName(timeStr);
          const weatherCode = daily.weather_code[index];
          const condition = getWeatherCondition(weatherCode, 1);

          const maxTemp = Math.round(daily.temperature_2m_max[index]);
          const minTemp = Math.round(daily.temperature_2m_min[index]);
          const precipProb = daily.precipitation_probability_max[index] ?? 0;
          const precipSum = daily.precipitation_sum?.[index] ?? 0;
          const uvMax = daily.uv_index_max?.[index] ?? 0;
          const windMax = Math.round(daily.wind_speed_10m_max?.[index] ?? 0);
          const sunrise = daily.sunrise?.[index] ? formatTimeStr(daily.sunrise[index]) : "";
          const sunset = daily.sunset?.[index] ? formatTimeStr(daily.sunset[index]) : "";

          // Calculate temperature range bar percentages
          const minPercent = Math.max(0, Math.min(100, ((minTemp - globalMin) / tempRange) * 100));
          const maxPercent = Math.max(0, Math.min(100, ((maxTemp - globalMin) / tempRange) * 100));
          const widthPercent = Math.max(10, maxPercent - minPercent);

          const isExpanded = expandedIndex === index;

          return (
            <div
              key={timeStr}
              className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                isExpanded
                  ? "bg-slate-800/80 border-sky-500/40 shadow-lg"
                  : "bg-slate-800/30 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700"
              }`}
            >
              {/* Day Summary Header Bar */}
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                className="w-full p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer focus:outline-none"
              >
                {/* Date & Condition */}
                <div className="flex items-center gap-4 min-w-[180px]">
                  <div className="w-12 text-center">
                    <div className={`text-sm font-bold ${isToday ? "text-sky-400" : "text-slate-100"}`}>
                      {isToday ? "Today" : dayName}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">{shortDate}</div>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-700/60 shrink-0">
                    <WeatherIcon name={condition.iconName} className="w-6 h-6 text-sky-300" />
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-slate-100">{condition.label}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      {precipProb > 0 && (
                        <span className="flex items-center gap-1 text-blue-400 font-medium">
                          <Droplets className="w-3 h-3" /> {precipProb}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Temperature Range Bar & Values */}
                <div className="flex items-center gap-4 flex-1 max-w-xs sm:mx-4">
                  <span className="text-xs font-semibold text-slate-400 w-8 text-right font-mono">
                    {minTemp}°
                  </span>

                  <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden relative">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500"
                      style={{
                        left: `${minPercent}%`,
                        width: `${widthPercent}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs font-bold text-slate-100 w-8 font-mono">
                    {maxTemp}°
                  </span>
                </div>

                {/* Expand Chevron Toggle */}
                <div className="flex items-center justify-end gap-2 text-slate-400">
                  <span className="text-xs font-mono hidden md:inline">
                    UV {uvMax.toFixed(0)}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-sky-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Expanded Details Drawer */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-700/50 bg-slate-900/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300 animate-fadeIn">
                  
                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                      <Umbrella className="w-3.5 h-3.5 text-blue-400" />
                      <span>Precipitation</span>
                    </div>
                    <div className="font-bold text-slate-100 text-sm">
                      {precipSum} {precipUnit}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {precipProb}% max probability
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                      <Wind className="w-3.5 h-3.5 text-sky-400" />
                      <span>Max Wind</span>
                    </div>
                    <div className="font-bold text-slate-100 text-sm">
                      {windMax} {speedUnit}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Peak daily gusts
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>UV Index Max</span>
                    </div>
                    <div className="font-bold text-slate-100 text-sm">
                      {uvMax.toFixed(1)} / 12
                    </div>
                    <div className={`text-[10px] font-semibold mt-0.5 ${getUVIndexCategory(uvMax).colorClass}`}>
                      {getUVIndexCategory(uvMax).label} risk
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                      <Sunrise className="w-3.5 h-3.5 text-amber-300" />
                      <span>Sun Cycle</span>
                    </div>
                    <div className="font-medium text-slate-200 text-xs flex items-center justify-between">
                      <span>Sunrise: {sunrise}</span>
                    </div>
                    <div className="font-medium text-slate-200 text-xs flex items-center justify-between mt-1">
                      <span>Sunset: {sunset}</span>
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
