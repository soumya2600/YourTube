import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC2wAV4-FE-UdOgwCe90NgywbdIsFOl2Ho",
  authDomain: "yourtube-d8d6e.firebaseapp.com",
  projectId: "yourtube-d8d6e",
  storageBucket: "yourtube-d8d6e.firebasestorage.app",
  messagingSenderId: "552253082355",
  appId: "1:552253082355:web:28273ca04c3606bb46c586",
  measurementId: "G-MGKTZKM57B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
export { auth, provider };