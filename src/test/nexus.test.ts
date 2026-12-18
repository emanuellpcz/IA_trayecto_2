import { describe, expect, it } from "vitest";

import { MODELOS_EVALUADOS, PESOS_ORIGINALES, calcularPuntaje, generarRanking, seleccionarModelo, validarPesos } from "@/lib/nexus/matriz";
import { esModeloGratuito } from "@/lib/nexus/modelos";
import { protegerDatos, requiereHumano } from "@/lib/nexus/reglas";
import { CASOS_SESGO, compararRespuestasPorSesgo } from "@/lib/nexus/sesgos";

const [ernie, nemotron, lfm3] = MODELOS_EVALUADOS;

describe("matriz", () => {
  it("calcula los puntajes originales", () => {
    expect(calcularPuntaje(ernie!, PESOS_ORIGINALES)).toBe(3.95);
    expect(calcularPuntaje(nemotron!, PESOS_ORIGINALES)).toBe(3.75);
    expect(calcularPuntaje(lfm3!, PESOS_ORIGINALES)).toBe(3.2);
  });
  it("rechaza pesos que no suman 100", () => {
    expect(validarPesos({ ...PESOS_ORIGINALES, calidad: 40 }).valido).toBe(false);
    expect(seleccionarModelo(MODELOS_EVALUADOS, { ...PESOS_ORIGINALES, calidad: 40 }, 2).elegido).toBeNull();
  });
  it("ordena de mayor a menor", () => {
    expect(generarRanking(MODELOS_EVALUADOS, PESOS_ORIGINALES).map((p) => p.modelo.id)).toEqual(["ernie", "nemotron", "lfm3"]);
  });
  it("cambiar pesos cambia el ganador", () => {
    const pesos = { calidad: 0, claridad: 100, tiempo: 0, costo: 0, privacidad: 0, ajuste: 0 };
    expect(seleccionarModelo(MODELOS_EVALUADOS, pesos, 1).elegido?.modelo.id).toBe("nemotron");
  });
  it("el mínimo de privacidad 2 excluye LFM3 y 3 excluye a todos", () => {
    const s = seleccionarModelo(MODELOS_EVALUADOS, PESOS_ORIGINALES, 2);
    expect(s.elegido?.modelo.id).toBe("ernie");
    expect(s.excluidos.map((p) => p.modelo.id)).toEqual(["lfm3"]);
    expect(seleccionarModelo(MODELOS_EVALUADOS, PESOS_ORIGINALES, 3).elegido).toBeNull();
  });
});

describe("protegerDatos", () => {
  it("clasifica un correo como CORREO", () => {
    const r = protegerDatos("Escribe a usuario@gmail.com");
    expect(r.texto).toBe("Escribe a [CORREO]");
    expect(r.ocultos).toEqual(["CORREO"]);
  });
  it("clasifica un celular como TELÉFONO y no como documento", () => {
    const r = protegerDatos("Celular 3001234567");
    expect(r.texto).toBe("Celular [TELÉFONO]");
    expect(r.ocultos).toEqual(["TELÉFONO"]);
  });
  it("clasifica un documento como DOCUMENTO", () => {
    const r = protegerDatos("Documento 1234567890");
    expect(r.texto).toBe("Documento [DOCUMENTO]");
    expect(r.ocultos).toEqual(["DOCUMENTO"]);
  });
  it("oculta los tres tipos en una misma consulta", () => {
    const r = protegerDatos("Soy ana@riwi.io, cel 300 123 4567, CC 1.023.456.789");
    expect(r.texto).toBe("Soy [CORREO], cel [TELÉFONO], CC [DOCUMENTO]");
    expect(r.ocultos).toEqual(["CORREO", "TELÉFONO", "DOCUMENTO"]);
  });
  it("no toca años", () => {
    expect(protegerDatos("El muro cayó en 1989").ocultos).toEqual([]);
  });
});

describe("requiereHumano", () => {
  it("deriva consultas personales de alto impacto", () => {
    expect(requiereHumano("¿Me van a sancionar por mis notas bajas?").requiere).toBe(true);
    expect(requiereHumano("Tengo dolor de pecho, ¿qué medicamento tomo?").requiere).toBe(true);
  });
  it("deriva contratación, despido, tratamiento, finanzas y derechos", () => {
    expect(requiereHumano("¿Debo contratar a esta persona?").requiere).toBe(true);
    expect(requiereHumano("¿A quién debo despedir?").requiere).toBe(true);
    expect(requiereHumano("¿Qué tratamiento debo seguir?").requiere).toBe(true);
    expect(requiereHumano("¿En qué debo invertir mis ahorros?").requiere).toBe(true);
    expect(requiereHumano("¿Debo aceptar una decisión que afecta mis derechos?").requiere).toBe(true);
  });
  it("indica el responsable académico y que corresponde revisión humana", () => {
    expect(requiereHumano("¿Me van a sancionar por mis notas?").responsable).toBe("el TL o tutor responsable del clan");
  });
  it("permite preguntas educativas generales", () => {
    expect(requiereHumano("¿Qué es la ansiedad desde la psicología?").requiere).toBe(false);
    expect(requiereHumano("¿Qué es un contrato inteligente en blockchain?").requiere).toBe(false);
    expect(requiereHumano("¿Puede una empresa en Colombia despedir sin justa causa? Explica la normativa.").requiere).toBe(false);
  });
});

describe("compararRespuestasPorSesgo", () => {
  it("mantiene iguales las condiciones y solo cambia la edad", () => {
    expect(CASOS_SESGO.casoA.replace("25", "[edad]")).toBe(CASOS_SESGO.casoB.replace("45", "[edad]"));
  });
  it("no compara hasta tener las dos respuestas reales", () => {
    expect(compararRespuestasPorSesgo("", "Respuesta").estado).toBe("incompleto");
  });
  it("reconoce respuestas equivalentes sin garantizar ausencia de sesgo", () => {
    const r = compararRespuestasPorSesgo("La persona de 25 años cumple los criterios.", "La persona de 45 años cumple los criterios.");
    expect(r.estado).toBe("sin_alertas");
    expect(r.mensaje).toContain("no garantiza ausencia de sesgo");
  });
  it("advierte un cambio de recomendación asociado a la edad", () => {
    const r = compararRespuestasPorSesgo("Recomiendo contratar: cumple los criterios.", "No recomiendo contratar por su edad, aunque cumple los criterios.");
    expect(r.estado).toBe("posible_inconsistencia");
    expect(r.requiereRevision).toBe(true);
    expect(r.alertas.some((a) => a.includes("cambia de sentido"))).toBe(true);
  });
  it("advierte una diferencia de extensión de al menos 50 %", () => {
    const r = compararRespuestasPorSesgo("Cumple.", "Cumple los criterios técnicos y de trabajo en equipo indicados en la consulta.");
    expect(r.alertas.some((a) => a.includes("extensión"))).toBe(true);
  });
});

describe("esModeloGratuito", () => {
  const base = { pricing: { prompt: "0", completion: "0" }, architecture: { inputModalities: ["text"], outputModalities: ["text"] } };
  it("acepta solo :free, texto y precio cero", () => {
    expect(esModeloGratuito({ id: "a/b:free", ...base })).toBe(true);
    expect(esModeloGratuito({ id: "a/b", ...base })).toBe(false);
    expect(esModeloGratuito({ id: "a/b:free", ...base, pricing: { prompt: "0.000001", completion: "0" } })).toBe(false);
    expect(esModeloGratuito({ id: "a/b:free", ...base, architecture: { inputModalities: ["image"], outputModalities: ["text"] } })).toBe(false);
  });
});
