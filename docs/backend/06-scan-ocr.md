# 6. Scan soal hard copy (OCR)

Tujuan: foto/scan lembar soal kertas → **draf** paket soal yang terstruktur
(pertanyaan, pilihan, gambar, kunci kalau ditandai) → **dicek manusia** →
terbit. Tidak ada hasil scan yang tayang tanpa dicek, sama seperti aturan
`needs-review` sekarang.

## Kenapa model vision (LLM), bukan OCR biasa saja

OCR biasa (mis. Google Cloud Vision, $1,50 per 1.000 halaman setelah 1.000
halaman gratis per bulan) hanya mengembalikan teks dan posisinya. Kita masih
harus menebak mana nomor soal, mana pilihan, gambar milik siapa, dan jawaban
mana yang distabilo. Model vision seperti Claude bisa langsung mengembalikan
**JSON sesuai skema** kita, termasuk kotak gambar dan tanda jawaban.

Perkiraan biaya per halaman (± 1.600 token masuk untuk gambar + prompt,
± 1.500 token keluar):

| Model | Harga (per juta token, masuk / keluar) | ± per halaman |
| --- | --- | --- |
| Claude Haiku 5.5 | $0,10 / $0,50 | ± $0,001 |
| Claude Sonnet 5.5 | $2 / $10 | ± $0,02 |

Strategi: **Haiku dulu**, lalu **Sonnet** hanya kalau hasilnya gagal validasi
atau ada peringatan. Batch API (diskon 50%) untuk scan banyak halaman yang
tidak perlu cepat. Biaya dicatat per job (`input_tokens`, `output_tokens`,
`cost_usd`).

Untuk berkas **digital** (`.docx`/`.pdf` asli seperti naskah OSN), pipeline
deterministik yang sudah ada (`scripts/soal`) tetap lebih akurat dan tetap
dipakai. OCR untuk foto/scan kertas.

## Alur

1. **Upload** (`/studio/scan`): 1–20 foto/halaman PDF. Di browser: putar, potong, dan peringatan "tutup nama anak sebelum memotret". Upload langsung ke bucket privat.
2. **Antre**: baris `scan_job` (`queued`) + `scan_page` per halaman. Balas `202`.
3. **Pra-proses** (worker): perbaiki orientasi, luruskan, kecilkan ke ± 1.600 px sisi panjang (cukup untuk dibaca, hemat token), hapus EXIF.
4. **Ekstraksi**: kirim gambar ke Claude dengan *tool/JSON schema* `ScanPageResult`:
   ```
   { questions: [{ n, prompt, promptLang, stemImageBoxes: [box], options: [{ key, text, imageBoxes: [box] }],
                   markedAnswer: key|null, answerEvidence: 'highlight'|'circle'|'tick'|'none', confidence: 0–1 }],
     pageWarnings: [string] }
   box = { x, y, w, h } dalam 0–1 relatif terhadap halaman
   ```
   Prompt menegaskan: kutip teks apa adanya, jangan mengarang pilihan yang tidak terbaca, `null` kalau ragu.
5. **Validasi**: `ScanPageResultSchema.parse` (Zod). Gagal atau `confidence` rendah → coba ulang dengan Sonnet sekali. Masih gagal → halaman ditandai untuk diisi manual.
6. **Potong gambar**: `sharp` memotong kotak dari gambar asli → WebP → `media`. Kunci jawaban yang distabilo **tidak** boleh ikut terlihat di gambar pilihan (aturan Kancil Pintar): area penanda jawaban diputihkan sebelum dipotong, sebisa mungkin; reviewer tetap mengecek.
7. **Draf**: buat `paper` (`origin = scan`, `publish_status = draft`), semua soal `status = draft`. Job → `needs_review`.
8. **Review** (`/studio/scans/:id`): gambar asli di kiri, soal hasil di kanan; ubah teks, geser/ubah kotak potongan gambar, pilih kunci, hapus soal yang salah baca. Soal baru bisa ditandai `ok` setelah dicek. Tombol "Terbitkan" memakai validasi yang sama dengan editor materi.
9. **Belajar dari koreksi** (opsional nanti): simpan perbedaan hasil OCR vs hasil review untuk memperbaiki prompt.

## Kualitas & pengujian

- Siapkan **set uji** 30–50 foto soal asli (berbagai kualitas HP, tulisan tangan, stabilo). Ukur: soal terdeteksi, teks benar, pilihan lengkap, kunci benar, kotak gambar tepat.
- Target awal sebelum dibuka ke publik: ≥ 90% soal terdeteksi lengkap, kunci yang ditandai terbaca ≥ 95%, dan **0** soal tayang tanpa review.
- Model dan prompt disimpan dengan versi (`model`, `prompt_version` di `scan_job`) supaya hasil bisa dibandingkan.

## Privasi

- Foto lembar soal bisa memuat nama/tulisan anak. UI meminta menutup nama; tetap anggap gambar sebagai data pribadi.
- Gambar dikirim ke Anthropic (AS) untuk diproses = **transfer data ke luar negeri**. Cantumkan di kebijakan privasi, minta persetujuan saat pertama kali memakai scan, dan cek ketentuan data API Anthropic yang berlaku (retensi, tidak dipakai untuk pelatihan pada API komersial).
- Gambar asli scan dihapus otomatis 30 hari setelah paket terbit/dibuang (hanya potongan gambar soal yang disimpan).
