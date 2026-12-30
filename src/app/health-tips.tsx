import { router } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useLanguage } from "../context/LanguageContext";

type Tip = {
  id: number;
  category: string;
  titleEn: string;
  titleUr: string;
  descriptionEn: string;
  descriptionUr: string;
};

const tips: Tip[] = [
  {
    id: 1,
    category: "Medicine",
    titleEn: "Take Medicines Safely",
    titleUr: "دوائیں محفوظ طریقے سے استعمال کریں",
    descriptionEn:
      "Follow your doctor’s instructions. Never change your dose or stop a prescribed medicine without consulting your doctor or pharmacist.",
    descriptionUr:
      "ڈاکٹر کی ہدایات کے مطابق دوا استعمال کریں۔ ڈاکٹر یا فارماسسٹ کے مشورے کے بغیر خوراک تبدیل نہ کریں اور دوا بند نہ کریں۔",
  },
  {
    id: 2,
    category: "Medicine",
    titleEn: "Keep a Medicine List",
    titleUr: "دواؤں کی فہرست بنائیں",
    descriptionEn:
      "Keep a written list of your medicines, doses, allergies, and supplements. Share it with your doctor during appointments.",
    descriptionUr:
      "اپنی دواؤں، خوراک، الرجی اور سپلیمنٹس کی تحریری فہرست رکھیں۔ ڈاکٹر کے پاس جاتے وقت یہ فہرست ساتھ لے جائیں۔",
  },
  {
    id: 3,
    category: "Medicine",
    titleEn: "Check Medicine Labels",
    titleUr: "دوا کے لیبل کو چیک کریں",
    descriptionEn:
      "Check the medicine name, expiry date, and instructions before using it. Ask a pharmacist if the label is unclear.",
    descriptionUr:
      "دوا استعمال کرنے سے پہلے اس کا نام، میعاد ختم ہونے کی تاریخ اور ہدایات چیک کریں۔ لیبل سمجھ نہ آئے تو فارماسسٹ سے پوچھیں۔",
  },
  {
    id: 4,
    category: "Healthy Habits",
    titleEn: "Stay Hydrated",
    titleUr: "جسم میں پانی کی کمی نہ ہونے دیں",
    descriptionEn:
      "Drink fluids regularly throughout the day, unless your healthcare provider has advised you to limit fluids.",
    descriptionUr:
      "دن بھر مناسب مقدار میں پانی اور دیگر مشروبات پیتے رہیں، البتہ اگر ڈاکٹر نے پانی محدود کرنے کا کہا ہو تو ان کی ہدایات پر عمل کریں۔",
  },
  {
    id: 5,
    category: "Healthy Habits",
    titleEn: "Eat Balanced Meals",
    titleUr: "متوازن غذا کھائیں",
    descriptionEn:
      "Include a variety of vegetables, fruits, whole grains, and suitable protein sources in your meals. Follow any special diet recommended by your doctor.",
    descriptionUr:
      "کھانے میں مختلف سبزیاں، پھل، ثابت اناج اور مناسب پروٹین شامل کریں۔ اگر ڈاکٹر نے خاص غذا تجویز کی ہو تو اس پر عمل کریں۔",
  },
  {
    id: 6,
    category: "Healthy Habits",
    titleEn: "Stay Physically Active",
    titleUr: "جسمانی طور پر متحرک رہیں",
    descriptionEn:
      "Choose safe activities such as walking or gentle movement according to your ability and your healthcare provider’s advice.",
    descriptionUr:
      "اپنی جسمانی حالت اور ڈاکٹر کے مشورے کے مطابق چہل قدمی یا ہلکی پھلکی ورزش جیسی محفوظ سرگرمیاں کریں۔",
  },
  {
    id: 7,
    category: "Elderly Care",
    titleEn: "Prevent Falls at Home",
    titleUr: "گھر میں گرنے سے بچاؤ",
    descriptionEn:
      "Keep walkways clear, use good lighting, wear suitable footwear, and use prescribed walking aids when needed.",
    descriptionUr:
      "راستوں سے غیر ضروری چیزیں ہٹائیں، مناسب روشنی رکھیں، آرام دہ جوتے پہنیں اور ضرورت پڑنے پر ڈاکٹر کے تجویز کردہ واکنگ ایڈز استعمال کریں۔",
  },
  {
    id: 8,
    category: "Elderly Care",
    titleEn: "Keep Emergency Contacts",
    titleUr: "ضروری رابطہ نمبرز محفوظ رکھیں",
    descriptionEn:
      "Keep your doctor’s number, emergency contact, and caregiver information somewhere easy to find.",
    descriptionUr:
      "اپنے ڈاکٹر، ایمرجنسی رابطے اور دیکھ بھال کرنے والے شخص کے نمبر ایسی جگہ رکھیں جہاں آسانی سے مل سکیں۔",
  },
  {
    id: 9,
    category: "General Health",
    titleEn: "Do Not Ignore New Symptoms",
    titleUr: "نئی علامات کو نظر انداز نہ کریں",
    descriptionEn:
      "Contact a healthcare professional if you notice new, persistent, or worsening symptoms. Seek urgent help for severe breathing difficulty, chest pain, or sudden weakness.",
    descriptionUr:
      "نئی، مسلسل یا بڑھتی ہوئی علامات کی صورت میں طبی ماہر سے رابطہ کریں۔ سانس لینے میں شدید دشواری، سینے میں درد یا اچانک کمزوری کی صورت میں فوری طبی مدد لیں۔",
  },
  {
    id: 10,
    category: "General Health",
    titleEn: "Attend Regular Checkups",
    titleUr: "باقاعدگی سے طبی معائنہ کروائیں",
    descriptionEn:
      "Attend recommended medical appointments and discuss any concerns about your health or medicines.",
    descriptionUr:
      "ڈاکٹر کے تجویز کردہ طبی معائنے کرواتے رہیں اور اپنی صحت یا دواؤں سے متعلق خدشات پر بات کریں۔",
  },
];

