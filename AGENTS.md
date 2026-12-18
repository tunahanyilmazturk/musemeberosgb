# osgbhub — Proje Kuralları

Bu dosya, bu projede çalışan herkesin (insan ve yapay zekâ) uyması gereken kalıcı kuralları içerir.

## Kural 1: Ekrana sığma — scroll yok

- Tüm sayfalar (giriş, dashboard ve ilerideki modüller) **mümkün olduğunca tek ekrana (100dvh) sığmalıdır.**
- Sayfa genelinde ve ana içerik alanında **scroll kullanılmamalıdır.** İçerik taşıyorsa kartları küçült, boşlukları daralt, grafikleri esnek (`flex-1` + `min-h-0`) yap; önce yerleşimi sıkıştır.
- Kaydırma çubukları gizlenmez; yalnızca içerik taşan alanlarda görünen ince, yarı saydam ve şık çubuklar kullanılır (Firefox: `scrollbar-width: thin`, WebKit: 8px yuvarlak başparmak).
- Masaüstü yerleşimi (`lg` ve üzeri) tam ekran ve kaydırma olmadan tasarlanmalıdır.
- Çok kısa ekranlarda içerik asla kesilmemelidir; fiziksel olarak sığmayan durumlarda yalnızca ana içerik alanının kaydırılmasına izin verilir (istisna, normal durum değil).
- Mobilde içerik alt alta geldiği için kaydırma kabul edilebilir; ancak mobilde de gereksiz boşluk bırakılmamalıdır.
- Yeni bir sayfa/modül eklendiğinde şu kontroller yapılmadan iş tamamlanmış sayılmaz:
  - `npm run build`, `npm run lint`, `npm run format:check` temiz olmalı.
  - Tarayıcıda sayfanın kaydırma olmadan ekrana sığdığı ölçülerek doğrulanmalı.

## Tasarım kuralları

- Renk paleti: **nötr renkler** (neutral) + vurgu rengi olarak **mavi/lacivert** (`blue-600` → `indigo-600` gradyanı).
- **Aydınlık ve koyu mod** birlikte desteklenmelidir; geçiş sağ üstteki butonla yapılır ve seçim `localStorage`'da (`osgbhub-theme`) saklanır.
- Sidebar: her iki modda da yüzen dock paneli; geniş mod 240px, dock modu 96px, daraltma butonu panelin kenar çizgisinin ortasında.
- Topbar: arka planla aynı renkte (şeffaf) olmalı; ayrı bir kart/bar gibi görünmemeli, içerikle tek parça hissi vermelidir.

## Uygulama notları

- Backend yoktur; uygulama frontend-only SPA'dır (Vite + React + TypeScript + Tailwind CSS v4).
- Uygulamanın amacı **mobil sağlık taramalarının yönetimi**dir. Sidebar modülleri: Genel Bakış, Firmalar, Teklifler, Taramalar, Takvim, Ekip, Testler, Ekipmanlar, İstatistikler, Ayarlar.
- Giriş yalnızca **kullanıcı adı + şifre** ile yapılır. Demo hesap: `demo` / `12345678`.
- Yeni modüller feature klasörleri altında geliştirilir, mevcut kural setine (ekrana sığma, tema, renkler) uymalıdır.
- Yeni özellik/modül eklendikçe **Ayarlar sayfası aynı adımda güncellenir**; ilgili tercihler `features/settings` altına eklenir.

## Kod yapısı

