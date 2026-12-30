import { router } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebase";
import { useLanguage } from "../context/LanguageContext";

type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  type: "prescription" | "medicine" | "tip";
};

const tips = [
  {
    id: "tip1",
    title: "Take medicines on time",
    ur: "دوائیں وقت پر لیں",
    description: "Follow the schedule prescribed by your doctor.",
    urDescription: "اپنے ڈاکٹر کے بتائے ہوئے وقت کے مطابق دوائیں لیں۔",
  },
  {
    id: "tip2",
    title: "Keep medicines organized",
    ur: "دواؤں کو ترتیب سے رکھیں",
    description: "Store medicines in their original packaging.",
    urDescription: "دواؤں کو ان کی اصل پیکنگ میں محفوظ رکھیں۔",
  },
  {
    id: "tip3",
    title: "Check expiry dates",
    ur: "ایکسپائری تاریخ چیک کریں",
    description: "Always check the expiry date before using medicine.",
    urDescription: "دوائی استعمال کرنے سے پہلے اس کی ایکسپائری تاریخ دیکھیں۔",
  },
  {
    id: "tip4",
    title: "Drink enough water",
    ur: "مناسب مقدار میں پانی پئیں",
    description: "Stay hydrated throughout the day.",
    urDescription: "دن بھر مناسب مقدار میں پانی پیتے رہیں۔",
  },
  {
    id: "tip5",
    title: "Ask before changing medicine",
    ur: "دوائی تبدیل کرنے سے پہلے پوچھیں",
    description:
      "Consult your doctor or pharmacist before changing a medicine.",
    urDescription: "دوائی تبدیل کرنے سے پہلے ڈاکٹر یا فارماسسٹ سے مشورہ کریں۔",
  },
];

