// استيراد المكتبات اللازمة من Firebase
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// إعدادات مشروعك (ستحصل عليها من لوحة تحكم Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyB9iNUzQ7oP6_6EVRNwQK_nH5cZWgirebc",
  authDomain: "smartbooksystem.firebaseapp.com",
  projectId: "smartbooksystem",
  storageBucket: "smartbooksystem.firebasestorage.app",
  messagingSenderId: "703933754570",
  appId: "1:703933754570:web:ca308b69094fa125ed5833",
};

// تشغيل Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
