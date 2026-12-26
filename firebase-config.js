// Di komputer sendiri (localhost) guna pangkalan data palsu, jadi ujian tidak sentuh data sebenar
export const lokal = ["localhost", "127.0.0.1"].includes(location.hostname);
export const pangkalan = lokal ? "./local/local-db.js" : "./vendor/firebase.js";

// Tetapan Firebase disimpan dalam .env / Vercel dan diberi oleh api/config.mjs
async function ambil() {
  const r = await fetch("/api/config");
  if (!r.ok) throw new Error("Tetapan Firebase: " + r.status);
  return r.json();
}
export const muatConfig = async () => lokal ? {} : ambil().catch(ambil);
