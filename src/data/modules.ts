import { routes } from "@/config/navigation";
import type { ModuleItem } from "@/types/module";

/**
 * Verified Binaa School product domains grouped for the marketing homepage.
 * Every group maps to routes/controllers present in the product repository.
 * Do not add items that cannot be traced to the Angular app or Backend.
 */
export const modules = [
  {
    id: "students-family",
    nameKey: "studentsFamily.title",
    shortKey: "studentsFamily.short",
    descriptionKey: "studentsFamily.description",
    icon: "graduation-cap",
    href: `${routes.features}#students-admissions`,
  },
  {
    id: "academics",
    nameKey: "academics.title",
    shortKey: "academics.short",
    descriptionKey: "academics.description",
    icon: "book-open",
    href: `${routes.features}#academics`,
  },
  {
    id: "teacher-tools",
    nameKey: "teacherTools.title",
    shortKey: "teacherTools.short",
    descriptionKey: "teacherTools.description",
    icon: "pen-line",
    href: `${routes.features}#teacher-tools`,
  },
  {
    id: "level-groups",
    nameKey: "levelGroups.title",
    shortKey: "levelGroups.short",
    descriptionKey: "levelGroups.description",
    icon: "users",
    href: `${routes.features}#level-groups`,
  },
  {
    id: "assessment",
    nameKey: "assessment.title",
    shortKey: "assessment.short",
    descriptionKey: "assessment.description",
    icon: "clipboard-check",
    href: `${routes.features}#attendance-assessment`,
  },
  {
    id: "finance",
    nameKey: "finance.title",
    shortKey: "finance.short",
    descriptionKey: "finance.description",
    icon: "wallet",
    href: `${routes.features}#finance-accounting`,
  },
  {
    id: "hr-supervision",
    nameKey: "hrSupervision.title",
    shortKey: "hrSupervision.short",
    descriptionKey: "hrSupervision.description",
    icon: "briefcase",
    href: `${routes.features}#human-resources`,
  },
  {
    id: "operations",
    nameKey: "operations.title",
    shortKey: "operations.short",
    descriptionKey: "operations.description",
    icon: "messages",
    href: `${routes.features}#communication-operations`,
  },
  {
    id: "school-services",
    nameKey: "schoolServices.title",
    shortKey: "schoolServices.short",
    descriptionKey: "schoolServices.description",
    icon: "bus",
    href: `${routes.features}#transportation`,
  },
] as const satisfies readonly ModuleItem[];
