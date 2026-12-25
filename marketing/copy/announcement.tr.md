# Flarum 2 için Alpine: aynı Flarum, üyelerin kalmak isteyeceği bir forum

_Önce `cards/tr/01-home.jpg`, ardından 02, 03 ve 04 eklenir._

---

Flarum'u hızlı ve sade olduğu için seviyorum. Ama yeni kurulmuş iki Flarum forumunu yan yana koyun, hangisi hangisi anlamak zor. Üyelerin ilk istediği özelliklerin her biri de ayrı bir eklenti: Bul, birbirine uydur, güncel tut.

**Alpine** buna verdiğim yanıt: Flarum 2'nin her sayfasını yeniden tasarlayan ve bu özellikleri tek bir tasarımla getiren bir tema. Tartışmalarınız, üyeleriniz ve ayarlarınız olduğu yerde kalır.

## Nereden nereye

| | Flarum | Alpine ile |
| --- | --- | --- |
| **Ana sayfa** | Başlıklardan oluşan bir liste | Özetler, katılımcılar, istatistikler, popüler etiketler |
| **Tartışma** | Tek sütunda yanıtlar | Gönderinin yanında yazarı, benzer tartışmalar, paylaşım |
| **Sorular** | Yanıtı bulmak için hepsini okuyun | En iyi cevap, sorunun hemen altında (Pro) |
| **Teşekkür** | Beğeni ya da bir yanıt | Altı tepki (Pro) |
| **Etiketler** | Renkli bloklar | Simgesi ve son tartışmasıyla kartlar |
| **Telefon** | Aynı sayfanın dar hali | Alt sekme çubuğu ve başparmağa göre düzen |

## Free, temanın tamamı

Deneme sürümü değil: açık ve koyu modda her sayfa, telefon düzeni, gezinme çubuğu ve alt bilgi, yasal sayfalar ve çerez onayı, taslaklar, bilgi kutuları ve spoiler, benzer tartışmalar, kod kopyalama, görsel görüntüleyici, arama etiketleri ile site haritası ve klavye kısayolları. Türkçe ve İngilizce.

## Pro, topluluğunuzu ve markanızı ekler

En iyi cevap, tepkiler, görüntülenme sayıları, üye seviyeleri, profil kartları, üyeler sayfası, sekiz vurgu rengi, duyuru çubuğu, ana sayfada çağrı düğmesi, içindekiler ve daha fazla kenar çubuğu kartı. Alan adı başına bir lisans; aldığınız sürümleri süresiz kullanırsınız.

## 1.0 yalnızca başlangıç

Alpine aktif olarak geliştiriliyor. Düzeltmeler, yeni özellikler ve yeni Flarum sürümleriyle uyumluluk normal Composer güncellemesi olarak gelir; her değişiklik herkese açık sürüm notlarında. En değerli katkı, forumunuzda neyin eksik olduğunu söylemeniz. Lütfen yazın.

## Kurulum

```bash
composer require tedem/flarum-alpine
php flarum cache:clear
```

Yönetim panelinde **Temalar** altından **Alpine**'i etkinleştirin. Flarum 2.0+ ve `sodium` eklentili PHP 8.3+ gerekir.

Alpine'in Free sürümü ücretsizdir ama açık kaynak değildir; lisans metni depodadır. Takip yoktur, Pro anahtarları kendi sunucunuzda kontrol edilir.

- Kod, sürüm notları ve lisans: https://github.com/tedem/flarum-alpine
- Sorular ve fikirler: https://discord.gg/mqz69yKKhY
