import { useRouter } from "expo-router";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import BackButton from "../components/BackButton";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageScreen() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const isUrdu = language === "ur";

  return (
    <SafeAreaView style={styles.container}>
      <BackButton isUrdu={isUrdu} />

      <View style={styles.content}>
        <Text style={styles.logo}>Tabeeb</Text>

        <Text style={styles.title}>
          {isUrdu ? "اپنی زبان منتخب کریں" : "Choose Your Language"}
        </Text>

        <Text style={styles.description}>
          {isUrdu
            ? "وہ زبان منتخب کریں جس میں آپ آسانی محسوس کرتے ہیں۔"
            : "Select the language you feel most comfortable with."}
        </Text>

        <Pressable
          style={[
            styles.languageCard,
            language === "en" && styles.selectedCard,
          ]}
          onPress={() => setLanguage("en")}
        >
          <View>
            <Text style={styles.languageName}>English</Text>
            <Text style={styles.languageSub}>Continue in English</Text>
          </View>
          <Text style={styles.radio}>{language === "en" ? "●" : "○"}</Text>
        </Pressable>

        <Pressable
          style={[
            styles.languageCard,
            language === "ur" && styles.selectedCard,
          ]}
          onPress={() => setLanguage("ur")}
        >
          <View>
            <Text style={styles.urduName}>اردو</Text>
            <Text style={styles.languageSub}>اردو میں جاری رکھیں</Text>
          </View>
          <Text style={styles.radio}>{language === "ur" ? "●" : "○"}</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => router.push("/auth")}>
          <Text style={styles.buttonText}>
            {isUrdu ? "جاری رکھیں" : "Continue"}
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          {isUrdu
            ? "آپ بعد میں بھی زبان تبدیل کر سکتے ہیں۔"
            : "You can change your language later."}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  logo: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#8A918D",
    textAlign: "center",
    marginTop: 15,
    marginBottom: 35,
  },
  languageCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 15,
    padding: 22,
    marginBottom: 16,
  },
  selectedCard: {
    borderColor: "#286653",
    borderWidth: 2,
    backgroundColor: "#E8F2EC",
  },
  languageName: {
    fontSize: 19,
    fontWeight: "600",
    color: "#286653",
  },
  urduName: {
    fontSize: 22,
    color: "#286653",
  },
  languageSub: {
    fontSize: 13,
    color: "#8A918D",
    marginTop: 6,
  },
  radio: {
    fontSize: 25,
    color: "#286653",
  },
  button: {
    backgroundColor: "#286653",
    paddingVertical: 17,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 25,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  footer: {
    textAlign: "center",
    color: "#8A918D",
    fontSize: 13,
    marginTop: 22,
  },
});
