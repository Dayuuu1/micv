import type { CvLanguage, SectionType } from "./types";

interface CvStrings {
  sections: Record<SectionType, string>;
  contact: string;
  personal: string;
  present: string;
  monthsShort: string[];
  monthsLong: string[];
  skillLevels: string[];
  languageLevels: string[];
}

export const CV_STRINGS: Record<CvLanguage, CvStrings> = {
  es: {
    sections: {
      summary: "Perfil profesional",
      experience: "Experiencia laboral",
      education: "Formación académica",
      skills: "Habilidades",
      languages: "Idiomas",
      projects: "Proyectos",
      certifications: "Certificaciones",
      courses: "Cursos",
      awards: "Premios y reconocimientos",
      volunteer: "Voluntariado",
      publications: "Publicaciones",
      interests: "Intereses",
      references: "Referencias",
      custom: "Otros",
    },
    contact: "Contacto",
    personal: "Datos personales",
    present: "Actualidad",
    monthsShort: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    monthsLong: [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
    ],
    skillLevels: ["", "Básico", "Elemental", "Intermedio", "Avanzado", "Experto"],
    languageLevels: ["", "Básico", "Elemental", "Intermedio", "Avanzado", "Nativo"],
  },
  en: {
    sections: {
      summary: "Profile",
      experience: "Work Experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      projects: "Projects",
      certifications: "Certifications",
      courses: "Courses",
      awards: "Awards",
      volunteer: "Volunteering",
      publications: "Publications",
      interests: "Interests",
      references: "References",
      custom: "Other",
    },
    contact: "Contact",
    personal: "Personal details",
    present: "Present",
    monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    monthsLong: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ],
    skillLevels: ["", "Beginner", "Elementary", "Intermediate", "Advanced", "Expert"],
    languageLevels: ["", "Basic", "Elementary", "Intermediate", "Advanced", "Native"],
  },
};