```text
src/
  main.tsx                     Uygulama girişi
  app/
    App.tsx                    Kök bileşen: tema sağlayıcı + oturum kapısı
    providers/
      ThemeProvider.tsx        Tema durumu ve sağlayıcı
      theme-context.ts         Tema context'i ve useTheme hook'u
  features/
    auth/                      Giriş özelliği
      LoginPage.tsx            Giriş sayfası yerleşimi (marka paneli + form kartı)
      LoginFormCard.tsx        Giriş formu (doğrulama ve demo doldurma)
      login.schema.ts          Zod şeması ve form tipi
      useDemoAuth.ts           Demo oturum hook'u (giriş/çıkış)
      auth.constants.ts        Demo bilgileri ve oturum anahtarı
    dashboard/                 Panel özelliği
      DashboardPage.tsx        Sayfa bileşimi ve sayfa durumu
      dashboard.styles.ts      Ortak kart/buton sınıfları
      data/dashboard-data.ts   Menü, grafik, ekip, görev verileri ve tipler
      components/
        AppLayout.tsx          Kenar paneli (dock) + üst bar + içerik iskeleti
        Sidebar.tsx            Geniş/dock yan menü içeriği
        Topbar.tsx             Yüzen üst bar
        WelcomeHeader.tsx      Karşılama başlığı ve aksiyonlar
        ActivityChart.tsx      Denetim aktivitesi grafiği
        RiskDonut.tsx          Risk dağılımı grafiği
        TasksCard.tsx          Bugünün görevleri
        TeamCard.tsx           Ekip durumu
        PlaceholderSection.tsx Henüz dolmayan modüller için yer tutucu
    companies/                   Firmalar özelliği
      CompaniesPage.tsx          Firma listesi, filtreler ve düzenleme durumu
      data/companies-data.ts     Firma tipleri, demo veriler ve kalıcılık
      components/                Firma kartı, liste tablosu, form, CompanyLogo
                                 ve detay sayfası bileşenleri
    calendar/
      CalendarPage.tsx           Aylık takvim görünümü (taramalardan beslenir)
    equipment/
      EquipmentPage.tsx          Ekipman envanteri
      data/equipment-data.ts     Cihaz tipleri, demo veriler ve kalibrasyon yardımcıları
      components/                Ekipman formu ve detay sayfası
    offers/
      OffersPage.tsx             Teklif listesi ve istatistikleri
      data/offers-data.ts        Teklif tipleri, demo veriler, tutar/koşul/başlık ve teklif no (TKL-YIL-SIRA) hesabı
      data/cover-templates-data.ts Önyazı şablonları, yer tutucular ve metin üretimi
      components/                Teklif formu, oluşturma sihirbazı, detay sayfası,
                                 şablon yöneticisi (CoverTemplateManager), PDF üretimi
                                 (offer-pdf.ts) ve PDF önizlemesi (OfferPdfPreview)
        steps/                   OfferCreatePage adım bileşenleri
    screenings/
      ScreeningsPage.tsx         Tarama listesi ve istatistikleri
      data/screenings-data.ts    Tarama tipleri, demo veriler, maliyet/geri sayım, tamamlama akışı, tarama no (TRM-YIL-SIRA)
      components/                Tarama formu, oluşturma sihirbazı (ScreeningCreatePage),
                                 detay sayfası (ScreeningDetailPage) ve PDF üretimi
                                 (screening-pdf.ts) + PDF önizlemesi (ScreeningPdfPreview)
        detail/                  Detay sekmeleri: profil kartı, genel bakış, testler,
                                 ekip & ekipman, firma, notlar
        steps/                   ScreeningCreatePage adım bileşenleri
    statistics/
      StatisticsPage.tsx         Hesaplanan grafikler ve öne çıkan firmalar
    spreadsheet/                 Hesap tablosu (İstatistikler > Hesap Tablosu sekmesinde açılır)
      SpreadsheetPage.tsx        Sayfa bileşimi ve içe/dışa aktarma akışı
      useSpreadsheet.ts          Seçim, düzenleme, geçmiş ve sayfa işlemleri
      data/                      Veri modeli/kalıcılık, formül motoru,
                                 hücre biçimlendirme ve .xlsx aktarımı
      components/                Izgara, araç çubuğu, formül çubuğu, sayfa sekmeleri
    team/
      TeamPage.tsx               Ekip kartları ve atanan taramalar
      data/team-data.ts          Üye tipleri, demo veriler ve kalıcılık
      components/                Üye kartı, form ve detay sayfası
    tests/
      TestsPage.tsx              Test kataloğu tablosu
      data/tests-data.ts         Test tipleri, demo veriler ve kalıcılık
      components/                Test formu ve detay sayfası
    settings/                    Ayarlar özelliği (ilk detaylı sayfa)
      SettingsPage.tsx           Ayarlar sayfası bileşimi ve sekme durumu
      data/settings-data.ts      Ayar tipleri, varsayılanlar ve depolama yardımcıları
      components/                Profil, görünüm, bildirim, güvenlik, organizasyon,
                                 veri panelleri; modül ayar panelleri (Firmalar,
                                 Teklifler, Taramalar, Ekipmanlar) ve kontroller
  public/ (kök)
    favicon.svg                Sekme ikonu (marka kalkanı); favicon-32.png ve apple-touch-icon.png yedekleri
    manifest.webmanifest       PWA manifesti; icon-192/512.png + icon-maskable-512.png; sw.js servis çalışanı (yalnız üretim)
  assets/
    cetka-logo.svg             Çetka OSGB logosu (vektör kaynak)
    cetka-logo.png             Aynı logo (PNG; varsayılan kurum logosu olarak ?inline içe aktarılır)
  components/
    ui/                        Paylaşılan UI bileşenleri (button, input, label)
    detail/
      detail-bits.tsx          Detay sayfaları için InfoItem, MetricCard, BreakdownRow
    layout/
      BackgroundDecor.tsx      Giriş sayfası arka plan süsü
      BrandName.tsx            İki renkli animasyonlu osgbhub logosu
      WizardShell.tsx          Adım çubuklu oluşturma sihirbazı iskeleti
      ModalShell.tsx           Başlık/açıklamalı ortak modal kabuğu
      FormField.tsx            Sihirbazlarda ortak etiketli alan ve özet satırı
    data-list/                   Ortak liste sistemleri (tüm modüllerde kullanılır)
      Pagination.tsx             Sayfalama çubuğu
      ViewToggle.tsx             Kart/liste görünüm geçişi
      SelectionCheckbox.tsx      Seçim kutusu görseli ve düğmesi
      BulkActionBar.tsx          Toplu işlem çubuğu (iki aşamalı silme dahil)
      useListPagination.ts       Sayfalama hook'u
      useSelection.ts            Toplu seçim hook'u
      useSort.ts                 Başlık tıklamalı sıralama hook'u (asc→desc→sıfırla)
      SortableHeader.tsx         Tıklanabilir, sıralama göstergeli tablo başlığı
  lib/
    utils.ts                   cn (clsx + tailwind-merge)
    format.ts                  Tarih (tr-TR) ve para birimi biçimlendirme yardımcıları
    storage.ts                 Güvenli localStorage yardımcıları + migrateStorageKey
```

