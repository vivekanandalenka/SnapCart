// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "snapcart-1d241.firebaseapp.com",
  projectId: "snapcart-1d241",
  storageBucket: "snapcart-1d241.firebasestorage.app",
  messagingSenderId: "271550245126",
  appId: "1:271550245126:web:ef613f6126446d1503d687",
  measurementId: "G-S6E1W492DT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider=new GoogleAuthProvider()