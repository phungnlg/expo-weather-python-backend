const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

export interface Current {
  lat: number;
  lon: number;
  temperatureC: number;
  windKph: number;
  humidity: number;
  pressureHpa: number;
  summary: string;
  source: string;
}

export interface HourlyPoint {
  timestamp: string;
  temperatureC: number;
  precipitationMm: number;
}

export interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distanceKm: number;
  lastTempC: number;
}

export async function getCurrent(lat: number, lon: number): Promise<Current> {
  const r = await fetch(`${BASE_URL}/weather/current?lat=${lat}&lon=${lon}`);
  if (!r.ok) throw new Error(`weather/current ${r.status}`);
  return r.json();
}

export async function getHourly(lat: number, lon: number): Promise<HourlyPoint[]> {
  const r = await fetch(`${BASE_URL}/weather/hourly?lat=${lat}&lon=${lon}`);
  if (!r.ok) throw new Error(`weather/hourly ${r.status}`);
  return r.json();
}

export async function getStations(
  lat: number,
  lon: number,
  radiusKm = 5
): Promise<Station[]> {
  const r = await fetch(
    `${BASE_URL}/stations/nearby?lat=${lat}&lon=${lon}&radius=${radiusKm}`
  );
  if (!r.ok) throw new Error(`stations/nearby ${r.status}`);
  return r.json();
}
