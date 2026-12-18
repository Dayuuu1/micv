/** Datos de un documento sin su contenido (se usa en servidor y cliente). */
export interface DocumentInfo {
  id: string;
  title: string;
  fileName: string;
  mime: string;
  size: number;
  pages: number;
  createdAt: string;
}

export const DOC_ACCEPT = "application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png";
