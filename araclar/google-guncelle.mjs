// Sayfadaki Google puanını ve yorum sayısını tek komutla günceller.
// Kullanım: node araclar/google-guncelle.mjs 4.4 44
// Değişen yerler (public/index.html): const GOOGLE satırı, data-g yazıları, aria-label'lar, kısmi dolu beşinci yıldız.
// Sayılar aynıysa dosyaya dokunmaz ve "değişiklik yok" yazar. Bir kalıp bulunamazsa hiçbir şey yazmadan hata verir.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DOSYA = fileURLToPath(new URL("../public/index.html", import.meta.url));

const [puanArg, yorumArg] = process.argv.slice(2);
const puan = Math.round(Number(String(puanArg).replace(",", ".")) * 10) / 10;
const yorum = Number(yorumArg);
if (!(puan >= 1 && puan <= 5) || !Number.isInteger(yorum) || yorum < 1) {
  console.error("Kullanım: node araclar/google-guncelle.mjs <puan 1-5> <yorum sayısı>");
  process.exit(1);
}

const puanYazi = puan.toFixed(1).replace(".", ",");
const dolu = Math.round(Math.min(Math.max(puan - 4, 0), 1) * 100) + "%";

const eski = readFileSync(DOSYA, "utf8");
let yeni = eski;

// [kalıp, yerine, en az kaç yerde bulunmalı]
const degisiklikler = [
  [/const GOOGLE = \{ puan: [\d.]+, yorum: \d+ \};/g, `const GOOGLE = { puan: ${puan}, yorum: ${yorum} };`, 1],
  [/(data-g="puan">)\d,\d(<)/g, `$1${puanYazi}$2`, 3],
  [/(data-g="sayi">)\d+(<)/g, `$1${yorum}$2`, 4],
  [/Google'daki \d+ yorumu/g, `Google'daki ${yorum} yorumu`, 1],
  [/Google puanı \d,\d — \d+ yorumu/g, `Google puanı ${puanYazi} — ${yorum} yorumu`, 1],
  [/5 üzerinden \d,\d yıldız/g, `5 üzerinden ${puanYazi} yıldız`, 1],
  [/(<linearGradient id="kismiYildiz">)<stop offset="\d+%"( stop-color="currentColor"\/>)<stop offset="\d+%"/g,
    `$1<stop offset="${dolu}"$2<stop offset="${dolu}"`, 1],
];

for (const [kalip, yerine, enAz] of degisiklikler) {
  const bulunan = (yeni.match(kalip) || []).length;
  if (bulunan < enAz) {
    console.error(`Kalıp bulunamadı (${bulunan}/${enAz}): ${kalip}. Sayfa yapısı değişmiş olabilir; dosyaya dokunulmadı.`);
    process.exit(2);
  }
  yeni = yeni.replace(kalip, yerine);
}

if (yeni === eski) {
  console.log(`değişiklik yok (puan ${puanYazi}, ${yorum} yorum)`);
} else {
  writeFileSync(DOSYA, yeni, "utf8");
  console.log(`güncellendi: puan ${puanYazi}, ${yorum} yorum`);
}
