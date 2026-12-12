# Setup form feedback Lil Prince → Google Sheet (±10 menit, sekali saja)

Form: https://bezzier-beep.github.io/lil-prince/feedback/
Jawaban customer masuk ke Google Sheet milik kamu sendiri lewat Google Apps Script (gratis, tanpa server).

## 1. Bikin Sheet
1. Buka https://sheets.new (pakai akun Google bisnis Lil Prince).
2. Kasih nama, misalnya **Feedback Lil Prince**.

## 2. Tempel script
1. Di Sheet: menu **Ekstensi → Apps Script**.
2. Hapus isi `Code.gs`, lalu tempel seluruh isi file
   https://raw.githubusercontent.com/Bezzier-beep/lil-prince/main/feedback/apps-script.gs
3. Klik ikon simpan (💾).

## 3. Siapkan tab otomatis
1. Di dropdown fungsi (atas, sebelah tombol Run), pilih **setupSheet**, lalu klik **Run**.
2. Google akan minta izin: **Review permissions → pilih akun → Advanced → Go to (unsafe) → Allow**.
   (Muncul "unsafe" karena script-nya buatan sendiri, bukan dari Google. Aman.)
3. Balik ke Sheet: sekarang ada tab **Responses** (data mentah) dan **Ringkasan** (rata-rata skor + NPS, otomatis update).

## 4. Deploy jadi Web App
1. Di Apps Script: **Deploy → New deployment**.
2. Klik ikon gerigi → pilih **Web app**.
3. Isi:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. **Deploy**, lalu salin **Web app URL** (bentuknya `https://script.google.com/macros/s/.../exec`).

## 5. Sambungkan ke form
Kirim URL tadi ke Claude di thread ini, nanti dipasang. Atau pasang sendiri:
buka `feedback/index.html` di GitHub → ikon pensil → cari `const SCRIPT_URL = "";` →
isi URL di antara tanda kutip → **Commit changes**. Tunggu ±1 menit, lalu tes isi form sekali dan cek tab Responses.

## Catatan
- Kalau nanti script diubah, pakai **Deploy → Manage deployments → Edit → Version: New version** supaya URL-nya tetap sama.
- QR di meja/kasir bisa dibedakan: `.../feedback/?src=kasir` atau `?src=meja&meja=3`. Kolom *Sumber QR* dan *Meja* di Sheet akan terisi otomatis.
- Kalau sinyal customer putus, jawaban disimpan dulu di HP-nya dan dikirim ulang begitu online lagi di halaman yang sama.
- Data kontak (nama, WA/IG) hanya terisi kalau customer mau. Jaga Sheet ini tetap private.
