# 7. Laporan

Semangatnya sama dengan sekarang: **penyemangat, bukan rapor**. Tidak ada
peringkat antar anak, tidak ada klaim "siap OSN". Angka selalu dihitung dari
data (`attempt`, `practice_session`), tidak diketik.

## Untuk orang tua (per anak)

| Bagian | Isi | Sumber |
| --- | --- | --- |
| Ringkasan | Sesi minggu ini, soal dijawab, % benar, hari aktif berturut-turut | `practice_session` (mode `full`/`shuffled`) |
| Per mata pelajaran & level | % benar dan jumlah soal per subject × level, tren 4/12 minggu | join `paper` |
| Per paket | Skor terbaik, terakhir, berapa kali; tombol "ulangi yang salah" | sama seperti kartu sekarang |
| Soal yang sering salah | 10 soal dengan salah terbanyak, langsung bisa dilatih | `attempt.correct = false` |
| Kemampuan (opsional) | Kalau soal diberi label `skill`: berhitung, bentuk, kosakata, … | `question_skill` |

Sesi `focused` (ulangi yang salah) dihitung sebagai aktivitas, tapi **tidak**
masuk ke skor terbaik atau % per paket (aturan yang sama dengan sekarang).

## Untuk pembuat materi

- Berapa kali paket dikerjakan, rata-rata skor, soal dengan % benar terendah (mungkin kuncinya salah atau soalnya membingungkan), soal yang paling sering memakai "coba lagi".
- Hanya angka agregat; pembuat materi **tidak** melihat data anak orang lain.

## Untuk admin

- Pemakaian: user aktif, sesi per hari, paket terpopuler, scan per bulan dan biayanya.
- Kualitas: soal OSN dengan % benar sangat rendah (kandidat dicek ulang).

## Teknis

- Query langsung ke tabel dengan index yang tepat sudah cukup untuk awal (ribuan sesi).
- Kalau lambat: *materialized view* `child_daily_stats` (child_id, tanggal, subject, level, answered, correct) yang di-refresh tiap jam oleh job terjadwal di worker (BullMQ), atau tabel ringkasan yang di-update saat sesi selesai.
- Zona waktu laporan: `Asia/Jakarta` default (disimpan per user nanti).
- Ekspor: CSV (langsung) dan PDF (job di worker, dirender dari halaman laporan yang sama). Grafik mengikuti design system situs.
