# Devir belgesi

24 Aralık 2026 itibarıyla yazıldı. Proje başka bir Claude hesabına geçerken hazırlandı.

Bu depo herkese açıktır ve kökteki dosyalar siteyle birlikte yayınlanır. Bu belgeye, pull request metinlerine ve commit başlıklarına çocuğa ait bilgi, başka özel bilgi, belirteç veya parola yazılmaz.

## Amaç

Çocuklar için tarayıcıda çalışan Türkçe eğitici oyunlar. Site düz HTML, CSS ve JavaScript'ten oluşur; derleme adımı, paket ve sunucu yoktur.

| Sayfa | İçerik |
| --- | --- |
| `index.html` | Ana sayfa, dört oyun dünyasına bağlantı verir |
| `gezegen.html` ve `oyunlar/` | Oyun Gezegeni: her biri üç seviyeli kısa oyunlar (`main`'de 35, PR 2 ile 38) |
| `atlas.html` | Atlas, Bayrak Avı dahil |
| `yorunge.html` | Yörünge, blok kodlama |
| `patikod.html` | PatiKod |

## Sinan'ın kuralları ve kararları

- Birleştirme ve yayına alma kararı Sinan'ındır.
- Oyun Gezegeni'ne eklenen her oyun mevcutlarla aynı şekil ve kalitede olur (22 Aralık 2026). Uygulamada bu; üç seviye, parlak 3B kapak, yanlış cevapta Türkçe ipucu ve aynı görünüm olarak karşılandı.
- Sinan ile Türkçe yazışılır.

## Şu anki durum

- `main` ve `gh-pages` aynı commit'tedir (`e743aba`, 23 Aralık 2026). GitHub'ın yayın kayıtlarına göre site `gh-pages` dalından yayınlanır.
- 23 Aralık'taki son iki commit (Bayrak Avı, yeni bölüm menüsü ve yenilenen ana sayfa) bu Claude projesinin dışında yapıldı; ayrıntısı burada bilinmiyor.

### Dallar ve pull request'ler

| Dal | Durum |
| --- | --- |
| `main` | Varsayılan dal |
| `gh-pages` | Yayındaki site |
| `claude/project-thread-5rybuo` | PR 2, açık, birleştirilmedi |
| `claude/devir` | Bu belge |
| `fix/parca-birlestirme-merkez-20261222` | PR 1, 22 Aralık'ta birleşti |

## Yarım iş: PR 2

Üç yeni oyun (Devre Kurma, Sayı Piramidi, Kim Nerede?) ve şu düzeltmeleri getirir:

- Ayna Görüntüsü'nün Kolay seviyesi her turda tek şekil gösteriyordu.
- Yatay tablette bazı oyunların cevapları ekrana sığmıyordu.
- Rekorlar oyun kartlarında görünür, Parça Birleştirme'nin Orta ve Zor seviyeleri kısaldı, oyun içindeki logo Oyun Gezegeni'ne döner.

**Şu an birleşmez.** `main` ilerlediği için `index.html` çakışıyor, başka dosyada çakışma yok. Çözüm: `main`'deki yeni `index.html` olduğu gibi alınır, içindeki "35 OYUN" yazısı "38 OYUN" yapılır.

Denenmeyenler: sesler, gerçek tablet veya telefon, Parça Birleştirme'de parmakla sürükleme.

## Sinan'dan beklenen kararlar

1. PR 2 yayına alınsın mı?
2. Aşağıdaki yarım kalmış önizleme sayfası silinsin mi?
3. İsteğe bağlı: üç yeni oyunun Blender ile çizilen kapakları Canva görselleriyle değişsin mi? Canva'da üretilen dört görsel Sinan'ın Canva hesabında duruyor ve kullanılmadı. Claude'un çalışma ortamı Canva'nın indirme adreslerini (`media.canva.com`, `export-download.canva.com`) engellediği için indirilemedi.

## Test

```
node tests/gezegen.test.cjs
node tests/parca-birlestirme.test.cjs
node docs/devir/oyunlari-dene.cjs
```

- İlk ikisi tek tek çalıştırılır; `node --test tests/` hata verir.
- Üçüncüsü Playwright ister ve bütün oyunları üç seviyede sonuna kadar oynar. 24 Aralık'ta `main`'de 105/105, PR 2'de 114/114 tamamlandı.
- Depoda otomatik kontrol (CI) yoktur.

## Yayın

1. Değişiklik Sinan'ın onayıyla `main`'e birleşir.
2. Site `gh-pages`'ten yayınlandığı için `gh-pages` de `main` ile aynı commit'e ilerletilir. Yalnız `main`'e birleştirmek siteyi değiştirmez.
3. Değişen `.js` ve `.css` dosyalarının HTML'deki `?v=` sayısı artırılır, yoksa tarayıcı eski dosyayı gösterebilir.

## Yeni oyun ekleme

1. `assets/<oyun>.js` dosyasında `playRound()` yazılır. Gerekirse `assets/<oyun>.css` eklenir.
2. `oyunlar/<oyun>.html` mevcut bir oyunun sayfasından çoğaltılır.
3. `assets/anasayfa.js` içindeki listeye kart, `assets/kapak-N.webp` olarak 828x462 kapak eklenir.
4. `index.html`'deki oyun sayısı güncellenir, `tests/gezegen.test.cjs`'e kontrol eklenir.

Ortak dosyalar: `ortak.js` (simge, ses, tarayıcıda kayıt), `seviye.js` (seviyeler), `oyun.js` (turlar, puan, rekor), `etkinlik.js` (yardımcılar). Kayıt anahtarları değişirse oyuncuların rekorları kaybolur.

## Taşınan belgeler

- `docs/devir/oyunlari-dene.cjs`: bütün oyunları oynayan deneme.
- `docs/devir/kapak-sahnesi.py`: üç yeni kapağın Blender sahnesi. Yeni kapaklar için başlangıç noktasıdır.

Claude projesindeki deneme zip'i ve önizleme klasörü PR 2 dalından üretildiği için taşınmadı.

## claude.ai sayfaları

Bu projede yayınlanan tek sayfa: [Oyun Gezegeni önizleme](https://claude.ai/artifact/69yziqJdJNGxqiyQr9uBPE). Yalnız eski hesabın sahibi açabilir. Oyunların çoğu içinde yoktur, yerine PR 2 dalı kullanılmalıdır.

## Sıradaki işler

1. Sinan onaylarsa PR 2'deki çakışmayı çözmek, testleri çalıştırmak, birleştirmek ve `gh-pages`'i ilerletmek.
2. Üç yeni oyunu gerçek bir tablette sesli denemek.
