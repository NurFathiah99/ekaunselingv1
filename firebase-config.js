export const firebaseConfig = {
  apiKey: "AIzaSyCpKId8H4inup57JyLFXB-zNWVvTbApp8Y",
  authDomain: "e-kaunselingv1.firebaseapp.com",
  projectId: "e-kaunselingv1",
  storageBucket: "e-kaunselingv1.firebasestorage.app",
  messagingSenderId: "982252704331",
  appId: "1:982252704331:web:42d0b306bf162e7c8273ce"
};
export const sudahDiisi = !Object.values(firebaseConfig).some(v => v === "" || v.startsWith("PASTE"));