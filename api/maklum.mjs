// Vercel Function: hantar e-mel kepada kaunselor selepas tempahan disimpan.
// Tetapan di Vercel: FIREBASE_PROJECT_ID, RESEND_API_KEY, KAUNSELOR_EMEL (pisahkan dengan koma), EMEL_DARI (pilihan).
import { binaEmel, JAM } from './_emel.mjs';

const TEMPOH = 2 * 60 * 1000;
const balas = (status, hasil) => Response.json({ hasil }, { status });

export async function POST(request) {
  const { id } = await request.json().catch(() => null) ?? {};
  const [, tarikh, jam] = (typeof id === 'string' && id.match(/^(20\d\d-\d\d-\d\d)_(\d\d)_[1-5]$/)) || [];
  if (!Object.hasOwn(JAM, jam ?? '') || Number.isNaN(Date.parse(tarikh))) return balas(400, 'id tidak sah');

  const { FIREBASE_PROJECT_ID, RESEND_API_KEY, KAUNSELOR_EMEL, EMEL_DARI } = process.env;
  const kepada = (KAUNSELOR_EMEL ?? '').split(',').map(e => e.trim()).filter(Boolean);
  if (!FIREBASE_PROJECT_ID || !RESEND_API_KEY || !kepada.length) {
    console.error('FIREBASE_PROJECT_ID, RESEND_API_KEY atau KAUNSELOR_EMEL belum diisi di Vercel.');
    return balas(503, 'e-mel belum disediakan');
  }
  try {
    // Sesiapa boleh memanggil alamat ini, jadi hantar hanya jika slot itu benar-benar baru ditempah
    const slot = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/slots/${id}`, { signal: AbortSignal.timeout(5000) });
    if (slot.status === 404) return balas(404, 'tempahan tiada');
    if (!slot.ok) throw new Error('Firestore ' + slot.status);
    const { createTime } = await slot.json();
    if (!(Date.now() - Date.parse(createTime) < TEMPOH)) return balas(409, 'bukan tempahan baharu');

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + RESEND_API_KEY,
        'Content-Type': 'application/json',
        // Panggilan berulang untuk tempahan yang sama tidak menghasilkan e-mel kedua
        'Idempotency-Key': id + '/' + createTime,
      },
      body: JSON.stringify({ from: EMEL_DARI || 'E-Kaunseling <onboarding@resend.dev>', to: kepada, ...binaEmel(tarikh, jam) }),
    });
    if (!r.ok) throw new Error('Resend ' + r.status + ' ' + await r.text());
    return balas(200, 'dihantar');
  } catch (e) {
    console.error(e);
    return balas(502, 'e-mel gagal dihantar');
  }
}
