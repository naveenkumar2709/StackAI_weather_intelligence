import React, { useState } from "react";
import { HourlyWeatherData, UnitSystem } from "../types";
import { formatTimeStr, getWeatherCondition } from "../utils/weatherUtils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { Thermometer, Droplets, Wind, TrendingUp, Clock } from "lucide-react";

interface HourlyForecastChartProps {
  hourly: HourlyWeatherData;
  unitSystem: UnitSystem;
}

type MetricMode = "temperature" | "precipitation" | "wind";

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({
  hourly,
  unitSystem,
}) => {
  const [metricMode, setMetricMode] = useState<MetricMode>("temperature");

  if (!hourly || !hourly.time || hourly.time.length === 0) return null;

  const isImperial = unitSystem === "imperial";
  const tempUnit = isImperial ? "°F" : "°C";
  const speedUnit = isImperial ? "mph" : "km/h";

  // Take the next 24 hours from the hourly data
  const data = hourly.time.slice(0, 24).map((timeStr, idx) => {
    const temp = Math.round(hourly.temperature_2m[idx]);
    const apparent = Math.round(hourly.apparent_temperature[idx]);
    const precipProb = hourly.precipitation_probability[idx] ?? 0;
    const windSpeed = Math.round(hourly.wind_speed_10m[idx]);
    const weatherCode = hourly.weather_code[idx];
    const condition = getWeatherCondition(weatherCode, 1);

    return {
      time: formatTimeStr(timeStr),
      fullTime: timeStr,
      temp,
      apparent,
      precipProb,
      windSpeed,
      conditionLabel: condition.label,
    };
  });

  return (
    <div
      id="hourly-forecast-chart-card"
      className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 md:p-8 backdrop-blur-xl text-white shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-white">24-Hour Forecast Chart</h3>
            <p className="text-xs text-slate-400">Hourly projections & environmental curve</p>
          </div>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex items-center p-1 bg-slate-800/80 border border-slate-700/80 rounded-xl">
          <button
            onClick={() => setMetricMode("temperature")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              metricMode === "temperature"
                ? "bg-sky-500 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp ({tempUnit})</span>
          </button>

          <button
            onClick={() => setMetricMode("precipitation")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              metricMode === "precipitation"
                ? "bg-blue-500 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Rain (%)</span>
          </button>

          <button
            onClick={() => setMetricMode("wind")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              metricMode === "wind"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind</span>
          </button>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="w-full h-72 pt-4">
        <ResponsiveContainer width="100%" height="100%">
          {metricMode === "temperature" ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="apparentGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#475569" }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#475569" }}
                unit={tempUnit}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="bg-slate-800/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs text-slate-100">
                        <div className="font-semibold text-sky-300 flex items-center gap-1 mb-1">
                          <Clock className="w-3 h-3" /> {item.time}
                        </div>
                        <div className="text-slate-300 mb-1 font-medium">{item.conditionLabel}</div>
                        <div className="text-white font-bold text-sm">
                          Temperature: {item.temp}{tempUnit}
                        </div>
                        <div className="text-amber-400 text-xs">
                          Feels like: {item.apparent}{tempUnit}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                name="Temperature"
                stroke="#38bdf8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                type="monotone"
                dataKey="apparent"
                name="Feels Like"
                stroke="#fbbf24"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#apparentGradient)"
              />
            </AreaChart>
          ) : metricMode === "precipitation" ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="bg-slate-800/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs text-slate-100">
                        <div className="font-semibold text-blue-300 mb-1">{item.time}</div>
                        <div className="text-white font-bold text-sm">
                          Precipitation Chance: {item.precipProb}%
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="precipProb"
                name="Precipitation Probability"
                stroke="#60a5fa"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#precipGradient)"
              />
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit={` ${speedUnit}`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="bg-slate-800/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs text-slate-100">
                        <div className="font-semibold text-indigo-300 mb-1">{item.time}</div>
                        <div className="text-white font-bold text-sm">
                          Wind Speed: {item.windSpeed} {speedUnit}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="windSpeed"
                name="Wind Speed"
                stroke="#818cf8"
                strokeWidth={3}
                dot={{ fill: "#818cf8", r: 3 }}
                activeDot={{ r: 6, fill: "#c084fc" }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 mt-4 pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Temperature
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Feels Like
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">24-Hour Continuous Projection</span>
      </div>
    </div>
  );
};
