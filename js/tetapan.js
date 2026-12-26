// Tetapan yang boleh diubah tanpa menyentuh kod lain

// Berapa murid boleh menempah masa yang sama (paling banyak 5, ikut firestore.rules)
export const KAPASITI = 5;

// Nama mesti sama dengan senarai dalam firestore.rules
export const KAUNSELOR = ['Damia', 'Fathiah', 'Anies Sabryna', 'Fariha', 'Asilah'];

// Hari yang tidak boleh ditempah: [dari, hingga]. Semak dengan kalendar sekolah dan tambah di sini.
export const CUTI = [
  ['2026-12-05', '2027-01-03'], // Cuti akhir tahun, sekolah bermula 4 Januari 2027
  ['2027-02-06', '2027-02-08'], // Tahun Baharu Cina dan cuti ganti
  ['2027-03-06', '2027-03-13'], // Cuti penggal 1 dan Aidilfitri
];
export const cuti = tarikh => CUTI.some(([dari, hingga]) => tarikh >= dari && tarikh <= hingga);

export const JAM = { '08': '8:00 pagi', '09': '9:00 pagi', '10': '10:00 pagi', '11': '11:00 pagi', '12': '12:00 tgh', '14': '2:00 ptg', '15': '3:00 ptg', '16': '4:00 ptg' };
export const teksMasa = (tarikh, jam) => new Date(tarikh + 'T00:00').toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + JAM[jam];

// Kod rawak tanpa huruf yang mudah keliru (0/O, 1/I/L)
const HURUF = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function kodRawak(n) {
  let kod = '';
  while (kod.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n))) if (b < 248 && kod.length < n) kod += HURUF[b % 31];
  return kod;
}
