import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const experiments = [
  "Tweak styles and see hot reload updates instantly.",
  "Add new components under the `app/` folder to explore routing.",
  "Connect to Expo Go on your phone for rapid testing.",
];

const menuItems = [
  {
    title: "Create a tab screen",
    message: "Add a new file under app/(tabs)/ to extend navigation.",
  },
  {
    title: "Preview on device",
    message: "Run npm start and scan the QR with Expo Go for live testing.",
  },
  {
    title: "Customize theme",
    message: "Edit shared styles or add a provider inside app/_layout.tsx.",
  },
];

export default function Index() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const openMenu = () => setIsMenuOpen(true);
  const closeMenu = () => setIsMenuOpen(false);

  const handleStartPress = () => {
    Alert.alert(
      "Let's build!",
      "Try editing app/index.tsx or add a new screen under app/.",
    );
  };

  const handleMenuSelect = (item: (typeof menuItems)[number]) => {
    closeMenu();
    Alert.alert(item.title, item.message);
  };

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>Welcome</Text>
            <Text style={styles.headerTitle}>Your Expo Lab</Text>
          </View>

          <Pressable
            accessibilityLabel="Open navigation menu"
            onPress={openMenu}
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.menuButtonPressed,
            ]}
          >
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Image
            source={require("../assets/images/react-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Expo Practice Playground</Text>
          <Text style={styles.subtitle}>
            Customize this starter screen and experiment with React Native
            features in minutes.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Try these ideas:</Text>
          {experiments.map((tip) => (
            <Text key={tip} style={styles.tip}>
              • {tip}
            </Text>
          ))}

          <Pressable
            onPress={handleStartPress}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>Start a new experiment</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/notifications")}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Schedule a reminder</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/todo")}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Todo (SQLite)</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={isMenuOpen}
        onRequestClose={closeMenu}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Quick actions</Text>
            <Text style={styles.modalSubtitle}>
              Choose something to try next. You can update these actions later.
            </Text>

            {menuItems.map((item) => (
              <Pressable
                key={item.title}
                onPress={() => handleMenuSelect(item)}
                style={({ pressed }) => [
                  styles.modalOption,
                  pressed && styles.modalOptionPressed,
                ]}
              >
                <Text style={styles.modalOptionTitle}>{item.title}</Text>
                <Text style={styles.modalOptionText}>{item.message}</Text>
              </Pressable>
            ))}

            <Pressable
              onPress={closeMenu}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}
            >
              <Text style={styles.closeButtonText}>Close menu</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0a1120",
  },
  container: {
    flexGrow: 1,
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLabel: {
    fontSize: 14,
    color: "#8c95aa",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  headerTitle: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  menuButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#151e33",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  menuButtonPressed: {
    transform: [{ scale: 0.96 }],
  },
  menuLine: {
    width: 24,
    height: 2,
    borderRadius: 999,
    backgroundColor: "#f4f7ff",
  },
  hero: {
    alignItems: "center",
    gap: 16,
  },
  logo: {
    width: 160,
    height: 160,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  subtitle: {
    fontSize: 16,
    color: "#c3cde0",
    textAlign: "center",
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#151e33",
    borderRadius: 16,
    padding: 24,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  tip: {
    fontSize: 15,
    color: "#d6def2",
    lineHeight: 22,
  },
  button: {
    marginTop: 8,
    backgroundColor: "#31b6ff",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#07142b",
  },
  secondaryButton: {
    marginTop: 12,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  secondaryButtonPressed: {
    backgroundColor: "rgba(21, 30, 51, 0.9)",
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(7, 15, 30, 0.75)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: "#0f172a",
    borderRadius: 24,
    padding: 28,
    gap: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#f4f7ff",
  },
  modalSubtitle: {
    fontSize: 15,
    color: "#b8c2da",
    lineHeight: 22,
  },
  modalOption: {
    backgroundColor: "#19233b",
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(86, 167, 255, 0.25)",
  },
  modalOptionPressed: {
    backgroundColor: "#223052",
  },
  modalOptionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#e4edff",
  },
  modalOptionText: {
    fontSize: 14,
    color: "#b8c2da",
    lineHeight: 20,
  },
  closeButton: {
    alignSelf: "flex-end",
    backgroundColor: "#31b6ff",
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  closeButtonPressed: {
    opacity: 0.85,
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#07142b",
  },
});
