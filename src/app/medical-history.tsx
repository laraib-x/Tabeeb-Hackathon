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

type RecordCategory =
  | "Condition"
  | "Allergy"
  | "Surgery"
  | "Emergency Contact"
  | "Other";

type MedicalRecord = {
  id: string;
  category: RecordCategory;
  title: string;
  details: string;
  createdAt: string;
};

const categories: RecordCategory[] = [
  "Condition",
  "Allergy",
  "Surgery",
  "Emergency Contact",
  "Other",
];

export default function MedicalHistoryScreen() {
  const { language } = useLanguage();
  const ur = language === "ur";
  const uid = auth.currentUser?.uid;

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [category, setCategory] = useState<RecordCategory>("Condition");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");

  function categoryLabel(value: RecordCategory) {
    if (!ur) return value;

    switch (value) {
      case "Condition":
        return "طبی حالت";
      case "Allergy":
        return "الرجی";
      case "Surgery":
        return "آپریشن";
      case "Emergency Contact":
        return "ایمرجنسی رابطہ";
      case "Other":
        return "دیگر معلومات";
    }
  }

  async function loadRecords() {
    if (!uid) {
      setLoading(false);
      return;
    }

    try {
      const snapshot = await getDocs(
        collection(db, "users", uid, "medicalHistory"),
      );

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as MedicalRecord[];

      setRecords(data);
    } catch (error) {
      console.log("Medical history loading error:", error);
      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "ریکارڈ لوڈ نہیں ہو سکا۔" : "Could not load medical history.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, [uid]);

  async function saveRecord() {
    if (!title.trim()) {
      Alert.alert(
        ur ? "ضروری معلومات" : "Required",
        ur ? "عنوان درج کریں۔" : "Please enter a title.",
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
      await addDoc(collection(db, "users", uid, "medicalHistory"), {
        category,
        title: title.trim(),
        details: details.trim(),
        createdAt: new Date().toISOString(),
      });

      setTitle("");
      setDetails("");
      setCategory("Condition");
      setShowForm(false);

      await loadRecords();

      Alert.alert(
        ur ? "کامیابی" : "Success",
        ur ? "ریکارڈ محفوظ ہو گیا۔" : "Medical record saved successfully.",
      );
    } catch (error) {
      console.log("Medical history save error:", error);
      Alert.alert(
        ur ? "خرابی" : "Error",
        ur ? "ریکارڈ محفوظ نہیں ہو سکا۔" : "Could not save medical record.",
      );
    } finally {
      setSaving(false);
    }
  }

  function removeRecord(id: string) {
    if (!uid) return;

    Alert.alert(
      ur ? "ریکارڈ حذف کریں؟" : "Delete Record?",
      ur
        ? "کیا آپ یہ ریکارڈ حذف کرنا چاہتے ہیں؟"
        : "Are you sure you want to delete this record?",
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
              await deleteDoc(doc(db, "users", uid, "medicalHistory", id));

              setRecords((previous) =>
                previous.filter((item) => item.id !== id),
              );
            } catch (error) {
              Alert.alert(
                ur ? "خرابی" : "Error",
                ur ? "ریکارڈ حذف نہیں ہو سکا۔" : "Could not delete record.",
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
          {ur ? "میری طبی تاریخ" : "Medical History"}
        </Text>

        <Text style={styles.subtitle}>
          {ur
            ? "اپنی صحت سے متعلق اہم معلومات ایک جگہ محفوظ رکھیں۔"
            : "Keep important information about your health in one place."}
        </Text>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>
            {ur ? "آپ کی صحت، آپ کا ریکارڈ" : "Your Health, Your Record"}
          </Text>
          <Text style={styles.noticeText}>
            {ur
              ? "یہ معلومات اپنے ڈاکٹر کے ساتھ شیئر کرنے کے لیے محفوظ رکھیں۔ درست اور تازہ معلومات درج کریں۔"
              : "Keep this information available for your healthcare appointments. Enter accurate and up-to-date details."}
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
                ? "+ طبی ریکارڈ شامل کریں"
                : "+ Add Medical Record"}
          </Text>
        </TouchableOpacity>

        {showForm && (
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {ur ? "نیا ریکارڈ" : "New Medical Record"}
            </Text>

            <Text style={styles.label}>
              {ur ? "ریکارڈ کی قسم" : "Record Category"}
            </Text>

            <View style={styles.categoryContainer}>
              {categories.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.categoryButton,
                    category === item && styles.categoryActive,
                  ]}
                  onPress={() => setCategory(item)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      category === item && styles.categoryActiveText,
                    ]}
                  >
                    {categoryLabel(item)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder={
                ur ? "عنوان یا نام درج کریں *" : "Enter title or name *"
              }
              value={title}
              onChangeText={setTitle}
            />

            <TextInput
              style={[styles.input, styles.detailsInput]}
              placeholder={
                ur
                  ? "تفصیلات درج کریں (اختیاری)"
                  : "Enter additional details (optional)"
              }
              value={details}
              onChangeText={setDetails}
              multiline
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveRecord}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving
                  ? ur
                    ? "محفوظ ہو رہا ہے..."
                    : "Saving..."
                  : ur
                    ? "ریکارڈ محفوظ کریں"
                    : "Save Record"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionTitle}>
          {ur ? "محفوظ شدہ ریکارڈ" : "Saved Records"}
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#286653" />
        ) : records.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {ur ? "ابھی کوئی ریکارڈ نہیں" : "No records yet"}
            </Text>
            <Text style={styles.emptyText}>
              {ur
                ? "اپنی طبی معلومات محفوظ کرنے کے لیے اوپر بٹن دبائیں۔"
                : "Tap the button above to save your medical information."}
            </Text>
          </View>
        ) : (
          records.map((record) => (
            <View style={styles.card} key={record.id}>
              <Text style={styles.recordCategory}>
                {categoryLabel(record.category)}
              </Text>

              <Text style={styles.recordTitle}>{record.title}</Text>

              {record.details ? (
                <Text style={styles.recordDetails}>{record.details}</Text>
              ) : null}

              <TouchableOpacity onPress={() => removeRecord(record.id)}>
                <Text style={styles.delete}>
                  {ur ? "ریکارڈ حذف کریں" : "Delete Record"}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <Text style={styles.footerNote}>
          {ur
            ? "اہم: یہ ریکارڈ طبی تشخیص کا متبادل نہیں ہے۔ اپنی صحت کے فیصلے ڈاکٹر کے مشورے سے کریں۔"
            : "Important: This record is not a substitute for medical diagnosis or professional advice."}
        </Text>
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
    paddingBottom: 45,
  },
  back: {
    color: "#286653",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 22,
  },
  title: {
    color: "#286653",
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#8A918D",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 20,
  },
  notice: {
    backgroundColor: "#E8F2EC",
    padding: 17,
    borderRadius: 15,
    marginBottom: 20,
  },
  noticeTitle: {
    color: "#286653",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 8,
  },
  noticeText: {
    color: "#4F6258",
    fontSize: 14,
    lineHeight: 22,
  },
  addButton: {
    backgroundColor: "#286653",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 22,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  form: {
    backgroundColor: "#E8F2EC",
    padding: 17,
    borderRadius: 15,
    marginBottom: 25,
  },
  formTitle: {
    color: "#286653",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  label: {
    color: "#286653",
    fontWeight: "600",
    marginBottom: 10,
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },
  categoryButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  categoryActive: {
    backgroundColor: "#286653",
  },
  categoryText: {
    color: "#286653",
    fontSize: 13,
    fontWeight: "600",
  },
  categoryActiveText: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
  },
  detailsInput: {
    minHeight: 95,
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
    fontSize: 15,
    fontWeight: "bold",
  },
  sectionTitle: {
    color: "#286653",
    fontSize: 21,
    fontWeight: "bold",
    marginBottom: 15,
  },
  empty: {
    alignItems: "center",
    padding: 25,
  },
  emptyTitle: {
    color: "#286653",
    fontSize: 18,
    fontWeight: "bold",
  },
  emptyText: {
    color: "#8A918D",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  recordCategory: {
    color: "#8A918D",
    fontSize: 13,
    marginBottom: 6,
  },
  recordTitle: {
    color: "#286653",
    fontSize: 19,
    fontWeight: "bold",
  },
  recordDetails: {
    color: "#555555",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9,
  },
  delete: {
    color: "#B54747",
    fontWeight: "600",
    marginTop: 15,
  },
  footerNote: {
    color: "#8A918D",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 20,
    textAlign: "center",
  },
});
