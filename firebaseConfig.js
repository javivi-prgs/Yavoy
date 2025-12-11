import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuración de Firebase - REEMPLAZA CON TUS DATOS
const firebaseConfig = {
    apiKey: "AIzaSyAT0hXLip37RDFiwMM7odswiesX2RoOLU8",
    authDomain: "yavoybbdd.firebaseapp.com",
    projectId: "yavoybbdd",
    storageBucket: "yavoybbdd.firebasestorage.app",
    messagingSenderId: "323819181460",
    appId: "1:323819181460:web:f705672f4e4ca11ad6ab81",
    measurementId: "G-69LHQWLHEV"
};

// Inicializar Apps (Singleton pattern para evitar reinicializaciones)
const app = initializeApp(firebaseConfig);

// Inicializar Auth con persistencia en AsyncStorage para React Native
// Usamos initializeAuth en lugar de getAuth para configurar la persistencia manualmente
const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

const db = getFirestore();

export { app, auth, db };
