/* js/firebase-config.js */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { initializeFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDxBFwAgHtaLYlXsR9gCv9Hx_WSqMDimes",
  authDomain: "linkbio-19056.firebaseapp.com",
  projectId: "linkbio-19056",
  storageBucket: "linkbio-19056.firebasestorage.app",
  messagingSenderId: "83178813080",
  appId: "1:83178813080:web:b233b8b8493b05c56782ed"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// چاککردنی کێشەی ئینتەرنێتی کۆڕەک و هێڵە ناوخۆییەکان
// لێرەدا فایربەیس ناچار دەکەین کە ڕێگەی گواستنەوەی جێگرەوە بەکاربهێنێت
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true, 
  useFetchStreams: false
});

export const auth = getAuth(app);
export default app;