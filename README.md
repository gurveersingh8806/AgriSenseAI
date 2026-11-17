# AgriSense AI dashboard

A frontend-only smart irrigation dashboard for a college mini-project. Weather and geocoding use Open-Meteo. Soil texture is requested from PixelGust's public endpoint, which serves ISRIC SoilGrids data for the selected coordinates. Crop name is entered manually. Soil-moisture and sensor readings are simulated demo data; no hardware is connected and no machine-learning model is used.

Typing a supported crop changes the demo moisture band and trigger used by the chart, recommendation and risk display. The profiles are illustrative UI rules, not validated agronomic advice. Unknown crop names use a general demo threshold.

Soil texture is a mapped estimate derived from clay, sand and silt percentages. The map has 250 m resolution and is not a field soil test. PixelGust's public no-key tier has a 20-call daily limit per network address; if it is unavailable or rate-limited, the dashboard reports that instead of guessing. The dashboard displays ISRIC as the soil data provider and notes when the API uses a nearby mapped point.

## Run locally

1. Install Node.js (LTS) if it is not already installed.
2. Open a terminal in this folder.
3. Run `npm install` once.
4. Run `npm run dev`.
5. Open the local address printed in the terminal (usually `http://localhost:5173`).

To make a production build, run `npm run build`.
