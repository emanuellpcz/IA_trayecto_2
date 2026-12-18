import { createFileRoute } from "@tanstack/react-router";

import { Layout } from "@/components/nexus/Layout";

export const Route = createFileRoute("/evidencias")({
  head: () => ({
    meta: [
      { title: "Evidencias y prueba de usabilidad · NEXUS" },
      { name: "description", content: "Evidencias editables y en PDF para las semanas 1 y 2 de NEXUS, con plantilla de prueba de usabilidad." },
      { property: "og:title", content: "Evidencias académicas · NEXUS" },
      { property: "og:description", content: "Maqueta, uso responsable y prueba de usabilidad pendiente de realizar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Evidencias,
});

const DOCUMENTOS = [
  {
    titulo: "Evidencia Semana 1 — Maqueta del asistente",
    descripcion: "Objetivo, flujo de cuatro estados, conversación de ejemplo, límites, salida humana y plantilla de prueba de usabilidad.",
    pdf: "/downloads/nexus-evidencia-semana-1.pdf",
    editable: "/downloads/nexus-evidencia-semana-1.md",
  },
  {
    titulo: "Evidencia Semana 2 — Decisiones de uso responsable",
    descripcion: "Clasificación de datos, comparación de sesgos, derivación humana, explicabilidad, consentimiento y limitaciones.",
    pdf: "/downloads/nexus-evidencia-semana-2.pdf",
    editable: "/downloads/nexus-evidencia-semana-2.md",
  },
] as const;

function CampoVacio() {
  return <span className="blank-field" aria-label="Campo vacío"></span>;
}

function Evidencias() {
  return (
    <Layout miga="Evidencias">
      <section className="help" aria-labelledby="h1">
        <p className="eyebrow">Documentación académica</p>
        <h1 id="h1">Evidencias de las semanas 1 y 2</h1>
        <p className="lead">Dos documentos independientes, redactados en español y disponibles en PDF y en Markdown editable.</p>
        <div className="document-grid">
          {DOCUMENTOS.map((documento) => (
            <article className="tile document-card" key={documento.pdf}>
              <h2>{documento.titulo}</h2>
              <p>{documento.descripcion}</p>
              <div className="actions">
                <a className="btn btn-primary" href={documento.pdf} download>Descargar PDF</a>
                <a className="btn btn-ghost" href={documento.editable} download>Descargar editable</a>
              </div>
            </article>
          ))}
        </div>
        <p className="form-note">También puedes <a href="/nexus/index.html">abrir la maqueta independiente en HTML/CSS</a>. Los resultados de usabilidad no están diligenciados: corresponden a una actividad real con otro equipo.</p>

        <section className="block usability" aria-labelledby="usabilidad-h">
          <p className="eyebrow">Plantilla sin resultados</p>
          <h2 id="usabilidad-h">Prueba de usabilidad</h2>
          <dl className="usability-meta">
            <div><dt>Objetivo</dt><dd>Comprobar si otro equipo puede recorrer la bienvenida, el cargando, la respuesta con fuente y el error sin ayuda.</dd></div>
            <div><dt>Tarea para el otro equipo</dt><dd>Abrir la maqueta, iniciar una consulta de JavaScript, llegar a la respuesta y su fuente, volver al inicio y localizar el estado de error y la ayuda humana.</dd></div>
            <div><dt>Observación sin ayudar</dt><dd>No explicar la navegación ni señalar dónde hacer clic. Registrar dudas, errores, tiempos de duda y dificultades con palabras del equipo observado. Pedir que piense en voz alta solo si acepta.</dd></div>
          </dl>

          <h3>Primera prueba · registro pendiente</h3>
          <p className="meta-line">Equipo participante: <CampoVacio /> Fecha: <CampoVacio /> Observador: <CampoVacio /></p>
          <div className="table-wrap">
            <table className="table usability-table">
              <thead><tr><th>Dudas</th><th>Errores</th><th>Dificultades</th></tr></thead>
              <tbody>{[1, 2, 3].map((fila) => <tr key={fila}><td><CampoVacio /></td><td><CampoVacio /></td><td><CampoVacio /></td></tr>)}</tbody>
            </table>
          </div>

          <h3>Cambios realizados después de la prueba</h3>
          <p className="meta-line">Cambio y motivo: <CampoVacio /></p>
          <p className="meta-line">Responsable y fecha: <CampoVacio /></p>

          <h3>Segunda prueba · comprobación de correcciones</h3>
          <p className="meta-line">Equipo participante: <CampoVacio /> Fecha: <CampoVacio /> Observador: <CampoVacio /></p>
          <p className="meta-line">Correcciones comprobadas: <CampoVacio /></p>
          <p className="meta-line">Dificultades que persisten: <CampoVacio /></p>
          <p className="notice warn" role="note">Pendiente de prueba humana: el clan debe realizar ambas rondas con otro equipo y registrar los resultados reales. NEXUS no inventa participantes ni observaciones.</p>
        </section>
      </section>
    </Layout>
  );
}
