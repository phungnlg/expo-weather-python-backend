import * as Location from 'expo-location';
import { create } from 'zustand';
import {
  Current,
  getCurrent,
  getHourly,
  getStations,
  HourlyPoint,
  Station,
} from '../api/client';

interface WeatherState {
  current: Current | null;
  hourly: HourlyPoint[];
  stations: Station[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadHourly: () => Promise<void>;
  loadStations: () => Promise<void>;
}

async function coords(): Promise<{ lat: number; lon: number }> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    return { lat: 40.7128, lon: -74.006 };
  }
  const pos = await Location.getCurrentPositionAsync({});
  return { lat: pos.coords.latitude, lon: pos.coords.longitude };
}

export const useWeatherStore = create<WeatherState>((set) => ({
  current: null,
  hourly: [],
  stations: [],
  loading: false,
  error: null,
  refresh: async () => {
    set({ loading: true, error: null });
    try {
      const { lat, lon } = await coords();
      const current = await getCurrent(lat, lon);
      set({ current, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },
  loadHourly: async () => {
    set({ loading: true });
    try {
      const { lat, lon } = await coords();
      const hourly = await getHourly(lat, lon);
      set({ hourly, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },
  loadStations: async () => {
    try {
      const { lat, lon } = await coords();
      const stations = await getStations(lat, lon);
      set({ stations });
    } catch (e: any) {
      set({ error: e.message });
    }
  },
}));
