// Location service for geolocation and coordinate management
export interface LocationCoords {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface LocationInfo {
  coords: LocationCoords;
  city?: string;
  country?: string;
  timezone?: string;
}

class LocationService {
  private defaultLocation: LocationCoords = {
    latitude: 40.7128, // New York City default
    longitude: -74.0060,
    accuracy: 1000
  };

  async getCurrentLocation(): Promise<LocationCoords> {
    return new Promise((resolve, _reject) => {
      if (!navigator.geolocation) {
        console.warn('Geolocation is not supported by this browser');
        resolve(this.defaultLocation);
        return;
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          console.warn('Error getting location:', error.message);
          
          // Try to get approximate location from IP
          this.getLocationFromIP()
            .then(resolve)
            .catch(() => resolve(this.defaultLocation));
        },
        options
      );
    });
  }

  async getLocationFromIP(): Promise<LocationCoords> {
    try {
      // Using a free IP geolocation service
      const response = await fetch('https://ipapi.co/json/');
      
      if (!response.ok) {
        throw new Error('IP geolocation request failed');
      }
      
      const data = await response.json();
      
      if (data.latitude && data.longitude) {
        return {
          latitude: data.latitude,
          longitude: data.longitude,
          accuracy: 10000 // Less accurate than GPS
        };
      }
      
      throw new Error('Invalid IP geolocation response');
    } catch (error) {
      console.error('Error getting location from IP:', error);
      return this.defaultLocation;
    }
  }

  async getLocationInfo(): Promise<LocationInfo> {
    try {
      const coords = await this.getCurrentLocation();
      
      // Try to get more detailed location information
      const locationDetails = await this.getLocationDetails(coords.latitude, coords.longitude);
      
      return {
        coords,
        ...locationDetails
      };
    } catch (error) {
      console.error('Error getting location info:', error);
      return {
        coords: this.defaultLocation
      };
    }
  }

  private async getLocationDetails(lat: number, lon: number): Promise<Partial<LocationInfo>> {
    try {
      // Use a reverse geocoding service to get city/country info
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
      );
      
      if (!response.ok) {
        throw new Error('Reverse geocoding request failed');
      }
      
      const data = await response.json();
      
      return {
        city: data.city || data.locality,
        country: data.countryName,
        timezone: data.timezone
      };
    } catch (error) {
      console.error('Error getting location details:', error);
      return {};
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Haversine formula to calculate distance between two points
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance; // Distance in kilometers
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  isLocationWithinRadius(
    centerLat: number,
    centerLon: number,
    targetLat: number,
    targetLon: number,
    radiusKm: number
  ): boolean {
    const distance = this.calculateDistance(centerLat, centerLon, targetLat, targetLon);
    return distance <= radiusKm;
  }

  async requestLocationPermission(): Promise<boolean> {
    try {
      if (!navigator.permissions) {
        // Fallback: try to get location directly
        await this.getCurrentLocation();
        return true;
      }

      const permission = await navigator.permissions.query({ name: 'geolocation' });
      
      if (permission.state === 'granted') {
        return true;
      } else if (permission.state === 'prompt') {
        // Try to trigger the permission prompt
        try {
          await this.getCurrentLocation();
          return true;
        } catch {
          return false;
        }
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  }

  getStoredLocation(): LocationCoords | null {
    try {
      const stored = localStorage.getItem('weekendly_user_location');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Check if location is not too old (24 hours)
        const now = Date.now();
        if (now - parsed.timestamp < 24 * 60 * 60 * 1000) {
          return parsed.coords;
        }
      }
    } catch (error) {
      console.error('Error getting stored location:', error);
    }
    
    return null;
  }

  storeLocation(coords: LocationCoords): void {
    try {
      const locationData = {
        coords,
        timestamp: Date.now()
      };
      localStorage.setItem('weekendly_user_location', JSON.stringify(locationData));
    } catch (error) {
      console.error('Error storing location:', error);
    }
  }

  async getLocationWithFallback(): Promise<LocationCoords> {
    // Try stored location first
    const stored = this.getStoredLocation();
    if (stored) {
      return stored;
    }

    // Try to get current location
    try {
      const current = await this.getCurrentLocation();
      this.storeLocation(current);
      return current;
    } catch (error) {
      console.warn('Using default location');
      return this.defaultLocation;
    }
  }

  generateLocationString(coords: LocationCoords): string {
    return `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`;
  }

  // Utility method to check if coordinates are valid
  isValidCoordinates(lat: number, lon: number): boolean {
    return (
      lat >= -90 && lat <= 90 &&
      lon >= -180 && lon <= 180
    );
  }
}

export const locationService = new LocationService();
