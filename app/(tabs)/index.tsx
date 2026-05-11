import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeatherStore } from '../../store/weather';

export default function NowScreen() {
  const { current, loading, error, refresh } = useWeatherStore();

  useEffect(() => {
    refresh();
  }, []);

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.content} refreshing={loading}>
        <Text style={s.label}>Now</Text>
        {loading && <ActivityIndicator />}
        {error && <Text style={s.error}>{error}</Text>}
        {current && (
          <>
            <Text style={s.temp}>{Math.round(current.temperatureC)}°</Text>
            <Text style={s.summary}>{current.summary}</Text>
            <View style={s.row}>
              <Stat label="Wind" value={`${current.windKph.toFixed(0)} kph`} />
              <Stat label="Humidity" value={`${current.humidity}%`} />
              <Stat label="Pressure" value={`${current.pressureHpa} hPa`} />
            </View>
            <Text style={s.meta}>
              {current.lat.toFixed(3)}, {current.lon.toFixed(3)} ·{' '}
              source: {current.source}
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.stat}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0D17' },
  content: { padding: 20 },
  label: { color: '#64748B', fontSize: 12, letterSpacing: 2 },
  temp: { color: '#F8FAFC', fontSize: 96, fontWeight: '200', marginVertical: 4 },
  summary: { color: '#94A3B8', fontSize: 18, marginBottom: 24 },
  row: { flexDirection: 'row', gap: 16 },
  stat: { backgroundColor: '#1E293B', padding: 12, borderRadius: 12, flex: 1 },
  statLabel: { color: '#64748B', fontSize: 11 },
  statValue: { color: '#F8FAFC', fontSize: 18, fontWeight: '600', marginTop: 2 },
  meta: { color: '#475569', marginTop: 24, fontSize: 12 },
  error: { color: '#F87171' },
});
