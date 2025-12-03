// Import the Firebase SDK functions you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // <-- needed for uploads

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDacuMz6LFVhnwigLFPH9YkoyVLdTAyrlc",
  authDomain: "caricacare-a048b.firebaseapp.com",
  projectId: "caricacare-a048b",
  storageBucket: "caricacare-a048b.firebasestorage.app",
  messagingSenderId: "1053818705446",
  appId: "1:1053818705446:web:3eba72d7ddcaa739b638e7",
  measurementId: "G-JRDNCR4PGN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth, Firestore, Storage  
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);   // <-- THIS is required
