// utils/attendanceStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const getTodayKey = () => {
  const date = new Date().toISOString().slice(0, 10); // "2025-07-05"
  return `attendance_${date}`;
};

export async function saveCheckInTime() {
  const now = new Date().toISOString();
  const key = getTodayKey();
  const data = { checkIn: now };
  await AsyncStorage.setItem(key, JSON.stringify(data));
  return data;
}

export async function saveCheckOutTime() {
  const key = getTodayKey();
  const existing = await AsyncStorage.getItem(key);
  const now = new Date().toISOString();

  if (existing) {
    const data = JSON.parse(existing);
    const checkInTime = new Date(data.checkIn);
    const checkOutTime = new Date(now);
    const totalHours = (checkOutTime.getTime() - checkInTime.getTime()) / 3600000;
    const updated = { ...data, checkOut: now, totalHours };
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    return updated;
  }

  return null;
}

export async function getTodayAttendance() {
  const key = getTodayKey();
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}
