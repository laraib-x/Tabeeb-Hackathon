import { router } from "expo-router";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

type Reminder = {
  id: string;
  medicineName: string;
  dosage: string;
  time: string;
  frequency: string;
  enabled: boolean;
};

export default function RemindersScreen() {
  const { language } = useLanguage();
  const ur = language === "ur";
  const uid = auth.currentUser?.uid;

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [frequency, setFrequency] = useState("Daily");

  async function loadReminders() {
    if (!uid) {
      setLoading(false);
      return;
    }

    try {
      const snapshot = await getDocs(collection(db, "users", uid, "reminders"));

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Reminder[];

      setReminders(data);
    } catch (error) {
      console.log("Load reminders error:", error);

      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "یاد دہانیاں لوڈ نہیں ہو سکیں۔" : "Could not load reminders.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReminders();
  }, [uid]);

  async function saveReminder() {
    if (!medicineName.trim() || !time.trim()) {
      Alert.alert(
        ur ? "ضروری معلومات" : "Required Information",
        ur
          ? "دوا کا نام اور وقت درج کریں۔"
          : "Please enter the medicine name and reminder time.",
      );
      return;
    }

    if (!uid) {
      Alert.alert(
        ur ? "لاگ اِن کریں" : "Login Required",
        ur ? "پہلے اپنے اکاؤنٹ میں لاگ اِن کریں۔" : "Please sign in first.",
      );
      return;
    }

    setSaving(true);

    try {
      await addDoc(collection(db, "users", uid, "reminders"), {
        medicineName: medicineName.trim(),
        dosage: dosage.trim(),
        time: time.trim(),
        frequency,
        enabled: true,
        createdAt: new Date().toISOString(),
      });

      setMedicineName("");
      setDosage("");
      setTime("");
      setFrequency("Daily");
      setShowForm(false);

      await loadReminders();

      Alert.alert(
        ur ? "کامیابی" : "Success",
        ur ? "یاد دہانی محفوظ ہو گئی۔" : "Reminder saved successfully.",
      );
    } catch (error) {
      console.log("Save reminder error:", error);

      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "یاد دہانی محفوظ نہیں ہو سکی۔" : "Could not save reminder.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleReminder(reminder: Reminder) {
    if (!uid) return;

    try {
      await updateDoc(doc(db, "users", uid, "reminders", reminder.id), {
        enabled: !reminder.enabled,
      });

      setReminders((previous) =>
        previous.map((item) =>
          item.id === reminder.id ? { ...item, enabled: !item.enabled } : item,
        ),
      );
    } catch (error) {
      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "یاد دہانی اپ ڈیٹ نہیں ہو سکی۔" : "Could not update reminder.",
      );
    }
  }

  function removeReminder(id: string) {
    if (!uid) return;

    Alert.alert(
      ur ? "یاد دہانی حذف کریں؟" : "Delete Reminder?",
      ur
        ? "کیا آپ اسے حذف کرنا چاہتے ہیں؟"
        : "Are you sure you want to delete this reminder?",
      [
        {
          text: ur ? "منسوخ" : "Cancel",
          style: "cancel",
        },
        {
          text: ur ? "حذف کریں" : "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "users", uid, "reminders", id));

              setReminders((previous) =>
                previous.filter((item) => item.id !== id),
              );
            } catch (error) {
              Alert.alert(
                ur ? "خرابی" : "Error",
                ur
                  ? "یاد دہانی حذف نہیں ہو سکی۔"
                  : "Could not delete reminder.",
              );
            }
          },
        },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>{ur ? "← واپس" : "← Back"}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          {ur ? "دواؤں کی یاد دہانیاں" : "Medicine Reminders"}
        </Text>

        <Text style={styles.subtitle}>
          {ur
            ? "اپنی دواؤں کے مقررہ اوقات کا ریکارڈ رکھیں"
            : "Keep track of your medicine schedule"}
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{ur ? "یاد رکھیں" : "Remember"}</Text>
          <Text style={styles.infoText}>
            {ur
              ? "یہ فی الحال آپ کا شیڈول محفوظ کرتا ہے۔ فون پر نوٹیفکیشن بھیجنے کی سہولت بعد میں شامل کی جائے گی۔"
              : "This currently saves your schedule. Actual phone notifications will be added later."}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(!showForm)}
        >
          <Text style={styles.addButtonText}>
            {showForm
              ? ur
                ? "فارم بند کریں"
                : "Close Form"
              : ur
                ? "+ یاد دہانی شامل کریں"
                : "+ Add Reminder"}
          </Text>
        </TouchableOpacity>

        {showForm && (
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {ur ? "نئی یاد دہانی" : "New Reminder"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder={ur ? "دوا کا نام *" : "Medicine Name *"}
              value={medicineName}
              onChangeText={setMedicineName}
            />

            <TextInput
              style={styles.input}
              placeholder={
                ur ? "خوراک (ڈاکٹر کی ہدایت کے مطابق)" : "Dose (as prescribed)"
              }
              value={dosage}
              onChangeText={setDosage}
            />

            <TextInput
              style={styles.input}
              placeholder={
                ur ? "وقت (مثلاً 08:00 AM) *" : "Time (e.g. 08:00 AM) *"
              }
              value={time}
              onChangeText={setTime}
            />

            <Text style={styles.label}>{ur ? "شیڈول" : "Schedule"}</Text>

            <View style={styles.frequencyOptions}>
              {["Daily", "Weekly", "As prescribed"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.frequencyButton,
                    frequency === option && styles.frequencyActive,
                  ]}
                  onPress={() => setFrequency(option)}
                >
                  <Text
                    style={[
                      styles.frequencyText,
                      frequency === option && styles.frequencyActiveText,
                    ]}
                  >
                    {ur
                      ? option === "Daily"
                        ? "روزانہ"
                        : option === "Weekly"
                          ? "ہفتہ وار"
                          : "ڈاکٹر کی ہدایت"
                      : option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveReminder}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving
                  ? ur
                    ? "محفوظ ہو رہا ہے..."
                    : "Saving..."
                  : ur
                    ? "یاد دہانی محفوظ کریں"
                    : "Save Reminder"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionTitle}>
          {ur ? "آپ کا شیڈول" : "Your Schedule"}
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#286653" />
        ) : reminders.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {ur ? "کوئی یاد دہانی نہیں" : "No reminders yet"}
            </Text>
            <Text style={styles.emptyText}>
              {ur
                ? "اپنی پہلی یاد دہانی شامل کرنے کے لیے اوپر بٹن دبائیں۔"
                : "Tap the button above to add your first reminder."}
            </Text>
          </View>
        ) : (
          reminders.map((reminder) => (
            <View key={reminder.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.medicineInfo}>
                  <Text style={styles.medicineName}>
                    {reminder.medicineName}
                  </Text>

                  {reminder.dosage ? (
                    <Text style={styles.detail}>
                      {ur ? "خوراک: " : "Dose: "}
                      {reminder.dosage}
                    </Text>
                  ) : null}

                  <Text style={styles.time}>{reminder.time}</Text>

                  <Text style={styles.frequency}>
                    {ur
                      ? reminder.frequency === "Daily"
                        ? "روزانہ"
                        : reminder.frequency === "Weekly"
                          ? "ہفتہ وار"
                          : "ڈاکٹر کی ہدایت"
                      : reminder.frequency}
                  </Text>
                </View>

                <Switch
                  value={reminder.enabled}
                  onValueChange={() => toggleReminder(reminder)}
                  trackColor={{ false: "#D0D0D0", true: "#9CCBB4" }}
                  thumbColor={reminder.enabled ? "#286653" : "#888888"}
                />
              </View>

              <Text style={styles.status}>
                {reminder.enabled
                  ? ur
                    ? "فعال"
                    : "Enabled"
                  : ur
                    ? "غیر فعال"
                    : "Disabled"}
              </Text>

              <TouchableOpacity onPress={() => removeReminder(reminder.id)}>
                <Text style={styles.delete}>
                  {ur ? "یاد دہانی حذف کریں" : "Delete Reminder"}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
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
    marginBottom: 22,
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#286653",
  },
  subtitle: {
    fontSize: 14,
    color: "#8A918D",
    marginTop: 8,
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: "#E8F2EC",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 7,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#4F6258",
  },
  addButton: {
    backgroundColor: "#286653",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  form: {
    backgroundColor: "#E8F2EC",
    padding: 16,
    borderRadius: 15,
    marginBottom: 25,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#286653",
    marginBottom: 10,
  },
  frequencyOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },
  frequencyButton: {
    backgroundColor: "#FFFFFF",
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D4E3D9",
  },
  frequencyActive: {
    backgroundColor: "#286653",
  },
  frequencyText: {
    color: "#286653",
    fontSize: 13,
    fontWeight: "600",
  },
  frequencyActiveText: {
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#286653",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 15,
  },
  empty: {
    padding: 25,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#286653",
  },
  emptyText: {
    textAlign: "center",
    color: "#8A918D",
    marginTop: 10,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#286653",
  },
  detail: {
    fontSize: 14,
    color: "#666666",
    marginTop: 5,
  },
  time: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
    marginTop: 10,
  },
  frequency: {
    color: "#8A918D",
    marginTop: 5,
  },
  status: {
    color: "#286653",
    marginTop: 12,
    fontWeight: "600",
  },
  delete: {
    color: "#B54747",
    fontWeight: "600",
    marginTop: 15,
  },
});
