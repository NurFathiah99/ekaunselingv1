// Vercel Function: beri tetapan Firebase daripada Environment Variables kepada laman.
// Nilai ini memang awam (setiap pelayar perlukannya). Data dilindungi oleh firestore.rules.
export function GET() {
  const e = process.env;
  const config = {
    apiKey: e.FIREBASE_API_KEY,
    authDomain: e.FIREBASE_AUTH_DOMAIN,
    projectId: e.FIREBASE_PROJECT_ID,
    storageBucket: e.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: e.FIREBASE_MESSAGING_SENDER_ID,
    appId: e.FIREBASE_APP_ID,
  };
  if (Object.values(config).some(v => !v)) {
    console.error('Tetapan FIREBASE_ belum lengkap di Vercel.');
    return Response.json({ hasil: 'tetapan Firebase belum lengkap' }, { status: 503 });
  }
  return Response.json(config, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } });
}
