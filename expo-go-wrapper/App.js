import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

const appUrl =
  process.env.EXPO_PUBLIC_APP_URL
  ?? Constants.expoConfig?.extra?.appUrl
  ?? "http://192.168.10.216:3000";

function LoadingView() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color="#0096C7" />
      <Text style={styles.loadingText}>Opening AskDrScott...</Text>
    </View>
  );
}

function ErrorView({ onRetry }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.errorCard}>
        <Text style={styles.title}>Cannot reach your app</Text>
        <Text style={styles.message}>
          Make sure the Vite app and backend are running on your laptop, then try again.
        </Text>
        <Text style={styles.urlLabel}>{appUrl}</Text>
        <Pressable onPress={onRetry} style={styles.button}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [webViewKey, setWebViewKey] = useState(0);
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <ErrorView onRetry={() => {
      setHasError(false);
      setWebViewKey((current) => current + 1);
    }} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <WebView
        key={webViewKey}
        source={{ uri: appUrl }}
        originWhitelist={["*"]}
        startInLoadingState
        renderLoading={() => <LoadingView />}
        onError={() => setHasError(true)}
        allowsBackForwardNavigationGestures
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    color: "#0F172A",
    fontSize: 16,
  },
  errorCard: {
    flex: 1,
    margin: 24,
    padding: 24,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    color: "#475569",
    marginBottom: 16,
  },
  urlLabel: {
    fontSize: 14,
    color: "#0096C7",
    marginBottom: 20,
  },
  button: {
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#0096C7",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
