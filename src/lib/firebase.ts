import { initializeApp, getApps } from "firebase/app";
import "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD2cmOFRkJ42zgGDJJckDP5jElPG6xwOKw",
  authDomain: "saral-dainiki.firebaseapp.com",
  projectId: "saral-dainiki",
  storageBucket: "saral-dainiki.firebasestorage.app",
  messagingSenderId: "49465297939",
  appId: "1:49465297939:android:ac8277409b8ea8ac9a83e6",
};

if (getApps().length === 0) {
  initializeApp(firebaseConfig);
}
