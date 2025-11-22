import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const HOUR_PLACEHOLDER = "18";
const MINUTE_PLACEHOLDER = "30";
const NOTIFICATION_TIME_STORAGE_KEY = "notificationTime";

export default function NotificationsScreen() {
  const [hourInput, setHourInput] = useState("");
  const [minuteInput, setMinuteInput] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);
  const [lastScheduledTime, setLastScheduledTime] = useState<Date | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadStoredNotificationTime = async () => {
      try {
        const stored = await AsyncStorage.getItem(NOTIFICATION_TIME_STORAGE_KEY);
        if (!stored || !isMounted) return;

        const parsed = JSON.parse(stored);
        if (typeof parsed.hour === "string") {
          setHourInput(parsed.hour);
        }
        if (typeof parsed.minute === "string") {
          setMinuteInput(parsed.minute);
        }
      } catch (error) {
        console.warn("Failed to load stored notification time", error);
      }
    };

    loadStoredNotificationTime();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android") return;

    Notifications.setNotificationChannelAsync("reminders", {
      name: "リマインダー",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      enableVibrate: true,
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    }).catch((error) => {
      console.warn("Failed to configure notifications channel", error);
    });
  }, []);

  const formattedNextFire = useMemo(() => {
    if (!lastScheduledTime) return "";
    const locale = Platform.select({ ios: "ja-JP", default: undefined });
    return lastScheduledTime.toLocaleString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      day: "numeric",
      weekday: "short",
    });
  }, [lastScheduledTime]);

  const scheduleNotification = async () => {
    const hourValue = hourInput || HOUR_PLACEHOLDER;
    const minuteValue = minuteInput || MINUTE_PLACEHOLDER;
    const hour = Number(hourValue);
    const minute = Number(minuteValue);

    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
      Alert.alert("入力エラー", "時間は 0 〜 23 の範囲で入力してください。");
      return;
    }

    if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
      Alert.alert("入力エラー", "分は 0 〜 59 の範囲で入力してください。");
      return;
    }

    try {
      setIsScheduling(true);

      const permission = await Notifications.getPermissionsAsync();
      let status = permission.status;

      if (status !== "granted") {
        const request = await Notifications.requestPermissionsAsync();
        status = request.status;
      }

      if (status !== "granted") {
        Alert.alert("権限が必要です", "通知を送るには通知の許可が必要です。");
        return;
      }

      const now = new Date();
      const scheduleTime = new Date(now);
      scheduleTime.setHours(hour, minute, 0, 0);

      if (scheduleTime <= now) {
        // 同じ時間を過ぎていたら翌日に設定する
        scheduleTime.setDate(scheduleTime.getDate() + 1);
      }
      const trigger: Notifications.DateTriggerInput = {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: scheduleTime,
        ...(Platform.OS === "android" ? { channelId: "reminders" } : {}),
      };

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "リマインダー",
          body: `${formatTwoDigits(hour)}:${formatTwoDigits(minute)} に設定した通知です。`,
          sound: "default",
        },
        trigger,
      });

      setLastScheduledTime(scheduleTime);
      setHourInput(hourValue);
      setMinuteInput(minuteValue);

      try {
        await AsyncStorage.setItem(
          NOTIFICATION_TIME_STORAGE_KEY,
          JSON.stringify({ hour: hourValue, minute: minuteValue })
        );
      } catch (error) {
        console.warn("Failed to store notification time", error);
      }
      Alert.alert("通知を予約しました", `${formatTwoDigits(hour)}:${formatTwoDigits(minute)} に通知を送ります。`);
    } catch (error) {
      console.error(error);
      Alert.alert("エラー", "通知の予約に失敗しました。");
    } finally {
      setIsScheduling(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>通知の時間を設定</Text>
        <Text style={styles.description}>
          時間と分を指定してプッシュ通知を予約できます。同じ日の指定時刻を過ぎている場合は翌日に通知が届きます。
        </Text>

        <View style={styles.inputsRow}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>時間 (0-23)</Text>
            <TextInput
              accessibilityLabel="通知を送る時間"
              inputMode="numeric"
              keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              maxLength={2}
              onChangeText={setHourInput}
              placeholder={HOUR_PLACEHOLDER}
              placeholderTextColor="rgba(244, 247, 255, 0.4)"
              style={styles.input}
              value={hourInput}
            />
          </View>
          <Text style={styles.separator}>:</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>分 (0-59)</Text>
            <TextInput
              accessibilityLabel="通知を送る分"
              inputMode="numeric"
              keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              maxLength={2}
              onChangeText={setMinuteInput}
              placeholder={MINUTE_PLACEHOLDER}
              placeholderTextColor="rgba(244, 247, 255, 0.4)"
              style={styles.input}
              value={minuteInput}
            />
          </View>
        </View>

        <Pressable
          accessibilityHint="指定した時刻に通知を送ります"
          accessibilityRole="button"
          disabled={isScheduling}
          onPress={scheduleNotification}
          style={({ pressed }) => [
            styles.button,
            (pressed || isScheduling) && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>
            {isScheduling ? "通知を準備中..." : "通知を予約する"}
          </Text>
        </Pressable>

        {formattedNextFire ? (
          <View style={styles.feedback}>
            <Text style={styles.feedbackLabel}>次の通知予定</Text>
            <Text style={styles.feedbackText}>{formattedNextFire}</Text>
          </View>
        ) : null}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>テストに関する補足</Text>
          <Text style={styles.noteText}>
            エミュレーターやシミュレーターで動作確認する場合は、左上のアプリ名称から通知を有効にしてください。物理端末では Expo Go に通知の権限が付与されている必要があります。
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const formatTwoDigits = (value: number) => value.toString().padStart(2, "0");

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0a1120",
  },
  container: {
    flexGrow: 1,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: "#151e33",
    borderRadius: 20,
    padding: 24,
    gap: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  description: {
    fontSize: 15,
    color: "#c3cde0",
    lineHeight: 22,
  },
  inputsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 16,
  },
  inputGroup: {
    flex: 1,
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: "#8c95aa",
  },
  input: {
    backgroundColor: "#0f172a",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 18,
    color: "#f4f7ff",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  separator: {
    fontSize: 28,
    fontWeight: "600",
    color: "#f4f7ff",
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#31b6ff",
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#07142b",
  },
  feedback: {
    gap: 4,
  },
  feedbackLabel: {
    fontSize: 13,
    color: "#8c95aa",
    letterSpacing: 0.4,
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  noteBox: {
    backgroundColor: "rgba(49, 182, 255, 0.08)",
    borderColor: "rgba(49, 182, 255, 0.35)",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#c3cde0",
  },
});
