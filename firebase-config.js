export const firebaseConfig = {
  apiKey: "AIzaSyCpKId8H4inup57JyLFXB-zNWVvTbApp8Y",
  authDomain: "e-kaunselingv1.firebaseapp.com",
  projectId: "e-kaunselingv1",
  storageBucket: "e-kaunselingv1.firebasestorage.app",
  messagingSenderId: "982252704331",
  appId: "1:982252704331:web:42d0b306bf162e7c8273ce"
};
// Di komputer sendiri (localhost) guna pangkalan data palsu, jadi ujian tidak sentuh data sebenar
export const lokal = ["localhost", "127.0.0.1"].includes(location.hostname);
export const pangkalan = lokal ? "./local/local-db.js" : "./vendor/firebase.js";
export const sudahDiisi = lokal || !Object.values(firebaseConfig).some(v => v === "" || v.startsWith("PASTE"));