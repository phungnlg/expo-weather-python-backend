import { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeatherStore } from '../../store/weather';

export default function StationsScreen() {
  const { stations, loadStations } = useWeatherStore();

  useEffect(() => {
    loadStations();
  }, []);

  return (
    <SafeAreaView style={s.root}>
      <Text style={s.title}>Nearest stations (5 km)</Text>
      <FlatList
        data={stations}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.meta}>
                {item.lat.toFixed(3)}, {item.lon.toFixed(3)} · {item.distanceKm.toFixed(1)} km
              </Text>
            </View>
            <Text style={s.temp}>{Math.round(item.lastTempC)}°</Text>
          </View>
        )}
        contentContainerStyle={{ padding: 16 }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0D17' },
  title: { color: '#F8FAFC', fontSize: 22, fontWeight: '600', padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#1E293B',
    borderBottomWidth: 1,
  },
  name: { color: '#F8FAFC', fontSize: 16 },
  meta: { color: '#64748B', fontSize: 12, marginTop: 2 },
  temp: { color: '#0EA5E9', fontSize: 24, fontWeight: '600' },
});
