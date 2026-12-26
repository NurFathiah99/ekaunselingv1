// Semak tempahan: murid lihat status atau batalkan dengan nombor rujukan. Tiada nama atau topik dipaparkan.
import { teksMasa } from './tetapan.js';
const $ = id => document.getElementById(id);
const STATUS = {
  baharu: ['Baharu', 'badge badge--warning', 'Tempahan sudah diterima. Kaunselor belum mengesahkannya.'],
  disahkan: ['Disahkan', 'badge badge--success', 'Kaunselor sudah mengesahkan janji temu ini.'],
  selesai: ['Selesai', 'badge', 'Sesi ini sudah selesai.'],
  dibatalkan: ['Dibatalkan', 'badge', 'Tempahan ini sudah dibatalkan. Awak boleh tempah masa lain bila-bila masa.'],
};
const kemas = t => {
  const k = t.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^SBP/, '');
  return k.length === 12 ? 'SBP-' + k.match(/.{4}/g).join('-') : '';
};

export function pasangSemak(sedia, selepasBatal) {
  let semasa = null;
  const mesej = t => { $('semakMesej').textContent = t; };
  function papar(d) {
    const [nama, kelas, terang] = STATUS[d.status];
    $('semakStatus').textContent = nama; $('semakStatus').className = kelas;
    $('semakMasaSesi').textContent = teksMasa(d.tarikh, d.jam);
    $('semakTerang').textContent = terang;
    const belumLalu = new Date(d.tarikh + 'T' + d.jam + ':00') > new Date();
    $('batal').hidden = !(belumLalu && ['baharu', 'disahkan'].includes(d.status));
    $('semakHasil').hidden = false;
  }
  $('fSemak').addEventListener('submit', async e => {
    e.preventDefault();
    const ref = kemas($('rujukan').value);
    semasa = null; $('semakHasil').hidden = true;
    if (!ref) { mesej('Nombor belum lengkap. Contoh: SBP-ABCD-2345-EFGH'); $('rujukan').focus(); return; }
    const siap = setBusy($('butangSemak'), 'Menyemak...'); mesej('');
    try {
      const { fb, db } = await sedia, q = await fb.getDoc(fb.doc(db, 'semakan', ref));
      if (!q.exists()) { mesej('Nombor ini tidak dijumpai. Semak semula ejaannya, atau tempahan itu mungkin sudah dipadam.'); return; }
      semasa = { ref, ...q.data() }; $('rujukan').value = ref; papar(semasa);
    } catch (x) { console.error(x); mesej('Tidak dapat menyemak. Semak internet dan cuba lagi.'); }
    finally { siap(); }
  });
  $('batal').addEventListener('click', () => $('dlgBatal').showModal());
  $('sahBatal').addEventListener('click', async () => {
    const d = semasa; if (!d) return;
    const siap = setBusy($('batal'), 'Membatalkan...'); mesej('');
    try {
      const { fb, db } = await sedia, b = fb.writeBatch(db);
      b.update(fb.doc(db, 'semakan', d.ref), { status: 'dibatalkan' });
      b.update(fb.doc(db, 'tempahan', d.tempahan), { status: 'dibatalkan' });
      b.delete(fb.doc(db, 'slots', d.slot));
      await b.commit();
      semasa = { ...d, status: 'dibatalkan' }; siap(); papar(semasa); selepasBatal();
    } catch (x) { console.error(x); siap(); mesej('Tidak dapat membatalkan. Tekan Semak semula dan cuba lagi.'); }
  });
}
