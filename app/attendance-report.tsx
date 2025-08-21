// app/attendance-report.tsx
import { Stack } from 'expo-router';
import React from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';

const dummyData = [
  { id: '1', date: '2025-07-10', checkIn: '08:00', checkOut: '17:00' },
  { id: '2', date: '2025-07-11', checkIn: '08:10', checkOut: '17:05' },
  { id: '3', date: '2025-07-12', checkIn: '08:03', checkOut: '17:00' },
];

export default function AttendanceReport() {
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Attendance Report' }} />
      <Text style={styles.title}>Báo cáo chấm công</Text>
      <FlatList
        data={dummyData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.date}>{item.date}</Text>
            <Text>Check-in: {item.checkIn}</Text>
            <Text>Check-out: {item.checkOut}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  item: {
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  date: {
    fontWeight: 'bold',
    marginBottom: 6,
  },
});
