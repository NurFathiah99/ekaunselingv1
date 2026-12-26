// Baca kuat: mainkan rakaman Bahasa Melayu dalam folder audio/. Berfungsi di semua pelayar, tanpa suara peranti.
// Rakaman dibuat oleh local/buat-suara.py. Jawapan murid tidak pernah dibaca atau dihantar ke mana-mana.
const pemain = new Audio();
pemain.preload = 'none';
let aktif;

const label = (b, teks) => { b.lastChild.textContent = teks; };
function henti() {
  pemain.pause();
  if (aktif) label(aktif, 'Baca kuat');
  aktif = null;
}

function pasang(kotak, nama) {
  const b = document.createElement('button'), i = document.createElement('span');
  b.type = 'button'; b.className = 'btn btn--secondary btn--sm baca';
  i.className = 'icon icon--sound'; i.setAttribute('aria-hidden', 'true');
  b.append(i, 'Baca kuat');
  b.addEventListener('click', async () => {
    const sama = aktif === b;
    henti();
    if (sama) return;
    aktif = b; label(b, 'Berhenti');
    pemain.src = 'audio/' + nama + '.mp3';
    try { await pemain.play(); }
    catch (e) {
      if (e.name === 'AbortError' || aktif !== b) return; // dihentikan sebelum sempat dimainkan
      console.error(e); henti(); toast('Suara tidak dapat dimainkan. Semak internet dan cuba lagi.');
    }
  });
  if (kotak.matches('.cerita')) kotak.prepend(b); else kotak.querySelector('h3').after(b);
}

pemain.addEventListener('ended', henti);
document.querySelectorAll('#f [data-step]').forEach((s, i) => pasang(s, 'langkah-' + (i + 1)));
document.querySelectorAll('.cerita').forEach(c => pasang(c, c.id));
// Berhenti apabila bertukar langkah, bertukar cerita atau meninggalkan laman
document.querySelector('#f').addEventListener('submit', henti, true);
document.addEventListener('click', e => { if (e.target.closest('[data-back], [data-edit], [role=tab]')) henti(); });
addEventListener('pagehide', henti);
