import React from "react";
import { GeoLocationResult, FavoriteCity } from "../types";
import { DEFAULT_CITIES } from "../utils/weatherUtils";
import { MapPin, BookmarkCheck, Globe, Star } from "lucide-react";

interface PopularCitiesProps {
  currentCity: GeoLocationResult;
  onSelectCity: (city: GeoLocationResult) => void;
  favoriteCities: FavoriteCity[];
  onRemoveFavorite: (id: string) => void;
}

export const PopularCities: React.FC<PopularCitiesProps> = ({
  currentCity,
  onSelectCity,
  favoriteCities,
  onRemoveFavorite,
}) => {
  return (
    <div
      id="popular-cities-card"
      className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl text-white shadow-xl space-y-6"
    >
      {/* Saved Favorite Cities Section */}
      {favoriteCities.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <h4 className="text-sm font-bold tracking-tight text-white">Saved Favorite Cities</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {favoriteCities.map((fav) => {
              const isActive = fav.name.toLowerCase() === currentCity.name.toLowerCase();
              return (
                <div
                  key={fav.id}
                  className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-md"
                      : "bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  <button
                    onClick={() =>
                      onSelectCity({
                        id: Number(fav.id) || Date.now(),
                        name: fav.name,
                        latitude: fav.latitude,
                        longitude: fav.longitude,
                        country: fav.country,
                        admin1: fav.admin1,
                      })
                    }
                    className="flex items-center gap-1.5 focus:outline-none"
                  >
                    <MapPin className="w-3 h-3 text-amber-400" />
                    <span>{fav.name}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(fav.id);
                    }}
                    title="Remove from favorites"
                    className="text-slate-400 hover:text-rose-400 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Global Top Cities Shortcuts */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-4 h-4 text-sky-400" />
          <h4 className="text-sm font-bold tracking-tight text-white">Popular World Destinations</h4>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {DEFAULT_CITIES.map((city) => {
            const isActive = city.name.toLowerCase() === currentCity.name.toLowerCase();
            return (
              <button
                key={city.id}
                onClick={() => onSelectCity(city)}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isActive
                    ? "bg-sky-500/20 border-sky-500/50 text-sky-300 ring-2 ring-sky-500/30"
                    : "bg-slate-800/40 border-slate-800 hover:bg-slate-800/80 hover:border-slate-700 text-slate-300"
                }`}
              >
                <div className="text-xs font-bold truncate text-slate-100">{city.name}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{city.country}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
