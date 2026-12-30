import { createAsyncStorage } from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
    getAuth,
    getReactNativePersistence,
    initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyC6Vwy6Lh94bUNDX1nM4b6pGIfp9Dl_sAA",
  authDomain: "tabeeb-246f7.firebaseapp.com",
  projectId: "tabeeb-246f7",
  storageBucket: "tabeeb-246f7.firebasestorage.app",
  messagingSenderId: "609637016097",
  appId: "1:609637016097:web:3a2abeb22cfd76aa99f960",
  measurementId: "G-975352EDGK",
};

const app = initializeApp(firebaseConfig);

const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(createAsyncStorage("tabeeb")),
      });

export { auth };

export const db = getFirestore(app);

export default app;
