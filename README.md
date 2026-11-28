# AgriSense AI — Smart Irrigation Planning

AgriSense AI is a weather-aware irrigation planning web app. Enter a location and crop to explore local weather, mapped soil texture, soil-moisture trends, and a crop-aware watering recommendation.

## Features

- **Location-based weather:** Search for a place and view current conditions and forecast data from Open-Meteo.
- **Soil information:** View an estimated soil texture based on mapped clay, sand, and silt data for the selected location.
- **Crop-aware planning:** Enter a crop to apply its illustrative demo moisture range and irrigation trigger.
- **Rain-aware recommendations:** Recommendations respond to soil-moisture readings and forecast rainfall.
- **Interactive monitoring:** Explore actual-versus-projected moisture charts, sensor status, and example fault alerts.

## How it works

1. Search for a location. Open-Meteo provides geocoding and weather data.
2. AgriSense requests mapped soil data for the selected coordinates.
3. Enter a crop name to select its demo moisture profile.
4. The dashboard combines the forecast, crop profile, and simulated moisture reading to display an irrigation recommendation.

## Data and demo limitations

- Soil-moisture and sensor readings are **simulated demo data**. No physical sensors or irrigation hardware are connected.
- Crop moisture profiles and recommendations are **illustrative interface rules**, not validated agronomic advice. Unknown crops use a general demo threshold.
- Soil texture is an estimate from mapped clay, sand, and silt percentages at approximately 250 m resolution. It is not a field soil test. The API may return a nearby mapped point.
- Weather and geocoding are provided by [Open-Meteo](https://open-meteo.com/).
- Soil data comes from [ISRIC SoilGrids](https://soilgrids.org/) through PixelGust’s public endpoint. Its no-key tier is limited to 20 calls per day per network address. If the service is unavailable or rate-limited, the dashboard reports that instead of guessing.

## Run locally

You’ll need Node.js (LTS).

```bash
npm install
npm run dev
