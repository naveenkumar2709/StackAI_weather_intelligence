import React, { useState, useEffect, useRef } from "react";
import { GeoLocationResult, UnitSystem } from "../types";
import { searchCities, reverseGeocode } from "../utils/weatherUtils";
import {
  Search,
  MapPin,
  Navigation,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

interface HeaderProps {
  currentCity: GeoLocationResult;
  onSelectCity: (city: GeoLocationResult) => void;
  unitSystem: UnitSystem;
  onToggleUnit: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentCity,
  onSelectCity,
  unitSystem,
  onToggleUnit,
  isFavorite,
  onToggleFavorite,
  onRefresh,
  isRefreshing,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<GeoLocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced search for city suggestions
  useEffect(() => {
    if (!searchTerm || searchTerm.trim().length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const results = await searchCities(searchTerm);
        setSuggestions(results);
        setShowDropdown(true);
        if (results.length === 0) {
          setSearchError(`No cities found matching "${searchTerm}"`);
        }
      } catch (err: any) {
        console.error("City search error:", err);
        setSearchError("Unable to search city. Please check network connection.");
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Click outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (city: GeoLocationResult) => {
    onSelectCity(city);
    setSearchTerm("");
    setShowDropdown(false);
    setSuggestions([]);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const location = await reverseGeocode(lat, lon);
          onSelectCity(location);
        } catch (err) {
          console.error("Error getting location name:", err);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Unable to access location. Please check browser location permissions or search manually.");
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <header id="app-header" className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Active City Display */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-bold">
              <Sparkles className="w-5 h-5 text-sky-100 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent">
                  Weather Intelligence
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  AI Powered
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-sky-400 inline" />
                <span className="font-medium text-slate-200">
                  {currentCity.name}
                  {currentCity.admin1 ? `, ${currentCity.admin1}` : ""}
                  {currentCity.country ? `, ${currentCity.country}` : ""}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Actions Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="header-toggle-favorite-mobile"
              onClick={onToggleFavorite}
              title={isFavorite ? "Remove from Saved" : "Save Location"}
              className={`p-2 rounded-lg border transition-all ${
                isFavorite
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                  : "bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-white"
              }`}
            >
              {isFavorite ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
            <button
              id="header-refresh-mobile"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/80 text-slate-300 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-sky-400" : ""}`} />
            </button>
          </div>
        </div>

        {/* Search Bar & Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* City Search Box */}
          <div className="relative flex-1 md:w-80" ref={dropdownRef}>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="header-search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                placeholder="Search city (e.g., Tokyo, London, Paris)..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-slate-800/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
              />
              {isSearching && (
                <RefreshCw className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-sky-400 animate-spin" />
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-800/95 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 backdrop-blur-lg max-h-72 overflow-y-auto divide-y divide-slate-700/50">
                {searchError ? (
                  <div className="p-3 text-xs text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>{searchError}</span>
                  </div>
                ) : (
                  suggestions.map((loc) => (
                    <button
                      key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                      onClick={() => handleSelect(loc)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-sky-500/15 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-100 group-hover:text-sky-300">
                          {loc.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {[loc.admin1, loc.country].filter(Boolean).join(", ")}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 group-hover:text-sky-400 font-mono">
                        {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Current Location Button */}
          <button
            id="header-location-btn"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            title="Use Current Location"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800/90 border border-slate-700/80 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-xl transition-all disabled:opacity-50"
          >
            <Navigation className={`w-3.5 h-3.5 text-sky-400 ${isLocating ? "animate-pulse" : ""}`} />
            <span className="hidden sm:inline">My Location</span>
          </button>

          {/* Metric / Imperial Unit Toggle */}
          <button
            id="header-unit-toggle-btn"
            onClick={onToggleUnit}
            title={`Switch to ${unitSystem === "metric" ? "Imperial (°F, mph)" : "Metric (°C, km/h)"}`}
            className="flex items-center gap-1 px-3 py-2 bg-slate-800/90 border border-slate-700/80 hover:bg-slate-700 text-xs font-semibold text-sky-300 rounded-xl transition-all"
          >
            <span>{unitSystem === "metric" ? "°C, km/h" : "°F, mph"}</span>
          </button>

          {/* Save / Favorite Toggle Desktop */}
          <button
            id="header-toggle-favorite-desktop"
            onClick={onToggleFavorite}
            title={isFavorite ? "Saved to Favorites" : "Save to Favorites"}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
              isFavorite
                ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                : "bg-slate-800/90 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700"
            }`}
          >
            {isFavorite ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                <span>Save</span>
              </>
            )}
          </button>

          {/* Refresh Data Desktop */}
          <button
            id="header-refresh-desktop"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh weather data"
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-sky-400" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

      </div>
    </header>
  );
};
