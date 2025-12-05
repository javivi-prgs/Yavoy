import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';

// TODO: Replace with your Firebase project configuration
// Get these from Firebase Console > Project Settings
const firebaseConfig = {
  apiKey: "AIzaSyAT0hXLip37RDFiwMM7odswiesX2RoOLU8",
  authDomain: "yavoybbdd.firebaseapp.com",
  projectId: "yavoybbdd",
  storageBucket: "yavoybbdd.firebasestorage.app",
  messagingSenderId: "323819181460",
  appId: "1:323819181460:web:f705672f4e4ca11ad6ab81",
  measurementId: "G-69LHQWLHEV"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);
