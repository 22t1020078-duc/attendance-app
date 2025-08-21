import React, { useEffect, useRef } from 'react';
import { Button, Modal, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function ImageWebView({ base64Image, onClose }: { base64Image: string, onClose: () => void }) {
  const webViewRef = useRef<any>(null);

  useEffect(() => {
    if (webViewRef.current && base64Image) {
      setTimeout(() => {
        const jsCode = `
          window.postMessage(${JSON.stringify(base64Image)}, '*');
          true;
        `;
        webViewRef.current.injectJavaScript(jsCode);
      }, 1000);
    }
  }, [base64Image]);

  return (
    <Modal visible animationType="slide">
      <View style={styles.container}>
        <WebView
          ref={webViewRef}
          source={{ uri: 'https://sensational-fox-e35eba.netlify.app' }}
          javaScriptEnabled
          originWhitelist={['*']}
          onMessage={(event) => {
            const { count } = JSON.parse(event.nativeEvent.data);
            alert(`📷 Phát hiện ${count} khuôn mặt`);
          }}
        />
        <Button title="Đóng" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
