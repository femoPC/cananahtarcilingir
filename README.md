<div align="center">

# 🔑 Can Elektrik Çilingir Anahtar

**Ümraniye Tatlısu'nun 2009'dan beri çilingiri — artık internette de.**

[![Canlı site](https://img.shields.io/badge/canl%C4%B1-cananahtarcilingir.com-ffb703?style=for-the-badge&logo=googlechrome&logoColor=101820)](https://cananahtarcilingir.com)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![Çerez yok](https://img.shields.io/badge/%C3%A7erez-yok-2ecc71?style=for-the-badge)](#-gizlilik-ve-güvenlik)

<br>

<img src="docs/masaustu.png" alt="Sitenin masaüstü görünümü" width="900">

</div>

---

## ✨ Bir bakışta

| | |
| --- | --- |
| 🎨 **Antrasit + pirinç** | Renk geçişli antrasit bölümler, anahtar rengi pirinç vurgular ve kırık beyaz zemin; sekme simgesi de pirinç zeminde antrasit anahtar |
| 🏛️ **Oda açılış ekranı** | Siteye ilk girişte (oturum başına bir kez) oda mührüyle *"Esnaf ve Sanatkârlar Odası'na kayıtlıyız"*; dokununca kapanır |
| 🎞️ **Kayan fotoğraflar** | Üstte 5 karelik, oklu ve noktalı, kendiliğinden kayan fotoğraf; telefonda parmakla kaydırılır |
| 🔐 **11 hizmet kartı + 28 iş** | Kapı açma, anahtar çoğaltma, barel, çelik kapı kilidi ve aksesuarları, cam kapı kilidi, kumanda pili… |
| 🏅 **Güvenceler** | Anahtarcılar ve Çilingirler Odası'na kayıtlı, yetkili servis, 2009'dan beri, kapıda kredi kartı |
| 🚪 **Çelik kapı markaları** | 8 markanın hepsi logolu (logolar dükkânın kendi marka afişinden); Kale büyük kartta, Yale, Mul-T-Lock, Keso, DAF, Yuma fotoğraflı |
| 💬 **Gerçek yorumlar** | Google'daki yorumlardan 6 tanesi, müşteri isimleri gizli; 4,4 puana tıklayınca tüm yorumlar açılır |
| ❓ **Sık sorulan sorular** | 8 soru; hem sayfada hem Google için yapılandırılmış veri (FAQPage) olarak |
| 📞 **Tek dokunuşla arama** | Telefonda ekranın altında hep duran *Hemen Ara · WhatsApp · Yol Tarifi* çubuğu |
| 📝 **WhatsApp talep formu** | Talep hazır mesaj olarak WhatsApp'a düşer; sunucuda hiçbir şey saklanmaz |
| 📈 **Canlı ziyaret sayacı** | *"Sitemiz bugün X kez ziyaret edildi"* — gerçek sayı, her gece 00:00'da sıfırlanır |
| 🖼️ **56'lık galeri** | Oklarla yana kayan iki sıra, sayaç ve ilerleme çubuğu; önce kilitler ve anahtarlar, dokununca büyük görünüm, videolar sayfada |

---

## 📸 Ekranlar

<table>
  <tr>
    <td align="center" colspan="2"><img src="docs/acilis.png" alt="Açılış ekranı" width="760"><br><sub><b>Açılış</b> — siteye ilk girişte oda kaydı</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/hizmetler.jpg" alt="Hizmetler"><br><sub><b>Yapabildiğimiz işler</b> — fotoğraflı hizmet kartları</sub></td>
    <td align="center" width="50%"><img src="docs/puan.jpg" alt="Yorumlar"><br><sub><b>Yorumlar</b> — Google puanı ve isimsiz gerçek yorumlar</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/markalar.jpg" alt="Markalar"><br><sub><b>Markalar</b> — çelik kapıda çalıştığımız markalar</sub></td>
    <td align="center" width="50%"><img src="docs/galeri.jpg" alt="Galeri"><br><sub><b>Galeri</b> — oklarla kayan iki sıra, dokununca büyür</sub></td>
  </tr>
</table>

<details>
<summary><b>Sayfanın tamamını gör</b></summary>
<br>
<img src="docs/tam-sayfa.jpg" alt="Sitenin tam sayfa görünümü">
</details>

---

## 🛠️ Nasıl çalışıyor

```mermaid
flowchart LR
    Z([Ziyaretçi]) -->|cananahtarcilingir.com| W{Cloudflare Worker}
    W -->|sayfa, fotoğraf, video| A[(public/)]
    W -->|/api/ziyaret| S[(Sayaç<br>gün → sayı)]
    Z -->|talep formu| WA([WhatsApp])
    Z -->|puana tıklayınca| G([Google yorumları])
    H([Her pazartesi]) -->|Google Haritalar'daki puan + yorum sayısı| A
    C([Her gün 07:00, anahtar varsa]) -->|Places API| P([Google puanı + yorum sayısı])
    P --> S
    W -->|/api/google| S
```

- **Site**, `public/` klasöründeki düz HTML/CSS/JS dosyalarından ibaret. Derleme, çerçeve, veritabanı yok; açılması hızlı, bozulacak parçası az.
- **Sayaç** tek bir Cloudflare Durable Object. Gün başına tek satır tutuyor (`2026-11-17 → 42`), o kadar. Sadece kendi sitemizden gelen istekleri sayıyor; başka sitelerden şişirilemiyor.
- **Talep formu** sunucuya hiç uğramıyor: bilgiler müşterinin kendi WhatsApp'ında hazır mesaj olarak açılıyor.
- **Google puanı ve yorum sayısı** her pazartesi haftalık kontrolde güncelleniyor. Claude'un zamanlanmış görevi Google Haritalar'daki işletme sayfasına bakıyor. Sayılar değiştiyse `node araclar/google-guncelle.mjs <puan> <yorum>` ile sayfayı güncelliyor, commit atıp canlıya alıyor. Yorum metni ya da isim alınmıyor, sadece iki sayı.
- **İsteğe bağlı günlük çekim:** `GOOGLE_API_KEY` tanımlanırsa Worker her gün 07:00'de (Türkiye saati) iki sayıyı Google'ın resmî Places API'sinden çekiyor ve sayfa açılınca `/api/google`'dan okuyor. Anahtar yoksa bu kısım devre dışı ve sayfadaki değerler (`const GOOGLE = { puan, yorum }`) görünüyor.

---

## 🧭 Yolculuk

Bu site tek bir oturumda, Google Haritalar sayfasındaki birkaç satırlık bilgiden çıkıp canlıya kadar geldi:

1. **Fikir** — Haritalar'daki işletme bilgisinden (adres, telefon, 42 yorum, 4,4 puan) koyu lacivert + kehribar renkli tek sayfalık bir tasarım.
2. **Odak** — Elektrik işleri çıkarıldı; site sadece **çilingir ve anahtar** anlatıyor.
3. **Rakamlar** — "2009'dan beri", Google puanı ve yorum sayısıyla sayarak gelen istatistik bandı.
4. **WhatsApp formu** — e-postaya düşen klasik form yerine, çilingirde hızın önemli olduğu için WhatsApp'a düşen form seçildi.
5. **Galeri** — Haritalar'daki 62 öğenin hepsi tarandı. İşletmeye ait **56** fotoğraf ve video siteye kondu; müşterilerin yüklediği fotoğraflar izinsiz kullanılmasın diye dışarıda bırakıldı.
6. **Alan adı** — `cananahtarcilingir.com` Cloudflare'den alındı, site Cloudflare Workers'a yüklendi, HTTPS otomatik.
7. **Sayaç** — önce "günde bir kişi bir kez", sonra her girişte artan haliyle canlı ziyaret sayacı.
8. **İnce ayar** — kısmi dolu beşinci yıldız, Google yorumlarına giden linkler, 7/24 çalışma saatleri.
9. **Yeni tasarım** — petrol yeşili ve pirinç paleti; fotoğraflı hizmet kartları, oda ve yetkili servis rozetleri, fotoğraflarla orantılı marka bölümü, isimsiz Google yorumları, sık sorulan sorular ve arama motorları için hizmet bölgesi metni.
10. **Oda ve kayan fotoğraflar** — siteye ilk girişte oda kaydı ekranı, üstte oda şeridi, oklu kayan fotoğraf ve oklarla kayan galeri; markalar bölümü çelik kapı odaklı hâle geldi, kumanda kopyalama çıkarıldı.
11. **Kapıda kilit ve anahtar** — kapı fotoğrafları, dükkânın kendi kapı açma ve cam kapı videolarından alınan, kapıda kilit ve anahtarın göründüğü karelerle değiştirildi (`public/fotograflar/isler/`).
12. **Logolar ve bölgeler** — markaların hepsine logo eklendi, Keso'ya anahtarlı silindir fotoğrafı kondu; hizmet bölgeleri Tatlısu, Atakent, Mehmet Akif, Atatürk, Şerifali ve Ataşehir olarak daraltıldı.
13. **Antrasit + pirinç** — beş premium palet denendi; düzen aynı kalarak antrasit + pirinç seçildi. Sekme ve telefon ana ekranı simgesi eklendi (`public/favicon.svg`, `favicon-32.png`, `icon-192.png`, `apple-touch-icon.png`).
14. **Kumanda pili** — oto kumandası, otopark, bariyer ve garaj kumandalarına pil takma hizmeti eklendi (hizmet kartı, iş listesi, SSS ve yapılandırılmış veri).

---

## 🔒 Gizlilik ve güvenlik

- **Çerez yok, takip kodu yok, reklam yok.** Ziyaretçinin cihazına hiçbir şey kaydedilmiyor.
- **Kişisel veri toplanmıyor.** Sayaç IP ya da kimlik tutmuyor; form bilgileri hiçbir sunucuda saklanmıyor.
- Güvenlik başlıkları (`public/_headers`): sayfanın başka sitelere gömülmesi engelli, kamera/mikrofon/konum izni kapalı.
- Müşteri fotoğrafları (`musteri-fotograflari/`, `yukleyeni-belirsiz/`) `.gitignore` ile bu deponun dışında tutuluyor.

---

## 📁 Klasörler

```
├── public/              # Sitenin kendisi (olduğu gibi yayınlanır)
│   ├── index.html       # Tüm sayfa: tasarım, metinler, form, sayaç satırı
│   ├── galeri.js        # Galerideki 56 fotoğraf/videonun listesi
│   ├── _headers         # Güvenlik başlıkları
│   └── fotograflar/     # Galeri dosyaları
├── araclar/             # google-guncelle.mjs: Google puanı ve yorum sayısını sayfaya yazar
├── src/index.js         # Ziyaret sayacı (Cloudflare Worker + Durable Object)
├── wrangler.jsonc       # Cloudflare ayarları: alan adları, sayaç
└── docs/                # Bu sayfadaki ekran görüntüleri
```

---

## 🚀 Çalıştırma ve yayınlama

```bash
npm install        # bir kez
npm run dev        # http://localhost:8787 — yerel sayaç canlıdakinden ayrıdır
```

```bash
npx wrangler login # bir kez, tarayıcıdan Cloudflare izni
npx wrangler secret put GOOGLE_API_KEY # isteğe bağlı: günlük Google çekimi için Places API (New) anahtarı
npm run deploy     # canlıya yükler
```

### Sık değişen yerler

| Ne | Nerede |
| --- | --- |
| Telefon / WhatsApp | `public/index.html` içinde `905323810212` geçen yerler |
| Google puanı, yorum sayısı | Her pazartesi otomatik. Elle: `node araclar/google-guncelle.mjs 4.4 44` (sayfadaki tüm yazıları, istatistik bandını ve yıldız doluluğunu günceller) |
| Çalışma saatleri | `public/index.html` → iletişim kartı, *Çalışma Saatleri* satırı, `openingHoursSpecification` |
| Galeri | `public/galeri.js` (liste), `public/index.html` → `SONA` (sıralama) |
| Sık sorulan sorular | `public/index.html` → `SSS` listesi |
| Açılış ekranı | `public/index.html` → `#acilis` (süre: `setTimeout(kapat, 2600)`) |
| Kayan fotoğraflar | `public/index.html` → `#kaydirici` içindeki `.slide`'lar |
| Marka görselleri ve logolar | `public/fotograflar/markalar/`, `public/fotograflar/logolar/` |
| Hizmet bölgeleri | `public/index.html` → `.areas` listesi, `areaServed`, SSS'deki bölge cevabı |
| Yorumlar, markalar, hizmet bölgeleri | `public/index.html` → `#yorumlar`, `#markalar`, `.seo` bölümleri |

---

## ✅ Yapılacaklar

- [ ] Cloudflare'de **Her Zaman HTTPS Kullan** ayarını aç
- [ ] Google İşletme Profili'nde saatleri **7/24** yap (şu an Pzt 09:00 görünüyor)
- [ ] Google İşletme Profili'ne site adresini ekle
- [ ] Talep formunu telefondan gerçek bir mesajla dene
- [ ] Dükkânın güncel fotoğraflarını çekip galeriye ekle

<div align="center">
<br>
<sub>Tatlısu, Aracı Sk. 12/A D:2, 34774 Ümraniye / İstanbul · <a href="tel:+905323810212">0532 381 02 12</a></sub>
</div>
