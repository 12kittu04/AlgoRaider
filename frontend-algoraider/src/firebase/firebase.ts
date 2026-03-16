import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBLWfMLYJWYYuKhLpgA535A32sc-z174wY",
  authDomain: "algo-raider.firebaseapp.com",
  projectId: "algo-raider",
  storageBucket: "algo-raider.firebasestorage.app",
  messagingSenderId: "891613097589",
  appId: "1:891613097589:web:80164f1be750c7f99a923c",
  measurementId: "G-HNT1XFL3BL"
};

const app  = initializeApp(firebaseConfig);
export const auth = getAuth(app);