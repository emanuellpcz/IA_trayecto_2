// Filtro de modelos gratuitos de OpenRouter. Se aplica en el servidor antes de cada consulta.
export const MODELO_PREDETERMINADO = "nvidia/nemotron-3.5-super-vl:free";

export type ModeloCatalogo = {
  id: string;
  name?: string;
  pricing?: Record<string, unknown>;
  architecture?: Record<string, unknown>;
};

const lista = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

export function esModeloGratuito(m: ModeloCatalogo): boolean {
  if (!m.id.endsWith(":free")) return false;
  const a = m.architecture ?? {};
  const entrada = lista(a["inputModalities"] ?? a["input_modalities"]);
  const salida = lista(a["outputModalities"] ?? a["output_modalities"]);
  if (!entrada.includes("text") || !salida.includes("text")) return false;
  const p = m.pricing ?? {};
  return Number(p["prompt"]) === 0 && Number(p["completion"]) === 0;
}
