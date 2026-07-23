import { GeoLocationResult, ForecastResponse, UnitSystem } from "../types";

// WMO Weather Interpretation Codes
export interface WeatherInfo {
  label: string;
  iconName: string; // Lucide icon identifier
  bgGradient: string;
  isRainy: boolean;
  isSnowy: boolean;
  isSevere: boolean;
}

export function getWeatherCondition(code: number, isDay: number = 1): WeatherInfo {
  switch (code) {
    case 0:
      return {
        label: isDay ? "Clear Sky" : "Clear Night",
        iconName: isDay ? "Sun" : "Moon",
        bgGradient: isDay ? "from-amber-500/20 via-sky-500/10 to-blue-600/10" : "from-slate-900 via-indigo-950 to-slate-900",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
    case 1:
      return {
        label: "Mainly Clear",
        iconName: isDay ? "SunMedium" : "MoonStar",
        bgGradient: isDay ? "from-sky-400/20 via-amber-200/10 to-blue-500/10" : "from-slate-900 via-slate-800 to-indigo-950",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
    case 2:
      return {
        label: "Partly Cloudy",
        iconName: isDay ? "CloudSun" : "CloudMoon",
        bgGradient: "from-sky-500/20 via-slate-400/10 to-blue-600/10",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
    case 3:
      return {
        label: "Overcast",
        iconName: "Cloud",
        bgGradient: "from-slate-500/20 via-slate-600/15 to-gray-700/20",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
    case 45:
    case 48:
      return {
        label: code === 45 ? "Foggy" : "Depositing Rime Fog",
        iconName: "CloudFog",
        bgGradient: "from-zinc-500/20 via-slate-500/20 to-stone-600/20",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Light Drizzle",
        iconName: "CloudDrizzle",
        bgGradient: "from-cyan-600/20 via-blue-500/20 to-slate-700/20",
        isRainy: true,
        isSnowy: false,
        isSevere: false,
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        iconName: "CloudHail",
        bgGradient: "from-blue-400/20 via-indigo-500/20 to-slate-800/20",
        isRainy: true,
        isSnowy: true,
        isSevere: false,
      };
    case 61:
      return {
        label: "Slight Rain",
        iconName: "CloudRain",
        bgGradient: "from-blue-600/20 via-sky-600/20 to-slate-800/20",
        isRainy: true,
        isSnowy: false,
        isSevere: false,
      };
    case 63:
      return {
        label: "Moderate Rain",
        iconName: "CloudRain",
        bgGradient: "from-blue-700/25 via-indigo-600/20 to-slate-900/25",
        isRainy: true,
        isSnowy: false,
        isSevere: false,
      };
    case 65:
      return {
        label: "Heavy Rain",
        iconName: "CloudRainWind",
        bgGradient: "from-blue-900/30 via-slate-800/30 to-indigo-950/30",
        isRainy: true,
        isSnowy: false,
        isSevere: true,
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        iconName: "CloudHail",
        bgGradient: "from-cyan-700/25 via-blue-800/25 to-slate-900/25",
        isRainy: true,
        isSnowy: true,
        isSevere: true,
      };
    case 71:
    case 73:
    case 75:
      return {
        label: code === 71 ? "Light Snow" : code === 73 ? "Moderate Snow" : "Heavy Snow",
        iconName: "Snowflake",
        bgGradient: "from-slate-200/30 via-sky-100/20 to-blue-300/20",
        isRainy: false,
        isSnowy: true,
        isSevere: false,
      };
    case 77:
      return {
        label: "Snow Grains",
        iconName: "Snowflake",
        bgGradient: "from-sky-200/20 via-slate-300/20 to-blue-400/20",
        isRainy: false,
        isSnowy: true,
        isSevere: false,
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        iconName: "CloudRain",
        bgGradient: "from-blue-600/20 via-sky-500/20 to-slate-800/20",
        isRainy: true,
        isSnowy: false,
        isSevere: false,
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        iconName: "Snowflake",
        bgGradient: "from-sky-300/25 via-indigo-200/20 to-slate-800/20",
        isRainy: false,
        isSnowy: true,
        isSevere: false,
      };
    case 95:
      return {
        label: "Thunderstorm",
        iconName: "CloudLightning",
        bgGradient: "from-amber-700/25 via-purple-900/30 to-slate-950/40",
        isRainy: true,
        isSnowy: false,
        isSevere: true,
      };
    case 96:
    case 99:
      return {
        label: "Thunderstorm with Hail",
        iconName: "CloudLightning",
        bgGradient: "from-purple-900/35 via-slate-900/40 to-black/40",
        isRainy: true,
        isSnowy: true,
        isSevere: true,
      };
    default:
      return {
        label: "Unknown Weather",
        iconName: "Sun",
        bgGradient: "from-sky-500/20 to-blue-500/20",
        isRainy: false,
        isSnowy: false,
        isSevere: false,
      };
  }
}

// Convert degrees to compass cardinal direction
export function getWindDirection(deg: number): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const val = Math.floor((deg / 22.5) + 0.5);
  return directions[val % 16];
}

// Get UV Index Risk Description & Badge Color
export function getUVIndexCategory(uv: number): { label: string; colorClass: string; bgClass: string } {
  if (uv <= 2) return { label: "Low", colorClass: "text-emerald-600 dark:text-emerald-400", bgClass: "bg-emerald-500/15 border-emerald-500/30" };
  if (uv <= 5) return { label: "Moderate", colorClass: "text-amber-600 dark:text-amber-400", bgClass: "bg-amber-500/15 border-amber-500/30" };
  if (uv <= 7) return { label: "High", colorClass: "text-orange-600 dark:text-orange-400", bgClass: "bg-orange-500/15 border-orange-500/30" };
  if (uv <= 10) return { label: "Very High", colorClass: "text-rose-600 dark:text-rose-400", bgClass: "bg-rose-500/15 border-rose-500/30" };
  return { label: "Extreme", colorClass: "text-purple-600 dark:text-purple-400", bgClass: "bg-purple-500/15 border-purple-500/30" };
}

// Format Day of Week (e.g. "Mon, Jul 23")
export function formatDayName(dateStr: string): { dayName: string; shortDate: string } {
  const date = new Date(dateStr);
  const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
  const shortDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return { dayName, shortDate };
}

// Format Time (e.g., "3:00 PM" or "15:00")
export function formatTimeStr(isoStr: string): string {
  if (!isoStr) return "";
  const date = new Date(isoStr);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

// Open-Meteo Geocoding Search
export async function searchCities(query: string): Promise<GeoLocationResult[]> {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding error: ${response.statusText}`);
  }
  const data = await response.json();
  return data.results || [];
}

// Reverse Geocoding via Open-Meteo / BigDataCloud free reverse API
export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocationResult> {
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || "Current Location";
      const country = data.countryName || "";
      const admin1 = data.principalSubdivision || "";
      return {
        id: Math.round(lat * 1000 + lon * 1000),
        name: city,
        latitude: lat,
        longitude: lon,
        country,
        admin1,
      };
    }
  } catch (err) {
    console.warn("Reverse geocode failed, using lat/lon fallback", err);
  }

  return {
    id: Math.round(lat * 1000 + lon * 1000),
    name: "Current Location",
    latitude: lat,
    longitude: lon,
    country: "",
  };
}

// Open-Meteo Forecast Fetcher
export async function fetchWeatherForecast(
  lat: number,
  lon: number,
  unitSystem: UnitSystem = "metric"
): Promise<ForecastResponse> {
  const isImperial = unitSystem === "imperial";
  const tempUnit = isImperial ? "fahrenheit" : "celsius";
  const windUnit = isImperial ? "mph" : "kmh";
  const precipUnit = isImperial ? "inch" : "mm";

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "rain",
      "showers",
      "snowfall",
      "weather_code",
      "cloud_cover",
      "pressure_msl",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "apparent_temperature",
      "precipitation_probability",
      "precipitation",
      "weather_code",
      "pressure_msl",
      "cloud_cover",
      "visibility",
      "wind_speed_10m",
      "uv_index",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "apparent_temperature_max",
      "apparent_temperature_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_sum",
      "rain_sum",
      "showers_sum",
      "snowfall_sum",
      "precipitation_hours",
      "precipitation_probability_max",
      "wind_speed_10m_max",
      "wind_gusts_10m_max",
      "wind_direction_10m_dominant",
    ].join(","),
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
    precipitation_unit: precipUnit,
    timezone: "auto",
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load weather forecast: ${response.statusText}`);
  }

  const data: ForecastResponse = await response.json();
  return data;
}

// Default popular preset cities
export const DEFAULT_CITIES: GeoLocationResult[] = [
  { id: 5128581, name: "New York", country: "United States", admin1: "New York", latitude: 40.7128, longitude: -74.006 },
  { id: 2643743, name: "London", country: "United Kingdom", admin1: "England", latitude: 51.5074, longitude: -0.1278 },
  { id: 1850147, name: "Tokyo", country: "Japan", admin1: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
  { id: 2988507, name: "Paris", country: "France", admin1: "Île-de-France", latitude: 48.8566, longitude: 2.3522 },
  { id: 2147714, name: "Sydney", country: "Australia", admin1: "New South Wales", latitude: -33.8688, longitude: 151.2093 },
  { id: 292223, name: "Dubai", country: "United Arab Emirates", admin1: "Dubai", latitude: 25.2048, longitude: 55.2708 },
  { id: 1275339, name: "Mumbai", country: "India", admin1: "Maharashtra", latitude: 19.076, longitude: 72.8777 },
  { id: 5391959, name: "San Francisco", country: "United States", admin1: "California", latitude: 37.7749, longitude: -122.4194 },
];
