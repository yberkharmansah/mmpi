# MMPI Web Uygulamasi

Vue 3, Vite, TypeScript ve Pinia ile gelistirilmis, MMPI soru akisini dijital ortamda daha okunabilir ve kullanici dostu hale getirmeyi hedefleyen bir web uygulamasi.

Bu proje:

- uzun soru setini tek tek ve odakli kartlar halinde sunar,
- kullaniciya test sonucu icin ozet bir profil ekrani verir,
- test gecmisini kullanici bazli olarak tarayici icinde saklar,
- ve resmi klinik yorumun yerini almayan, egitsel nitelikte bir sonuc onizlemesi uretir.

## Onemli Not

Bu uygulama profesyonel bir MMPI/MMPI-2 test platformunun birebir kopyasi degildir.

- Sonuc hesaplama katmani, yerel soru setine dayali yaklasik bir model kullanir.
- Resmi norm tablolari, uniform T puanlari ve tam klinik gecerlilik yapisi bu projede yer almamaktadir.
- Uretilen tum sonuc ve yorumlar profesyonel bir psikolog veya psikiyatrist tarafindan degerlendirilmelidir.

## Ekranlar

### 1. Giris Ekrani

- Demoya uygun basit oturum acma akisi
- Test yapisi, sure ve kullanim notlari
- Modern, klinik ve okunakli bir giris deneyimi

### 2. Test Ekrani

- Tek soru odakli kart arayuzu
- Saga kaydir = `Dogru`
- Sola kaydir = `Yanlis`
- Klavye kisayollari destegi
- Ilerleme cubugu, oturum ritmi ve hizli yonlendirmeler

### 3. Sonuc Ekrani

- Gecerlilik notlari
- Klinik olcek grafigi
- Detayli olcek kartlari
- Kisiye yonelik mini analiz
- Profesyonel degerlendirme uyarisi

### 4. Profil ve Gecmis Ekrani

- Kullaniciya ait onceki testlerin listesi
- Son tamamlanan testin ozeti
- Gecmisten bir sonucu yeniden acabilme

## Ozellikler

- Vue 3 Composition API
- Vite ile hizli gelistirme deneyimi
- Pinia ile durum yonetimi
- Tailwind CSS 4 tabanli arayuz stilleri
- Yerel test gecmisi saklama (`localStorage`)
- Kullanici bazli sonuc gecmisi
- Grafik tabanli sonuc sunumu
- Mobil uyumlu duzen

## Puanlama Hakkinda

Projede bulunan puanlama sistemi resmi bir MMPI skorlama motoru degildir.

Su anda yapilanlar:

- soru bazli ham puan hesaplama,
- belirli olcekler icin K duzeltmesi uygulama,
- olcek madde sayisini dikkate alan yaklasik bir T puan standardizasyonu,
- temel gecerlilik uyari mantigi,
- yorum ve mini analiz uretimi.

Bu sistemin amaci:

- asiri uc sonuclarin onune gecmek,
- olcekler arasi uzunluk farkini bir miktar dengelemek,
- kullaniciya daha anlamli bir egitsel ozet sunmak.

Yine de resmi MMPI/MMPI-2 raporlarinin yerini tutmaz.

## Teknoloji Yigini

- `Vue 3`
- `TypeScript`
- `Vite`
- `Pinia`
- `Vue Router`
- `Tailwind CSS`
- `@vueuse/core`

## Proje Yapisi

```text
mmpi-app/
├─ public/
├─ src/
│  ├─ assets/
│  ├─ components/
│  ├─ data/
│  │  └─ mmpiQuestions.ts
│  ├─ router/
│  │  └─ index.ts
│  ├─ stores/
│  │  ├─ auth.ts
│  │  └─ test.ts
│  ├─ views/
│  │  ├─ LoginView.vue
│  │  ├─ TestView.vue
│  │  ├─ ResultsView.vue
│  │  └─ ProfileView.vue
│  ├─ App.vue
│  └─ main.ts
├─ package.json
└─ README.md
```

## Kurulum

```bash
npm install
```

## Gelistirme Ortami

```bash
npm run dev
```

Varsayilan olarak uygulama Vite uzerinden yerelde acilir:

- `http://localhost:5173`

## Uretim Build

```bash
npm run build
```

## Tip Kontrolu

```bash
npm run type-check
```

## Kullanici Akisi

1. Kullanici giris ekranindan oturum acar.
2. Test ekraninda sorulari tek tek yanitlar.
3. Test tamamlandiginda sonuc profili olusturulur.
4. Sonuc gecmise kaydedilir.
5. Kullanici daha sonra profil ekranindan eski testlerini tekrar acabilir.

## Veri Saklama

Bu proje sunucuya baglanmadan calisir. Asagidaki veriler tarayici icinde tutulur:

- aktif kullanici oturumu
- kullaniciya ait test gecmisi
- son hesaplanan sonuc profili

Bu nedenle:

- farkli tarayicilarda veri otomatik tasinmaz,
- tarayici verisi temizlenirse gecmis kayitlar silinebilir.

## Mevcut Sinirlar

- Resmi MMPI norm tablolari kullanilmiyor
- Bazi olcekler yerel veri setinde resmi forma gore daha az maddeyle temsil ediliyor olabilir
- Sonuc yorumlari klinik rapor degil, egitsel ozet niteligindedir
- Su an backend, veritabani veya gercek kullanici dogrulama sistemi yok

## Gelistirme Fikirleri

- sonuc ekranina ham puan / duzeltilmis puan / yaklasik T puani tablosu eklemek
- test gecmisi icin mini grafik kartlari eklemek
- backend ve gercek kullanici yonetimi kurmak
- uzman paneli ve rapor notlari eklemek
- PDF cikti veya paylasilabilir rapor yapisi eklemek
- daha guclu normlama ve skorlama modeli kurmak

## Guvenlik ve Etik

Bu uygulama psikolojik degerlendirme temali oldugu icin, sonuc sunumunda temkinli bir dil benimsenmistir.

- kesin tani dili kullanilmaz
- kullaniciya yonelik yorumlar yumusak ve yonlendiricidir
- profesyonel destek uyarisi sonuc ekraninin sonunda yer alir

## Lisans

Bu projeye lisans eklenmemisse tum haklar varsayilan olarak proje sahibine aittir. Acik kaynak olarak yayinlanacaksa uygun bir `LICENSE` dosyasi eklenmesi onerilir.
