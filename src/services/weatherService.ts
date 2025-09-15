// Weather API integration service
import { WeatherInfo, WeatherCondition } from '../types';

interface WeatherApiResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  rain?: {
    '1h': number;
  };
}

interface ForecastApiResponse {
  list: Array<{
    dt: number;
    main: {
      temp: number;
    };
    weather: Array<{
      main: string;
      description: string;
    }>;
    pop: number; // probability of precipitation
  }>;
}

class WeatherService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || 'demo_key';
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  private mapWeatherCondition(weatherMain: string): WeatherCondition {
    switch (weatherMain.toLowerCase()) {
      case 'clear':
        return 'sunny';
      case 'clouds':
        return 'cloudy';
      case 'rain':
      case 'drizzle':
        return 'rainy';
      case 'snow':
        return 'snowy';
      case 'thunderstorm':
      case 'atmosphere':
        return 'windy';
      default:
        return 'cloudy';
    }
  }

  async getCurrentWeather(lat: number, lon: number): Promise<WeatherInfo['saturday'] | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
      );
      
      if (!response.ok) {
        throw new Error('Weather API request failed');
      }
      
      const data: WeatherApiResponse = await response.json();
      
      return {
        condition: this.mapWeatherCondition(data.weather[0].main),
        temperature: Math.round(data.main.temp),
        precipitation: data.rain?.['1h'] || 0
      };
    } catch (error) {
      console.error('Error fetching current weather:', error);
      return null;
    }
  }

  async getWeekendWeather(lat: number, lon: number): Promise<WeatherInfo | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
      );
      
      if (!response.ok) {
        throw new Error('Weather forecast API request failed');
      }
      
      const data: ForecastApiResponse = await response.json();
      
      // Get Saturday and Sunday forecasts
      const now = new Date();
      const currentDay = now.getDay(); // 0 = Sunday, 6 = Saturday
      const daysUntilSaturday = currentDay === 0 ? 6 : 6 - currentDay;
      
      const saturday = new Date(now);
      saturday.setDate(now.getDate() + daysUntilSaturday);
      saturday.setHours(12, 0, 0, 0); // Noon
      
      const sunday = new Date(saturday);
      sunday.setDate(saturday.getDate() + 1);
      sunday.setHours(12, 0, 0, 0);
      
      // Find forecast entries closest to Saturday and Sunday noon
      const saturdayForecast = this.findClosestForecast(data.list, saturday);
      const sundayForecast = this.findClosestForecast(data.list, sunday);
      
      if (!saturdayForecast || !sundayForecast) {
        return null;
      }
      
      return {
        saturday: {
          condition: this.mapWeatherCondition(saturdayForecast.weather[0].main),
          temperature: Math.round(saturdayForecast.main.temp),
          precipitation: saturdayForecast.pop * 100 // Convert to percentage
        },
        sunday: {
          condition: this.mapWeatherCondition(sundayForecast.weather[0].main),
          temperature: Math.round(sundayForecast.main.temp),
          precipitation: sundayForecast.pop * 100
        }
      };
    } catch (error) {
      console.error('Error fetching weekend weather:', error);
      return null;
    }
  }

  private findClosestForecast(forecasts: ForecastApiResponse['list'], targetDate: Date) {
    return forecasts.reduce((closest, current) => {
      const currentTime = new Date(current.dt * 1000);
      const closestTime = new Date(closest.dt * 1000);
      
      const currentDiff = Math.abs(currentTime.getTime() - targetDate.getTime());
      const closestDiff = Math.abs(closestTime.getTime() - targetDate.getTime());
      
      return currentDiff < closestDiff ? current : closest;
    });
  }

  async getLocationFromCoords(lat: number, lon: number): Promise<string> {
    try {
      const response = await fetch(
        `${this.baseUrl.replace('/data/2.5', '/geo/1.0')}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${this.apiKey}`
      );
      
      if (!response.ok) {
        throw new Error('Geocoding API request failed');
      }
      
      const data = await response.json();
      
      if (data.length > 0) {
        const location = data[0];
        return `${location.name}, ${location.country}`;
      }
      
      return 'Unknown Location';
    } catch (error) {
      console.error('Error getting location from coordinates:', error);
      return 'Unknown Location';
    }
  }

  // Get weather-appropriate activity suggestions
  getWeatherActivitySuggestions(weather: WeatherInfo['saturday']): string[] {
    const suggestions: string[] = [];
    
    if (weather.condition === 'sunny' && weather.temperature > 20) {
      suggestions.push('outdoor', 'adventure', 'fitness');
    } else if (weather.condition === 'rainy' || weather.precipitation > 50) {
      suggestions.push('indoor', 'cultural', 'relaxation', 'entertainment');
    } else if (weather.temperature < 10) {
      suggestions.push('indoor', 'wellness', 'cultural', 'learning');
    } else {
      suggestions.push('outdoor', 'social', 'cultural');
    }
    
    return suggestions;
  }
}

export const weatherService = new WeatherService();
