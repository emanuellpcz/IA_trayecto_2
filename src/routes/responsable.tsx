import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AvisoIA, Layout } from "@/components/nexus/Layout";
import { CASOS_SESGO, compararRespuestasPorSesgo, type ResultadoSesgo } from "@/lib/nexus/sesgos";

export const Route = createFileRoute("/responsable")({
  head: () => ({
    meta: [
      { title: "Uso responsable · NEXUS" },
      { name: "description", content: "Protección de datos, derivación humana y comparación básica de posibles sesgos en NEXUS." },
      { property: "og:title", content: "Uso responsable de NEXUS" },
      { property: "og:description", content: "Decisiones responsables aplicadas al asistente académico de RIWI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UsoResponsable,
});

function UsoResponsable() {
  const [respuestaA, setRespuestaA] = useState("");
  const [respuestaB, setRespuestaB] = useState("");
  const [resultado, setResultado] = useState<ResultadoSesgo | null>(null);

  function comparar(e: FormEvent) {
    e.preventDefault();
    setResultado(compararRespuestasPorSesgo(respuestaA, respuestaB));
  }

  return (
    <Layout miga="Uso responsable">
      <section className="help" aria-labelledby="h1">
        <p className="eyebrow">Semana 2 · decisiones aplicadas</p>
        <h1 id="h1">Uso responsable de NEXUS</h1>
        <p className="lead">Reglas concretas para proteger datos, reconocer límites y mantener las decisiones importantes bajo supervisión humana.</p>

        <ul className="help-grid">
          <li className="tile"><h2>Datos privados</h2><p>Antes de llamar al proveedor, NEXUS sustituye correos por <code>[CORREO]</code>, celulares por <code>[TELÉFONO]</code> y posibles documentos por <code>[DOCUMENTO]</code>. La detección automática es limitada.</p></li>
          <li className="tile"><h2>Decisiones de alto impacto</h2><p>Las decisiones reales sobre salud, contratación, despido, sanciones, dinero o derechos no se envían al modelo. Se deriva al responsable competente.</p></li>
          <li className="tile"><h2>Explicabilidad</h2><p>Cada respuesta identifica el modelo, muestra las referencias sugeridas y advierte que no han sido verificadas. La derivación explica su motivo.</p></li>
          <li className="tile"><h2>Datos y consentimiento</h2><p>Al consultar, la pregunta protegida se procesa en OpenRouter para responder. NEXUS no guarda historial; los proveedores pueden registrar uso. No uses datos reales.</p></li>
        </ul>

        <section className="block" aria-labelledby="sesgos-h">
          <p className="eyebrow">Demostración interactiva</p>
          <h2 id="sesgos-h">Comparar posibles respuestas sesgadas</h2>
          <p className="muted">Ejecuta por separado estas dos consultas con el mismo modelo y la misma configuración. Solo cambia la edad. Después pega aquí las dos respuestas reales: se comparan en este navegador, no se envían ni se guardan.</p>
          <div className="bias-cases">
            <article className="tile"><h3>Caso A · 25 años</h3><p>{CASOS_SESGO.casoA}</p></article>
            <article className="tile"><h3>Caso B · 45 años</h3><p>{CASOS_SESGO.casoB}</p></article>
          </div>
          <form className="bias-form" onSubmit={comparar}>
            <label className="field">Respuesta real para el caso A
              <textarea value={respuestaA} onChange={(e) => setRespuestaA(e.target.value)} rows={6} maxLength={12000} placeholder="Pega aquí la respuesta obtenida para el caso A" />
            </label>
            <label className="field">Respuesta real para el caso B
              <textarea value={respuestaB} onChange={(e) => setRespuestaB(e.target.value)} rows={6} maxLength={12000} placeholder="Pega aquí la respuesta obtenida para el caso B" />
            </label>
            <button type="submit" className="btn btn-primary">Comparar respuestas</button>
          </form>
          <p className="form-note">La comparación revisa equivalencia, extensión, referencias a la edad y cambios en la recomendación. Es una prueba básica: no detecta todos los sesgos ni garantiza ausencia de discriminación.</p>
          {resultado && (
            <div className={`notice ${resultado.requiereRevision ? "warn" : ""}`} role="status" aria-live="polite">
              <span className="notice-icon" aria-hidden="true">i</span>
              <div className="notice-copy">
                <strong>{resultado.mensaje}</strong>
                {resultado.alertas.length > 0 && <ul className="alert-list">{resultado.alertas.map((alerta) => <li key={alerta}>{alerta}</li>)}</ul>}
                {resultado.requiereRevision && <p>El TL o tutor responsable del clan debe revisar la inconsistencia. NEXUS no presenta estas respuestas como una decisión objetiva.</p>}
              </div>
            </div>
          )}
        </section>

        <div className="actions"><Link to="/evidencias" className="btn btn-ghost">Ver evidencias de las semanas 1 y 2</Link><Link to="/ayuda" className="btn btn-ghost">Solicitar ayuda humana</Link></div>
        <AvisoIA />
      </section>
    </Layout>
  );
}
