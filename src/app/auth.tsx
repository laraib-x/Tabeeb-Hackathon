import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import BackButton from "../components/BackButton";
import { useLanguage } from "../context/LanguageContext";

export default function AuthScreen() {
  const router = useRouter();
  const { language } = useLanguage();

  const isUrdu = language === "ur";

  return (
    <View style={styles.container}>
      <BackButton isUrdu={isUrdu} />

      <Text style={styles.logo}>Tabeeb</Text>

      <Text style={styles.title}>{isUrdu ? "خوش آمدید" : "Welcome"}</Text>

      <Text style={styles.subtitle}>
        {isUrdu
          ? "شروع کرنے کے لیے اپنا اکاؤنٹ منتخب کریں۔"
          : "Choose an option to continue."}
      </Text>

      <Pressable style={styles.button} onPress={() => router.push("/signup")}>
        <Text style={styles.buttonText}>
          {isUrdu ? "نیا اکاؤنٹ بنائیں" : "Create Account"}
        </Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.push("/signin")}
      >
        <Text style={styles.secondaryText}>
          {isUrdu ? "سائن اِن کریں" : "Sign In"}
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
    paddingHorizontal: 26,
  },
  logo: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
    marginBottom: 45,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#8A918D",
    textAlign: "center",
    marginTop: 12,
    marginBottom: 35,
  },
  button: {
    backgroundColor: "#286653",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: "#286653",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 15,
  },
  secondaryText: {
    color: "#286653",
    fontSize: 17,
    fontWeight: "600",
  },
});
