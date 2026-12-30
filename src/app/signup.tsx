import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { auth, db } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

export default function SignupScreen() {
  const router = useRouter();
  const { language, isReady } = useLanguage();
  const isUrdu = language === "ur";

  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"patient" | "caregiver">("patient");
  const [loading, setLoading] = useState(false);

  if (!isReady) return null;

  async function handleSignup() {
    if (
      !fullName.trim() ||
      !age.trim() ||
      !email.trim() ||
      !username.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert(
        isUrdu ? "معلومات درکار ہیں" : "Missing Information",
        isUrdu ? "تمام خانے پُر کریں" : "Please fill in all fields",
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        isUrdu ? "خرابی" : "Error",
        isUrdu ? "پاس ورڈ ایک جیسے نہیں ہیں" : "Passwords do not match",
      );
      return;
    }

    setLoading(true);

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      await updateProfile(credential.user, {
        displayName: fullName.trim(),
      });

      try {
        await setDoc(doc(db, "users", credential.user.uid), {
          uid: credential.user.uid,
          fullName: fullName.trim(),
          age: Number(age),
          email: email.trim(),
          username: username.trim(),
          role,
          preferredLanguage: language,
          createdAt: serverTimestamp(),
        });
      } catch (profileError) {
        console.error("Firestore profile save failed:", profileError);
      }

      router.replace("/home");
    } catch (error: any) {
      console.error("Signup error:", error);

      Alert.alert(
        isUrdu ? "اکاؤنٹ نہیں بن سکا" : "Signup Failed",
        error.message || (isUrdu ? "دوبارہ کوشش کریں" : "Please try again"),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>{isUrdu ? "← واپس" : "← Back"}</Text>
      </Pressable>

      <Text style={styles.logo}>Tabeeb</Text>
      <Text style={styles.heading}>
        {isUrdu ? "اکاؤنٹ بنائیں" : "Create Account"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "پورا نام" : "Full Name"}
        value={fullName}
        onChangeText={setFullName}
      />

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "عمر" : "Age"}
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "ای میل" : "Email"}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "یوزر نیم" : "Username"}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "پاس ورڈ" : "Password"}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder={isUrdu ? "پاس ورڈ دوبارہ لکھیں" : "Confirm Password"}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      <Text style={styles.roleHeading}>
        {isUrdu ? "اکاؤنٹ کی قسم" : "Account Type"}
      </Text>

      <View style={styles.roleRow}>
        <Pressable
          style={[styles.roleButton, role === "patient" && styles.selected]}
          onPress={() => setRole("patient")}
        >
          <Text style={styles.roleText}>{isUrdu ? "مریض" : "Patient"}</Text>
        </Pressable>

        <Pressable
          style={[styles.roleButton, role === "caregiver" && styles.selected]}
          onPress={() => setRole("caregiver")}
        >
          <Text style={styles.roleText}>
            {isUrdu ? "دیکھ بھال کرنے والا" : "Caregiver"}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.button}
        onPress={handleSignup}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? isUrdu
              ? "اکاؤنٹ بنایا جا رہا ہے..."
              : "Creating Account..."
            : isUrdu
              ? "اکاؤنٹ بنائیں"
              : "Create Account"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FAF7F0",
    padding: 25,
    justifyContent: "center",
  },
  back: {
    marginBottom: 20,
  },
  backText: {
    color: "#286653",
    fontSize: 16,
  },
  logo: {
    fontSize: 35,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
    marginVertical: 25,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
  },
  roleHeading: {
    color: "#286653",
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 12,
  },
  roleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 25,
  },
  roleButton: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: "#286653",
    borderRadius: 12,
    alignItems: "center",
  },
  selected: {
    backgroundColor: "#E8F2EC",
  },
  roleText: {
    color: "#286653",
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#286653",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 17,
  },
});
