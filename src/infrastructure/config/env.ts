export const ENV = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1',
  WOMPI_API_URL: process.env.EXPO_PUBLIC_WOMPI_API_URL || 'https://api-sandbox.co.uat.wompi.dev/v1',
  WOMPI_PUBLIC_KEY: process.env.EXPO_PUBLIC_WOMPI_PUBLIC_KEY || 'pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7',
  DEFAULT_CURRENCY: 'COP',
} as const;
