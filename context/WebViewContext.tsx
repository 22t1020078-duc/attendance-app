// ✅ File: context/WebViewContext.tsx
import React, { createContext, useRef, useState } from 'react';
import { WebView } from 'react-native-webview';

export const WebViewContext = createContext<any>(null);

export const WebViewProvider = ({ children }: { children: React.ReactNode }) => {
  const webviewRef = useRef<WebView>(null);
  const [webReady, setWebReady] = useState(false);

  return (
    <WebViewContext.Provider value={{ webviewRef, webReady, setWebReady }}>
      {children}
    </WebViewContext.Provider>
  );
};
