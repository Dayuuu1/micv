import type { Column, ResumeItem, SectionType } from "./types";

export type ItemField = keyof Omit<ResumeItem, "id" | "visible">;

/** Cómo se dibuja la sección en el CV */
export type SectionKind = "summary" | "entries" | "levels" | "tags";

export interface FieldDef {
  key: ItemField;
  label: string;
  placeholder?: string;
  /** Ocupa toda la fila del formulario */
  wide?: boolean;
}

export interface SectionMeta {
  label: string;
  /** Nombre del ícono de lucide-react para el editor */
  icon: string;
  kind: SectionKind;
  defaultColumn: Column;
  /** Usa rango de fechas (inicio/fin/actual) */
  dateRange?: boolean;
  /** Usa una fecha única */
  singleDate?: boolean;
  fields: FieldDef[];
  addLabel: string;
  /** Texto de ayuda para la descripción */
  descriptionHint?: string;
}

const DESC = "Usa «- » al inicio de una línea para crear viñetas y **texto** para negrita.";

export const SECTION_META: Record<SectionType, SectionMeta> = {
  summary: {
    label: "Perfil profesional",
    icon: "UserRound",
    kind: "summary",
    defaultColumn: "main",
    fields: [],
    addLabel: "",
  },
  experience: {
    label: "Experiencia laboral",
    icon: "BriefcaseBusiness",
    kind: "entries",
    defaultColumn: "main",
    dateRange: true,
    addLabel: "Añadir experiencia",
    descriptionHint: DESC,
    fields: [
      { key: "title", label: "Cargo", placeholder: "Ej. Jefe de Proyectos" },
      { key: "subtitle", label: "Empresa", placeholder: "Ej. Acme S.A." },
      { key: "location", label: "Ubicación", placeholder: "Ciudad, país" },
      { key: "url", label: "Sitio web", placeholder: "empresa.com" },
      { key: "description", label: "Funciones y logros", wide: true, placeholder: "- Lideré un equipo de 8 personas...\n- Reduje costes un 20 %..." },
    ],
  },
  education: {
    label: "Formación académica",
    icon: "GraduationCap",
    kind: "entries",
    defaultColumn: "main",
    dateRange: true,
    addLabel: "Añadir formación",
    descriptionHint: DESC,
    fields: [
      { key: "title", label: "Título o carrera", placeholder: "Ej. Ingeniería Industrial" },
      { key: "subtitle", label: "Institución", placeholder: "Ej. Universidad Nacional" },
      { key: "location", label: "Ubicación", placeholder: "Ciudad, país" },
      { key: "levelLabel", label: "Nota / mención", placeholder: "Ej. Cum laude" },
      { key: "description", label: "Detalles", wide: true },
    ],
  },
  skills: {
    label: "Habilidades",
    icon: "Sparkles",
    kind: "levels",
    defaultColumn: "side",
    addLabel: "Añadir habilidad",
    fields: [
      { key: "title", label: "Habilidad", placeholder: "Ej. Gestión de proyectos" },
      { key: "keywords", label: "Detalle (opcional)", placeholder: "Ej. Scrum, Kanban" },
    ],
  },
  languages: {
    label: "Idiomas",
    icon: "Languages",
    kind: "levels",
    defaultColumn: "side",
    addLabel: "Añadir idioma",
    fields: [
      { key: "title", label: "Idioma", placeholder: "Ej. Inglés" },
      { key: "levelLabel", label: "Nivel (texto)", placeholder: "Ej. C1 · Avanzado" },
    ],
  },
  projects: {
    label: "Proyectos",
    icon: "FolderKanban",
    kind: "entries",
    defaultColumn: "main",
    dateRange: true,
    addLabel: "Añadir proyecto",
    descriptionHint: DESC,
    fields: [
      { key: "title", label: "Nombre del proyecto" },
      { key: "subtitle", label: "Rol o tecnologías" },
      { key: "url", label: "Enlace", placeholder: "github.com/usuario/proyecto", wide: true },
      { key: "description", label: "Descripción", wide: true },
    ],
  },
  certifications: {
    label: "Certificaciones",
    icon: "BadgeCheck",
    kind: "entries",
    defaultColumn: "main",
    singleDate: true,
    addLabel: "Añadir certificación",
    fields: [
      { key: "title", label: "Certificación" },
      { key: "subtitle", label: "Entidad emisora" },
      { key: "url", label: "Enlace de verificación", wide: true },
      { key: "description", label: "Detalles", wide: true },
    ],
  },
  courses: {
    label: "Cursos",
    icon: "BookOpen",
    kind: "entries",
    defaultColumn: "main",
    singleDate: true,
    addLabel: "Añadir curso",
    fields: [
      { key: "title", label: "Curso" },
      { key: "subtitle", label: "Institución" },
      { key: "levelLabel", label: "Duración", placeholder: "Ej. 40 horas" },
      { key: "description", label: "Detalles", wide: true },
    ],
  },
  awards: {
    label: "Premios y reconocimientos",
    icon: "Trophy",
    kind: "entries",
    defaultColumn: "main",
    singleDate: true,
    addLabel: "Añadir premio",
    fields: [
      { key: "title", label: "Premio" },
      { key: "subtitle", label: "Otorgado por" },
      { key: "description", label: "Detalles", wide: true },
    ],
  },
  volunteer: {
    label: "Voluntariado",
    icon: "HeartHandshake",
    kind: "entries",
    defaultColumn: "main",
    dateRange: true,
    addLabel: "Añadir voluntariado",
    descriptionHint: DESC,
    fields: [
      { key: "title", label: "Rol" },
      { key: "subtitle", label: "Organización" },
      { key: "location", label: "Ubicación" },
      { key: "description", label: "Descripción", wide: true },
    ],
  },
  publications: {
    label: "Publicaciones",
    icon: "Newspaper",
    kind: "entries",
    defaultColumn: "main",
    singleDate: true,
    addLabel: "Añadir publicación",
    fields: [
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Editorial o revista" },
      { key: "url", label: "Enlace", wide: true },
      { key: "description", label: "Resumen", wide: true },
    ],
  },
  interests: {
    label: "Intereses",
    icon: "Compass",
    kind: "tags",
    defaultColumn: "side",
    addLabel: "Añadir interés",
    fields: [{ key: "title", label: "Interés", placeholder: "Ej. Fotografía", wide: true }],
  },
  references: {
    label: "Referencias",
    icon: "Contact",
    kind: "entries",
    defaultColumn: "main",
    addLabel: "Añadir referencia",
    fields: [
      { key: "title", label: "Nombre" },
      { key: "subtitle", label: "Cargo y empresa" },
      { key: "email", label: "Correo" },
      { key: "phone", label: "Teléfono" },
      { key: "description", label: "Nota", wide: true },
    ],
  },
  custom: {
    label: "Sección personalizada",
    icon: "LayoutList",
    kind: "entries",
    defaultColumn: "main",
    dateRange: true,
    addLabel: "Añadir elemento",
    descriptionHint: DESC,
    fields: [
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Subtítulo" },
      { key: "location", label: "Ubicación" },
      { key: "url", label: "Enlace" },
      { key: "description", label: "Descripción", wide: true },
    ],
  },
};

export const SECTION_TYPES = Object.keys(SECTION_META) as SectionType[];

/** Secciones que solo pueden existir una vez */
export const SINGLETON_SECTIONS: SectionType[] = ["summary"];
