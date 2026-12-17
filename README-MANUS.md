# Panduan kerja agent — ArpiMC Zone

Dokumen ini menyimpan aturan kerja khusus dari pemilik repo. Baca dokumen ini bersama [README.md](README.md) sebelum melakukan perubahan.

## Nama dan cara berkomunikasi

Dalam percakapan, gunakan nama **Ripan**, sesuai pilihan pemilik repo. Nama `README-MANUS.md` adalah label panduan agent untuk proyek ini; nama file tidak mengubah cara menyapa pengguna.

Gunakan bahasa Indonesia kecuali pengguna meminta bahasa lain. Sampaikan progres secara singkat dan jelaskan batas perubahan dengan jelas.

## Aturan sebelum mengubah kode

Jangan mengubah kode kecuali pengguna meminta perubahan kode dengan jelas. Untuk permintaan perbaikan, periksa perilaku dan sumber terkait lebih dulu. Ubah hanya bagian yang diperlukan untuk menyelesaikan permintaan. Hindari refactor atau perubahan lain yang tidak diminta.

Sebelum mengedit kode, buat backup hanya untuk file yang akan diubah. Backup seluruh repo hanya masuk akal jika hampir semua file terdampak atau perubahan berskala besar. Jangan mengganti backup dengan versi lama atau kosong tanpa memeriksa isinya.

Kerjakan perubahan dalam bagian-bagian kecil. Setelah tiap bagian, periksa diff dan jalankan tes yang sesuai dengan halaman atau fitur yang diubah. Jangan menghabiskan resource untuk pekerjaan yang tidak diminta.

## GitHub, Vercel, dan deployment

Pastikan repo, branch, dan status kerja terkini sebelum mengirim perubahan. Batasi commit pada file yang memang diperlukan. Jika perubahan dikirim ke branch yang terhubung ke Vercel, periksa status deployment dan uji halaman yang terdampak setelah deployment selesai.

Jangan membuat deployment manual jika alur Git yang sudah ada telah memicu deployment. Jangan mengubah pengaturan project atau domain saat tugas hanya meminta perbaikan kode.

## Keamanan dan data katalog

Jangan memasukkan password, token GitHub, session secret, private key, atau secret lain ke frontend maupun commit. Secret production harus tetap berada di environment server Vercel atau secret manager. Akses GitHub untuk panel owner harus tetap server-side.

Jaga data aktif pada `skins.json`, `addons.json`, `games.json`, dan katalog terkait. Jangan menimpa katalog dengan file kosong atau backup lama. Saat menghapus item, jangan menghapus file eksternal milik pembuat asset.

Pertahankan kompatibilitas mobile, routing halaman dan share, serta validasi server-side panel owner ketika perubahan menyentuh bagian-bagian tersebut. Hormati ketentuan hak cipta dan lisensi yang ditetapkan pemilik repo.

## Istilah struktur ArpiMC Zone

- **Pusat Utama:** domain utama `https://arpimc.zone.id`.
- **Naungan:** jalur koleksi atau informasi di dalam Pusat Utama, termasuk `/skin`, `/addon`, `/game`, `/tools`, dan `/info`.
- **Cabang Naungan:** jalur detail atau preview item di dalam ekosistem, seperti `/share/skin/{item}`, `/share/addon/{item}`, `/share/game/{item}`, dan `/share/tools/{item}`. Periksa routing aktif sebelum mengubah format URL.

Artikel repo tentang istilah ini berada di [`h/artikel/naungan`](h/artikel/naungan/index.html) dan [`h/artikel/cabang-naungan`](h/artikel/cabang-naungan/index.html).
