// Can Elektrik Çilingir Anahtar — site + "bugün görüntüleyen" sayacı + günlük Google puanı.
// public/ klasöründeki dosyalar olduğu gibi sunulur; sadece /api/* bu kodla çalışır.
// Sayaç her sayfa açılışında 1 artar; hiçbir kişisel bilgi (IP, çerez) saklamaz, sadece "gün → sayı" tutar.
// Google puanı ve yorum sayısı günde bir kez Google'ın resmî Places API'sinden çekilir (yorum metni ya da isim alınmaz).
import { DurableObject } from "cloudflare:workers";

// Sayaç sadece bu adreslerden açılan sayfalardan artırılabilir (localhost: bilgisayarda deneme için).
const IZINLI_ALANLAR = ["cananahtarcilingir.com", "www.cananahtarcilingir.com", "localhost", "127.0.0.1"];

// Google'da işletmeyi bulmak için (yer kimliği bir kez bulunur, sonra saklanır)
const ISLETME_ARAMA = "Can Elektrik Çilingir Anahtar Tatlısu Ümraniye";
const ISLETME_KONUM = { latitude: 40.9986236, longitude: 29.1380394 };

// Google verisi bu kadar eskiyse, siteye giren ilk ziyaretçide arka planda yenilenir (günlük çekim kaçarsa diye)
const ESKI_SAYILIR_MS = 26 * 60 * 60 * 1000;
// Başarısız denemeler arasında en az bu kadar beklenir (Google'a gereksiz istek gitmesin)
const DENEME_ARALIGI_MS = 60 * 60 * 1000;

// Türkiye saatine göre bugünün tarihi (YYYY-AA-GG)
function bugun() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export class Sayac extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS gunluk (tarih TEXT PRIMARY KEY, sayi INTEGER NOT NULL)"
    );
    // Küçük ayarlar: Google verisi, Google yer kimliği, son deneme zamanı
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS ayar (anahtar TEXT PRIMARY KEY, deger TEXT NOT NULL)"
    );
  }

  artir(tarih) {
    this.ctx.storage.sql.exec(
      "INSERT INTO gunluk (tarih, sayi) VALUES (?, 1) ON CONFLICT(tarih) DO UPDATE SET sayi = sayi + 1",
      tarih
    );
    return this.oku(tarih);
  }

  oku(tarih) {
    const satirlar = this.ctx.storage.sql
      .exec("SELECT sayi FROM gunluk WHERE tarih = ?", tarih)
      .toArray();
    return satirlar.length ? satirlar[0].sayi : 0;
  }

  ayarOku(anahtar) {
    const s = this.ctx.storage.sql.exec("SELECT deger FROM ayar WHERE anahtar = ?", anahtar).toArray();
    return s.length ? JSON.parse(s[0].deger) : null;
  }

  ayarYaz(anahtar, deger) {
    this.ctx.storage.sql.exec(
      "INSERT INTO ayar (anahtar, deger) VALUES (?, ?) ON CONFLICT(anahtar) DO UPDATE SET deger = excluded.deger",
      anahtar,
      JSON.stringify(deger)
    );
  }

  // Aynı anda iki yenileme başlamasın: son denemeden bu yana yeterince zaman geçtiyse "deneme hakkı" verir
  denemeHakki(simdi, zorla) {
    const son = this.ayarOku("google_son_deneme") || 0;
    if (!zorla && simdi - son < DENEME_ARALIGI_MS) return false;
    this.ayarYaz("google_son_deneme", simdi);
    return true;
  }
}

