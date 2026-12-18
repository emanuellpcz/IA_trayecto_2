import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { esModeloGratuito, type ModeloCatalogo } from "./modelos";
import { extraerFuentes, protegerDatos, requiereHumano } from "./reglas";

// Las consultas no se guardan ni se registran. La clave solo se lee aquí, en el servidor.

export type CodigoError = "sin_clave" | "clave_invalida" | "no_disponible" | "no_gratuito" | "limite" | "conexion" | "sin_proveedor_privado" | "desconocido";

export type ResultadoConsulta =
  | { tipo: "respuesta"; texto: string; modelo: string; fuentes: string[]; incierta: boolean; ocultos: string[] }
  | { tipo: "humano"; temas: string[]; responsable: string; ocultos: string[] }
  | { tipo: "error"; codigo: CodigoError; mensaje: string; ocultos: string[] };

let cache: { en: number; modelos: { id: string; nombre: string }[] } | null = null;

async function cliente() {
  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) return null;
  const { OpenRouter } = await import("@openrouter/sdk");
  return new OpenRouter({ apiKey });
}

async function modelosGratuitos() {
  if (cache && Date.now() - cache.en < 5 * 60_000) return cache.modelos;
  const or = await cliente();
  if (!or) throw Object.assign(new Error("sin_clave"), { codigo: "sin_clave" });
  // El SDK devuelve una respuesta paginada: { result: { data } }.
  const res = (await or.models.list()) as unknown as { result?: { data?: ModeloCatalogo[] }; data?: ModeloCatalogo[] };
  const lista = res.result?.data ?? res.data ?? [];
  const modelos = lista.filter(esModeloGratuito).map((m) => ({ id: m.id, nombre: m.name ?? m.id }));
  cache = { en: Date.now(), modelos };
  return modelos;
}

function clasificar(e: unknown, privado: boolean): { codigo: CodigoError; mensaje: string } {
  const err = e as { statusCode?: number; codigo?: CodigoError; message?: string; body?: string };
  if (err.codigo === "sin_clave") return { codigo: "sin_clave", mensaje: "La API key de OpenRouter no está configurada en el servidor." };
  const texto = `${err.message ?? ""} ${err.body ?? ""}`.toLowerCase();
  const s = err.statusCode;
  if (s === 401 || s === 403) return { codigo: "clave_invalida", mensaje: "OpenRouter rechazó la API key. Revisa que sea correcta." };
  if (s === 429) return { codigo: "limite", mensaje: "Se alcanzó el límite de solicitudes gratuitas. Espera unos minutos o elige otro modelo gratuito." };
  if (s === 404 && privado && (texto.includes("data policy") || texto.includes("endpoints"))) {
    return { codigo: "sin_proveedor_privado", mensaje: "Ningún proveedor de este modelo cumple la restricción de no recopilar datos. NEXUS no la desactivó: puedes desactivarla tú o elegir otro modelo." };
  }
  if (s === 404 || s === 400) return { codigo: "no_disponible", mensaje: "El modelo seleccionado no está disponible en este momento. Elige otra variante gratuita." };
  if (s === undefined) return { codigo: "conexion", mensaje: "No fue posible conectar con OpenRouter. Revisa la conexión e inténtalo de nuevo." };
  return { codigo: "desconocido", mensaje: `OpenRouter respondió con un error (${s}). Inténtalo de nuevo.` };
}

export const listarModelosGratis = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return { modelos: await modelosGratuitos(), error: null as null | { codigo: CodigoError; mensaje: string } };
  } catch (e) {
    return { modelos: [], error: clasificar(e, false) };
  }
});

const SISTEMA = `Eres NEXUS, asistente académico para estudiantes de RIWI (formación en desarrollo de software). Responde en español, claro y breve.
No tienes acceso a Moodle, calificaciones, horarios internos ni información institucional privada de RIWI: nunca la inventes ni simules tenerla; si te la piden, dilo y sugiere consultar al coach o los canales oficiales.
Si no tienes información suficiente o no estás seguro, empieza tu respuesta exactamente con [INCIERTO] y explica qué no sabes.
Cuando sea útil, sugiere referencias con URL completa, sabiendo que el usuario las verificará.`;

export const consultar = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pregunta: z.string().min(1).max(2000), modelo: z.string().min(1), privado: z.boolean() }).parse(d))
  .handler(async ({ data }): Promise<ResultadoConsulta> => {
    // Se repite la protección en el servidor aunque el navegador ya la aplique.
    const { texto, ocultos } = protegerDatos(data.pregunta);
    const humano = requiereHumano(texto);
    if (humano.requiere) return { tipo: "humano", temas: humano.temas, responsable: humano.responsable, ocultos };

    try {
      const gratis = await modelosGratuitos();
      if (!gratis.some((m) => m.id === data.modelo)) {
        return { tipo: "error", codigo: "no_gratuito", mensaje: "Ese modelo no es una variante gratuita disponible en el catálogo actual. Elige otro.", ocultos };
      }
      const or = (await cliente())!;
      const res = await or.chat.send({
        chatRequest: {
          model: data.modelo,
          messages: [
            { role: "system", content: SISTEMA },
            { role: "user", content: texto },
          ],
          provider: data.privado ? { dataCollection: "deny" } : {},
          stream: false,
        },
      } as never);
      const r = res as unknown as { model?: string; choices?: { message?: { content?: unknown } }[] };
      const contenido = r.choices?.[0]?.message?.content;
      const salida = typeof contenido === "string" ? contenido : Array.isArray(contenido) ? contenido.map((c: { text?: string }) => c.text ?? "").join("") : "";
      if (!salida.trim()) return { tipo: "error", codigo: "desconocido", mensaje: "El modelo no devolvió contenido. Inténtalo de nuevo.", ocultos };
      const incierta = salida.trimStart().startsWith("[INCIERTO]");
      const limpio = salida.replace("[INCIERTO]", "").trim();
      return { tipo: "respuesta", texto: limpio, modelo: r.model ?? data.modelo, fuentes: extraerFuentes(limpio), incierta, ocultos };
    } catch (e) {
      const c = clasificar(e, data.privado);
      console.error("OpenRouter error", c.codigo, (e as { statusCode?: number }).statusCode ?? "");
      return { tipo: "error", ...c, ocultos };
    }
  });
