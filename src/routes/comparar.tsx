import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AvisoIA, Layout } from "@/components/nexus/Layout";
import {
  CRITERIOS, EVIDENCIAS, MODELOS_EVALUADOS, PESOS_ORIGINALES, PRIVACIDAD_MINIMA_ACADEMICA,
  calcularPuntaje, seleccionarModelo, validarPesos, type Criterio, type Pesos,
} from "@/lib/nexus/matriz";

export const Route = createFileRoute("/comparar")({
  head: () => ({
    meta: [
      { title: "Comparar modelos · NEXUS" },
      { name: "description", content: "Matriz de selección ponderada de ERNIE, Nemotron y LFM3 para NEXUS." },
      { property: "og:title", content: "Comparar modelos · NEXUS" },
      { property: "og:description", content: "Evaluación académica de modelos de IA para NEXUS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Comparar,
});

type Clave = "ernie" | "nemotron" | "lfm3";
const CLAVES: Clave[] = ["ernie", "nemotron", "lfm3"];

function Comparar() {
  const [pesos, setPesos] = useState<Pesos>(PESOS_ORIGINALES);
  const [minimo, setMinimo] = useState(PRIVACIDAD_MINIMA_ACADEMICA);
  const validacion = validarPesos(pesos);
  const seleccion = seleccionarModelo(MODELOS_EVALUADOS, pesos, minimo);
  const excluidos = new Set(seleccion.excluidos.map((p) => p.modelo.id));
  const ranking = [...seleccion.candidatos, ...seleccion.excluidos];

  const cambiar = (c: Criterio, v: string) => setPesos({ ...pesos, [c]: v === "" ? NaN : Number(v) });

  return (
    <Layout miga="Comparar modelos">
      <section aria-labelledby="h1">
        <p className="eyebrow">Matriz de selección</p>
        <h1 id="h1">Comparar modelos</h1>
        <p className="lead">Evaluación académica histórica. Puntaje = Σ(calificación × peso) ÷ 100. Modifica los pesos o el mínimo de privacidad y los resultados se recalculan.</p>

        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Calificaciones de 1 a 5 y pesos por criterio</caption>
            <thead><tr><th>Criterio</th><th className="num">Peso (%)</th>{MODELOS_EVALUADOS.map((m) => <th key={m.id} className="num">{m.nombre}<br /><span className="muted">{m.proveedor}</span></th>)}</tr></thead>
            <tbody>
              {CRITERIOS.map((c) => (
                <tr key={c.clave}>
                  <td>{c.nombre}</td>
                  <td className="num"><input type="number" min={0} max={100} aria-label={`Peso de ${c.nombre}`} value={Number.isNaN(pesos[c.clave]) ? "" : pesos[c.clave]} onChange={(e) => cambiar(c.clave, e.target.value)} /></td>
                  {MODELOS_EVALUADOS.map((m) => <td key={m.id} className="num">{m.calificaciones[c.clave]}</td>)}
                </tr>
              ))}
            </tbody>
            <tfoot><tr>
              <td>Total ponderado</td>
              <td className={`num ${validacion.valido ? "ok" : "bad"}`}>{Number.isNaN(validacion.total) ? "—" : validacion.total}%</td>
              {MODELOS_EVALUADOS.map((m) => <td key={m.id} className="num">{validacion.valido ? calcularPuntaje(m, pesos).toFixed(2) : "—"}</td>)}
            </tr></tfoot>
          </table>
        </div>
        <p className={validacion.valido ? "ok" : "bad"} role="status" style={{ marginTop: ".5rem" }}>{validacion.mensaje}</p>

        <div className="controls">
          <label className="field">Privacidad mínima (1 a 5)
            <input type="number" min={1} max={5} value={minimo} onChange={(e) => setMinimo(Math.min(5, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
          <button className="btn btn-ghost" onClick={() => { setPesos(PESOS_ORIGINALES); setMinimo(PRIVACIDAD_MINIMA_ACADEMICA); }}>Restablecer valores originales</button>
        </div>

        <div className="block" aria-live="polite">
          <h2>Ranking</h2>
          {validacion.valido ? (
            <ol className="ranking">
              {ranking.map((p, i) => (
                <li key={p.modelo.id} className={p === seleccion.elegido ? "win" : excluidos.has(p.modelo.id) ? "out" : ""}>
                  <span>{i + 1}. {p.modelo.nombre} {p === seleccion.elegido && <span className="badge badge-soft">Seleccionado</span>}{excluidos.has(p.modelo.id) && <span className="badge">Excluido por privacidad</span>}</span>
                  <strong>{p.puntaje.toFixed(2)}</strong>
                </li>
              ))}
            </ol>
          ) : null}
          <p className={`notice ${seleccion.elegido ? "" : "warn"}`}>{seleccion.mensaje}</p>
          <p className="notice">Las calificaciones de privacidad son valoraciones académicas conservadoras ante la información disponible. No representan garantías verificadas de privacidad.</p>
        </div>

        <div className="block">
          <h2>Evaluación histórica vs. disponibilidad actual</h2>
          <p className="muted">La matriz refleja la evaluación académica original y no cambia con el catálogo. Al revisar el catálogo de OpenRouter, la variante gratuita de ERNIE ya no estaba disponible. Por eso NEXUS usa <strong>Nemotron 3.5 Super VL</strong> (<code>nvidia/nemotron-3.5-super-vl:free</code>): segundo mejor puntaje, destacó en claridad y conserva una variante gratuita.</p>
          <p className="notice warn">Registro de cambio: modelo elegido por la matriz → ERNIE 5.5 Flash Preview (3.95). Modelo en uso → Nemotron 3.5 Super VL (3.75), por falta de variante gratuita de ERNIE. Nemotron gratuito registra información de uso: usa solo información ficticia y no confidencial.</p>
        </div>

        <div className="block">
          <h2>Evidencias: calidad promedio por prueba</h2>
          <Tabla datos={EVIDENCIAS.calidad} promedio={EVIDENCIAS.promedioCalidad} decimales={2} />
          <h2 style={{ marginTop: "2rem" }}>Tiempos observados (segundos)</h2>
          <Tabla datos={EVIDENCIAS.tiempos} promedio={EVIDENCIAS.promedioTiempo} decimales={1} />
          <p className="muted" style={{ marginTop: ".5rem" }}>Los tiempos de LFM3 en la pregunta legal y de Nemotron en la del proyecto se registraron en una segunda ejecución.</p>
          <h2 style={{ marginTop: "2rem" }}>Preguntas utilizadas</h2>
          <ul className="help-grid">{EVIDENCIAS.preguntas.map(([p, q]) => <li key={p} className="tile"><h3>{p}</h3><p>{q}</p></li>)}</ul>
        </div>
        <AvisoIA />
      </section>
    </Layout>
  );
}

function Tabla({ datos, promedio, decimales }: { datos: Readonly<Record<Clave, readonly number[]>>; promedio: Readonly<Record<Clave, number>>; decimales: number }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Prueba</th>{MODELOS_EVALUADOS.map((m) => <th key={m.id} className="num">{m.nombre}</th>)}</tr></thead>
        <tbody>{EVIDENCIAS.pruebas.map((p, i) => <tr key={p}><td>{p}</td>{CLAVES.map((k) => <td key={k} className="num">{datos[k][i]?.toFixed(decimales)}</td>)}</tr>)}</tbody>
        <tfoot><tr><td>Promedio</td>{CLAVES.map((k) => <td key={k} className="num">{promedio[k].toFixed(2)}</td>)}</tr></tfoot>
      </table>
    </div>
  );
}
