import { SECTION_META } from "./sections";
import { getTemplateMeta } from "./templates/meta";
import type { ResumeData, ResumeItem, ResumeSection, ResumeSettings, SectionType, TemplateId } from "./types";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14);
}

export const ACCENT_PRESETS = [
  { name: "Azul marino", value: "#1f3a5f" },
  { name: "Petróleo", value: "#0f4c5c" },
  { name: "Esmeralda", value: "#0e7c66" },
  { name: "Bosque", value: "#2f5d3a" },
  { name: "Burdeos", value: "#7a2531" },
  { name: "Terracota", value: "#b4532a" },
  { name: "Dorado", value: "#9a7b4f" },
  { name: "Ciruela", value: "#5b3a6b" },
  { name: "Índigo", value: "#3a4a9f" },
  { name: "Pizarra", value: "#334155" },
  { name: "Carbón", value: "#2b2b2b" },
];

export function templateDefaults(id: TemplateId): ResumeSettings {
  return { ...DEFAULT_SETTINGS, ...getTemplateMeta(id).style, template: id };
}

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "aurora",
  accent: "#1f3a5f",
  headingFont: "montserrat",
  bodyFont: "inter",
  fontSize: 10,
  lineHeight: 1.45,
  spacing: 1,
  margin: 14,
  pageSize: "A4",
  photo: { show: true, shape: "circle", size: 34, grayscale: false, border: false },
  dateFormat: "short",
  language: "es",
  skillStyle: "bars",
  headingStyle: "line",
  uppercaseHeadings: true,
  showIcons: true,
  sidebarPosition: "left",
  personalDetails: "contact",
  keepStyleOnTemplateChange: false,
};

export function newItem(partial: Partial<ResumeItem> = {}): ResumeItem {
  return {
    id: uid(),
    visible: true,
    title: "",
    subtitle: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    date: "",
    url: "",
    description: "",
    level: 0,
    levelLabel: "",
    keywords: "",
    email: "",
    phone: "",
    ...partial,
  };
}

export function newSection(type: SectionType, items: ResumeItem[] = []): ResumeSection {
  return {
    id: uid(),
    type,
    title: "",
    visible: true,
    column: SECTION_META[type].defaultColumn,
    pageBreakBefore: false,
    items,
  };
}

export function createEmptyResume(name = "", email = ""): ResumeData {
  const parts = name.trim().split(/\s+/);
  return {
    version: 1,
    basics: {
      firstName: parts[0] ?? "",
      lastName: parts.slice(1).join(" "),
      headline: "",
      email,
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      photoId: null,
      summary: "",
      extra: [],
    },
    sections: [
      newSection("summary"),
      newSection("experience"),
      newSection("education"),
      newSection("skills"),
      newSection("languages"),
    ],
  };
}

export function createSampleResume(): ResumeData {
  return {
    version: 1,
    basics: {
      firstName: "Valeria",
      lastName: "Montes Ibáñez",
      headline: "Directora de Marketing Digital",
      email: "valeria@example.com",
      phone: "+57 310 555 0142",
      location: "Bogotá, Colombia",
      website: "valeriamontes.com",
      linkedin: "linkedin.com/in/valeriamontes",
      github: "",
      photoId: null,
      summary:
        "Profesional de marketing con más de 9 años de experiencia liderando estrategias digitales para marcas de consumo y tecnología. Especializada en crecimiento, analítica y dirección de equipos multidisciplinarios, con foco en resultados medibles y en experiencias de cliente memorables.",
      extra: [],
    },
    sections: [
      newSection("summary"),
      newSection("experience", [
        newItem({
          title: "Directora de Marketing Digital",
          subtitle: "Grupo Andino Retail",
          location: "Bogotá, Colombia",
          startDate: "2021-03",
          current: true,
          description:
            "- Lidero un equipo de 12 personas en performance, contenido y CRM.\n- Incrementé las ventas online un **48 %** en dos años con una estrategia omnicanal.\n- Reduje el coste de adquisición un 22 % optimizando campañas y automatizaciones.",
        }),
        newItem({
          title: "Responsable de Growth",
          subtitle: "Nubia Tech",
          location: "Medellín, Colombia",
          startDate: "2018-01",
          endDate: "2021-02",
          description:
            "- Diseñé el embudo de adquisición que llevó la base de usuarios de 40 mil a 350 mil.\n- Implanté una cultura de experimentación con más de 120 pruebas A/B al año.",
        }),
        newItem({
          title: "Especialista SEM y Analítica",
          subtitle: "Agencia Pulso",
          location: "Bogotá, Colombia",
          startDate: "2015-06",
          endDate: "2017-12",
          description: "- Gestioné presupuestos de medios superiores a USD 1,5 M anuales para 15 clientes.",
        }),
      ]),
      newSection("education", [
        newItem({
          title: "MBA, mención en Marketing",
          subtitle: "Universidad de los Andes",
          location: "Bogotá",
          startDate: "2016",
          endDate: "2018",
        }),
        newItem({
          title: "Comunicación Social y Periodismo",
          subtitle: "Pontificia Universidad Javeriana",
          location: "Bogotá",
          startDate: "2010",
          endDate: "2015",
        }),
      ]),
      newSection("skills", [
        newItem({ title: "Estrategia digital", level: 5 }),
        newItem({ title: "Analítica web (GA4)", level: 5 }),
        newItem({ title: "SEO / SEM", level: 4 }),
        newItem({ title: "Marketing automation", level: 4 }),
        newItem({ title: "Liderazgo de equipos", level: 5 }),
        newItem({ title: "SQL y Looker Studio", level: 3 }),
      ]),
      newSection("languages", [
        newItem({ title: "Español", level: 5, levelLabel: "Nativo" }),
        newItem({ title: "Inglés", level: 4, levelLabel: "C1 · Avanzado" }),
        newItem({ title: "Portugués", level: 3, levelLabel: "B1 · Intermedio" }),
      ]),
      newSection("certifications", [
        newItem({ title: "Google Ads Search Certification", subtitle: "Google", date: "2023" }),
        newItem({ title: "Inbound Marketing", subtitle: "HubSpot Academy", date: "2022" }),
      ]),
      newSection("interests", [
        newItem({ title: "Fotografía" }),
        newItem({ title: "Running" }),
        newItem({ title: "Viajes" }),
        newItem({ title: "Divulgación tecnológica" }),
      ]),
    ],
  };
}
