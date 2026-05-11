import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#0EA5E9' }}>
      <Tabs.Screen name="index" options={{ title: 'Now' }} />
      <Tabs.Screen name="forecast" options={{ title: 'Forecast' }} />
      <Tabs.Screen name="stations" options={{ title: 'Stations' }} />
    </Tabs>
  );
}
