import { IconSymbol } from '@/components/ui/IconSymbol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';

import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function TabThreeScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUri, setAvatarUri] = useState('');

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedName = await AsyncStorage.getItem('userName');
        const storedEmail = await AsyncStorage.getItem('userEmail');

        if (storedName) setName(storedName);
        if (storedEmail) {
          setEmail(storedEmail);
          // Nếu ảnh được lưu theo email trên server
          const safeEmail = storedEmail
            .replace('@', '_at_')
            .replace(/\./g, '_dot_');
          setAvatarUri(`cam-app/data/Faces/test_at_example_dot_com.jpg`);
        }
      } catch (error) {
        console.error('Lỗi khi tải thông tin người dùng:', error);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = () => {
    Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync('token');
          await AsyncStorage.removeItem('email');
          await AsyncStorage.removeItem('name');
          router.replace('/login');
        },
      },
    ]);
  };

  const handleEditProfile = () => {
    router.push('/edit-profile');
  };

  const handleAttendanceReport = () => {
    router.push('/attendance-report');
  };

  const handleContact = () => {
    Alert.alert(
      'Liên hệ',
      'Vui lòng gửi email đến duc84ng@gmail.com hoặc sdt: 077459169.'
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profileSection}>
        <Image
          source={{
            uri:
              avatarUri ||
              'https://cdn-icons-png.flaticon.com/512/149/149071.png',
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{name || 'No Name'}</Text>
        <Text style={styles.email}>{email || 'No Email'}</Text>
      </View>

      <View style={styles.optionList}>
        <ProfileItem icon="person.fill" label="Edit profile" onPress={handleEditProfile} />
        <ProfileItem icon="calendar" label="Attendance report" onPress={handleAttendanceReport} />
        <ProfileItem icon="phone" label="Contact us" onPress={handleContact} />
        <ProfileItem
          icon="arrow.uturn.backward.circle.fill"
          label="Logout"
          onPress={handleLogout}
        />
      </View>
    </View>
  );
}

function ProfileItem({ icon, label, onPress }: { icon: string; label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.iconLabel}>
        <IconSymbol name={icon} size={22} color="#333" />
        <Text style={styles.itemText}>{label}</Text>
      </View>
      <IconSymbol name="chevron.right" size={18} color="#999" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#F8F8F8',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  email: {
    fontSize: 14,
    color: '#777',
    marginTop: 4,
  },
  optionList: {
    gap: 16,
  },
  item: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
      },
    }),
  },
  iconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemText: {
    fontSize: 15,
    color: '#333',
  },
});
