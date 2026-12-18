// Tipos del CV. Este módulo es isomórfico: lo usan tanto el editor (navegador)
// como el generador de PDF (servidor), para que ambos rendericen lo mismo.

export type SectionType =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "languages"
  | "projects"
  | "certifications"
  | "courses"
  | "awards"
  | "volunteer"
  | "publications"
  | "interests"
  | "references"
  | "custom";

/**
 * Elemento genérico de una sección. Cada tipo de sección usa un subconjunto
 * de campos (ver SECTION_META en sections.ts), lo que permite un único editor
 * y un único renderizador para todas las secciones.
 */
export interface ResumeItem {
  id: string;
  visible: boolean;
  title: string;
  subtitle: string;
  location: string;
  /** 'YYYY-MM' | 'YYYY' | '' */
  startDate: string;
  endDate: string;
  current: boolean;
  date: string;
  url: string;
  /** Texto con formato ligero: viñetas con "- ", **negrita**, *cursiva* */
  description: string;
  /** 0 = sin nivel, 1..5 */
  level: number;
  levelLabel: string;
  /** Lista separada por comas */
  keywords: string;
  email: string;
  phone: string;
}

export type Column = "main" | "side";

export interface ResumeSection {
  id: string;
  type: SectionType;
  /** Título personalizado; vacío = título por defecto según el idioma */
  title: string;
  visible: boolean;
  column: Column;
  pageBreakBefore: boolean;
  items: ResumeItem[];
}

export interface ExtraField {
  id: string;
  label: string;
  value: string;
}

export interface ResumeBasics {
  firstName: string;
  lastName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoId: string | null;
  summary: string;
  extra: ExtraField[];
}

export interface ResumeData {
  version: 1;
  basics: ResumeBasics;
  sections: ResumeSection[];
}

export type TemplateId = "aurora" | "clasico" | "elegante" | "ejecutivo" | "minimal" | "horizonte" | "ats";
export type PageSize = "A4" | "Letter";
export type PhotoShape = "circle" | "rounded" | "square";
export type DateFormat = "short" | "long" | "numeric" | "year";
export type CvLanguage = "es" | "en";
export type SkillStyle = "bars" | "dots" | "text" | "tags";
export type HeadingStyle = "line" | "short" | "bar" | "plain";
export type SidebarPosition = "left" | "right";
/** Dónde se muestran los datos personales (DNI, nacimiento…): con el contacto o en su propia sección */
export type PersonalDetailsPlacement = "contact" | "section";

export interface PhotoSettings {
  show: boolean;
  shape: PhotoShape;
  /** Tamaño en mm */
  size: number;
  grayscale: boolean;
  border: boolean;
}

export interface ResumeSettings {
  template: TemplateId;
  accent: string;
  headingFont: string;
  bodyFont: string;
  /** Tamaño base en pt */
  fontSize: number;
  lineHeight: number;
  /** Escala del espaciado entre secciones */
  spacing: number;
  /** Márgenes de página en mm */
  margin: number;
  pageSize: PageSize;
  photo: PhotoSettings;
  dateFormat: DateFormat;
  language: CvLanguage;
  skillStyle: SkillStyle;
  headingStyle: HeadingStyle;
  uppercaseHeadings: boolean;
  showIcons: boolean;
  sidebarPosition: SidebarPosition;
  personalDetails: PersonalDetailsPlacement;
  /** Si es true, al cambiar de plantilla se conservan colores y fuentes */
  keepStyleOnTemplateChange: boolean;
}

export type RenderMode = "print" | "preview" | "thumb";
