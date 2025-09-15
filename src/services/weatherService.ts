// Minimal weather service stub
import { WeatherInfo } from '../types';

class WeatherService {
  async getCurrentWeather(_latitude: number, _longitude: number): Promise<WeatherInfo> {
    // Stub implementation - returns default weather
    return {
      saturday: {
        condition: 'sunny',
        temperature: 22,
        precipitation: 0
      },
      sunday: {
        condition: 'cloudy',
        temperature: 20,
        precipitation: 10
      }
    };
  }

  async getWeatherForecast(_latitude: number, _longitude: number, _days: number = 3): Promise<WeatherInfo[]> {
    // Stub implementation - returns array of default weather
    return [{
      saturday: {
        condition: 'sunny',
        temperature: 22,
        precipitation: 0
      },
      sunday: {
        condition: 'cloudy',
        temperature: 20,
        precipitation: 10
      }
    }];
  }
}

export const weatherService = new WeatherService();
export default weatherService;
