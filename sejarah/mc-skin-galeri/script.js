const snapshotDate = '24 Oktober 2026';
const pageUpdated = '15 Desember 2026';
const skins = [
  {nama:'SKIN COWOK | CR KEYY', kategori:'cowok', gambar:'https://files.catbox.moe/t67bak.jpg', unduh:'https://www.mediafire.com/file/aym95o7ggnq4ux8/1001479345.png/file'},
  {nama:'SKIN COWOK | CR REFIN', kategori:'cowok', gambar:'https://files.catbox.moe/t7z8wa.jpg', unduh:'https://drive.google.com/file/d/1SAy5QBTqJvXsqSeQvCd7lyJfZOHUei0q/view?usp=drivesdk'},
  {nama:'SKIN COWOK | CR AIKO', kategori:'cowok', gambar:'https://files.catbox.moe/35f063.jpg', unduh:'https://www.mediafire.com/file/201i3tz5e2ksk68/voteskincb.png/file'},
  {nama:'SKIN COWOK | CR FIIN', kategori:'cowok', gambar:'https://files.catbox.moe/w2x9fk.jpg', unduh:'https://www.mediafire.com/file/bce9a8scineo02y/f3aa3730c589d3bcb421e6778d46d115f5e14342(Copy).png/file'},
  {nama:'SKIN CEWEK | CR SALL', kategori:'cewek', gambar:'https://files.catbox.moe/y8r5gp.jpg', unduh:'https://www.mediafire.com/file/3gbpxyhxf1umkze/SkinseedSkin_1786091642855.png/file'},
  {nama:'SKIN PVP | CR ARPI', kategori:'pvp', gambar:'https://files.catbox.moe/pdm86w.jpg', unduh:'https://www.mediafire.com/file/ewqa0d7rlryjkkp/Skin117.png/file'},
  {nama:'SKIN COWOK | CR KALSKIN', kategori:'cowok', gambar:'https://files.catbox.moe/ctck66.jpg', unduh:'https://www.mediafire.com/file/olmgp8c40cdgi3n/alex+(1)+(9).png/file'},
  {nama:'SKIN COWOK | CR UNKNOWN', kategori:'cowok', gambar:'https://files.catbox.moe/1aptuo.jpg', unduh:'https://www.mediafire.com/view/ck9ls5hnhcsew7r/skin.png/file'},
  {nama:'SKIN COWOK | CR KYZEN', kategori:'cowok', gambar:'https://files.catbox.moe/gvtbb0.jpg', unduh:'https://www.mediafire.com/file/1536duap9r6s8c6/skin.1-1.png/file'},
  {nama:'SKIN COWOK | CR GOJO', kategori:'cowok', gambar:'https://files.catbox.moe/t6e5as.jpg', unduh:'https://www.mediafire.com/view/9ekmpmr9ru5qpno/1000518867.png/file'},
  {nama:'SKIN COWOK | CR UNKNOWN', kategori:'cowok', gambar:'https://files.catbox.moe/6x14it.jpg', unduh:'https://www.mediafire.com/file/hbtzp83rft4e7ai/SkinseedSkin_1773936145813.png/file'}
];

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const grid = document.querySelector('#skin-grid');
document.querySelector('#total-skins').textContent = skins.length;
grid.innerHTML = skins.map((skin) => `
  <article class="skin-card">
    <img src="${esc(skin.gambar)}" alt="${esc(skin.nama)}" class="skin-img" loading="lazy">
    <div class="skin-info">
      <h3 class="skin-name">${esc(skin.nama)}</h3>
      <p class="skin-desc">Kategori: ${esc(skin.kategori)} · Data dari snapshot awal MC Skin Galeri.</p>
      <p class="skin-date">📅 Snapshot: ${snapshotDate}<br>↻ Halaman diperbarui: ${pageUpdated}</p>
      <a href="${esc(skin.unduh)}" target="_blank" rel="noopener noreferrer" class="btn-download">⬇️ Download Skin</a>
    </div>
  </article>`).join('');
