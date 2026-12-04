# Dokumen backend

Mulai dari [../backend-plan.md](../backend-plan.md) (ringkasan & keputusan), lalu:

1. [Stack & deployment](./01-stack-and-deployment.md)
2. [Arsitektur & struktur folder](./02-architecture.md)
3. [Model data & migrasi dari JSON](./03-data-model.md)
4. [Login, role, izin, dan edge case](./04-auth-and-roles.md)
5. [Materi (CRUD) & manajemen materi](./05-materials.md)
6. [Scan / upload soal jadi soal digital](./06-scan-ocr.md)
7. [Laporan](./07-reports.md)
8. [Desain API](./08-api.md)
9. [Keamanan, privasi, dan UU PDP](./09-security-privacy.md)
10. [Roadmap & kriteria selesai](./10-roadmap.md)

Bagian yang sudah dibangun ditandai ✅. Saat sebuah fitur selesai, centang
TODO-nya dan pindahkan aturan yang sudah pasti ke `AGENTS.md`.

Kode backend ada di [`apps/api`](../../apps/api) (lihat README di sana).
Daftar pekerjaan sudah/belum: **TODO** di `../backend-plan.md`.
