export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
  };
}

export interface CityMetrics {
  time: string[];
  temperatures: number[];
}

export interface CityWeather {
  name: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  metrics?: CityMetrics; // Últimas 6 horas
  hasError?: boolean;
}