export default function SearchScreen() {
  const { language } = useLanguage();
  const isUrdu = language === "ur";

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const labels = {
    title: isUrdu ? "تلاش کریں" : "Search",
    placeholder: isUrdu
      ? "دوائیں، نسخے یا صحت کے مشورے تلاش کریں"
      : "Search medicines, prescriptions or health tips",
    all: isUrdu ? "سب" : "All",
    prescriptions: isUrdu ? "نسخے" : "Prescriptions",
    medicines: isUrdu ? "دوائیں" : "Medicines",
    tips: isUrdu ? "صحت کے مشورے" : "Health Tips",
    prescription: isUrdu ? "نسخہ" : "Prescription",
    medicine: isUrdu ? "دوائی" : "Medicine",
    tip: isUrdu ? "صحت کا مشورہ" : "Health Tip",
    noResults: isUrdu ? "کوئی نتیجہ نہیں ملا" : "No results found",
    start: isUrdu ? "تلاش کے لیے کچھ لکھیں" : "Start typing to search",
    loading: isUrdu ? "تلاش کیا جا رہا ہے..." : "Loading your records...",
    back: isUrdu ? "واپس" : "Back",
    error: isUrdu
      ? "ریکارڈ لوڈ نہیں ہو سکے۔ دوبارہ کوشش کریں۔"
      : "Could not load records. Please try again.",
  };

  useEffect(() => {
    let unsubscribe = () => {};

    unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        setError("");

        const [prescriptionSnapshot, medicineSnapshot] = await Promise.all([
          getDocs(collection(db, "users", user.uid, "prescriptions")),
          getDocs(collection(db, "users", user.uid, "medicines")),
        ]);

        const prescriptions: SearchItem[] = prescriptionSnapshot.docs.map(
          (doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              title: data.name || data.title || "Prescription",
              subtitle: data.doctorName || data.doctor || data.date || "",
              type: "prescription",
            };
          },
        );

        const medicines: SearchItem[] = medicineSnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.name || "Medicine",
            subtitle: [data.strength, data.dosage, data.frequency]
              .filter(Boolean)
              .join(" • "),
            type: "medicine",
          };
        });

        const healthTips: SearchItem[] = tips.map((tip) => ({
          id: tip.id,
          title: isUrdu ? tip.ur : tip.title,
          subtitle: isUrdu ? tip.urDescription : tip.description,
          type: "tip",
        }));

        setItems([...prescriptions, ...medicines, ...healthTips]);
      } catch (err) {
        console.log("Search loading error:", err);
        setError(labels.error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [isUrdu]);

  const filteredItems = useMemo(() => {
    const searchText = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.type === filter;
      const matchesSearch =
        !searchText ||
        item.title.toLowerCase().includes(searchText) ||
        item.subtitle.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [items, query, filter]);

  function getTypeLabel(type: SearchItem["type"]) {
    if (type === "prescription") return labels.prescription;
    if (type === "medicine") return labels.medicine;
    return labels.tip;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ {labels.back}</Text>
        </TouchableOpacity>

        <Text style={[styles.heading, isUrdu && styles.urduText]}>
          {labels.title}
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={labels.placeholder}
          placeholderTextColor="#8A918D"
          style={[styles.input, isUrdu && styles.urduText]}
          textAlign={isUrdu ? "right" : "left"}
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filterContent}
      >
        {[
          { id: "all", label: labels.all },
          { id: "prescription", label: labels.prescriptions },
          { id: "medicine", label: labels.medicines },
          { id: "tip", label: labels.tips },
        ].map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => setFilter(item.id)}
            style={[
              styles.filterButton,
              filter === item.id && styles.activeFilter,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.id && styles.activeFilterText,
                isUrdu && styles.urduText,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.results}
        contentContainerStyle={styles.resultsContent}
        keyboardShouldPersistTaps="handled"
      >
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#286653" />
            <Text style={styles.message}>{labels.loading}</Text>
          </View>
        ) : error ? (
          <Text style={[styles.message, styles.errorText]}>{error}</Text>
        ) : query.trim().length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={[styles.message, isUrdu && styles.urduText]}>
              {labels.start}
            </Text>
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={[styles.message, isUrdu && styles.urduText]}>
              {labels.noResults}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>
              {filteredItems.length} {isUrdu ? "نتائج" : "results"}
            </Text>

            {filteredItems.map((item) => (
              <View key={`${item.type}-${item.id}`} style={styles.resultCard}>
                <View style={styles.resultTop}>
                  <Text
                    style={[
                      styles.typeLabel,
                      item.type === "prescription" && styles.prescriptionLabel,
                      item.type === "medicine" && styles.medicineLabel,
                      item.type === "tip" && styles.tipLabel,
                    ]}
                  >
                    {getTypeLabel(item.type)}
                  </Text>
                </View>

                <Text style={[styles.resultTitle, isUrdu && styles.urduText]}>
                  {item.title}
                </Text>

                {!!item.subtitle && (
                  <Text
                    style={[styles.resultSubtitle, isUrdu && styles.urduText]}
                  >
                    {item.subtitle}
                  </Text>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
    paddingTop: 55,
  },
  header: {
    paddingHorizontal: 22,
    marginBottom: 22,
  },
  backButton: {
    marginBottom: 18,
    alignSelf: "flex-start",
  },
  backText: {
    color: "#286653",
    fontSize: 16,
    fontWeight: "600",
  },
  heading: {
    color: "#244D40",
    fontSize: 29,
    fontWeight: "bold",
  },
  urduText: {
    writingDirection: "rtl",
  },
  searchBox: {
    marginHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DCCB",
    borderRadius: 15,
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  searchIcon: {
    color: "#286653",
    fontSize: 25,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#244D40",
    paddingVertical: 13,
  },
  clearText: {
    color: "#8A918D",
    fontSize: 18,
    paddingLeft: 8,
  },
  filters: {
    maxHeight: 55,
    marginTop: 18,
    flexGrow: 0,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 9,
  },
  filterButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#E8F2EC",
  },
  activeFilter: {
    backgroundColor: "#286653",
  },
  filterText: {
    color: "#286653",
    fontSize: 13,
    fontWeight: "600",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  results: {
    flex: 1,
    marginTop: 12,
  },
  resultsContent: {
    padding: 20,
    paddingBottom: 40,
  },
  resultCount: {
    color: "#8A918D",
    fontSize: 13,
    marginBottom: 12,
  },
  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EEE8DE",
  },
  resultTop: {
    flexDirection: "row",
    marginBottom: 9,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    overflow: "hidden",
  },
  prescriptionLabel: {
    color: "#72552C",
    backgroundColor: "#F5EBD8",
  },
  medicineLabel: {
    color: "#286653",
    backgroundColor: "#E8F2EC",
  },
  tipLabel: {
    color: "#536C9B",
    backgroundColor: "#EAF0FA",
  },
  resultTitle: {
    color: "#244D40",
    fontSize: 17,
    fontWeight: "700",
  },
  resultSubtitle: {
    color: "#8A918D",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 20,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 65,
  },
  emptyIcon: {
    fontSize: 45,
    color: "#B8C9BE",
    marginBottom: 12,
  },
  message: {
    color: "#8A918D",
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
  },
  errorText: {
    color: "#B54747",
  },
});
