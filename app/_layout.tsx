import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "ホーム" }} />
      <Stack.Screen
        name="notifications"
        options={{ title: "リマインダー設定" }}
      />
      <Stack.Screen name="todo" options={{ title: "Todo (SQLite)" }} />
    </Stack>
  );
}
