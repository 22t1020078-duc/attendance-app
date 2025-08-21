import { IconSymbol } from '@/components/ui/IconSymbol';
import { Platform, StyleSheet, Text, View } from 'react-native';

export default function MyRecordScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My record</Text>

      <View style={styles.grid}>
        <View style={styles.card}>
          <IconSymbol name="clock.fill" size={32} color="#FFB300" />
          <Text style={styles.label}>Hour worked</Text>
          <Text style={styles.value}>60hr work</Text>
        </View>

        <View style={styles.card}>
          <IconSymbol name="person.fill" size={32} color="#F44336" />
          <Text style={styles.label}>Attendance</Text>
          <Text style={styles.value}>80% this month</Text>
        </View>

        <View style={styles.card}>
          <IconSymbol name="car.rear.road.lane" size={32} color="#4CAF50" />
          <Text style={styles.label}>Distance Covered</Text>
          <Text style={styles.value}>47kms</Text>
        </View>

        <View style={styles.card}>
          <IconSymbol name="map.fill" size={32} color="#2196F3" />
          <Text style={styles.label}>See route</Text>
          <Text style={styles.value}>My route</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#F8F8F8',
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '48%',
    alignItems: 'center',
    paddingVertical: 16,
    elevation: 3, // ✅ Android

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      web: {
        boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.25)',
      },
    }),
  },
  label: {
    fontSize: 14,
    color: '#555',
    marginTop: 6,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    marginTop: 2,
  },
});

