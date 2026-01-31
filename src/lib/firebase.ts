import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDhLUDx_Q0Kr5i1n6F7m2odNI5HY4Me5zo",
  authDomain: "appointment-booking-6d25b.firebaseapp.com",
  projectId: "appointment-booking-6d25b",
  storageBucket: "appointment-booking-6d25b.firebasestorage.app",
  messagingSenderId: "542267495662",
  appId: "1:542267495662:web:4a73a6d7cac0aa59ee8fff"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
