import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization for GoogleGenAI
function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Helper to generate rule-based fallback recommendations when AI is unavailable
function generateFallbackRecommendations(weatherData: any) {
  const temp = weatherData?.current?.temperature_2m ?? 20;
  const precip = weatherData?.current?.precipitation ?? 0;
  const wind = weatherData?.current?.wind_speed_10m ?? 10;
  const weatherCode = weatherData?.current?.weather_code ?? 0;
  const city = weatherData?.city || "your location";
  const unit = weatherData?.unitSystem === "imperial" ? "°F" : "°C";

  let outfit = "Comfortable everyday attire with standard footwear.";
  let outdoorScore = 75;
  let indoorScore = 50;
  let outdoorActivities = ["Walking in the park", "Outdoor cafe seating", "Casual sightseeing"];
  let indoorActivities = ["Visiting local museum", "Indoor gym workout", "Coffee shop relaxing"];
  let commuteTip = "Normal traffic conditions expected. Regular commute time.";
  let healthAdvice = "Stay hydrated throughout the day and wear comfortable shoes.";
  let summary = `Enjoy current conditions in ${city} at ${temp}${unit}.`;

  if (temp < 10) {
    outfit = "Heavy coat, thermal layers, warm beanie, and insulated gloves.";
    outdoorScore = 40;
    indoorScore = 85;
    outdoorActivities = ["Brisk winter walk", "Scenic photography", "Warm tea to go"];
    indoorActivities = ["Art gallery visit", "Bouldering gym", "Cozy bookstore reading"];
    healthAdvice = "Dress in warm layers to prevent chills in cold wind.";
  } else if (temp > 28) {
    outfit = "Light breathble cotton/linen clothes, UV sunglasses, and a sun hat.";
    outdoorScore = 65;
    indoorScore = 70;
    outdoorActivities = ["Early morning jog", "Pool swimming", "Shaded park picnic"];
    indoorActivities = ["Air-conditioned cinema", "Indoor mall browsing", "Library reading"];
    healthAdvice = "Apply SPF 30+ sunscreen and carry a reusable water bottle.";
  }

  if (precip > 0 || weatherCode >= 50) {
    outfit += " Be sure to bring a waterproof jacket or sturdy umbrella.";
    outdoorScore = Math.max(20, outdoorScore - 30);
    indoorScore = Math.min(95, indoorScore + 25);
    commuteTip = "Wet roads expected. Drive cautiously and allow extra travel time.";
    summary += " Rain or showers detected — keep an umbrella handy.";
  }

  if (wind > 25) {
    commuteTip += " High wind gusts present — secure loose items when outdoors.";
  }

  return {
    summary,
    outfit,
    outdoorActivityScore: outdoorScore,
    indoorActivityScore: indoorScore,
    outdoorActivities,
    indoorActivities,
    commuteTip,
    healthAdvice,
    weatherAlert: precip > 1 ? "Rain anticipated during parts of the day." : null,
  };
}

// API endpoint for AI Weather Recommendations
app.post("/api/ai-recommendations", async (req, res) => {
  try {
    const { city, current, daily, unitSystem } = req.body;

    const ai = getGenAIClient();
    if (!ai) {
      const fallback = generateFallbackRecommendations(req.body);
      return res.json({ success: true, recommendations: fallback, source: "fallback-no-key" });
    }

    const prompt = `
You are an expert Weather Intelligence & Smart Lifestyle AI Advisor.
Given the following weather data for ${city || "the requested location"}:

Current Weather:
- Temperature: ${current?.temperature_2m} ${unitSystem === "imperial" ? "°F" : "°C"} (Feels like ${current?.apparent_temperature})
- Condition Weather Code: ${current?.weather_code}
- Humidity: ${current?.relative_humidity_2m}%
- Wind Speed: ${current?.wind_speed_10m} ${unitSystem === "imperial" ? "mph" : "km/h"}
- Precipitation: ${current?.precipitation} mm
- UV Index (Max Today): ${daily?.uv_index_max?.[0] ?? "N/A"}

7-Day Min/Max Temperatures: ${daily?.temperature_2m_min?.slice(0, 3)?.join(", ")} to ${daily?.temperature_2m_max?.slice(0, 3)?.join(", ")}

Generate intelligent, tailored lifestyle recommendations for the user today in JSON format:
{
  "summary": "1-2 sentence atmospheric & vibe overview",
  "outfit": "Detailed outfit & accessory recommendations tailored to temp & rain",
  "outdoorActivityScore": number (0-100 score of how suitable outdoor activities are),
  "indoorActivityScore": number (0-100 score of how suitable indoor activities are),
  "outdoorActivities": ["3 specific outdoor activity ideas suitable for today's weather"],
  "indoorActivities": ["3 specific indoor activity ideas"],
  "commuteTip": "Actionable travel/commute recommendation considering wind, rain, and road conditions",
  "healthAdvice": "Health & wellness advice (sun protection, hydration, air/humidity comfort)",
  "weatherAlert": "Short alert message if rain, extreme cold, heat, or high winds are present, otherwise null"
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            outfit: { type: Type.STRING },
            outdoorActivityScore: { type: Type.NUMBER },
            indoorActivityScore: { type: Type.NUMBER },
            outdoorActivities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            indoorActivities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            commuteTip: { type: Type.STRING },
            healthAdvice: { type: Type.STRING },
            weatherAlert: { type: Type.STRING, nullable: true },
          },
          required: [
            "summary",
            "outfit",
            "outdoorActivityScore",
            "indoorActivityScore",
            "outdoorActivities",
            "indoorActivities",
            "commuteTip",
            "healthAdvice",
          ],
        },
      },
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      return res.json({ success: true, recommendations: parsed, source: "gemini" });
    }

    throw new Error("Empty response from AI model");
  } catch (error: any) {
    console.error("AI Recommendation Error:", error?.message || error);
    const fallback = generateFallbackRecommendations(req.body);
    return res.json({ success: true, recommendations: fallback, source: "fallback-error" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
