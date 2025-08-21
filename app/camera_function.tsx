import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function CameraFun() {
  const router = useRouter();
  const { mode } = useLocalSearchParams(); // "checkin" hoặc "checkout"
  const [facing, setFacing] = useState<CameraType>('front');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [uploading, setUploading] = useState(false);
  const [identifiedFaces, setIdentifiedFaces] = useState<{ name: string }[]>([]);

  const now = new Date();
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      setUploading(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 1 });

      // Lấy email đã lưu
      const rawEmail = await AsyncStorage.getItem('userEmail');
      const email = rawEmail ? rawEmail.trim().toLowerCase() : '';
      if (!email) {
        Alert.alert('❌ Không tìm thấy email đăng nhập');
        return;
      }

      // Gửi ảnh lên server
      const formData = new FormData();
      formData.append('email', email);
      formData.append('photo', {
        uri: photo.uri,
        name: 'upload.jpg',
        type: 'image/jpeg',
      } as any);

      const response = await fetch('http://192.168.2.21:5000/detect', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      console.log('✅ Kết quả nhận diện:', result);

      if (result.success && result.faces?.length > 0) {
        const matchedFace = result.faces.find(
          (f: any) => f.email?.trim().toLowerCase() === email
        );

        if (matchedFace) {
          // Lưu dữ liệu tùy theo mode
          if (mode === 'checkin') {
            await AsyncStorage.setItem('attendanceStatus', 'checkedIn');
            await AsyncStorage.setItem('checkInTime', formattedTime);
          } else if (mode === 'checkout') {
            await AsyncStorage.setItem('attendanceStatus', 'checkedOut');
            await AsyncStorage.setItem('checkOutTime', formattedTime);
          }

          // Lưu lịch sử
          const record = {
            email,
            time: now.toISOString(),
            date: now.toLocaleDateString('vi-VN'),
            type: mode,
          };

          let records: any[] = [];
          const stored = await AsyncStorage.getItem('checkinRecords');
          if (stored) {
            records = JSON.parse(stored);
          }
          records.push(record);
          await AsyncStorage.setItem('checkinRecords', JSON.stringify(records));

          Alert.alert(
            `✅ ${mode === 'checkin' ? 'Check-in' : 'Check-out'} thành công`,
            `Thời gian: ${formattedTime}`,
            [{ text: 'OK', onPress: () => router.replace('/') }]
          );

          setIdentifiedFaces([{ name: matchedFace.email }]);
        } else {
          Alert.alert('❌ Khuôn mặt không trùng khớp với tài khoản');
          setIdentifiedFaces([]);
        }
      } else {
        Alert.alert('❌ Không phát hiện được khuôn mặt');
        setIdentifiedFaces([]);
      }
    } catch (error) {
      console.error('❌ Lỗi khi chụp & nhận diện:', error);
      Alert.alert('❌ Không nhận diện được khuôn mặt');
    } finally {
      setUploading(false);
    }
  };

  if (!permission) return <View />;
  if (!permission.granted)
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Ứng dụng cần quyền sử dụng camera</Text>
        <Button onPress={requestPermission} title="Cấp quyền" />
      </View>
    );

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
            <Text style={styles.text}>Flip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={takePhoto}>
            <Text style={styles.text}>
              {mode === 'checkin' ? 'Check-in' : 'Check-out'}
            </Text>
          </TouchableOpacity>
        </View>
      </CameraView>

      {uploading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}

      {identifiedFaces.length > 0 && (
        <View style={styles.result}>
          {identifiedFaces.map((face, i) => (
            <Text key={i} style={styles.resultText}>
              👤 {face.name}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  message: { textAlign: 'center', padding: 20 },
  camera: { flex: 1 },
  buttonContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 20,
    width: '100%',
    justifyContent: 'space-around',
  },
  button: {
    backgroundColor: '#00000080',
    padding: 12,
    borderRadius: 10,
  },
  text: { color: 'white', fontSize: 16 },
  loading: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
  },
  result: {
    padding: 10,
    backgroundColor: '#222',
  },
  resultText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
  },
});
