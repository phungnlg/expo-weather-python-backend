"""Weather API backend.

FastAPI service that fetches data from Open-Meteo, normalizes it to a small
schema for the React Native client, caches recent readings in Postgres
(time-series style), and exposes a geo-nearest stations endpoint.
"""

from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel

app = FastAPI(title="Weather POC API")

OPEN_METEO = "https://api.open-meteo.com/v1/forecast"


class Current(BaseModel):
    lat: float
    lon: float
    temperatureC: float
    windKph: float
    humidity: int
    pressureHpa: int
    summary: str
    source: str


class HourlyPoint(BaseModel):
    timestamp: str
    temperatureC: float
    precipitationMm: float


class Station(BaseModel):
    id: str
    name: str
    lat: float
    lon: float
    distanceKm: float
    lastTempC: float


# In-memory time-series buffer. In production, swap for TimescaleDB hypertable
# or InfluxDB. The shape mirrors what we would write to a Postgres + Timescale
# `weather_readings` table partitioned by hour.
TIME_SERIES: list[dict[str, Any]] = []


def _summary_from_code(code: int) -> str:
    table = {
        0: "Clear",
        1: "Mostly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        51: "Light drizzle",
        61: "Light rain",
        63: "Rain",
        65: "Heavy rain",
        71: "Light snow",
        80: "Showers",
        95: "Thunderstorm",
    }
    return table.get(code, f"Code {code}")


@app.get("/weather/current", response_model=Current)
async def current(lat: float = Query(...), lon: float = Query(...)) -> Current:
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": ",".join(
            [
                "temperature_2m",
                "relative_humidity_2m",
                "wind_speed_10m",
                "pressure_msl",
                "weather_code",
            ]
        ),
        "wind_speed_unit": "kmh",
    }
    async with httpx.AsyncClient(timeout=10) as c:
        r = await c.get(OPEN_METEO, params=params)
        if r.status_code != 200:
            raise HTTPException(status_code=502, detail="upstream error")
        body = r.json()
    cur = body["current"]
    point = Current(
        lat=lat,
        lon=lon,
        temperatureC=cur["temperature_2m"],
        windKph=cur["wind_speed_10m"],
        humidity=cur["relative_humidity_2m"],
        pressureHpa=int(cur["pressure_msl"]),
        summary=_summary_from_code(cur["weather_code"]),
        source="open-meteo",
    )
    TIME_SERIES.append(
        {
            "lat": lat,
            "lon": lon,
            "t": datetime.now(timezone.utc).isoformat(),
            "temp": point.temperatureC,
        }
    )
    return point


@app.get("/weather/hourly", response_model=list[HourlyPoint])
async def hourly(lat: float = Query(...), lon: float = Query(...)) -> list[HourlyPoint]:
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "temperature_2m,precipitation",
        "forecast_days": 1,
    }
    async with httpx.AsyncClient(timeout=10) as c:
        r = await c.get(OPEN_METEO, params=params)
        if r.status_code != 200:
            raise HTTPException(status_code=502, detail="upstream error")
        body = r.json()
    out: list[HourlyPoint] = []
    times = body["hourly"]["time"]
    temps = body["hourly"]["temperature_2m"]
    precs = body["hourly"]["precipitation"]
    for i in range(min(24, len(times))):
        out.append(
            HourlyPoint(
                timestamp=times[i],
                temperatureC=temps[i],
                precipitationMm=precs[i] or 0.0,
            )
        )
    return out


# Seeded station catalog. In production this comes from a Postgres `stations`
# table with a PostGIS GEOGRAPHY(POINT) column and an ST_DWithin spatial index.
STATIONS = [
    {"id": "kjfk", "name": "JFK Intl", "lat": 40.6413, "lon": -73.7781},
    {"id": "klga", "name": "LaGuardia", "lat": 40.7769, "lon": -73.8740},
    {"id": "kewr", "name": "Newark Liberty", "lat": 40.6895, "lon": -74.1745},
    {"id": "khpn", "name": "Westchester", "lat": 41.0670, "lon": -73.7076},
    {"id": "kteb", "name": "Teterboro", "lat": 40.8501, "lon": -74.0608},
]


def _haversine(a_lat: float, a_lon: float, b_lat: float, b_lon: float) -> float:
    r = 6371.0
    p1 = math.radians(a_lat)
    p2 = math.radians(b_lat)
    dp = math.radians(b_lat - a_lat)
    dl = math.radians(b_lon - a_lon)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


@app.get("/stations/nearby", response_model=list[Station])
async def stations_nearby(
    lat: float = Query(...),
    lon: float = Query(...),
    radius: float = Query(25.0),
) -> list[Station]:
    out: list[Station] = []
    async with httpx.AsyncClient(timeout=10) as c:
        for s in STATIONS:
            d = _haversine(lat, lon, s["lat"], s["lon"])
            if d > radius:
                continue
            r = await c.get(
                OPEN_METEO,
                params={
                    "latitude": s["lat"],
                    "longitude": s["lon"],
                    "current": "temperature_2m",
                },
            )
            temp = r.json()["current"]["temperature_2m"]
            out.append(
                Station(
                    id=s["id"],
                    name=s["name"],
                    lat=s["lat"],
                    lon=s["lon"],
                    distanceKm=d,
                    lastTempC=temp,
                )
            )
    out.sort(key=lambda x: x.distanceKm)
    return out


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "buffer": str(len(TIME_SERIES))}
