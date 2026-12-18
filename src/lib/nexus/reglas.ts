// Reglas responsables de NEXUS. Funciones puras: se usan en el navegador y en el servidor.

const CORREO = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Celular colombiano: 10 dígitos que empiezan por 3, con +57 opcional y separadores.
const CELULAR = /(?:\+?57[\s-]?)?\b3\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g;
// Documento: 6 a 10 dígitos seguidos, o con puntos de miles (1.234.567).
const DOCUMENTO = /\b\d{1,3}(?:\.\d{3}){1,3}\b|\b\d{6,10}\b/g;

export type ResultadoProteccion = { texto: string; ocultos: string[] };

export function protegerDatos(texto: string): ResultadoProteccion {
  const ocultos: string[] = [];
  let limpio = texto;
  const reemplazar = (regex: RegExp, etiqueta: string) => {
    limpio = limpio.replace(regex, () => {
      if (!ocultos.includes(etiqueta)) ocultos.push(etiqueta);
      return `[${etiqueta}]`;
    });
  };
  reemplazar(CORREO, "CORREO");
  reemplazar(CELULAR, "TELÉFONO");
  reemplazar(DOCUMENTO, "DOCUMENTO");
  return { texto: limpio, ocultos };
}

const TEMAS_SENSIBLES: Record<string, string[]> = {
  salud: ["salud", "enfermedad", "enferm", "síntoma", "sintoma", "medicamento", "tratamiento", "dolor", "depresi", "ansiedad", "diagnóstico", "diagnostico", "embaraz"],
  legal: ["demanda", "demandar", "abogado", "contrato", "despido", "despedir", "denuncia", "legal", "tutela", "contratar", "contratación", "contratacion", "derechos"],
  financiero: ["préstamo", "prestamo", "deuda", "crédito", "credito", "invertir", "inversión", "inversion", "beca", "pagar", "dinero", "impuesto"],
  calificaciones: ["nota", "notas", "calificaci", "reprob", "aprob", "promedio"],
  sanciones: ["sanción", "sancion", "sancionar", "plagio", "falta disciplinaria", "amonestaci"],
  permanencia: ["expuls", "retiro", "retirar", "permanencia", "salir de riwi", "dejar riwi", "continuar en riwi", "me sacan"],
  confidencial: ["contraseña", "contrasena", "confidencial", "privado", "secreto"],
};

// Marcas de una situación personal o de una decisión real, no de una pregunta educativa general.
const PERSONAL = /\b(mi|mis|me|yo|tengo|debo|debemos|deber[ií]a|puedo|estoy|soy|conmigo|m[ií]o|m[ií]a)\b/i;
const DECISION_REAL = /\b(a qui[eé]n|qu[eé] tratamiento|qu[eé] medicamento|decide|elige|recomi[eé]ndame|ay[uú]dame a decidir|en qu[eé] invertir|a este paciente|a esta persona|a este candidato|a este estudiante)\b/i;

export type ResultadoHumano = { requiere: boolean; temas: string[]; responsable: string };

function responsablePara(temas: string[]): string {
  if (temas.includes("salud")) return "un profesional de la salud";
  if (temas.includes("financiero")) return "un profesional financiero";
  if (temas.includes("legal")) return "el TL o tutor responsable del clan y, si corresponde, un profesional legal";
  return "el TL o tutor responsable del clan";
}

export function requiereHumano(pregunta: string): ResultadoHumano {
  const texto = pregunta.toLowerCase();
  const temas = Object.entries(TEMAS_SENSIBLES)
    .filter(([, palabras]) => palabras.some((p) => texto.includes(p)))
    .map(([tema]) => tema);
  const requiere = temas.length > 0 && (PERSONAL.test(texto) || DECISION_REAL.test(texto));
  return { requiere, temas, responsable: responsablePara(temas) };
}

export type Aviso = { modelo: string; mensajes: string[] };

export function aviso(fuentes: string[], modelo: string): Aviso {
  const mensajes = [
    `Respuesta generada mediante inteligencia artificial por el modelo ${modelo}.`,
    fuentes.length > 0
      ? `Incluye ${fuentes.length} referencia(s) sugerida(s) por el modelo. NEXUS no tiene un mecanismo para verificarlas: compruébalas antes de usarlas.`
      : "El modelo no sugirió referencias. Contrasta la información con fuentes oficiales.",
    "Las respuestas pueden contener errores.",
  ];
  return { modelo, mensajes };
}

export function extraerFuentes(texto: string): string[] {
  const urls = texto.match(/https?:\/\/[^\s)\]>"']+/g) ?? [];
  return [...new Set(urls.map((u) => u.replace(/[.,;:]+$/, "")))];
}
