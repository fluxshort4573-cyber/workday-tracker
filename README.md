# WorkDay Tracker v2

**Çift tıkla, kullan.** Kurulum yok, sunucu yok.

## Başlat

`index.html` dosyasına çift tıkla → tarayıcıda açılır.

**Demo:** Giriş sayfasında "Demo ile Dene" butonuna bas — anında örnek verilerle dene.

## Yeni Özellikler (v2)

- **Akıllı uyarılar** — bütçe, katılım, sertifika süresi, maaş günü
- **Hızlı işlemler** — bugünü tek tıkla işaretle, haftayı toplu işaretle
- **Çalışma serisi** — ardışık çalışma günü sayacı 🔥
- **Bütçe takibi** — aylık harcama limiti ve uyarılar
- **Maaş günü sayacı** — maaşa kaç gün kaldı
- **Yedekleme** — JSON yedek al / geri yükle
- **CSV dışa aktarma** — Excel'de açılabilir raporlar
- **Arama & filtre** — geçmiş kayıtlarda hızlı arama
- **Otomatik not kaydı** — hatırlatmalar kendiliğinden kaydedilir
- **Yazdır** — raporları yazdır
- **Toast bildirimleri** — şık geri bildirimler
- **Koyu mod** — göz yormayan tema

## Sayfalar

| Dosya | İşlev |
|-------|-------|
| `index.html` | Giriş / Demo |
| `dashboard.html` | Ana sayfa + akıllı özet |
| `workdays.html` | Takvim + hızlı işlemler |
| `salary.html` | Maaş hesaplama |
| `reports.html` | Raporlar + yazdır/CSV |
| `history.html` | Geçmiş + arama |
| `finance.html` | Finans + bütçe |
| `certificates.html` | Sertifikalar + süre uyarısı |
| `settings.html` | Ayarlar + yedekleme |

## Veri Güvenliği

Veriler **tarayıcı localStorage**'ında saklanır. Önemli veriler için Ayarlar → **JSON Yedek İndir** kullan.

`client/` ve `server/` klasörleri eski sürüm — **kullanmana gerek yok**.
