import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query
} from "firebase/firestore";

import { auth, db } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

type Prescription = {
  id: string;
  title: string;
  doctor: string;
  date: string;
  medicines: string;
  notes: string;
  imageUri: string;
  status: "current" | "history";
};

export default function PrescriptionsScreen() {
  const router = useRouter();
  const { language, isReady } = useLanguage();
  const isUrdu = language === "ur";

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"current" | "history">("current");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [medicines, setMedicines] = useState("");
  const [notes, setNotes] = useState("");
  const [imageUri, setImageUri] = useState("");

  const uid = auth.currentUser?.uid;

  const t = {
    heading: isUrdu ? "میرے نسخے" : "My Prescriptions",
    current: isUrdu ? "موجودہ نسخے" : "Current",
    history: isUrdu ? "پرانے نسخے" : "History",
    search: isUrdu ? "نسخہ تلاش کریں..." : "Search prescriptions...",
    add: isUrdu ? "نسخہ شامل کریں" : "Add Prescription",
    scan: isUrdu ? "تصویر منتخب کریں" : "Upload / Scan Prescription",
    manual: isUrdu ? "تفصیلات دستی طور پر درج کریں" : "Enter Details Manually",
    title: isUrdu ? "نسخے کا نام" : "Prescription Title",
    doctor: isUrdu ? "ڈاکٹر کا نام" : "Doctor Name",
    date: isUrdu ? "تاریخ (YYYY-MM-DD)" : "Date (YYYY-MM-DD)",
    medicines: isUrdu ? "ادویات کے نام اور خوراک" : "Medicines and Dosage",
    notes: isUrdu ? "اضافی معلومات" : "Additional Notes",
    save: isUrdu ? "محفوظ کریں" : "Save Prescription",
    cancel: isUrdu ? "منسوخ کریں" : "Cancel",
    empty: isUrdu ? "ابھی کوئی نسخہ محفوظ نہیں" : "No prescriptions saved yet",
    saved: isUrdu ? "نسخہ محفوظ ہو گیا" : "Prescription saved",
    error: isUrdu ? "نسخہ محفوظ نہیں ہو سکا" : "Could not save prescription",
    required: isUrdu
      ? "نسخے کا نام اور ادویات درج کریں"
      : "Enter a title and medicines",
    delete: isUrdu ? "نسخہ حذف کریں؟" : "Delete this prescription?",
    confirm: isUrdu ? "حذف کریں" : "Delete",
    back: isUrdu ? "واپس" : "Back",
    noUser: isUrdu ? "براہ کرم پہلے لاگ ان کریں" : "Please sign in first",
  };

  async function loadPrescriptions() {
    if (!uid) return;

    setLoading(true);

    try {
      const q = query(collection(db, "users", uid, "prescriptions"));

      const snapshot = await getDocs(q);

      const records = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Prescription[];

      records.sort((a, b) => b.date.localeCompare(a.date));

      setPrescriptions(records);
    } catch (error) {
      console.error("Load prescriptions error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isReady) loadPrescriptions();
  }, [isReady, uid]);

  async function chooseImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function savePrescription() {
    if (!uid) {
      Alert.alert(t.noUser);
      return;
    }

    if (!title.trim() || !medicines.trim()) {
      Alert.alert(t.required);
      return;
    }

    setSaving(true);

    try {
      const prescriptionCollection = collection(
        db,
        "users",
        uid,
        "prescriptions",
      );

      await addDoc(prescriptionCollection, {
        title: title.trim(),
        doctor: doctor.trim(),
        date,
        medicines: medicines.trim(),
        notes: notes.trim(),
        imageUri,
        status: tab,
        createdAt: new Date().toISOString(),
      });

      setTitle("");
      setDoctor("");
      setDate(new Date().toISOString().slice(0, 10));
      setMedicines("");
      setNotes("");
      setImageUri("");
      setShowForm(false);

      await loadPrescriptions();

      Alert.alert(t.saved);
    } catch (error) {
      console.error("Save prescription error:", error);
      Alert.alert(t.error);
    } finally {
      setSaving(false);
    }
  }

  async function removePrescription(id: string) {
    if (!uid) return;

    try {
      await deleteDoc(doc(db, "users", uid, "prescriptions", id));

      await loadPrescriptions();
    } catch (error) {
      console.error("Delete prescription error:", error);
    }
  }

  const filtered = prescriptions.filter((item) => {
    const matchesTab = item.status === tab;

    const text = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(text) ||
      item.doctor.toLowerCase().includes(text) ||
      item.medicines.toLowerCase().includes(text) ||
      item.notes.toLowerCase().includes(text);

    return matchesTab && matchesSearch;
  });

  if (!isReady) return null;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, isUrdu && styles.reverse]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹ {t.back}</Text>
        </Pressable>

        <Text style={styles.heading}>{t.heading}</Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={[styles.searchInput, isUrdu && styles.urdu]}
          placeholder={t.search}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, tab === "current" && styles.activeTab]}
          onPress={() => setTab("current")}
        >
          <Text
            style={[styles.tabText, tab === "current" && styles.activeTabText]}
          >
            {t.current}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tab, tab === "history" && styles.activeTab]}
          onPress={() => setTab("history")}
        >
          <Text
            style={[styles.tabText, tab === "history" && styles.activeTabText]}
          >
            {t.history}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.addButton}
        onPress={() => setShowForm(!showForm)}
      >
        <Text style={styles.addButtonText}>+ {t.add}</Text>
      </Pressable>

      {showForm && (
        <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.formHeading}>{t.manual}</Text>

          <Pressable style={styles.uploadButton} onPress={chooseImage}>
            <Text style={styles.uploadText}>📄 {t.scan}</Text>
          </Pressable>

          {imageUri !== "" && (
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
          )}

          <TextInput
            style={styles.input}
            placeholder={t.title}
            value={title}
            onChangeText={setTitle}
          />

          <TextInput
            style={styles.input}
            placeholder={t.doctor}
            value={doctor}
            onChangeText={setDoctor}
          />

          <TextInput
            style={styles.input}
            placeholder={t.date}
            value={date}
            onChangeText={setDate}
          />

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder={t.medicines}
            value={medicines}
            onChangeText={setMedicines}
            multiline
          />

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder={t.notes}
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <Pressable
            style={styles.saveButton}
            onPress={savePrescription}
            disabled={saving}
          >
            <Text style={styles.saveText}>{saving ? "..." : t.save}</Text>
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            onPress={() => setShowForm(false)}
          >
            <Text style={styles.cancelText}>{t.cancel}</Text>
          </Pressable>
        </ScrollView>
      )}

      {!showForm && (
        <ScrollView contentContainerStyle={styles.list}>
          {loading && <ActivityIndicator color="#286653" />}

          {!loading && filtered.length === 0 && (
            <Text style={styles.empty}>{t.empty}</Text>
          )}

          {filtered.map((item) => (
            <View key={item.id} style={styles.prescriptionCard}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.title}</Text>

                <Pressable onPress={() => removePrescription(item.id)}>
                  <Text style={styles.deleteText}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.cardMeta}>
                {item.doctor} • {item.date}
              </Text>

              <Text style={styles.cardLabel}>{t.medicines}</Text>
              <Text style={styles.cardBody}>{item.medicines}</Text>

              {item.notes !== "" && (
                <>
                  <Text style={styles.cardLabel}>{t.notes}</Text>
                  <Text style={styles.cardBody}>{item.notes}</Text>
                </>
              )}

              {item.imageUri !== "" && (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.savedImage}
                />
              )}

              <Pressable
                onPress={() =>
                  Alert.alert(t.delete, "", [
                    { text: t.cancel, style: "cancel" },
                    {
                      text: t.confirm,
                      style: "destructive",
                      onPress: () => removePrescription(item.id),
                    },
                  ])
                }
              >
                <Text style={styles.deleteLink}>{t.confirm}</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF7F0",
    padding: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 15,
  },
  reverse: {
    flexDirection: "row-reverse",
  },
  backButton: {
    backgroundColor: "#E8F2EC",
    padding: 10,
    borderRadius: 12,
  },
  backText: {
    color: "#286653",
    fontWeight: "600",
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#286653",
  },
  searchBox: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 14,
    alignItems: "center",
    paddingHorizontal: 14,
  },
  searchIcon: {
    fontSize: 25,
    color: "#286653",
  },
  searchInput: {
    flex: 1,
    padding: 14,
    fontSize: 15,
  },
  urdu: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#E8F2EC",
    borderRadius: 14,
    padding: 4,
    marginTop: 20,
  },
  tab: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    borderRadius: 12,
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
    padding: 15,
    alignItems: "center",
    borderRadius: 14,
    marginTop: 16,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  form: {
    marginTop: 15,
  },
  formHeading: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 15,
  },
  uploadButton: {
    backgroundColor: "#E8F2EC",
    padding: 15,
    borderRadius: 14,
    marginBottom: 15,
    alignItems: "center",
  },
  uploadText: {
    color: "#286653",
    fontWeight: "600",
  },
  previewImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#286653",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cancelButton: {
    padding: 14,
    alignItems: "center",
  },
  cancelText: {
    color: "#286653",
  },
  list: {
    paddingTop: 20,
    paddingBottom: 50,
  },
  empty: {
    textAlign: "center",
    color: "#8A918D",
    marginTop: 35,
  },
  prescriptionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#286653",
  },
  cardMeta: {
    color: "#8A918D",
    marginTop: 7,
    marginBottom: 15,
  },
  cardLabel: {
    fontWeight: "bold",
    color: "#286653",
    marginTop: 10,
  },
  cardBody: {
    color: "#344640",
    marginTop: 5,
    lineHeight: 21,
  },
  savedImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginTop: 15,
  },
  deleteText: {
    color: "#B85C50",
    fontSize: 20,
  },
  deleteLink: {
    color: "#B85C50",
    marginTop: 15,
    fontWeight: "600",
  },
});