const categories = [
  "All",
  "Medicine",
  "Healthy Habits",
  "Elderly Care",
  "General Health",
];

export default function HealthTipsScreen() {
  const { language } = useLanguage();
  const ur = language === "ur";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categoryLabel = (category: string) => {
    if (!ur) return category;

    switch (category) {
      case "All":
        return "تمام";
      case "Medicine":
        return "دوائیں";
      case "Healthy Habits":
        return "صحت مند عادات";
      case "Elderly Care":
        return "بزرگوں کی دیکھ بھال";
      case "General Health":
        return "عمومی صحت";
      default:
        return category;
    }
  };

  const filteredTips = tips.filter((tip) => {
    const matchesCategory =
      selectedCategory === "All" || tip.category === selectedCategory;

    const searchText = search.toLowerCase();

    const matchesSearch =
      tip.titleEn.toLowerCase().includes(searchText) ||
      tip.titleUr.includes(search) ||
      tip.descriptionEn.toLowerCase().includes(searchText) ||
      tip.descriptionUr.includes(search);

    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>{ur ? "← واپس" : "← Back"}</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>+</Text>
          </View>

          <Text style={styles.title}>
            {ur ? "صحت کے مشورے" : "Health Tips"}
          </Text>

          <Text style={styles.subtitle}>
            {ur
              ? "اپنی صحت اور روزمرہ دیکھ بھال کے لیے مفید معلومات"
              : "Helpful information for your health and daily care"}
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>
            {ur
              ? "صحت مند زندگی کی طرف ایک قدم"
              : "A Step Towards Better Health"}
          </Text>

          <Text style={styles.featureText}>
            {ur
              ? "چھوٹی چھوٹی صحت مند عادات روزمرہ زندگی کو بہتر بنانے میں مدد کر سکتی ہیں۔"
              : "Small healthy habits can help make everyday life better."}
          </Text>
        </View>

        <TextInput
          style={styles.search}
          placeholder={
            ur ? "صحت کے مشورے تلاش کریں..." : "Search health tips..."
          }
          placeholderTextColor="#8A918D"
          value={search}
          onChangeText={setSearch}
        />

        <Text style={styles.sectionTitle}>
          {ur ? "موضوع منتخب کریں" : "Choose a Category"}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.categoryActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryActiveText,
                ]}
              >
                {categoryLabel(category)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>
          {ur ? "صحت کے مفید مشورے" : "Helpful Health Tips"}
        </Text>

        {filteredTips.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {ur ? "کوئی مشورہ نہیں ملا" : "No tips found"}
            </Text>

            <Text style={styles.emptyText}>
              {ur
                ? "دوسرے الفاظ سے تلاش کریں یا موضوع تبدیل کریں۔"
                : "Try another search or choose a different category."}
            </Text>
          </View>
        ) : (
          filteredTips.map((tip, index) => (
            <View style={styles.tipCard} key={tip.id}>
              <View style={styles.tipHeader}>
                <View style={styles.tipNumber}>
                  <Text style={styles.tipNumberText}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>
                </View>

                <View style={styles.tipHeading}>
                  <Text style={styles.tipCategory}>
                    {categoryLabel(tip.category)}
                  </Text>

                  <Text style={styles.tipTitle}>
                    {ur ? tip.titleUr : tip.titleEn}
                  </Text>
                </View>
              </View>

              <Text style={styles.tipDescription}>
                {ur ? tip.descriptionUr : tip.descriptionEn}
              </Text>
            </View>
          ))
        )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerTitle}>
            {ur ? "طبی معلومات سے متعلق نوٹ" : "Health Information Disclaimer"}
          </Text>

          <Text style={styles.disclaimerText}>
            {ur
              ? "یہ عمومی صحت کی معلومات ہیں، طبی تشخیص یا ڈاکٹر کے مشورے کا متبادل نہیں۔ اپنی صحت سے متعلق فیصلوں کے لیے مستند طبی ماہر سے رابطہ کریں۔"
              : "These are general health tips, not a diagnosis or a substitute for professional medical advice. Consult a qualified healthcare professional for personal health decisions."}
          </Text>
        </View>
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
  header: {
    alignItems: "center",
    marginBottom: 25,
  },
  headerIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  headerIconText: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "bold",
  },
  title: {
    color: "#286653",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: "#8A918D",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
  featureCard: {
    backgroundColor: "#286653",
    padding: 20,
    borderRadius: 18,
    marginBottom: 22,
  },
  featureTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 10,
  },
  featureText: {
    color: "#E8F2EC",
    fontSize: 14,
    lineHeight: 23,
  },
  search: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#286653",
    marginBottom: 15,
  },
  categoryScroll: {
    marginBottom: 25,
  },
  categoryButton: {
    backgroundColor: "#E8F2EC",
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 22,
    marginRight: 10,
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
  tipCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E6DCCB",
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  tipNumber: {
    width: 42,
    height: 42,
    backgroundColor: "#E8F2EC",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  tipNumberText: {
    color: "#286653",
    fontWeight: "bold",
    fontSize: 15,
  },
  tipHeading: {
    flex: 1,
  },
  tipCategory: {
    color: "#8A918D",
    fontSize: 12,
    marginBottom: 4,
  },
  tipTitle: {
    color: "#286653",
    fontSize: 17,
    fontWeight: "bold",
  },
  tipDescription: {
    color: "#555555",
    fontSize: 14,
    lineHeight: 24,
  },
  empty: {
    padding: 25,
    alignItems: "center",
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
  disclaimer: {
    backgroundColor: "#E8F2EC",
    borderRadius: 15,
    padding: 18,
    marginTop: 15,
  },
  disclaimerTitle: {
    color: "#286653",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 10,
  },
  disclaimerText: {
    color: "#4F6258",
    fontSize: 13,
    lineHeight: 22,
  },
});
