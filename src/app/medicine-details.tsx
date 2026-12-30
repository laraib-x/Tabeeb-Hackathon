import { router } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useLanguage } from "../context/LanguageContext";

export default function MedicineDetailsScreen() {
  const { language } = useLanguage();
  const ur = language === "ur";

  const sections = [
    {
      title: ur ? "دوا کا استعمال" : "Medicine Usage",
      description: ur
        ? "دوا کا استعمال ڈاکٹر کی ہدایات کے مطابق کریں۔"
        : "Use this medicine according to your doctor’s instructions.",
      icon: "01",
    },
    {
      title: ur ? "خوراک اور وقت" : "Dosage & Schedule",
      description: ur
        ? "صحیح خوراک اور وقت کی تصدیق اپنے ڈاکٹر یا فارماسسٹ سے کریں۔"
        : "Confirm the correct dose and schedule with your doctor or pharmacist.",
      icon: "02",
    },
    {
      title: ur ? "ممکنہ مضر اثرات" : "Possible Side Effects",
      description: ur
        ? "ہر دوا کے مضر اثرات مختلف ہو سکتے ہیں۔ دوا کے پیکٹ یا فارماسسٹ سے معلومات حاصل کریں۔"
        : "Side effects vary by medicine. Check the medicine leaflet or ask your pharmacist.",
      icon: "03",
    },
    {
      title: ur ? "احتیاطی تدابیر" : "Safety Precautions",
      description: ur
        ? "اپنی الرجی، دوسری دواؤں اور صحت کی حالت کے بارے میں ڈاکٹر کو بتائیں۔"
        : "Tell your doctor about allergies, other medicines, and existing health conditions.",
      icon: "04",
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>{ur ? "← واپس" : "← Back"}</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.medicineIcon}>
            <Text style={styles.iconText}>Rx</Text>
          </View>

          <Text style={styles.title}>
            {ur ? "دوا کی معلومات" : "Medicine Details"}
          </Text>

          <Text style={styles.subtitle}>
            {ur
              ? "دواؤں کے بارے میں اہم معلومات اور احتیاط"
              : "Important medicine information and safety"}
          </Text>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>
            {ur ? "اہم نوٹ" : "Important Note"}
          </Text>

          <Text style={styles.noticeText}>
            {ur
              ? "یہ عمومی معلومات ہیں۔ کسی بھی دوا کی خوراک تبدیل کرنے یا دوا بند کرنے سے پہلے ڈاکٹر سے مشورہ کریں۔"
              : "This page provides general information. Consult your doctor before changing a dose or stopping a medicine."}
          </Text>
        </View>

        {sections.map((section) => (
          <View style={styles.card} key={section.icon}>
            <View style={styles.cardHeader}>
              <View style={styles.numberBox}>
                <Text style={styles.number}>{section.icon}</Text>
              </View>

              <Text style={styles.cardTitle}>{section.title}</Text>
            </View>

            <Text style={styles.cardDescription}>{section.description}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/reminders")}
        >
          <Text style={styles.buttonText}>
            {ur
              ? "دوا کی یاد دہانیوں پر جائیں →"
              : "Go to Medicine Reminders →"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/medicines")}
        >
          <Text style={styles.secondaryText}>
            {ur ? "← میری دواؤں پر واپس" : "← Back to My Medicines"}
          </Text>
        </TouchableOpacity>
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
    padding: 20,
    paddingBottom: 40,
  },
  back: {
    color: "#286653",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 25,
  },
  header: {
    alignItems: "center",
    marginBottom: 25,
  },
  medicineIcon: {
    width: 75,
    height: 75,
    borderRadius: 22,
    backgroundColor: "#286653",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  iconText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "bold",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#286653",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#8A918D",
    textAlign: "center",
    marginTop: 8,
  },
  notice: {
    backgroundColor: "#E8F2EC",
    padding: 18,
    borderRadius: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#286653",
  },
  noticeTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#4F6258",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  numberBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E8F2EC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  number: {
    fontWeight: "bold",
    color: "#286653",
  },
  cardTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "bold",
    color: "#286653",
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 23,
    color: "#666666",
  },
  button: {
    backgroundColor: "#286653",
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  secondaryButton: {
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  secondaryText: {
    color: "#286653",
    fontSize: 15,
    fontWeight: "600",
  },
});
