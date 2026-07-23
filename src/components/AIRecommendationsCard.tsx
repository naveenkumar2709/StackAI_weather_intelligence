import React, { useEffect, useState, useCallback } from "react";
import { GeoLocationResult, ForecastResponse, UnitSystem, AIRecommendations } from "../types";
import {
  Sparkles,
  Shirt,
  Activity,
  Compass,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Sun,
  Home,
  Navigation,
} from "lucide-react";

interface AIRecommendationsCardProps {
  city: GeoLocationResult;
  weather: ForecastResponse;
  unitSystem: UnitSystem;
}

export const AIRecommendationsCard: React.FC<AIRecommendationsCardProps> = ({
  city,
  weather,
  unitSystem,
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendations | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"outfit" | "activities" | "travel">("outfit");

  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: city.name,
          current: weather.current,
          daily: weather.daily,
          unitSystem,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate AI recommendations");
      }

      const data = await response.json();
      if (data.success && data.recommendations) {
        setRecommendations(data.recommendations);
      } else {
        throw new Error("Invalid AI recommendations payload");
      }
    } catch (err: any) {
      console.error("AI fetch error:", err);
      setError("Using offline recommendation engine.");
    } finally {
      setLoading(false);
    }
  }, [city.name, weather.current, weather.daily, unitSystem]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return (
    <div
      id="ai-recommendations-card"
      className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 border border-indigo-500/30 rounded-3xl p-6 md:p-8 backdrop-blur-xl text-white shadow-2xl relative overflow-hidden"
    >
      {/* Sparkle decorative background glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white font-bold">
            <Sparkles className="w-5 h-5 text-indigo-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold tracking-tight text-white">AI Lifestyle & Activity Intelligence</h3>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                Gemini
              </span>
            </div>
            <p className="text-xs text-slate-400">Personalized planning advice for {city.name}</p>
          </div>
        </div>

        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-indigo-500/30 hover:bg-indigo-900/40 text-xs font-semibold text-indigo-300 transition-all disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-400" : ""}`} />
          <span>Regenerate Insights</span>
        </button>
      </div>

      {/* Alert Banner if present */}
      {recommendations?.weatherAlert && !loading && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3 relative z-10">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-amber-300 text-sm">Weather Advisory Notice</div>
            <p className="mt-0.5 text-amber-100">{recommendations.weatherAlert}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4 animate-pulse relative z-10">
          <div className="h-16 bg-slate-800/80 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-32 bg-slate-800/80 rounded-2xl" />
            <div className="h-32 bg-slate-800/80 rounded-2xl" />
          </div>
        </div>
      ) : recommendations ? (
        <div className="space-y-6 relative z-10">
          {/* Summary Box */}
          <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/20 text-slate-200 text-sm leading-relaxed flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-indigo-300 mr-1.5">Overview:</span>
              {recommendations.summary}
            </div>
          </div>

          {/* Activity Suitability Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Outdoor Score */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-400" /> Outdoor Activity Index
                </span>
                <span className="text-sm font-bold text-amber-400">
                  {recommendations.outdoorActivityScore}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden mb-3">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${recommendations.outdoorActivityScore}%` }}
                />
              </div>
              <ul className="text-xs text-slate-300 space-y-1">
                {recommendations.outdoorActivities.map((act, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Indoor Score */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Home className="w-4 h-4 text-sky-400" /> Indoor Activity Index
                </span>
                <span className="text-sm font-bold text-sky-400">
                  {recommendations.indoorActivityScore}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden mb-3">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all duration-500"
                  style={{ width: `${recommendations.indoorActivityScore}%` }}
                />
              </div>
              <ul className="text-xs text-slate-300 space-y-1">
                {recommendations.indoorActivities.map((act, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Advice Tabs */}
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-4">
              <button
                onClick={() => setActiveTab("outfit")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === "outfit"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Shirt className="w-3.5 h-3.5" />
                <span>Outfit & Attire</span>
              </button>

              <button
                onClick={() => setActiveTab("travel")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === "travel"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Commute & Travel</span>
              </button>

              <button
                onClick={() => setActiveTab("activities")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === "activities"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Health & Protection</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 text-xs text-slate-200 leading-relaxed">
              {activeTab === "outfit" && (
                <div className="flex items-start gap-3">
                  <Shirt className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-100 text-sm mb-1">Dressing & Gear Recommendation</div>
                    <p className="text-slate-300">{recommendations.outfit}</p>
                  </div>
                </div>
              )}

              {activeTab === "travel" && (
                <div className="flex items-start gap-3">
                  <Navigation className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-100 text-sm mb-1">Travel & Road Safety Advisory</div>
                    <p className="text-slate-300">{recommendations.commuteTip}</p>
                  </div>
                </div>
              )}

              {activeTab === "activities" && (
                <div className="flex items-start gap-3">
                  <Activity className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-100 text-sm mb-1">Health & Hydration Advice</div>
                    <p className="text-slate-300">{recommendations.healthAdvice}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-400 text-center py-4">
          Failed to load AI recommendations. Please click regenerate to try again.
        </div>
      )}
    </div>
  );
};
