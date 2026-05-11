# expo-weather-python-backend

Full-stack POC: React Native (Expo Router + TypeScript + Zustand) talking to a Python (FastAPI) weather backend with geospatial nearest-station queries and a time-series-shaped readings buffer.

Built to show end-to-end ownership: mobile, Python services, weather/geo data, and the small operational pieces (env vars, requirements pinning, health endpoints).

## What it shows

### Mobile (Expo Router + TypeScript)
- `Now` tab: current conditions (temp, wind, humidity, pressure) for device location via `expo-location`.
- `Forecast` tab: 24h hourly forecast with precipitation.
- `Stations` tab: nearest weather stations within a radius, sorted by Haversine distance.
- Zustand store for shared state across tabs, fed by a typed API client.

### Backend (Python + FastAPI)
- Async upstream calls via `httpx` to Open-Meteo.
- Pydantic schemas for response validation.
- Haversine geo query against a station catalog (in production: Postgres + PostGIS `ST_DWithin`).
- In-memory `TIME_SERIES` buffer modeling what a TimescaleDB hypertable / InfluxDB write path would look like.
- `/health` endpoint for liveness probes.

## Stack

- **Mobile**: Expo SDK 51, Expo Router, React Native 0.74, TypeScript, Zustand
- **Backend**: Python 3.11+, FastAPI, httpx, Pydantic v2
- **Data**: Open-Meteo (drop-in slot for NOAA, ECMWF, Tomorrow.io)
- **Geospatial**: Haversine in Python; pattern for PostGIS `GEOGRAPHY(POINT)` + spatial index
- **Time-series**: shape compatible with TimescaleDB hypertables partitioned by hour

## Run

```bash
# backend
cd server
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# mobile (separate terminal)
npm install
EXPO_PUBLIC_API_URL=http://<your-mac-lan-ip>:8000 npx expo start
```

## Production checklist

- Swap in NOAA + radar tiles; cache aggressively at the CDN (Open-Meteo has CORS-friendly free tier for dev only).
- TimescaleDB hypertable `weather_readings` partitioned by hour; continuous aggregates for daily summaries.
- Background fetcher (Celery / RQ / FastAPI background tasks) to pre-warm popular cells on a 5-min cadence.
- Mobile: react-query on top of the client for cache + retry; offline tile cache for radar via expo-file-system.
- AWS / DO deployment via Docker + Caddy; Sentry + structured JSON logs.

## Author

Built by Phung (`phungnlg`).
