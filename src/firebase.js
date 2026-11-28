import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Configuration Firebase Veltrio (nouveau projet).
const firebaseConfig = {
  apiKey: "AIzaSyAxNhRoojDjJ7HND_eJCqdjQcAOZ3wfxHo",
  authDomain: "veltriov2-6eee4.firebaseapp.com",
  databaseURL: "https://veltriov2-6eee4-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "veltriov2-6eee4",
  storageBucket: "veltriov2-6eee4.firebasestorage.app",
  messagingSenderId: "1002441035484",
  appId: "1:1002441035484:web:6df74c102d1cb701f92e19"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app, "https://veltriov2-6eee4-default-rtdb.europe-west1.firebasedatabase.app");
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
export default app;
