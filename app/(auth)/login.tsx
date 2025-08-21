import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function Index() {
  const [screen, setScreen] = useState<'login' | 'signup' | 'forgot'>('login');

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recovery, setRecovery] = useState('');

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [cameraOn, setCameraOn] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);

  const router = useRouter();
  const API_URL = 'http://192.168.2.21:5000'; // IP Flask backend
  // const API_URL = "http://myserver.local:5000";
  // console.log(API_URL)
  
  useEffect(() => {
    if (screen === 'signup' && (!permission || !permission.granted)) {
      requestPermission();
      setCameraOn(false);
      setPhotoUri(null);
    }
  }, [screen]);

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current || isTakingPhoto) return;
    try {
      setIsTakingPhoto(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setPhotoUri(photo.uri);
      setCameraOn(false);
    } catch {
      Alert.alert('Lỗi', 'Chụp ảnh thất bại');
    } finally {
      setIsTakingPhoto(false);
    }
  };

  const handleSubmit = async () => {
    if (screen === 'login') {
      if (!email.trim() || !password.trim()) {
        Alert.alert('Lỗi', 'Vui lòng nhập email và mật khẩu');
        return;
      }
      try {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (response.ok && data.success) {
          await AsyncStorage.setItem('userEmail', email);
          Alert.alert('Thành công', `Xin chào ${data.username}`);
          router.replace('/');
        } else {
          Alert.alert('Lỗi', data.message || 'Email hoặc mật khẩu không đúng');
        }
      } catch {
        Alert.alert('Lỗi', 'Không thể kết nối đến máy chủ');
      }
    } else if (screen === 'signup') {
      if (!email.trim() || !username.trim() || !password.trim()) {
        Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
        return;
      }
      if (!photoUri) {
        Alert.alert('Lỗi', 'Vui lòng chụp ảnh khuôn mặt để đăng ký');
        return;
      }

      try {
        const formData = new FormData();
        formData.append('email', email.trim());
        formData.append('username', username.trim());
        formData.append('password', password);
        formData.append('photo', {
          uri: photoUri,
          type: 'image/jpeg',
          name: 'face.jpg',
        } as any);

        const response = await fetch(`${API_URL}/signup`, {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (response.ok && data.success) {
          Alert.alert('Thành công', 'Tạo tài khoản thành công, hãy đăng nhập');
          setScreen('login');
          setEmail('');
          setUsername('');
          setPassword('');
          setConfirmPassword('');
          setPhotoUri(null);
        } else {
          Alert.alert('Lỗi', data.message || 'Không thể tạo tài khoản');
        }
      } catch {
        Alert.alert('Lỗi', 'Không thể kết nối đến máy chủ');
      }
    }
  };

  const handleForgotSubmit = () => {
    if (!recovery.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập email hoặc tên tài khoản');
      return;
    }
    Alert.alert('Yêu cầu đã gửi', `Chúng tôi đã gửi liên kết đặt lại mật khẩu tới ${recovery}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Ảnh nền */}
      <Image
        source={require('@/assets/images/background_log.png')}
        style={styles.backgroundImage}
      />

      <ScrollView
        contentContainerStyle={styles.overlay}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.loginBox}>
          {screen === 'login' && (
            <>
              <Text style={styles.loginTitle}>Đăng nhập</Text>
              <TextInput
                placeholder="Tên đăng nhập"
                style={styles.input}
                onChangeText={setEmail}
                value={email}
              />
              <TextInput
                placeholder="Mật khẩu"
                secureTextEntry
                style={styles.input}
                onChangeText={setPassword}
                value={password}
              />
              <TouchableOpacity onPress={handleSubmit} style={styles.loginButton}>
                <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
              </TouchableOpacity>

              <View style={styles.linkRow}>
                <Text style={styles.normalText}>Bạn chưa có tài khoản? </Text>
                <Text style={styles.linkText} onPress={() => setScreen('signup')}>
                  Đăng ký
                </Text>
              </View>
              <Text style={styles.linkText} onPress={() => setScreen('forgot')}>
                Quên mật khẩu?
              </Text>
            </>
          )}

          {screen === 'forgot' && (
            <>
              <Text style={styles.loginTitle}>Quên mật khẩu</Text>
              <TextInput
                placeholder="Email hoặc tên đăng nhập"
                style={styles.input}
                onChangeText={setRecovery}
                value={recovery}
              />
              <TouchableOpacity onPress={handleForgotSubmit} style={styles.loginButton}>
                <Text style={styles.loginButtonText}>Gửi liên kết đặt lại</Text>
              </TouchableOpacity>
              <Text style={styles.linkText} onPress={() => setScreen('login')}>
                Quay lại đăng nhập
              </Text>
            </>
          )}

          {screen === 'signup' && (
            <>
              <Text style={styles.loginTitle}>Đăng ký</Text>
              {cameraOn ? (
                <View style={{ height: 300, marginBottom: 12, borderRadius: 20, overflow: 'hidden' }}>
                  <CameraView style={{ flex: 1 }} ref={cameraRef} facing={facing} />
                  <View style={styles.cameraControls}>
                    <TouchableOpacity
                      style={[styles.controlButton, { backgroundColor: '#6b7280' }]}
                      onPress={toggleCameraFacing}
                    >
                      <Text style={styles.controlButtonText}>Flip</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.controlButton}
                      onPress={handleTakePhoto}
                      disabled={isTakingPhoto}
                    >
                      <Text style={styles.controlButtonText}>
                        {isTakingPhoto ? 'Đang chụp...' : 'Chụp'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.controlButton, { backgroundColor: '#ef4444' }]}
                      onPress={() => setCameraOn(false)}
                    >
                      <Text style={styles.controlButtonText}>Huỷ</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.loginButton, { marginBottom: 12 }]}
                    onPress={() => setCameraOn(true)}
                  >
                    <Text style={styles.loginButtonText}>Mở Camera chụp ảnh mặt</Text>
                  </TouchableOpacity>
                  {photoUri && (
                    <Image
                      source={{ uri: photoUri }}
                      style={{
                        width: 150,
                        height: 150,
                        alignSelf: 'center',
                        borderRadius: 12,
                        marginBottom: 12,
                      }}
                    />
                  )}
                  <TextInput
                    placeholder="Username"
                    style={styles.input}
                    onChangeText={setUsername}
                    value={username}
                  />
                  <TextInput
                    placeholder="Email"
                    style={styles.input}
                    onChangeText={setEmail}
                    value={email}
                  />
                  <TextInput
                    placeholder="Password"
                    secureTextEntry
                    style={styles.input}
                    onChangeText={setPassword}
                    value={password}
                  />
                  <TextInput
                    placeholder="Confirm Password"
                    secureTextEntry
                    style={styles.input}
                    onChangeText={setConfirmPassword}
                    value={confirmPassword}
                  />
                  <TouchableOpacity onPress={handleSubmit} style={styles.loginButton}>
                    <Text style={styles.loginButtonText}>TẠO TÀI KHOẢN</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loginBox: {
    width: '85%',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  loginButton: {
    backgroundColor: '#2e86de',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  loginButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  normalText: { color: '#555' },
  linkText: { color: '#2e86de', fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
  cameraControls: {
    position: 'absolute',
    bottom: 10,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    backgroundColor: '#2e86de',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  controlButtonText: { color: '#fff', fontWeight: 'bold' },
});
