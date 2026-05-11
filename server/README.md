# server

FastAPI weather backend.

```bash
cd server
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Endpoints:

- `GET /weather/current?lat=&lon=`
- `GET /weather/hourly?lat=&lon=` (24h)
- `GET /stations/nearby?lat=&lon=&radius=` (km)
- `GET /health`

Upstream: Open-Meteo public API. In production swap to NOAA / Tomorrow.io and cache to Postgres + TimescaleDB hypertable for historical queries.