- Yeni sayfa/feature eklerken bu yapıyı takip et: sayfa bileşimi ince kalmalı, iş mantığı hook'larda, veri `data/` altında, sunum bileşenleri `components/` altında olmalıdır.
- Bileşen dosyası tek sorumluluk taşımalı; bağlam/hook ile bileşen aynı dosyada export edilmemelidir (Fast Refresh kuralı).
- Oluşturma sihirbazları (`OfferCreatePage`, `ScreeningCreatePage`) durum ve olay işleyicilerini sayfada tutar; adım görünümleri `components/steps/*` altında ayrı dosyalardadır. Ortak form alanı ve özet satırı `src/components/layout/FormField.tsx` içindedir.
- Modül sayfaları `DashboardPage.tsx` içinde `React.lazy` ile ayrı parçalar hâlinde yüklenir; ağır bağımlılıklar (ör. PDF üretimi) dinamik `import` ile yüklenmelidir.
- Testler Vitest + Testing Library ile `*.test.ts(x)` dosyalarında yazılır; `npm run test:run`, `npm run test:coverage` ile çalıştırılır.

## Depolama anahtarları (`localStorage`)

| Anahtar                                                                                                                    | Modül                                                         |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `osgbhub-companies-v3`                                                                                                     | Firmalar (v2'den `migrateStorageKey` ile taşınır)             |
| `osgbhub-equipment-v3`                                                                                                     | Ekipmanlar (v2 ve v1'den taşınır)                             |
| `osgbhub-offers-v2`                                                                                                        | Teklifler (v1'den taşınır)                                    |
| `osgbhub-cover-templates-v2`                                                                                               | Önyazı şablonları (v1 özel şablonları korunur)                |
| `osgbhub-screenings-v2`                                                                                                    | Taramalar (v1'den taşınır)                                    |
| `osgbhub-screening-cover-templates-v1`                                                                                     | Tarama önyazı şablonları                                      |
| `osgbhub-team-v2`                                                                                                          | Ekip (v1'den taşınır)                                         |
| `osgbhub-tests-v2`                                                                                                         | Testler                                                       |
| `osgbhub-test-packages-v1`                                                                                                 | Test paketleri                                                |
| `osgbhub-company-sectors-v1`                                                                                               | Firma sektörleri (Ayarlar &gt; Firmalar)                      |
| `osgbhub-equipment-categories-v1`                                                                                          | Ekipman kategorileri (Ayarlar &gt; Ekipmanlar)                |
| `osgbhub-test-categories-v1`                                                                                               | Test kategorileri (Ayarlar &gt; Testler)                      |
| `osgbhub-settings-profile`, `osgbhub-settings-organization`, `osgbhub-settings-notifications`, `osgbhub-settings-security` | Ayarlar sekmeleri                                             |
| `osgbhub-settings-appearance`                                                                                              | Görünüm tercihleri (tema/yazı boyutu/hareket/kenar çubuğu)    |
| `osgbhub-theme`                                                                                                            | Tema seçimi (`light` / `dark`)                                |
| `osgbhub-dashboard-tasks-v1`                                                                                               | Dashboard görev durumu                                        |
| `osgbhub-dashboard-layout-v1`                                                                                              | Dashboard kart sıralaması                                     |
| `osgbhub-dashboard-chart`                                                                                                  | Dashboard grafik tercihi (aktivite/kapsam)                    |
| `osgbhub-calendar-view`                                                                                                    | Takvim görünüm modu (ay/hafta)                                |
| `osgbhub-spreadsheet-v1`                                                                                                   | Hesap tablosu çalışma kitabı                                  |
| `osgbhub-statistics-view`                                                                                                  | İstatistikler görünümü (grafikler/hesap tablosu)              |
| `osgbhub-offers-view`, `osgbhub-screenings-view` (+ `-mobile`)                                                             | Liste/kart görünüm tercihleri                                 |
| `osgbhub-notifications-state-v1`                                                                                           | Bildirim okundu/kapatıldı durumu                              |
| `osgbhub-demo-user`, `osgbhub-demo-password`                                                                               | Demo oturum ve değiştirilebilir şifre                         |
| `osgbhub-active-section`                                                                                                   | Son açık sidebar modülü                                       |
| `osgbhub-offer-pdf-preview`, `osgbhub-offer-pdf-name`                                                                      | Teklif PDF önizleme sayfası (`#/offer-pdf`) geçici verisi     |
| `osgbhub-screening-pdf-preview`, `osgbhub-screening-pdf-name`                                                              | Tarama PDF önizleme sayfası (`#/screening-pdf`) geçici verisi |

- Bir anahtarın sürümü artırıldığında eski kayıtlar `migrateStorageKey(eskiAnahtar, yeniAnahtar)` ile yükleyicinin başında taşınmalıdır.
