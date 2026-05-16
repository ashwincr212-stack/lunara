import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGP6DqSmOwwAeUhEZPqamufjVjsG39n4U",
  authDomain: "astro-world-e68b0.firebaseapp.com",
  projectId: "astro-world-e68b0",
  storageBucket: "astro-world-e68b0.firebasestorage.app",
  messagingSenderId: "426485666238",
  appId: "1:426485666238:web:27beeca2dfca56e27669ef",
  measurementId: "G-G3KT37Y5Q7"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);