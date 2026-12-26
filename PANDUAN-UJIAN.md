# Panduan uji laman (untuk Fathiah)

Ujian di komputer sendiri guna **data palsu**. Laman sebenar (ekaunseling.nurfathi.me) tidak terjejas, jadi cuba sahaja apa pun.

## Mula
1. Buka folder `e-kaunselingv1`.
2. Klik dua kali **UJI-LAMAN** (fail `UJI-LAMAN.bat`).
3. Laman akan terbuka sendiri. Ada **jalur hijau "MOD UJIAN"** di atas.
4. Tetingkap hitam yang keluar itu **jangan tutup** semasa menguji. Tutup bila sudah siap.

Jika tiada jalur hijau, awak bukan di laman ujian. Berhenti dan tutup tab itu.

## Cuba semua ini
- [ ] Isi borang langkah demi langkah (tekan **Seterusnya**), semak jawapan, kemudian tekan **Hantar tempahan**. Keluar "Tempahan diterima!"
- [ ] Setiap masa boleh ditempah oleh **5 murid**. Selepas 5 tempahan, masa itu berwarna gelap dan bertanda **Ditempah**, macam kerusi wayang.
- [ ] Salin nombor rujukan, kemudian cuba **Semak tempahan** dan **Batalkan tempahan**.
- [ ] Tekan **Buka panel kaunselor**. Log masuk guna apa-apa e-mel dan kata laluan.
- [ ] Tekan **Lihat borang penuh** untuk baca semua jawapan murid. Cuba juga **Cari tempahan** dan **Ringkasan data**.
- [ ] Tekan **Peti e-mel ujian** di jalur hijau. Ada e-mel untuk tempahan tadi (e-mel sebenar hanya dihantar jika fail `.env` sudah diisi).
- [ ] Tukar status tempahan.
- [ ] Padam tempahan, kemudian semak masa itu terbuka semula.
- [ ] Nak mula dari kosong? Tekan **Kosongkan data ujian**.

## Nak tambah atau ubah sesuatu
1. Buka folder ini dalam Claude Code.
2. Beritahu apa yang awak mahu dalam bahasa biasa. Contoh:
   > Tambah soalan lazim baru: "Berapa lama satu sesi?" Jawapan: 45 minit.
3. Bila Claude siap, tekan **F5** (Refresh) pada laman ujian untuk lihat.
4. Tidak suka hasilnya? Beritahu Claude: "Buang perubahan tadi."

## Bila sudah puas hati
Beritahu **Azmin** apa yang berubah. Azmin yang akan naikkan ke laman sebenar. Awak tidak perlu buat `git push`.

## Kalau ada masalah
| Masalah | Cara selesaikan |
|---|---|
| Windows tanya sama ada mahu jalankan fail | Tekan **More info**, kemudian **Run anyway** |
| Tetingkap hitam kata Python tidak dijumpai | Beritahu Azmin |
| Perubahan tak nampak | Tekan **Ctrl + F5** |
| Klik `index.html` terus, borang tak berfungsi | Guna **UJI-LAMAN**, bukan klik `index.html` |
