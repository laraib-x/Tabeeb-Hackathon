import { router } from "expo-router";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
} from "firebase/firestore";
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

type Medicine = {
  id: string;
  name: string;
  strength: string;
  dosage: string;
  frequency: string;
  notes: string;
  status: "current" | "history";
};

export default function MedicinesScreen() {
  const { language } = useLanguage();
  const ur = language === "ur";

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"current" | "history">("current");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [strength, setStrength] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [notes, setNotes] = useState("");

  const uid = auth.currentUser?.uid;

  async function loadMedicines() {
    if (!uid) {
      setLoading(false);
      return;
    }

    try {
      const ref = collection(db, "users", uid, "medicines");
      const snapshot = await getDocs(ref);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Medicine[];

      setMedicines(data);
    } catch (error) {
      console.log("Load medicines error:", error);
      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "دوائیں لوڈ نہیں ہو سکیں۔" : "Could not load medicines.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMedicines();
  }, [uid]);

  async function saveMedicine() {
    if (!name.trim()) {
      Alert.alert(
        ur ? "ضروری معلومات" : "Required",
        ur ? "دوا کا نام درج کریں۔" : "Please enter the medicine name.",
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
      const medicineData = {
        name: name.trim(),
        strength: strength.trim(),
        dosage: dosage.trim(),
        frequency: frequency.trim(),
        notes: notes.trim(),
        status: tab,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "users", uid, "medicines"), medicineData);

      setName("");
      setStrength("");
      setDosage("");
      setFrequency("");
      setNotes("");
      setShowForm(false);

      await loadMedicines();

      Alert.alert(
        ur ? "کامیابی" : "Success",
        ur ? "دوا محفوظ ہو گئی۔" : "Medicine saved successfully.",
      );
    } catch (error) {
      console.log("Save medicine error:", error);
      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "دوا محفوظ نہیں ہو سکی۔" : "Could not save medicine.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeMedicine(id: string) {
    if (!uid) return;

    Alert.alert(
      ur ? "دوا حذف کریں؟" : "Delete Medicine?",
      ur
        ? "کیا آپ اس دوا کو حذف کرنا چاہتے ہیں؟"
        : "Are you sure you want to delete this medicine?",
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
              await deleteDoc(doc(db, "users", uid, "medicines", id));
              await loadMedicines();
            } catch (error) {
              Alert.alert(
                ur ? "خرابی" : "Error",
                ur ? "دوا حذف نہیں ہو سکی۔" : "Could not delete medicine.",
              );
            }
          },
        },
      ],
    );
  }

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesTab = medicine.status === tab;
    const matchesSearch =
      medicine.name.toLowerCase().includes(search.toLowerCase()) ||
      medicine.strength.toLowerCase().includes(search.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>{ur ? "← واپس" : "← Back"}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{ur ? "میری دوائیں" : "My Medicines"}</Text>

        <Text style={styles.subtitle}>
          {ur
            ? "اپنی دواؤں اور ان کی معلومات کا ریکارڈ رکھیں"
            : "Keep track of your medicines and their details"}
        </Text>

        <TextInput
          style={styles.search}
          placeholder={ur ? "دوا تلاش کریں..." : "Search medicines..."}
          placeholderTextColor="#8A918D"
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === "current" && styles.activeTab]}
            onPress={() => setTab("current")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "current" && styles.activeTabText,
              ]}
            >
              {ur ? "موجودہ دوائیں" : "Current"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, tab === "history" && styles.activeTab]}
            onPress={() => setTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "history" && styles.activeTabText,
              ]}
            >
              {ur ? "پرانا ریکارڈ" : "History"}
            </Text>
          </TouchableOpacity>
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
                ? "+ دوا شامل کریں"
                : "+ Add Medicine"}
          </Text>
        </TouchableOpacity>

        {showForm && (
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {ur ? "دوا کی تفصیلات" : "Medicine Details"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder={ur ? "دوا کا نام *" : "Medicine Name *"}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={styles.input}
              placeholder={
                ur ? "طاقت (مثلاً 500 mg)" : "Strength (e.g. 500 mg)"
              }
              value={strength}
              onChangeText={setStrength}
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
                ur
                  ? "وقت / معمول (مثلاً ڈاکٹر کی ہدایت)"
                  : "Schedule / Frequency"
              }
              value={frequency}
              onChangeText={setFrequency}
            />

            <TextInput
              style={[styles.input, styles.notesInput]}
              placeholder={ur ? "اضافی معلومات" : "Additional Notes"}
              value={notes}
              onChangeText={setNotes}
              multiline
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveMedicine}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving
                  ? ur
                    ? "محفوظ ہو رہا ہے..."
                    : "Saving..."
                  : ur
                    ? "دوا محفوظ کریں"
                    : "Save Medicine"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#286653" />
        ) : filteredMedicines.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {ur ? "کوئی دوا موجود نہیں" : "No medicines found"}
            </Text>
            <Text style={styles.emptyText}>
              {ur
                ? "نئی دوا شامل کرنے کے لیے اوپر بٹن دبائیں۔"
                : "Tap the button above to add a medicine."}
            </Text>
          </View>
        ) : (
          filteredMedicines.map((medicine) => (
            <View key={medicine.id} style={styles.card}>
              <Text style={styles.medicineName}>{medicine.name}</Text>

              {medicine.strength ? (
                <Text style={styles.detail}>{medicine.strength}</Text>
              ) : null}

              {medicine.dosage ? (
                <Text style={styles.detail}>
                  {ur ? "خوراک: " : "Dose: "}
                  {medicine.dosage}
                </Text>
              ) : null}

              {medicine.frequency ? (
                <Text style={styles.detail}>
                  {ur ? "معمول: " : "Schedule: "}
                  {medicine.frequency}
                </Text>
              ) : null}

              {medicine.notes ? (
                <Text style={styles.notes}>{medicine.notes}</Text>
              ) : null}

              <TouchableOpacity onPress={() => removeMedicine(medicine.id)}>
                <Text style={styles.delete}>
                  {ur ? "دوا حذف کریں" : "Delete Medicine"}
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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#286653",
  },
  subtitle: {
    fontSize: 14,
    color: "#8A918D",
    marginTop: 8,
    marginBottom: 20,
  },
  search: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#E8F2EC",
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: "#286653",
  },
  tabText: {
    color: "#286653",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#FFFFFF",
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
    fontWeight: "bold",
    fontSize: 16,
  },
  form: {
    backgroundColor: "#E8F2EC",
    padding: 16,
    borderRadius: 16,
    marginBottom: 22,
  },
  formTitle: {
    color: "#286653",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#286653",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  empty: {
    alignItems: "center",
    padding: 30,
  },
  emptyTitle: {
    fontSize: 18,
    color: "#286653",
    fontWeight: "bold",
  },
  emptyText: {
    color: "#8A918D",
    textAlign: "center",
    marginTop: 10,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  medicineName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 8,
  },
  detail: {
    fontSize: 15,
    color: "#555555",
    marginTop: 5,
  },
  notes: {
    color: "#8A918D",
    marginTop: 10,
  },
  delete: {
    color: "#B54747",
    fontWeight: "600",
    marginTop: 15,
  },
});
