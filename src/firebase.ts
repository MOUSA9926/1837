import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB47gK0A-e79t0GyOMz6AdbWNndlkGOyJo",
  authDomain: "bigdark-1837.firebaseapp.com",
  projectId: "bigdark-1837",
  storageBucket: "bigdark-1837.firebasestorage.app",
  messagingSenderId: "309071918698",
  appId: "1:309071918698:web:d416ec569273be10853c13"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
