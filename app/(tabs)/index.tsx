import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const [date] = useState(new Date());
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [attendanceStatus, setAttendanceStatus] = useState<'checkedOut' | 'checkedIn'>('checkedOut');
  const [checkInTime, setCheckInTime] = useState('--:--');
  const [checkOutTime, setCheckOutTime] = useState('--:--');

  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
  });

  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Lấy thông tin người dùng
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;

        const res = await fetch('https://3240b1cf-565a-477d-9c47-958ec4a9927d-00-2l9rqtlq87jk.pike.replit.dev/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        setUsername(data.username || 'Guest');
      } catch (err) {
        console.error('Lỗi khi fetch user:', err);
        setUsername('Guest');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Lấy trạng thái Check in / Check out
  useEffect(() => {
    const fetchStatus = async () => {
      const status = await AsyncStorage.getItem('attendanceStatus');
      const storedCheckIn = await AsyncStorage.getItem('checkInTime');
      const storedCheckOut = await AsyncStorage.getItem('checkOutTime');

      if (status === 'checkedIn') {
        setAttendanceStatus('checkedIn');
      } else {
        setAttendanceStatus('checkedOut');
      }

      if (storedCheckIn) setCheckInTime(storedCheckIn);
      if (storedCheckOut) setCheckOutTime(storedCheckOut);
    };
    fetchStatus();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  // Xử lý khi bấm nút
  const handlePunch = async () => {
    if (attendanceStatus === 'checkedOut') {
      // Chuyển sang camera check-in
      router.push({ pathname: '/camera_function', params: { mode: 'checkin' } });
    } else {
      // Chuyển sang camera check-out
      router.push({ pathname: '/camera_function', params: { mode: 'checkout' } });
    }
  };

  return (
    <LinearGradient colors={['#344675', '#5A6EA8']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarWrapper}>
          <Image
            source={{
              uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
            }}
            style={styles.avatar}
          />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>2</Text>
          </View>
        </View>
        <Ionicons name="grid" size={24} color="#fff" />
      </View>

      <Text style={styles.greeting}>Hi {username}</Text>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#aaa" />
        <TextInput
          placeholder="Search..."
          placeholderTextColor="#aaa"
          style={styles.searchInput}
        />
      </View>

      {/* Attendance Card */}
      <View style={styles.attendanceCard}>
        <Text style={styles.clockText}>{formattedTime}</Text>
        <Text style={styles.dateText}>{formattedDate}</Text>

        <Pressable
          style={({ pressed }) => [
            styles.punchButtonWrapper,
            pressed && styles.pressed,
          ]}
          onPress={handlePunch}
        >
          <LinearGradient colors={['#526fbc', '#819ce0']} style={styles.punchButton}>
            <FontAwesome5 name="hand-pointer" size={36} color="white" />
            <Text style={styles.punchText}>
              {attendanceStatus === 'checkedOut' ? 'CHECK IN' : 'CHECK OUT'}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.locationText}>
          📍 Location: You are in Office reach
        </Text>
      </View>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.timeBox}>
          <Text style={styles.timeValue}>{checkInTime}</Text>
          <Text style={styles.timeLabel}>Check In</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.timeBox}>
          <Text style={styles.timeValue}>{checkOutTime}</Text>
          <Text style={styles.timeLabel}>Check Out</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.timeBox}>
          <Text style={styles.timeValue}>
            {checkInTime !== '--:--' && checkOutTime !== '--:--'
              ? `${Math.max(0, new Date(`1970-01-01T${checkOutTime}`).getTime() - new Date(`1970-01-01T${checkInTime}`).getTime()) / (1000 * 60 * 60)}h`
              : '0h'}
          </Text>
          <Text style={styles.timeLabel}>Working Hrs</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: '#fff' },
  badge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: 'purple', borderRadius: 10, paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 10 },
  greeting: { fontSize: 22, color: '#fff', fontWeight: '600', marginVertical: 14 },
  searchBar: { backgroundColor: '#fff1', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 14, height: 44, marginBottom: 24 },
  searchInput: { color: '#fff', marginLeft: 10, flex: 1 },
  attendanceCard: { backgroundColor: '#fff1', borderRadius: 30, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', marginBottom: 24 },
  clockText: { color: '#fff', fontSize: 30, fontWeight: 'bold' },
  dateText: { color: '#bbb', fontSize: 16, marginBottom: 16 },
  punchButtonWrapper: { marginVertical: 14 },
  punchButton: { width: 140, height: 140, borderRadius: 70, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  punchText: { color: '#fff', fontSize: 16, marginTop: 10, fontWeight: 'bold' },
  locationText: { color: '#ccc', fontSize: 13, marginTop: 14 },
  summaryCard: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff1', borderRadius: 30, paddingVertical: 14, paddingHorizontal: 16, marginHorizontal: 6, marginTop: 12, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6 },
  divider: { width: 1, backgroundColor: '#ffffff30', marginHorizontal: 10 },
  timeBox: { alignItems: 'center', flex: 1 },
  timeValue: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  timeLabel: { color: '#ccc', fontSize: 13, marginTop: 4 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
});
