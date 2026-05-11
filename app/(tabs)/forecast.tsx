import { useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeatherStore } from '../../store/weather';

export default function ForecastScreen() {
  const { hourly, loadHourly, loading } = useWeatherStore();

  useEffect(() => {
    loadHourly();
  }, []);

  return (
    <SafeAreaView style={s.root}>
      <Text style={s.title}>Next 24 hours</Text>
      {loading && <ActivityIndicator />}
      <FlatList
        data={hourly}
        keyExtractor={(item) => item.timestamp}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Text style={s.time}>{new Date(item.timestamp).getHours()}:00</Text>
            <Text style={s.temp}>{Math.round(item.temperatureC)}°</Text>
            <Text style={s.precip}>{item.precipitationMm.toFixed(1)}mm</Text>
          </View>
        )}
        contentContainerStyle={{ padding: 16 }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0D17' },
  title: { color: '#F8FAFC', fontSize: 24, fontWeight: '600', padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomColor: '#1E293B',
    borderBottomWidth: 1,
  },
  time: { color: '#94A3B8', width: 60 },
  temp: { color: '#F8FAFC', fontSize: 18, flex: 1 },
  precip: { color: '#0EA5E9' },
});
