import { NhostClient } from '@nhost/nhost-js'

// Environment variables configuration
const NHOST_CONFIG = {
  subdomain: import.meta.env.VITE_NHOST_SUBDOMAIN || 'demo',
  region: import.meta.env.VITE_NHOST_REGION || 'us-east-1',
  url: import.meta.env.VITE_NHOST_URL,
  graphqlUrl: import.meta.env.VITE_NHOST_GRAPHQL_URL,
  authUrl: import.meta.env.VITE_NHOST_AUTH_URL,
  storageUrl: import.meta.env.VITE_NHOST_STORAGE_URL,
  functionsUrl: import.meta.env.VITE_NHOST_FUNCTIONS_URL,
}

// Demo mode flag
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export const nhost = new NhostClient({
  subdomain: NHOST_CONFIG.subdomain,
  region: NHOST_CONFIG.region,
  ...(NHOST_CONFIG.url && { 
    backendUrl: NHOST_CONFIG.url 
  })
})

// For demo purposes, we'll use local storage for authentication
// In production, replace with actual NHost configuration
export const authConfig = {
  subdomain: NHOST_CONFIG.subdomain,
  region: NHOST_CONFIG.region,
  isDemoMode,
}

// External API configuration
export const externalAPIs = {
  openWeather: {
    apiKey: import.meta.env.VITE_OPENWEATHER_API_KEY,
    baseUrl: 'https://api.openweathermap.org/data/2.5'
  },
  googleMaps: {
    apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    baseUrl: 'https://maps.googleapis.com/maps/api'
  },
  eventbrite: {
    apiKey: import.meta.env.VITE_EVENTBRITE_API_KEY,
    baseUrl: 'https://www.eventbriteapi.com/v3'
  }
}
