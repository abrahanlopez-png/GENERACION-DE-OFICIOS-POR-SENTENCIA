export interface Sentenciado {
  nombre: string;
  cedula: string;
}

export interface ExtractedSentenceData {
  numeroJuicio: string;
  sentenciados: Sentenciado[];
  delito: string;
  seccionResolutiva: string;
}

export type TabId = "sbancos" | "dinarp" | "cne" | "judicatura";

export interface OficioTemplate {
  id: TabId;
  tabLabel: string;
  destinatario: string;
  cargo: string;
  institucion: string;
  ciudad: string;
  asunto: string;
  cuerpoPreQuotes: string;
  cuerpoPostQuotes: string;
}
