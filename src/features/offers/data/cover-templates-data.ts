import {
  offerTypeLabels,
  type OfferType,
} from "@/features/offers/data/offers-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { readStorage, writeStorage } from "@/lib/storage";

export const COVER_TEMPLATES_STORAGE_KEY = "osgbhub-cover-templates-v2";
const LEGACY_COVER_TEMPLATES_STORAGE_KEY = "osgbhub-cover-templates-v1";

export type CoverTemplate = {
  id: string;
  label: string;
  description: string;
  body: string;
  builtin?: boolean;
};

const resmiBody = `Sayın {firma} Yönetimi,

{firma} bünyesinde görev alacak çalışanlara yönelik {turUzun} hizmetine ilişkin teklifimizi bilgilerinize sunarız.

{kapsam}

Teklifimiz {tarih} tarihinde hazırlanmış olup {gecerlilik} tarihine kadar geçerlidir. Kapsam; {kisi} çalışan için {testSayisi} test/tetkik kaleminden oluşan {paket} paketini içermektedir. Kişi başı birim fiyatımız {birim} olup KDV dahil genel toplam {toplam} olarak hesaplanmıştır. Ödeme koşulları {odeme} gün vadedir.

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir. Sonuçlar gizlilik esasına göre değerlendirilecek, toplu rapor işveren bilgisine sunulacaktır.

Teklifimizi değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;

const kisaBody = `Sayın {firma} Yönetimi,

{firma} için hazırladığımız {tur} teklifimiz ektedir. {ozet} Teklifimiz {kisi} çalışanı kapsamakta olup {gecerlilik} tarihine kadar geçerlidir; KDV dahil genel toplam {toplam}’dır (birim fiyat {birim}).

{tarih} tarihli teklifimizin değerlendirilmesini rica eder, saygılar sunarız.`;

const detayliBody = `Sayın {firma} Yönetimi,

Bu ön yazı; {firma} bünyesinde gerçekleştirilecek {turUzun} için hazırladığımız teklifin kapsamını, fiyatlandırmasını ve uygulama esaslarını özetlemek amacıyla hazırlanmıştır.

{kapsam}

Teklif Kapsamı:
• Paket içeriği: {testler}
• Kapsanan çalışan sayısı: {kisi}
• Test/tetkik kalemi: {testSayisi}
• Teklif tarihi: {tarih}
• Teklif geçerlilik tarihi: {gecerlilik}
• Birim fiyat: {birim}
• KDV dahil genel toplam: {toplam}
• Uygulanan indirim: {indirim}
• Ödeme koşulları: {odeme} gün vade

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir. Sonuçlar gizlilik esasına göre değerlendirilecek, toplu rapor işveren bilgisine sunulacaktır.

Teklifimizi değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;

export const defaultCoverTemplates: CoverTemplate[] = [
  {
    id: "resmi",
    label: "Resmi",
    description: "Kurumsal ve detaylı standart metin",
    body: resmiBody,
    builtin: true,
  },
  {
    id: "kisa",
    label: "Kısa ve Net",
    description: "Bir bakışta özetleyen kısa metin",
    body: kisaBody,
    builtin: true,
  },
  {
    id: "detayli",
    label: "Detaylı",
    description: "Kapsam maddeleriyle ayrıntılı metin",
    body: detayliBody,
    builtin: true,
  },
];

export const coverPlaceholders: { token: string; label: string }[] = [
  { token: "{firma}", label: "Firma adı" },
  { token: "{tur}", label: "Teklif türü" },
  { token: "{turUzun}", label: "Tür (uzun)" },
  { token: "{kapsam}", label: "Tür kapsamı metni" },
  { token: "{ozet}", label: "Tür özet cümlesi" },
  { token: "{calisan}", label: "Çalışan sayısı (metin)" },
  { token: "{kisi}", label: "Kişi sayısı" },
  { token: "{paket}", label: "Paket adı" },
  { token: "{testler}", label: "Test içeriği" },
  { token: "{testSayisi}", label: "Test sayısı" },
  { token: "{birim}", label: "Birim fiyat" },
  { token: "{toplam}", label: "Genel toplam" },
  { token: "{indirim}", label: "İndirim" },
  { token: "{tarih}", label: "Teklif tarihi" },
  { token: "{gecerlilik}", label: "Geçerlilik tarihi" },
  { token: "{odeme}", label: "Ödeme vadesi" },
];

export type CoverLetterContext = {
  companyName: string;
  offerType: OfferType;
  employeeCount: number;
  packageName: string;
  tests: string[];
  offerDate: string;
  validUntil: string;
  paymentDays: string;
  currency?: string;
  unitPrice?: number;
  grandTotal?: number;
  discountText?: string;
};

