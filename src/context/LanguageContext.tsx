import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

export type Language = "en" | "ur";

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  isReady: boolean;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrentLanguage] = useState<Language>("en");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadLanguage() {
      try {
        const saved = await AsyncStorage.getItem("tabeeb-language");

        if (saved === "en" || saved === "ur") {
          setCurrentLanguage(saved);
        }
      } catch (error) {
        console.log("Could not load language:", error);
      } finally {
        setIsReady(true);
      }
    }

    loadLanguage();
  }, []);

  async function setLanguage(newLanguage: Language) {
    setCurrentLanguage(newLanguage);

    try {
      await AsyncStorage.setItem("tabeeb-language", newLanguage);
    } catch (error) {
      console.log("Could not save language:", error);
    }
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isReady }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
