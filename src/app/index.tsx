import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLanguage } from "../context/LanguageContext";

export default function WelcomeScreen() {
  const router = useRouter();
  const { language, isReady } = useLanguage();

  if (!isReady) return null;

  const isUrdu = language === "ur";

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>Tabeeb</Text>

      <Text style={styles.heading}>
        {isUrdu ? "خوش آمدید" : "Welcome to Tabeeb"}
      </Text>

      <Text style={styles.subtitle}>
        {isUrdu
          ? "آپ کی ادویات کو منظم رکھنے میں مدد"
          : "Your companion for managing medicines"}
      </Text>

      <Pressable style={styles.button} onPress={() => router.push("/language")}>
        <Text style={styles.buttonText}>
          {isUrdu ? "شروع کریں" : "Get Started"}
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
    alignItems: "center",
    padding: 25,
  },
  logo: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 35,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 17,
    color: "#8A918D",
    textAlign: "center",
    marginBottom: 45,
  },
  button: {
    backgroundColor: "#286653",
    paddingVertical: 16,
    paddingHorizontal: 55,
    borderRadius: 14,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
