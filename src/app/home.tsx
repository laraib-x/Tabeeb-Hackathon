import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const { language, isReady } = useLanguage();
  const isUrdu = language === "ur";

  if (!isReady) return null;

  const name = auth.currentUser?.displayName || (isUrdu ? "صارف" : "User");

  const t = {
    welcome: isUrdu ? "خوش آمدید" : "Welcome back",
    tagline: isUrdu ? "آپ کی صحت، ہماری ترجیح" : "Your health, our priority",
    search: isUrdu
      ? "ادویات، نسخے یا صحت کی تجاویز تلاش کریں"
      : "Search medicines, prescriptions or health tips...",
    prescriptions: isUrdu ? "میرے نسخے" : "My Prescriptions",
    medicines: isUrdu ? "میری دوائیں" : "My Medicines",
    reminders: isUrdu ? "ادویات کی یاد دہانیاں" : "Medicine Reminders",
    tips: isUrdu ? "صحت کی تجاویز" : "Health Tips",
    assistant: isUrdu ? "AI معاون" : "AI Assistant",
    history: isUrdu ? "پرانے نسخے" : "Prescription History",
    medical: isUrdu ? "طبی تاریخ" : "Medical History",
    viewAll: isUrdu ? "سب دیکھیں" : "View All",
    noPrescription: isUrdu
      ? "آپ کے موجودہ نسخے یہاں دکھائی دیں گے"
      : "Your current prescriptions will appear here",
    noReminder: isUrdu
      ? "آپ کی ادویات کی یاد دہانیاں یہاں دکھائی دیں گی"
      : "Your scheduled medicine reminders will appear here",
    tipTitle: isUrdu ? "صحت مند رہیں!" : "Stay hydrated!",
    tipText: isUrdu
      ? "بہتر صحت کے لیے مناسب مقدار میں پانی پئیں۔"
      : "Drink enough water for better health.",
    assistantText: isUrdu
      ? "اپنے نسخوں اور ادویات کے بارے میں آسان معلومات حاصل کریں۔"
      : "Get help understanding prescriptions and medicines.",
    home: isUrdu ? "ہوم" : "Home",
    settings: isUrdu ? "ترتیبات" : "Settings",
    signOut: isUrdu ? "سائن آؤٹ" : "Sign Out",
    comingSoon: isUrdu
      ? "یہ فیچر جلد دستیاب ہوگا"
      : "This feature is coming soon",
  };

  function showComingSoon() {
    Alert.alert("Tabeeb", t.comingSoon);
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
      router.replace("/");
    } catch (error) {
      console.error("Sign out error:", error);
      Alert.alert(
        isUrdu ? "خرابی" : "Error",
        isUrdu ? "سائن آؤٹ نہیں ہو سکا" : "Could not sign out",
      );
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Header */}
        <View style={[styles.header, isUrdu && styles.rowReverse]}>
          <View style={styles.brand}>
            <View style={styles.logoIcon}>
              <Ionicons name="leaf" size={27} color="#FFFFFF" />
              <View style={styles.logoPlus}>
                <Ionicons name="add" size={18} color="#286653" />
              </View>
            </View>
            <Text style={styles.logoText}>Tabeeb</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push("/reminders")}
              style={styles.notification}
            >
              <Ionicons
                name="notifications-outline"
                size={25}
                color="#286653"
              />
              <View style={styles.notificationDot} />
            </Pressable>

            <Pressable
              onPress={() => router.push("/profile")}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {name.charAt(0).toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Welcome Banner */}
        <View style={[styles.welcomeCard, isUrdu && styles.rowReverse]}>
          <View style={styles.welcomeContent}>
            <Text style={[styles.welcomeTitle, isUrdu && styles.textUrdu]}>
              {t.welcome}
            </Text>
            <Text style={[styles.userName, isUrdu && styles.textUrdu]}>
              {name} 👋
            </Text>
            <Text style={[styles.tagline, isUrdu && styles.textUrdu]}>
              {t.tagline}
            </Text>
          </View>

          <View style={styles.bannerArtwork}>
            <Ionicons name="heart" size={56} color="#BFD9B5" />
            <Ionicons
              name="pulse"
              size={28}
              color="#FFFFFF"
              style={styles.pulse}
            />
            <View style={styles.bannerPill}>
              <View style={styles.pillHalf} />
            </View>
            <Ionicons name="leaf" size={35} color="#75A779" />
          </View>
        </View>

        {/* Search */}
        <Pressable
          style={[styles.searchBox, isUrdu && styles.rowReverse]}
          onPress={() => router.push("/search")}
        >
          <Ionicons name="search-outline" size={23} color="#68746D" />
          <TextInput
            style={[styles.searchInput, isUrdu && styles.textUrdu]}
            placeholder={t.search}
            placeholderTextColor="#929992"
            textAlign={isUrdu ? "right" : "left"}
            editable={false}
            pointerEvents="none"
          />
        </Pressable>

        {/* Quick Actions */}
        <View style={[styles.quickActions, isUrdu && styles.rowReverse]}>
          <Pressable
            style={styles.actionCard}
            onPress={() => router.push("/prescriptions")}
          >
            <View style={styles.actionIconBox}>
              <Ionicons
                name="document-text-outline"
                size={31}
                color="#286653"
              />
            </View>
            <Text style={[styles.actionText, isUrdu && styles.textUrdu]}>
              {t.prescriptions}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => router.push("/medicines")}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="medkit-outline" size={31} color="#286653" />
            </View>
            <Text style={[styles.actionText, isUrdu && styles.textUrdu]}>
              {t.medicines}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => router.push("/reminders")}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="calendar-outline" size={31} color="#286653" />
            </View>
            <Text style={[styles.actionText, isUrdu && styles.textUrdu]}>
              {t.reminders}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => router.push("/health-tips")}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="leaf-outline" size={31} color="#286653" />
            </View>
            <Text style={[styles.actionText, isUrdu && styles.textUrdu]}>
              {t.tips}
            </Text>
          </Pressable>
        </View>

        {/* Current Prescriptions */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, isUrdu && styles.rowReverse]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons
                name="document-text-outline"
                size={23}
                color="#286653"
              />
              <Text style={[styles.sectionTitle, isUrdu && styles.textUrdu]}>
                {t.prescriptions}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/prescriptions")}>
              <Text style={styles.viewAll}>{t.viewAll} →</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.prescriptionCard}
            onPress={() => router.push("/prescriptions")}
          >
            <View style={styles.medicineArtwork}>
              <View style={styles.capsule}>
                <View style={styles.capsuleTop} />
                <View style={styles.capsuleBottom} />
              </View>
              <View style={[styles.capsule, styles.capsuleSecond]}>
                <View style={styles.capsuleTop} />
                <View style={styles.capsuleBottom} />
              </View>
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>
                {isUrdu ? "موجودہ نسخہ" : "Current Prescription"}
              </Text>
              <Text style={[styles.cardSubtitle, isUrdu && styles.textUrdu]}>
                {t.noPrescription}
              </Text>
              <View style={styles.nextDose}>
                <Ionicons name="time-outline" size={17} color="#286653" />
                <Text style={styles.nextDoseText}>
                  {isUrdu
                    ? "یاد دہانیاں یہاں ہوں گی"
                    : "Dose schedule will appear here"}
                </Text>
              </View>
            </View>

            <Ionicons name="chevron-forward" size={22} color="#286653" />
          </Pressable>
        </View>

        {/* Prescription History */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, isUrdu && styles.rowReverse]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="folder-open-outline" size={23} color="#286653" />
              <Text style={[styles.sectionTitle, isUrdu && styles.textUrdu]}>
                {t.history}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/prescriptions")}>
              <Text style={styles.viewAll}>{t.viewAll} →</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.simpleCard}
            onPress={() => router.push("/prescriptions")}
          >
            <View style={styles.historyIcon}>
              <Ionicons name="documents-outline" size={25} color="#286653" />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, isUrdu && styles.textUrdu]}>
                {t.history}
              </Text>
              <Text style={[styles.cardSubtitle, isUrdu && styles.textUrdu]}>
                {isUrdu
                  ? "محفوظ شدہ پرانے نسخے"
                  : "Previously saved prescriptions"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#286653" />
          </Pressable>
        </View>

        {/* Medical History */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, isUrdu && styles.rowReverse]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="medical-outline" size={23} color="#286653" />
              <Text style={[styles.sectionTitle, isUrdu && styles.textUrdu]}>
                {t.medical}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/medical-history")}>
              <Text style={styles.viewAll}>{t.viewAll} →</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.simpleCard}
            onPress={() => router.push("/medical-history")}
          >
            <View style={styles.historyIcon}>
              <Ionicons name="clipboard-outline" size={25} color="#286653" />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, isUrdu && styles.textUrdu]}>
                {t.medical}
              </Text>
              <Text style={[styles.cardSubtitle, isUrdu && styles.textUrdu]}>
                {isUrdu
                  ? "آپ کی محفوظ شدہ طبی معلومات"
                  : "Your saved medical information"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#286653" />
          </Pressable>
        </View>

        {/* Medicine Reminders */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, isUrdu && styles.rowReverse]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons
                name="notifications-outline"
                size={23}
                color="#286653"
              />
              <Text style={[styles.sectionTitle, isUrdu && styles.textUrdu]}>
                {t.reminders}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/reminders")}>
              <Text style={styles.viewAll}>{t.viewAll} →</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.reminderCard}
            onPress={() => router.push("/reminders")}
          >
            <View style={styles.clockIcon}>
              <Ionicons name="time-outline" size={27} color="#286653" />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, isUrdu && styles.textUrdu]}>
                {t.reminders}
              </Text>
              <Text style={[styles.cardSubtitle, isUrdu && styles.textUrdu]}>
                {t.noReminder}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#286653" />
          </Pressable>
        </View>

        {/* Health Tips */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, isUrdu && styles.rowReverse]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="bulb-outline" size={23} color="#286653" />
              <Text style={[styles.sectionTitle, isUrdu && styles.textUrdu]}>
                {t.tips}
              </Text>
            </View>
            <Pressable onPress={() => router.push("/health-tips")}>
              <Text style={styles.viewAll}>{t.viewAll} →</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.tipCard}
            onPress={() => router.push("/health-tips")}
          >
            <View style={styles.tipArtwork}>
              <Ionicons name="water-outline" size={37} color="#5795B2" />
              <Ionicons name="leaf" size={18} color="#6A9B69" />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, isUrdu && styles.textUrdu]}>
                {t.tipTitle}
              </Text>
              <Text style={[styles.cardSubtitle, isUrdu && styles.textUrdu]}>
                {t.tipText}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#286653" />
          </Pressable>
        </View>

        {/* Sign Out */}
        <Pressable style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={21} color="#286653" />
          <Text style={[styles.signOutText, isUrdu && styles.textUrdu]}>
            {t.signOut}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Floating AI Assistant shortcut */}
      <Pressable
        style={styles.floatingAssistant}
        onPress={() => router.push("/muawin")}
        accessibilityRole="button"
        accessibilityLabel={t.assistant}
      >
        <Ionicons name="chatbubble-ellipses" size={25} color="#FFFFFF" />
      </Pressable>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, isUrdu && styles.rowReverse]}>
        <Pressable style={styles.navItem}>
          <Ionicons name="home" size={23} color="#286653" />
          <Text style={styles.navText}>{t.home}</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/reminders")}
        >
          <Ionicons name="calendar-outline" size={23} color="#344640" />
          <Text style={styles.navText}>{t.reminders}</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/health-tips")}
        >
          <Ionicons name="book-outline" size={23} color="#344640" />
          <Text style={styles.navText}>{t.tips}</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/settings")}
        >
          <Ionicons name="settings-outline" size={23} color="#344640" />
          <Text style={styles.navText}>{t.settings}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoIcon: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
  },
  logoPlus: {
    position: "absolute",
    backgroundColor: "#FAF7F0",
    borderRadius: 12,
    right: -2,
    top: -2,
  },
  logoText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#286653",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  notification: {
    position: "relative",
    padding: 5,
  },
  notificationDot: {
    position: "absolute",
    right: 5,
    top: 4,
    width: 8,
    height: 8,
    backgroundColor: "#D96A5B",
    borderRadius: 5,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  welcomeCard: {
    flexDirection: "row",
    backgroundColor: "#E5EEDB",
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden",
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#286653",
  },
  userName: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#204F40",
    marginTop: 4,
  },
  tagline: {
    fontSize: 14,
    color: "#527565",
    marginTop: 10,
  },
  bannerArtwork: {
    width: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  pulse: {
    position: "absolute",
    top: 15,
  },
  bannerPill: {
    width: 48,
    height: 22,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    overflow: "hidden",
    transform: [{ rotate: "-35deg" }],
    marginVertical: 5,
  },
  pillHalf: {
    width: "50%",
    backgroundColor: "#78A98A",
  },
  textUrdu: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1DED7",
    borderRadius: 15,
    paddingHorizontal: 14,
    marginBottom: 22,
    gap: 10,
    minHeight: 52,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#344640",
  },
  quickActions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 25,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#E8F0E1",
    borderRadius: 17,
    paddingVertical: 13,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 102,
  },
  actionIconBox: {
    height: 43,
    width: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },
  actionText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#286653",
    textAlign: "center",
  },
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#204F40",
  },
  viewAll: {
    color: "#286653",
    fontSize: 13,
    fontWeight: "600",
  },
  prescriptionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2DED7",
    borderRadius: 19,
    padding: 13,
    gap: 12,
  },
  medicineArtwork: {
    width: 73,
    height: 75,
    borderRadius: 15,
    backgroundColor: "#EEF1F1",
    alignItems: "center",
    justifyContent: "center",
  },
  capsule: {
    flexDirection: "row",
    width: 43,
    height: 19,
    borderRadius: 12,
    overflow: "hidden",
    transform: [{ rotate: "-35deg" }],
  },
  capsuleTop: {
    flex: 1,
    backgroundColor: "#286653",
  },
  capsuleBottom: {
    flex: 1,
    backgroundColor: "#F8F5E9",
  },
  capsuleSecond: {
    marginTop: 7,
    marginLeft: 10,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#204F40",
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#7B857E",
    lineHeight: 18,
  },
  nextDose: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F2EC",
    borderRadius: 10,
    padding: 7,
    marginTop: 9,
    gap: 5,
  },
  nextDoseText: {
    fontSize: 10,
    color: "#286653",
  },
  simpleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    gap: 12,
  },
  historyIcon: {
    width: 46,
    height: 46,
    backgroundColor: "#E8F2EC",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF0DF",
    borderWidth: 1,
    borderColor: "#F1D8B8",
    borderRadius: 17,
    padding: 15,
    gap: 12,
  },
  clockIcon: {
    width: 46,
    height: 46,
    backgroundColor: "#FBE2C5",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F2E2",
    borderRadius: 17,
    padding: 15,
    gap: 12,
  },
  tipArtwork: {
    width: 55,
    height: 55,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#286653",
    borderRadius: 14,
    padding: 13,
    gap: 8,
    marginBottom: 15,
  },
  signOutText: {
    color: "#286653",
    fontWeight: "bold",
    fontSize: 15,
  },
  floatingAssistant: {
    position: "absolute",
    right: 20,
    bottom: 82,
    width: 54,
    height: 54,
    borderRadius: 28,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E6DCCB",
    paddingVertical: 10,
    justifyContent: "space-around",
  },
  navItem: {
    alignItems: "center",
    flex: 1,
  },
  navText: {
    fontSize: 10,
    color: "#286653",
    marginTop: 4,
  },
});
