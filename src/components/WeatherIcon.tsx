import React from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  CloudFog,
  CloudHail,
  CloudRainWind,
  SunMedium,
  MoonStar,
  Wind,
  Droplets,
  Compass,
  Thermometer,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Umbrella,
  Shirt,
  Sparkles,
  MapPin,
  Search,
  Navigation,
  Bookmark,
  BookmarkCheck,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Activity,
  Layers,
  Info,
  Calendar,
  Clock,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";

interface WeatherIconProps {
  name: string;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = "w-6 h-6" }) => {
  switch (name) {
    case "Sun":
      return <Sun className={className} />;
    case "Moon":
      return <Moon className={className} />;
    case "SunMedium":
      return <SunMedium className={className} />;
    case "MoonStar":
      return <MoonStar className={className} />;
    case "CloudSun":
      return <CloudSun className={className} />;
    case "CloudMoon":
      return <CloudMoon className={className} />;
    case "Cloud":
      return <Cloud className={className} />;
    case "CloudDrizzle":
      return <CloudDrizzle className={className} />;
    case "CloudRain":
      return <CloudRain className={className} />;
    case "CloudRainWind":
      return <CloudRainWind className={className} />;
    case "CloudLightning":
      return <CloudLightning className={className} />;
    case "Snowflake":
      return <Snowflake className={className} />;
    case "CloudFog":
      return <CloudFog className={className} />;
    case "CloudHail":
      return <CloudHail className={className} />;
    default:
      return <Sun className={className} />;
  }
};

export {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  CloudFog,
  CloudHail,
  CloudRainWind,
  SunMedium,
  MoonStar,
  Wind,
  Droplets,
  Compass,
  Thermometer,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Umbrella,
  Shirt,
  Sparkles,
  MapPin,
  Search,
  Navigation,
  Bookmark,
  BookmarkCheck,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Activity,
  Layers,
  Info,
  Calendar,
  Clock,
  ChevronRight,
  ShieldAlert,
};
