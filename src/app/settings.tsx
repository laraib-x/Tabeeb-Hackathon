import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useLanguage } from "../context/LanguageContext";

export default function SettingsScreen() {
  const { language, setLanguage, isReady } = useLanguage();
  const isUrdu = language === "ur";

  const [notifications, setNotifications] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const labels = {
    title: isUrdu ? "ترتیبات" : "Settings",
    subtitle: isUrdu
      ? "اپنی ایپ کی ترتیبات تبدیل کریں"
      : "Customize your app experience",
    language: isUrdu ? "زبان" : "Language",
    languageDesc: isUrdu
      ? "اپنی پسند کی زبان منتخب کریں"
      : "Choose your preferred language",
    english: "English",
    urdu: "اردو",
    notifications: isUrdu ? "اطلاعات" : "Notifications",
    notificationDesc: isUrdu
      ? "دواؤں کی یاد دہانیوں کے لیے اطلاعات"
      : "Preferences for medicine reminder notifications",
    accessibility: isUrdu ? "آسان استعمال" : "Accessibility",
    largeText: isUrdu ? "بڑا متن" : "Large Text",
    largeTextDesc: isUrdu
      ? "متن کو بڑا اور پڑھنے میں آسان بنائیں"
      : "Make text larger and easier to read",
    appearance: isUrdu ? "ظاہری شکل" : "Appearance",
    darkMode: isUrdu ? "ڈارک موڈ" : "Dark Mode",
    darkModeDesc: isUrdu
      ? "گہرے رنگوں والی تھیم منتخب کریں"
      : "Use a darker color theme",
    about: isUrdu ? "طبیب کے بارے میں" : "About Tabeeb",
    aboutDesc: isUrdu
      ? "آپ کی دواؤں اور صحت کی معلومات کو منظم رکھنے میں مدد"
      : "Helping you organize your medicines and health information",
    version: isUrdu ? "ورژن 1.0.0" : "Version 1.0.0",
    back: isUrdu ? "واپس" : "Back",
    saved: isUrdu ? "ترتیب محفوظ ہو گئی" : "Preference saved",
    error: isUrdu ? "ترتیب محفوظ نہیں ہو سکی۔" : "Could not save preference.",
    loading: isUrdu ? "ترتیبات لوڈ ہو رہی ہیں..." : "Loading settings...",
  };

  useEffect(() => {
    async function loadSettings() {
      try {
        const savedNotifications = await AsyncStorage.getItem(
          "tabeeb-notifications",
        );
        const savedLargeText = await AsyncStorage.getItem("tabeeb-large-text");
        const savedDarkMode = await AsyncStorage.getItem("tabeeb-dark-mode");

        if (savedNotifications !== null) {
          setNotifications(savedNotifications === "true");
        }

        if (savedLargeText !== null) {
          setLargeText(savedLargeText === "true");
        }

        if (savedDarkMode !== null) {
          setDarkMode(savedDarkMode === "true");
        }
      } catch (error) {
        console.log("Settings loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function savePreference(key: string, value: boolean) {
    try {
      await AsyncStorage.setItem(key, String(value));
    } catch (error) {
      console.log("Settings saving error:", error);
      Alert.alert(isUrdu ? "خرابی" : "Error", labels.error);
    }
  }

  async function changeLanguage(newLanguage: "en" | "ur") {
    await setLanguage(newLanguage);
  }

  if (!isReady || loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#286653" />
        <Text style={styles.loadingText}>{labels.loading}</Text>
      </View>
    );
  }

  const isDark = darkMode;

  return (
    <View style={[styles.container, isDark && styles.darkContainer]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹ {labels.back}</Text>
        </TouchableOpacity>

        <Text
          style={[
            styles.heading,
            isDark && styles.darkText,
            isUrdu && styles.urduText,
          ]}
        >
          {labels.title}
        </Text>

        <Text style={[styles.subtitle, isUrdu && styles.urduText]}>
          {labels.subtitle}
        </Text>

        {/* LANGUAGE */}
        <View style={[styles.card, isDark && styles.darkCard]}>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
              isUrdu && styles.urduText,
            ]}
          >
            🌐 {labels.language}
          </Text>

          <Text style={[styles.description, isUrdu && styles.urduText]}>
            {labels.languageDesc}
          </Text>

          <View style={styles.languageRow}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === "en" && styles.selectedLanguage,
              ]}
              onPress={() => changeLanguage("en")}
            >
              <Text
                style={[
                  styles.languageText,
                  language === "en" && styles.selectedLanguageText,
                ]}
              >
                English
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageButton,
                language === "ur" && styles.selectedLanguage,
              ]}
              onPress={() => changeLanguage("ur")}
            >
              <Text
                style={[
                  styles.languageText,
                  language === "ur" && styles.selectedLanguageText,
                ]}
              >
                اردو
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* NOTIFICATIONS */}
        <View style={[styles.card, isDark && styles.darkCard]}>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
              isUrdu && styles.urduText,
            ]}
          >
            🔔 {labels.notifications}
          </Text>

          <Text style={[styles.description, isUrdu && styles.urduText]}>
            {labels.notificationDesc}
          </Text>

          <View style={styles.settingRow}>
            <Text
              style={[
                styles.settingTitle,
                isDark && styles.darkText,
                isUrdu && styles.urduText,
              ]}
            >
              {labels.notifications}
            </Text>

            <Switch
              value={notifications}
              onValueChange={(value) => {
                setNotifications(value);
                savePreference("tabeeb-notifications", value);
              }}
              trackColor={{ false: "#D5DAD6", true: "#8CB6A1" }}
              thumbColor={notifications ? "#286653" : "#FFFFFF"}
            />
          </View>
        </View>

        {/* ACCESSIBILITY */}
        <View style={[styles.card, isDark && styles.darkCard]}>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
              isUrdu && styles.urduText,
            ]}
          >
            ♿ {labels.accessibility}
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text
                style={[
                  styles.settingTitle,
                  isDark && styles.darkText,
                  isUrdu && styles.urduText,
                ]}
              >
                {labels.largeText}
              </Text>

              <Text style={[styles.description, isUrdu && styles.urduText]}>
                {labels.largeTextDesc}
              </Text>
            </View>

            <Switch
              value={largeText}
              onValueChange={(value) => {
                setLargeText(value);
                savePreference("tabeeb-large-text", value);
              }}
              trackColor={{ false: "#D5DAD6", true: "#8CB6A1" }}
              thumbColor={largeText ? "#286653" : "#FFFFFF"}
            />
          </View>
        </View>

        {/* APPEARANCE */}
        <View style={[styles.card, isDark && styles.darkCard]}>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
              isUrdu && styles.urduText,
            ]}
          >
            🎨 {labels.appearance}
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text
                style={[
                  styles.settingTitle,
                  isDark && styles.darkText,
                  isUrdu && styles.urduText,
                ]}
              >
                {labels.darkMode}
              </Text>

              <Text style={[styles.description, isUrdu && styles.urduText]}>
                {labels.darkModeDesc}
              </Text>
            </View>

            <Switch
              value={darkMode}
              onValueChange={(value) => {
                setDarkMode(value);
                savePreference("tabeeb-dark-mode", value);
              }}
              trackColor={{ false: "#D5DAD6", true: "#8CB6A1" }}
              thumbColor={darkMode ? "#286653" : "#FFFFFF"}
            />
          </View>
        </View>

        {/* ABOUT */}
        <View style={[styles.card, isDark && styles.darkCard]}>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
              isUrdu && styles.urduText,
            ]}
          >
            ℹ️ {labels.about}
          </Text>

          <Text style={[styles.description, isUrdu && styles.urduText]}>
            {labels.aboutDesc}
          </Text>

          <View style={styles.aboutFooter}>
            <Text style={styles.brand}>TABEEB</Text>
            <Text style={styles.version}>{labels.version}</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          {isUrdu ? "آپ کی صحت، ہماری ترجیح" : "Your health, our priority"}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },
  darkContainer: {
    backgroundColor: "#17251F",
  },
  content: {
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#FAF7F0",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#286653",
    marginTop: 12,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  backText: {
    color: "#286653",
    fontSize: 16,
    fontWeight: "600",
  },
  heading: {
    fontSize: 30,
    color: "#244D40",
    fontWeight: "bold",
  },
  subtitle: {
    color: "#8A918D",
    fontSize: 13,
    marginTop: 7,
    marginBottom: 25,
  },
  urduText: {
    writingDirection: "rtl",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EEE8DE",
  },
  darkCard: {
    backgroundColor: "#25372E",
    borderColor: "#354A3F",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#244D40",
    marginBottom: 8,
  },
  darkText: {
    color: "#F1F5F0",
  },
  description: {
    fontSize: 12,
    color: "#8A918D",
    lineHeight: 19,
  },
  languageRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#E8F2EC",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8F2EC",
  },
  selectedLanguage: {
    backgroundColor: "#286653",
    borderColor: "#286653",
  },
  languageText: {
    color: "#286653",
    fontWeight: "600",
    fontSize: 14,
  },
  selectedLanguageText: {
    color: "#FFFFFF",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    gap: 10,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    color: "#244D40",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
  },
  aboutFooter: {
    borderTopWidth: 1,
    borderTopColor: "#E6DCCB",
    marginTop: 18,
    paddingTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    color: "#286653",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 3,
  },
  version: {
    color: "#8A918D",
    fontSize: 12,
  },
  footer: {
    textAlign: "center",
    color: "#A0AAA2",
    fontSize: 12,
    marginTop: 15,
  },
});
