"""Rakam semula suara Bahasa Melayu untuk butang "Baca kuat" (audio/*.mp3).

Ubah local/skrip-suara.json jika ayat di laman berubah, kemudian jalankan:
    pip install torch transformers lameenc numpy
    python local/buat-suara.py            (semua)
    python local/buat-suara.py langkah-1  (satu sahaja)

Suara: facebook/mms-tts-zlm (Meta MMS), lesen CC BY-NC 4.0, bukan komersial sahaja.
"""
import json
import os
import re
import sys

import lameenc
import numpy as np
import torch
from transformers import AutoTokenizer, VitsModel

SINI = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get("MODEL_SUARA", "facebook/mms-tts-zlm")


def tenang(model):
    model.speaking_rate, model.noise_scale, model.noise_scale_duration = 0.88, 0.5, 0.6


def pecah(teks):
    # Suara ini tiada huruf "v", jadi guna bunyi "f" (privasi, visual)
    return [a.strip() for a in re.split(r"[.?!:]", teks.lower().replace("v", "f")) if a.strip()]


def sebut(tok, model, ayat):
    torch.manual_seed(7)
    with torch.no_grad():
        return model(**tok(ayat, return_tensors="pt")).waveform[0].numpy()


def main():
    with open(os.path.join(SINI, "skrip-suara.json"), encoding="utf-8") as fail:
        skrip = json.load(fail)
    tok, model = AutoTokenizer.from_pretrained(MODEL), VitsModel.from_pretrained(MODEL).eval()
    tenang(model)
    kadar = model.config.sampling_rate
    senyap = lambda saat: np.zeros(int(kadar * saat), dtype=np.float32)
    folder = os.path.join(os.path.dirname(SINI), "audio")
    os.makedirs(folder, exist_ok=True)
    for nama in sys.argv[1:] or skrip:
        bunyi = [senyap(0.15)]
        for bahagian in skrip[nama]:
            for ayat in pecah(bahagian):
                bunyi += [sebut(tok, model, ayat), senyap(0.3)]
            bunyi.append(senyap(0.35))
        gabung = np.concatenate(bunyi)
        gabung = gabung / max(1e-6, np.abs(gabung).max()) * 0.89
        enc = lameenc.Encoder()
        enc.set_bit_rate(48)
        enc.set_in_sample_rate(kadar)
        enc.set_channels(1)
        enc.set_quality(2)
        enc.silence()
        mp3 = enc.encode((gabung * 32767).astype(np.int16).tobytes()) + enc.flush()
        with open(os.path.join(folder, nama + ".mp3"), "wb") as fail:
            fail.write(mp3)
        print(f"{nama}: {len(gabung) / kadar:.0f} saat, {len(mp3) // 1024} KB", flush=True)


if __name__ == "__main__":
    main()
