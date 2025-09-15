/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NHOST_SUBDOMAIN: string
  readonly VITE_NHOST_REGION: string
  readonly VITE_NHOST_URL: string
  readonly VITE_NHOST_GRAPHQL_URL: string
  readonly VITE_NHOST_AUTH_URL: string
  readonly VITE_NHOST_STORAGE_URL: string
  readonly VITE_NHOST_FUNCTIONS_URL: string
  readonly VITE_DEMO_MODE: string
  readonly VITE_OPENWEATHER_API_KEY: string
  readonly VITE_GOOGLE_MAPS_API_KEY: string
  readonly VITE_EVENTBRITE_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
