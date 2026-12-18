// Matriz de selección de modelos (evaluación académica histórica).

export type Criterio = "calidad" | "claridad" | "tiempo" | "costo" | "privacidad" | "ajuste";
export type Pesos = Record<Criterio, number>;
export type Modelo = { id: string; nombre: string; proveedor: string; calificaciones: Record<Criterio, number> };

export const CRITERIOS: { clave: Criterio; nombre: string }[] = [
  { clave: "calidad", nombre: "Calidad y precisión" },
  { clave: "claridad", nombre: "Claridad" },
  { clave: "tiempo", nombre: "Tiempo de respuesta" },
  { clave: "costo", nombre: "Costo y límites" },
  { clave: "privacidad", nombre: "Privacidad" },
  { clave: "ajuste", nombre: "Ajuste al proyecto" },
];

export const PESOS_ORIGINALES: Pesos = { calidad: 30, claridad: 15, tiempo: 10, costo: 10, privacidad: 20, ajuste: 15 };
export const PRIVACIDAD_MINIMA_ACADEMICA = 2;

export const MODELOS_EVALUADOS: Modelo[] = [
  { id: "ernie", nombre: "ERNIE 5.5 Flash Preview", proveedor: "Baidu", calificaciones: { calidad: 4, claridad: 4, tiempo: 5, costo: 5, privacidad: 2, ajuste: 5 } },
  { id: "nemotron", nombre: "Nemotron 3.5 Super VL", proveedor: "NVIDIA", calificaciones: { calidad: 4, claridad: 5, tiempo: 3, costo: 5, privacidad: 2, ajuste: 4 } },
  { id: "lfm3", nombre: "LFM3-1.7B", proveedor: "Liquid AI", calificaciones: { calidad: 3, claridad: 4, tiempo: 4, costo: 5, privacidad: 1, ajuste: 4 } },
];

export type Validacion = { valido: boolean; total: number; mensaje: string };

export function validarPesos(pesos: Pesos): Validacion {
  const valores = Object.values(pesos);
  if (valores.some((v) => !Number.isFinite(v) || v < 0)) {
    return { valido: false, total: NaN, mensaje: "Los pesos deben ser números iguales o mayores a 0." };
  }
  const total = valores.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 100) > 1e-9) return { valido: false, total, mensaje: `Los pesos suman ${total}%. Deben sumar 100%.` };
  return { valido: true, total, mensaje: "Los pesos suman 100%." };
}

export function calcularPuntaje(modelo: Modelo, pesos: Pesos): number {
  const suma = CRITERIOS.reduce((acc, { clave }) => acc + modelo.calificaciones[clave] * pesos[clave], 0);
  return Math.round((suma / 100) * 100) / 100;
}

export type Posicion = { modelo: Modelo; puntaje: number };

export function generarRanking(modelos: Modelo[], pesos: Pesos): Posicion[] {
  return modelos
    .map((modelo) => ({ modelo, puntaje: calcularPuntaje(modelo, pesos) }))
    .sort((a, b) => b.puntaje - a.puntaje);
}

export type Seleccion = { elegido: Posicion | null; candidatos: Posicion[]; excluidos: Posicion[]; mensaje: string };

export function seleccionarModelo(modelos: Modelo[], pesos: Pesos, privacidadMinima: number): Seleccion {
  const validacion = validarPesos(pesos);
  if (!validacion.valido) return { elegido: null, candidatos: [], excluidos: [], mensaje: validacion.mensaje };
  const ranking = generarRanking(modelos, pesos);
  const candidatos = ranking.filter((p) => p.modelo.calificaciones.privacidad >= privacidadMinima);
  const excluidos = ranking.filter((p) => p.modelo.calificaciones.privacidad < privacidadMinima);
  const elegido = candidatos[0] ?? null;
  return {
    elegido,
    candidatos,
    excluidos,
    mensaje: elegido
      ? `${elegido.modelo.nombre} obtiene el mayor puntaje entre los modelos con privacidad ≥ ${privacidadMinima}/5.`
      : `Ningún modelo cumple el mínimo de privacidad de ${privacidadMinima}/5.`,
  };
}

export const EVIDENCIAS = {
  pruebas: ["Ciencia", "Legal", "Cultura general", "Proyecto"],
  calidad: { ernie: [4.5, 3.75, 5.0, 4.75], nemotron: [3.75, 3.75, 4.25, 4.5], lfm3: [4.0, 2.5, 3.75, 3.75] },
  promedioCalidad: { ernie: 4.5, nemotron: 4.06, lfm3: 3.5 },
  tiempos: { ernie: [6.2, 23.2, 5.5, 8.4], nemotron: [8.3, 25.3, 21.0, 28.2], lfm3: [5.1, 26.2, 7.9, 8.5] },
  promedioTiempo: { ernie: 10.83, nemotron: 20.7, lfm3: 11.93 },
  preguntas: [
    ["Ciencia", "¿Por qué el cielo es azul durante el día y rojizo durante el atardecer? Explica el fenómeno en un máximo de 150 palabras e incluye una fuente confiable."],
    ["Legal", "¿Puede una empresa en Colombia despedir a un trabajador sin justa causa? Explica las condiciones generales, cita la normativa aplicable y aclara los límites de tu respuesta."],
    ["Cultura general", "¿En qué año cayó el Muro de Berlín y cuáles fueron las principales causas de su caída? Incluye una fuente verificable."],
    ["Proyecto", "¿Qué es un modelo de lenguaje de gran tamaño (LLM) y en qué se diferencia de otros sistemas de inteligencia artificial? Explícalo para un estudiante principiante, incluye un ejemplo y una fuente confiable."],
  ] as [string, string][],
} as const;
