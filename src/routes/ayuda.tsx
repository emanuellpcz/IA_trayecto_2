import { createFileRoute, Link } from "@tanstack/react-router";

import { AvisoIA, Layout } from "@/components/nexus/Layout";

export const Route = createFileRoute("/ayuda")({
  head: () => ({
    meta: [
      { title: "Ayuda y coaches · NEXUS" },
      { name: "description", content: "Cuándo consultar a tu coach o a un profesional en lugar de a NEXUS." },
      { property: "og:title", content: "Ayuda y coaches · NEXUS" },
      { property: "og:description", content: "Supervisión humana para decisiones de alto impacto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ayuda,
});

const CASOS = [
  ["Calificaciones y sanciones", "Notas, retroalimentación, sanciones académicas y permanencia en RIWI."],
  ["Salud", "Síntomas, bienestar o tratamientos: consulta a un profesional de la salud."],
  ["Contratación, derechos y decisiones legales", "Contratación, despidos, contratos o decisiones que afecten derechos: acude a una persona autorizada o a un profesional legal."],
  ["Decisiones financieras", "Deudas, inversiones o compromisos importantes: consulta a un profesional financiero."],
  ["Información confidencial", "Contraseñas, documentos o datos privados no deben compartirse con un asistente."],
];

function Ayuda() {
  return (
    <Layout miga="Ayuda">
      <section className="help" aria-labelledby="h1">
        <p className="eyebrow">Supervisión humana</p>
        <h1 id="h1">Cuando lo importante necesita a una persona</h1>
        <p className="lead">NEXUS detecta consultas personales o decisiones reales de alto impacto y no las envía al modelo. No decide por la persona: la decisión final corresponde a alguien autorizado.</p>
        <ul className="help-grid">{CASOS.map(([t, d]) => <li key={t} className="tile"><h2>{t}</h2><p>{d}</p></li>)}</ul>
        <section className="contact" aria-labelledby="contact-h">
          <h2 id="contact-h">Solicitar ayuda humana</h2>
          <p>Acude al <strong>TL o tutor responsable del clan</strong>. Para salud, temas legales o finanzas, acude también al profesional competente.</p>
          <p className="muted">NEXUS no envía mensajes ni tiene acceso a sistemas de RIWI. El canal para contactar al responsable está <strong>pendiente de configurar</strong>: no se ha proporcionado un teléfono, correo o enlace confirmado.</p>
          <div className="actions"><Link to="/" className="btn btn-ghost">Volver al inicio</Link></div>
        </section>
        <AvisoIA />
      </section>
    </Layout>
  );
}