export function renderCoverTemplate(
  body: string,
  ctx: CoverLetterContext,
): string {
  const typeLabel = offerTypeLabels[ctx.offerType];
  const isIseGiris = ctx.offerType === "ise-giris";
  const typePhrase = isIseGiris ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışanı`
      : "çalışanlarınızı";
  const testsText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 4
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 4).join(", ")} ve ${ctx.tests.length - 4} ek test`
      : ctx.packageName;
  const validText = ctx.validUntil
    ? formatDateTr(ctx.validUntil)
    : "belirtilecek tarihe kadar";
  const currency = ctx.currency ?? "TRY";

  const scopeText = isIseGiris
    ? "İşe giriş muayenelerinde; çalışanın işe uygunluğu, yapacağı işin gerektirdiği sağlık şartlarına uygunluğu ve yasal yükümlülüklere uygunluğu mevzuata göre değerlendirilir. Muayene; fizik muayene, gerekli laboratuvar ve görüntüleme tetkikleri ile işyeri hekimi değerlendirmesini kapsar. Uygunluk durumuna göre işe giriş sağlık raporu düzenlenir ve periyodik takip planı oluşturulur."
    : "Periyodik muayenelerde; çalışanların sağlık durumları, maruz kaldıkları riskler ve işin gerektirdiği takip aralıklarına göre düzenli aralıklarla izlenir. Her dönem bulgular önceki dönemlerle karşılaştırılarak değerlendirilir; gerekli görülen durumlarda ileri tetkik ve uzmana yönlendirme önerilir. Böylece olası sağlık risklerinin erken dönemde tespit edilmesi amaçlanır.";
  const summaryText = isIseGiris
    ? "İşe giriş sağlık raporu ve işe uygunluk değerlendirmesini kapsar."
    : "Düzenli sağlık gözetimi ve takip muayenelerini kapsar.";

  const values: Record<string, string> = {
    "{firma}": ctx.companyName,
    "{tur}": typeLabel,
    "{turUzun}": typePhrase,
    "{kapsam}": scopeText,
    "{ozet}": summaryText,
    "{calisan}": employeeText,
    "{kisi}":
      ctx.employeeCount > 0 ? ctx.employeeCount.toLocaleString("tr-TR") : "—",
    "{paket}": ctx.packageName,
    "{testler}": testsText,
    "{testSayisi}": ctx.tests.length.toLocaleString("tr-TR"),
    "{birim}":
      ctx.unitPrice && ctx.unitPrice > 0
        ? formatMoney(ctx.unitPrice, currency)
        : "—",
    "{toplam}":
      ctx.grandTotal && ctx.grandTotal > 0
        ? formatMoney(ctx.grandTotal, currency)
        : "—",
    "{indirim}": ctx.discountText ?? "Yok",
    "{tarih}": formatDateTr(ctx.offerDate),
    "{gecerlilik}": validText,
    "{odeme}": ctx.paymentDays,
  };

  return Object.entries(values).reduce(
    (text, [token, value]) => text.split(token).join(value),
    body,
  );
}

function isCoverTemplate(value: unknown): value is CoverTemplate {
  if (!value || typeof value !== "object") {
    return false;
  }
  const template = value as Partial<CoverTemplate>;
  return (
    typeof template.id === "string" &&
    typeof template.label === "string" &&
    typeof template.body === "string"
  );
}

function parseStoredTemplates(raw: string | null): CoverTemplate[] | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return null;
    }
    const templates = parsed.filter(isCoverTemplate).map((template) => ({
      id: template.id,
      label: template.label,
      description: template.description ?? "",
      body: template.body,
      builtin: template.builtin,
    }));
    return templates.length > 0 ? templates : null;
  } catch {
    return null;
  }
}

export function loadCoverTemplates(): CoverTemplate[] {
  const current = parseStoredTemplates(
    readStorage(COVER_TEMPLATES_STORAGE_KEY),
  );
  if (current) {
    return current;
  }

  // Eski (v1) kayıttaki kullanıcı şablonlarını yeni varsayılanlarla birlikte taşı.
  const legacy = parseStoredTemplates(
    readStorage(LEGACY_COVER_TEMPLATES_STORAGE_KEY),
  );
  const customTemplates = (legacy ?? []).filter(
    (template) => !template.builtin,
  );

  return [...defaultCoverTemplates, ...customTemplates];
}

export function saveCoverTemplates(templates: CoverTemplate[]) {
  writeStorage(COVER_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
}