function json(veri, durum = 200) {
  return new Response(JSON.stringify(veri), {
    status: durum,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function sayacNesnesi(env) {
  return env.SAYAC.get(env.SAYAC.idFromName("site"));
}

// Google Places API (New): işletmenin yer kimliğini bulur (sadece ilk seferde)
async function yerKimligiBul(env) {
  const yanit = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Goog-Api-Key": env.GOOGLE_API_KEY,
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({
      textQuery: ISLETME_ARAMA,
      languageCode: "tr",
      locationBias: { circle: { center: ISLETME_KONUM, radius: 500 } },
    }),
  });
  if (!yanit.ok) throw new Error("Google arama hatası: " + yanit.status + " " + (await yanit.text()).slice(0, 300));
  const veri = await yanit.json();
  const yer = (veri.places || [])[0];
  if (!yer || !yer.id) throw new Error("Google'da işletme bulunamadı");
  return yer.id;
}

// Puanı ve yorum sayısını Google'dan çekip saklar. zorla: deneme aralığını beklemeden çalış (günlük çekim).
async function googleGuncelle(env, zorla = false) {
  if (!env.GOOGLE_API_KEY) return { hata: "GOOGLE_API_KEY tanımlı değil" };
  const nesne = sayacNesnesi(env);
  if (!(await nesne.denemeHakki(Date.now(), zorla))) return { atlandi: "son denemenin üzerinden bir saat geçmedi" };

  try {
    let yerId = env.GOOGLE_PLACE_ID || (await nesne.ayarOku("google_yer_id"));
    if (!yerId) {
      yerId = await yerKimligiBul(env);
      await nesne.ayarYaz("google_yer_id", yerId);
    }
    const yanit = await fetch("https://places.googleapis.com/v1/places/" + encodeURIComponent(yerId), {
      headers: { "X-Goog-Api-Key": env.GOOGLE_API_KEY, "X-Goog-FieldMask": "rating,userRatingCount" },
    });
    if (!yanit.ok) throw new Error("Google ayrıntı hatası: " + yanit.status + " " + (await yanit.text()).slice(0, 300));
    const { rating, userRatingCount } = await yanit.json();
    // Saçma bir değer gelirse eski değer korunur
    if (!(rating >= 1 && rating <= 5) || !Number.isInteger(userRatingCount) || userRatingCount < 1) {
      throw new Error("Google'dan beklenmeyen değer: " + JSON.stringify({ rating, userRatingCount }));
    }
    const kayit = { puan: Math.round(rating * 10) / 10, yorum: userRatingCount, guncelleme: new Date().toISOString() };
    await nesne.ayarYaz("google", kayit);
    return kayit;
  } catch (e) {
    console.error(e.message);
    return { hata: e.message };
  }
}

export default {
  async fetch(istek, env, ctx) {
    const url = new URL(istek.url);

    if (url.pathname === "/api/ziyaret") {
      const sayac = sayacNesnesi(env);
      const tarih = bugun();

      if (istek.method === "GET") {
        return json({ tarih, sayi: await sayac.oku(tarih) });
      }

      if (istek.method === "POST") {
        // Başka sitelerden sayaç şişirilmesin diye sadece kendi adresimizden gelen istekleri say.
        let alan = "";
        try { alan = new URL(istek.headers.get("origin") || "").hostname; } catch {}
        if (!IZINLI_ALANLAR.includes(alan)) {
          return json({ hata: "izin yok" }, 403);
        }
        return json({ tarih, sayi: await sayac.artir(tarih) });
      }

      return json({ hata: "desteklenmiyor" }, 405);
    }

    // Sayfanın gösterdiği güncel Google puanı ve yorum sayısı
    if (url.pathname === "/api/google") {
      if (istek.method !== "GET") return json({ hata: "desteklenmiyor" }, 405);
      const kayit = await sayacNesnesi(env).ayarOku("google");
      const eski = !kayit || Date.now() - Date.parse(kayit.guncelleme) > ESKI_SAYILIR_MS;
      // Günlük çekim kaçtıysa ziyaretçiyi bekletmeden arka planda yenile
      if (eski && env.GOOGLE_API_KEY) ctx.waitUntil(googleGuncelle(env));
      if (!kayit) return json({ hata: "henüz veri yok" }, 404);
      return json(kayit);
    }

    return env.ASSETS.fetch(istek);
  },

  // Günlük zamanlanmış çalışma (wrangler.jsonc → triggers.crons)
  async scheduled(olay, env, ctx) {
    ctx.waitUntil(googleGuncelle(env, true));
  },
};
