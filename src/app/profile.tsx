import { router } from "expo-router";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

export default function ProfileScreen() {
  const { language } = useLanguage();
  const isUrdu = language === "ur";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [age, setAge] = useState("");
  const [role, setRole] = useState("patient");

  const labels = {
    title: isUrdu ? "میری پروفائل" : "My Profile",
    subtitle: isUrdu
      ? "اپنی ذاتی معلومات دیکھیں اور تبدیل کریں"
      : "View and manage your personal information",
    name: isUrdu ? "پورا نام" : "Full Name",
    email: isUrdu ? "ای میل" : "Email Address",
    username: isUrdu ? "یوزر نیم" : "Username",
    age: isUrdu ? "عمر" : "Age",
    accountType: isUrdu ? "اکاؤنٹ کی قسم" : "Account Type",
    patient: isUrdu ? "مریض" : "Patient",
    caregiver: isUrdu ? "دیکھ بھال کرنے والا" : "Caregiver",
    edit: isUrdu ? "پروفائل تبدیل کریں" : "Edit Profile",
    save: isUrdu ? "تبدیلیاں محفوظ کریں" : "Save Changes",
    cancel: isUrdu ? "منسوخ کریں" : "Cancel",
    logout: isUrdu ? "سائن آؤٹ" : "Sign Out",
    loading: isUrdu ? "پروفائل لوڈ ہو رہی ہے..." : "Loading profile...",
    saving: isUrdu ? "محفوظ کیا جا رہا ہے..." : "Saving changes...",
    required: isUrdu
      ? "براہ کرم اپنا نام درج کریں۔"
      : "Please enter your name.",
    success: isUrdu
      ? "پروفائل کامیابی سے اپ ڈیٹ ہو گئی۔"
      : "Profile updated successfully.",
    error: isUrdu
      ? "پروفائل اپ ڈیٹ نہیں ہو سکی۔ دوبارہ کوشش کریں۔"
      : "Could not update profile. Please try again.",
    logoutTitle: isUrdu ? "سائن آؤٹ کریں؟" : "Sign Out?",
    logoutMessage: isUrdu
      ? "کیا آپ واقعی سائن آؤٹ کرنا چاہتے ہیں؟"
      : "Are you sure you want to sign out?",
    yes: isUrdu ? "ہاں، سائن آؤٹ کریں" : "Yes, Sign Out",
    no: isUrdu ? "نہیں" : "Cancel",
    back: isUrdu ? "واپس" : "Back",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoading(false);
        router.replace("/auth");
        return;
      }

      try {
        setEmail(user.email || "");

        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          const data = userDoc.data();

          setFullName(data.fullName || user.displayName || "");
          setUsername(data.username || "");
          setAge(data.age?.toString() || "");
          setRole(data.role || "patient");
        } else {
          setFullName(user.displayName || "");
        }
      } catch (error) {
        console.log("Profile loading error:", error);
        Alert.alert(
          isUrdu ? "خرابی" : "Error",
          isUrdu ? "پروفائل لوڈ نہیں ہو سکی۔" : "Could not load your profile.",
        );
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  async function handleSave() {
    const user = auth.currentUser;

    if (!user) {
      router.replace("/auth");
      return;
    }

    if (!fullName.trim()) {
      Alert.alert(isUrdu ? "ضروری معلومات" : "Required", labels.required);
      return;
    }

    setSaving(true);

    try {
      await updateProfile(user, {
        displayName: fullName.trim(),
      });

      await setDoc(
        doc(db, "users", user.uid),
        {
          fullName: fullName.trim(),
          username: username.trim(),
          age: age.trim(),
          email: user.email || email,
          role,
        },
        { merge: true },
      );

      setEditing(false);

      Alert.alert(isUrdu ? "کامیابی" : "Success", labels.success);
    } catch (error) {
      console.log("Profile update error:", error);

      Alert.alert(isUrdu ? "خرابی" : "Error", labels.error);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setEditing(false);
  }

  function confirmLogout() {
    Alert.alert(labels.logoutTitle, labels.logoutMessage, [
      {
        text: labels.no,
        style: "cancel",
      },
      {
        text: labels.yes,
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace("/auth");
          } catch (error) {
            Alert.alert(
              isUrdu ? "خرابی" : "Error",
              isUrdu ? "سائن آؤٹ نہیں ہو سکا۔" : "Could not sign out.",
            );
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#286653" />
        <Text style={styles.loadingText}>{labels.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ {labels.back}</Text>
        </TouchableOpacity>

        <Text style={[styles.heading, isUrdu && styles.urduText]}>
          {labels.title}
        </Text>

        <Text style={[styles.subtitle, isUrdu && styles.urduText]}>
          {labels.subtitle}
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {fullName.trim() ? fullName.trim().charAt(0).toUpperCase() : "T"}
            </Text>
          </View>

          <Text style={[styles.displayName, isUrdu && styles.urduText]}>
            {fullName || (isUrdu ? "صارف" : "User")}
          </Text>

          <Text style={styles.displayEmail}>{email}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, isUrdu && styles.urduText]}>
              {isUrdu ? "ذاتی معلومات" : "Personal Information"}
            </Text>

            {!editing && (
              <TouchableOpacity onPress={() => setEditing(true)}>
                <Text style={styles.editText}>{labels.edit}</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={[styles.fieldLabel, isUrdu && styles.urduText]}>
            {labels.name}
          </Text>
          <TextInput
            style={[styles.input, isUrdu && styles.urduText]}
            value={fullName}
            onChangeText={setFullName}
            editable={editing}
            textAlign={isUrdu ? "right" : "left"}
            placeholder={labels.name}
            placeholderTextColor="#A0A8A2"
          />

          <Text style={[styles.fieldLabel, isUrdu && styles.urduText]}>
            {labels.email}
          </Text>
          <TextInput
            style={[styles.input, styles.disabledInput]}
            value={email}
            editable={false}
          />

          <Text style={[styles.fieldLabel, isUrdu && styles.urduText]}>
            {labels.username}
          </Text>
          <TextInput
            style={[styles.input, isUrdu && styles.urduText]}
            value={username}
            onChangeText={setUsername}
            editable={editing}
            textAlign={isUrdu ? "right" : "left"}
            placeholder={labels.username}
            placeholderTextColor="#A0A8A2"
          />

          <Text style={[styles.fieldLabel, isUrdu && styles.urduText]}>
            {labels.age}
          </Text>
          <TextInput
            style={styles.input}
            value={age}
            onChangeText={setAge}
            editable={editing}
            keyboardType="number-pad"
            placeholder={labels.age}
            placeholderTextColor="#A0A8A2"
          />

          <Text style={[styles.fieldLabel, isUrdu && styles.urduText]}>
            {labels.accountType}
          </Text>

          <View style={styles.roleContainer}>
            <TouchableOpacity
              disabled={!editing}
              onPress={() => setRole("patient")}
              style={[
                styles.roleButton,
                role === "patient" && styles.selectedRole,
              ]}
            >
              <Text
                style={[
                  styles.roleText,
                  role === "patient" && styles.selectedRoleText,
                  isUrdu && styles.urduText,
                ]}
              >
                {labels.patient}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={!editing}
              onPress={() => setRole("caregiver")}
              style={[
                styles.roleButton,
                role === "caregiver" && styles.selectedRole,
              ]}
            >
              <Text
                style={[
                  styles.roleText,
                  role === "caregiver" && styles.selectedRoleText,
                  isUrdu && styles.urduText,
                ]}
              >
                {labels.caregiver}
              </Text>
            </TouchableOpacity>
          </View>

          {editing && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
                disabled={saving}
              >
                <Text style={styles.cancelText}>{labels.cancel}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveText}>{labels.save}</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutText}>↪ {labels.logout}</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>TABEEB</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },
  content: {
    paddingTop: 55,
    paddingHorizontal: 22,
    paddingBottom: 35,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#FAF7F0",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#286653",
    marginTop: 12,
    fontSize: 14,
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
    color: "#244D40",
    fontSize: 29,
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
  profileCard: {
    backgroundColor: "#E8F2EC",
    borderRadius: 20,
    alignItems: "center",
    padding: 25,
    marginBottom: 25,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
  },
  displayName: {
    color: "#244D40",
    fontSize: 20,
    fontWeight: "bold",
  },
  displayEmail: {
    color: "#718078",
    fontSize: 13,
    marginTop: 5,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#EEE8DE",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  sectionTitle: {
    color: "#244D40",
    fontSize: 17,
    fontWeight: "bold",
  },
  editText: {
    color: "#286653",
    fontSize: 12,
    fontWeight: "bold",
  },
  fieldLabel: {
    color: "#52645A",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: "#244D40",
    fontSize: 14,
    backgroundColor: "#FFFFFF",
  },
  disabledInput: {
    backgroundColor: "#F3F3F0",
    color: "#89918B",
  },
  roleContainer: {
    flexDirection: "row",
    gap: 10,
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 11,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  selectedRole: {
    backgroundColor: "#E8F2EC",
    borderColor: "#286653",
  },
  roleText: {
    color: "#718078",
    fontSize: 13,
    fontWeight: "600",
  },
  selectedRoleText: {
    color: "#286653",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D9DED9",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  cancelText: {
    color: "#52645A",
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#286653",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  logoutButton: {
    marginTop: 22,
    borderWidth: 1,
    borderColor: "#E8CACA",
    borderRadius: 13,
    padding: 15,
    alignItems: "center",
    backgroundColor: "#FFF8F6",
  },
  logoutText: {
    color: "#B54747",
    fontSize: 15,
    fontWeight: "bold",
  },
  footer: {
    textAlign: "center",
    color: "#B2B9B3",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 4,
    marginTop: 28,
  },
});
