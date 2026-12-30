import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { auth } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

export default function SigninScreen() {
  const router = useRouter();
  const { language, isReady } = useLanguage();
  const isUrdu = language === "ur";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isReady) return null;

  async function handleSignin() {
    if (!email.trim() || !password) {
      Alert.alert(
        isUrdu ? "معلومات درکار ہیں" : "Missing Information",
        isUrdu ? "ای میل اور پاس ورڈ درج کریں" : "Enter email and password",
      );
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);

      router.replace("/home");
    } catch (error: any) {
      console.error("Signin error:", error);

      Alert.alert(
        isUrdu ? "لاگ ان نہیں ہو سکا" : "Sign In Failed",
        error.message || (isUrdu ? "دوبارہ کوشش کریں" : "Please try again"),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>{isUrdu ? "← واپس" : "← Back"}</Text>
      </Pressable>

      <Text style={styles.logo}>Tabeeb</Text>

      <Text style={styles.heading}>{isUrdu ? "لاگ ان کریں" : "Sign In"}</Text>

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
        placeholder={isUrdu ? "پاس ورڈ" : "Password"}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={styles.button}
        onPress={handleSignin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? isUrdu
              ? "لاگ ان ہو رہا ہے..."
              : "Signing In..."
            : isUrdu
              ? "لاگ ان"
              : "Sign In"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
    justifyContent: "center",
    padding: 25,
  },
  back: {
    position: "absolute",
    top: 55,
    left: 25,
  },
  backText: {
    color: "#286653",
    fontSize: 16,
  },
  logo: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
    marginVertical: 35,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 12,
    padding: 15,
    marginBottom: 18,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#286653",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});
