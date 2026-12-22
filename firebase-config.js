// Tampal nilai daripada Firebase console > Project settings > Your apps > Web app.
// Nilai ini memang boleh dilihat umum. Data dilindungi oleh firestore.rules, bukan oleh kunci ini.
export const firebaseConfig = {
  apiKey: "PASTE_HERE",
  authDomain: "PASTE_HERE",
  projectId: "PASTE_HERE",
  appId: "PASTE_HERE"
};
export const sudahDiisi = !Object.values(firebaseConfig).some(v => v === "" || v.startsWith("PASTE"));
