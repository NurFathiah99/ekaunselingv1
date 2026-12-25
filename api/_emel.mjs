// Kandungan e-mel makluman. Tiada nama, topik, nota atau nombor murid: peti e-mel bukan tempat selamat untuk maklumat sulit.
export const JAM = { '08': '8:00 pagi', '09': '9:00 pagi', '10': '10:00 pagi', '11': '11:00 pagi', '12': '12:00 tgh', '14': '2:00 ptg', '15': '3:00 ptg', '16': '4:00 ptg' };
export const PANEL = 'https://ekaunseling.nurfathi.me/admin';

export function binaEmel(tarikh, jam) {
  const masa = new Date(tarikh + 'T00:00:00Z').toLocaleDateString('ms-MY', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + JAM[jam];
  return {
    subject: 'Tempahan baharu: ' + masa,
    text: `Ada tempahan e-kaunseling baharu.\n\nMasa sesi: ${masa}\n\nLog masuk ke panel kaunselor untuk lihat borang penuh:\n${PANEL}\n\nButiran murid tidak dimasukkan dalam e-mel ini untuk menjaga kerahsiaan.\nE-mel automatik daripada Sahabat Bukan Pembuli (prototaip tugasan kursus).`,
  };
}
