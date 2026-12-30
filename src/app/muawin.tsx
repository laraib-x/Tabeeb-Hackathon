import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Language = "en-US" | "ur-PK" | "phr";

type ChatMessage = {
  id: string;
  text: string;
  sender: "user" | "ai";
};

// Tabeeb production backend
const API_URL = "https://tabeeb-sandy.vercel.app/api/chat";

const INITIAL_MESSAGE: ChatMessage = {
  id: "1",
  text: "Assalam-o-Alaikum! I am Muawin, your Tabeeb assistant. How can I help you today?",
  sender: "ai",
};

export default function MuawinScreen() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState<Language>("en-US");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

  function addMessage(item: ChatMessage) {
    setMessages((previous) => [...previous, item]);
  }

  async function sendMessage() {
    const cleanText = message.trim();

    if (!cleanText || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: cleanText,
      sender: "user",
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    const conversation = updatedMessages
      .filter((item) => item.id !== "1")
      .slice(-20)
      .map((item) => ({
        role: item.sender === "user" ? "user" : "model",
        text: item.text,
      }));

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: conversation,
          preferredLanguage: voiceLanguage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Muawin could not respond.");
      }

      addMessage({
        id: (Date.now() + 1).toString(),
        text: data.reply,
        sender: "ai",
      });
    } catch (error) {
      console.error("Muawin API error:", error);

      addMessage({
        id: (Date.now() + 1).toString(),
        text: "I'm sorry. I couldn't connect right now. Please check your internet connection and try again.",
        sender: "ai",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
          >
            <Text style={styles.back}>‹ Back</Text>
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text style={styles.title}>Muawin</Text>
            <Text style={styles.subtitle}>Your Tabeeb Assistant</Text>
          </View>

          <View style={styles.status}>
            <View style={styles.dot} />
            <Text style={styles.statusText}>Ready</Text>
          </View>
        </View>

        {/* Assistant panel */}
        <View style={styles.voicePanel}>
          <Text style={styles.panelTitle}>Talk to Muawin</Text>

          <Text style={styles.panelDescription}>
            Ask your health-related questions. Muawin will assist you in your
            preferred language.
          </Text>

          {/* Language selection */}
          <View style={styles.languageOptions}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                voiceLanguage === "en-US" && styles.selectedLanguage,
              ]}
              onPress={() => setVoiceLanguage("en-US")}
              disabled={loading}
            >
              <Text
                style={[
                  styles.languageText,
                  voiceLanguage === "en-US" && styles.selectedLanguageText,
                ]}
              >
                English
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageButton,
                voiceLanguage === "ur-PK" && styles.selectedLanguage,
              ]}
              onPress={() => setVoiceLanguage("ur-PK")}
              disabled={loading}
            >
              <Text
                style={[
                  styles.languageText,
                  voiceLanguage === "ur-PK" && styles.selectedLanguageText,
                ]}
              >
                اردو
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageButton,
                voiceLanguage === "phr" && styles.selectedLanguage,
              ]}
              onPress={() => setVoiceLanguage("phr")}
              disabled={loading}
            >
              <Text
                style={[
                  styles.languageText,
                  voiceLanguage === "phr" && styles.selectedLanguageText,
                ]}
              >
                Pahari
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.infoText}>
            You can type your questions in English, Urdu, or Pahari. Voice
            recognition is temporarily unavailable in this Expo Go demo.
          </Text>
        </View>

        {/* Chat history */}
        <ScrollView
          style={styles.chat}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {messages.map((item) => (
            <View
              key={item.id}
              style={[
                styles.messageBubble,
                item.sender === "user" ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  item.sender === "user" && styles.userText,
                ]}
              >
                {item.text}
              </Text>
            </View>
          ))}

          {loading && (
            <View style={styles.aiBubble}>
              <Text style={styles.activityText}>Muawin is thinking...</Text>
            </View>
          )}
        </ScrollView>

        {/* Text input */}
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            placeholder={
              voiceLanguage === "phr"
                ? "Type your Pahari question..."
                : voiceLanguage === "ur-PK"
                  ? "اپنا سوال یہاں لکھیں..."
                  : "Type your question here..."
            }
            placeholderTextColor="#8A918D"
            value={message}
            onChangeText={setMessage}
            multiline
            editable={!loading}
            returnKeyType="default"
            blurOnSubmit={false}
            textAlignVertical="center"
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!message.trim() || loading) && styles.disabledButton,
            ]}
            onPress={sendMessage}
            disabled={!message.trim() || loading}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },

  container: {
    flex: 1,
    backgroundColor: "#FAF7F0",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E5DD",
  },

  back: {
    fontSize: 16,
    color: "#286653",
    fontWeight: "600",
  },

  titleContainer: {
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#286653",
  },

  subtitle: {
    fontSize: 12,
    color: "#8A918D",
    marginTop: 3,
  },

  status: {
    flexDirection: "row",
    alignItems: "center",
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#43A66B",
    marginRight: 6,
  },

  statusText: {
    fontSize: 12,
    color: "#526057",
  },

  voicePanel: {
    margin: 12,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8E5DD",
  },

  panelTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#286653",
  },

  panelDescription: {
    fontSize: 14,
    color: "#69736D",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 15,
  },

  languageOptions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },

  languageButton: {
    minWidth: 85,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: "#F3F1EB",
    alignItems: "center",
  },

  selectedLanguage: {
    backgroundColor: "#286653",
  },

  languageText: {
    fontSize: 14,
    color: "#526057",
    fontWeight: "600",
  },

  selectedLanguageText: {
    color: "#FFFFFF",
  },

  infoText: {
    color: "#69736D",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },

  chat: {
    flex: 1,
  },

  chatContent: {
    padding: 16,
    paddingBottom: 20,
  },

  messageBubble: {
    maxWidth: "88%",
    padding: 14,
    borderRadius: 17,
    marginBottom: 12,
  },

  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 17,
    borderBottomLeftRadius: 4,
    marginBottom: 12,
    maxWidth: "88%",
  },

  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#286653",
    borderBottomRightRadius: 4,
  },

  messageText: {
    fontSize: 15,
    color: "#28352F",
    lineHeight: 23,
  },

  userText: {
    color: "#FFFFFF",
  },

  activityText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#286653",
  },

  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: 8,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8E5DD",
  },

  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 100,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: "#F3F1EB",
    borderRadius: 20,
    fontSize: 15,
    color: "#28352F",
  },

  sendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#286653",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 9,
  },

  disabledButton: {
    opacity: 0.45,
  },

  sendText: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },
});
