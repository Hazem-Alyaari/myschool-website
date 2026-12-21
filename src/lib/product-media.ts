import { withBasePath } from "@/lib/utils";
import { routing, type Locale } from "@/i18n/routing";

// Original image dimensions vary by locale. Validate with scripts/check-marketing.mjs.
export const productScreenshots = {
  dashboard: { file: "dashboard.png", ar: [1915, 995], en: [1919, 994] },
  students: { file: "students.png", ar: [1919, 992], en: [1919, 998] },
  attendance: { file: "question-banks.png", ar: [1024, 530], en: [1919, 999] },
  grades: { file: "grades.png", ar: [1024, 533], en: [1024, 529] },
  seatNumbers: { file: "seat-numbers.png", ar: [1024, 533], en: [1024, 533] },
  finance: { file: "accounting.png", ar: [1919, 999], en: [1918, 995] },
  hr: { file: "employees.png", ar: [1919, 1001], en: [1919, 997] },
  supervision: { file: "supervision.png", ar: [1919, 997], en: [1919, 993] },
  operations: { file: "behavior.png", ar: [1916, 1004], en: [1919, 997] },
  permissions: { file: "permissions.png", ar: [1919, 1005], en: [1919, 1002] },
  studentPortal: { file: "student-portal.png", ar: [1919, 999], en: [1917, 1000] },
  guardianPortal: { file: "guardian-portal.png", ar: [1919, 996], en: [1919, 1004] },
  voice: { file: "voice.png", ar: [1024, 530], en: [1024, 530] },
  transportation: { file: "transportation.png", ar: [1024, 532], en: [1024, 532] },
  library: { file: "library.png", ar: [1024, 533], en: [1024, 533] },
  digitalLibrary: { file: "digital-library.png", ar: [1024, 532], en: [1024, 532] },
} as const;

export type ProductScreenshotKey = keyof typeof productScreenshots;

export function getProductScreenshot(key: ProductScreenshotKey, locale: string) {
  const meta = productScreenshots[key];
  const lang: Locale = locale === "en" || locale === "ar" ? locale : routing.defaultLocale;
  const [width, height] = meta[lang];
  return {
    width,
    height,
    available: true,
    src: withBasePath(`/images/screenshots/${lang}/${meta.file}`),
  };
}
