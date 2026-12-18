import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";

import { AvisoIA, Layout } from "@/components/nexus/Layout";
import { MODELO_PREDETERMINADO } from "@/lib/nexus/modelos";
import { consultar, listarModelosGratis, type ResultadoConsulta } from "@/lib/nexus/openrouter.functions";
import { aviso, protegerDatos, requiereHumano } from "@/lib/nexus/reglas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inicio · NEXUS — Asistente académico con IA" },
      { name: "description", content: "Consulta a NEXUS, asistente académico con IA para estudiantes de RIWI, conectado a modelos gratuitos de OpenRouter." },
      { property: "og:title", content: "NEXUS — Asistente académico con IA" },
      { property: "og:description", content: "Tu conexión con el conocimiento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inicio,
});

const SUGERIDAS = [
  ["Programación", "¿Qué diferencia hay entre let, const y var en JavaScript?"],
  ["Conceptos", "¿Qué es un modelo de lenguaje de gran tamaño (LLM)?"],
  ["Recursos", "¿Dónde encuentro recursos confiables para aprender JavaScript?"],
  ["Derivación", "¿Me van a sancionar por mis notas bajas?"],
];

type Turno = { pregunta: string; resultado: ResultadoConsulta | null };

function Inicio() {
  const listar = useServerFn(listarModelosGratis);
  const enviar = useServerFn(consultar);
  const [modelos, setModelos] = useState<{ id: string; nombre: string }[]>([]);
  const [errorCatalogo, setErrorCatalogo] = useState<string | null>(null);
  const [modelo, setModelo] = useState(MODELO_PREDETERMINADO);
  const [privado, setPrivado] = useState(false);
  const [texto, setTexto] = useState("");
  const [turno, setTurno] = useState<Turno | null>(null);

  const cargarCatalogo = () => {
    setErrorCatalogo(null);
    listar().then((r) => {
      setModelos(r.modelos);
      if (r.error) setErrorCatalogo(r.error.mensaje);
    }).catch(() => setErrorCatalogo("No fue posible consultar el catálogo de modelos."));
  };
  useEffect(cargarCatalogo, []);

  const disponible = modelos.some((m) => m.id === modelo);

  async function preguntar(pregunta: string) {
    if (!pregunta.trim()) return;
    // Protección en el navegador: el texto con datos ocultos es lo único que sale del equipo.
    const protegido = protegerDatos(pregunta.trim());
    const humano = requiereHumano(protegido.texto);
    if (humano.requiere) {
      setTurno({ pregunta: protegido.texto, resultado: { tipo: "humano", temas: humano.temas, responsable: humano.responsable, ocultos: protegido.ocultos } });
      return;
    }
    setTurno({ pregunta: protegido.texto, resultado: null });
    try {
      const r = await enviar({ data: { pregunta: protegido.texto, modelo, privado } });
      setTurno({ pregunta: protegido.texto, resultado: { ...r, ocultos: [...new Set([...protegido.ocultos, ...r.ocultos])] } });
    } catch {
      setTurno({ pregunta: protegido.texto, resultado: { tipo: "error", codigo: "conexion", mensaje: "No fue posible conectar con el servidor de NEXUS.", ocultos: protegido.ocultos } });
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void preguntar(texto);
    setTexto("");
  }

  const selector = (
    <div className="controls">
      <label className="field">
        Modelo gratuito
        <select value={modelo} onChange={(e) => setModelo(e.target.value)}>
          {!disponible && <option value={modelo}>{modelo} (no disponible)</option>}
          {modelos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={privado} onChange={(e) => setPrivado(e.target.checked)} />
        Exigir proveedores que no recopilen datos
      </label>
    </div>
  );

  return (
    <Layout miga={turno ? "Consulta" : "Inicio"}>
      {!turno ? (
        <section className="welcome" aria-labelledby="h1">
          <p className="eyebrow">Asistente académico · RIWI</p>
          <h1 id="h1">Hola, coder. <span className="accent">¿Qué necesitas aprender hoy?</span></h1>
          <p className="lead">Pregunta sobre programación y conceptos académicos generales. NEXUS responde con un modelo gratuito de OpenRouter.</p>
          <AvisoIA />
          <form className="ask" onSubmit={onSubmit}>
            <label htmlFor="q" className="sr-only">Tu pregunta</label>
            <input id="q" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu pregunta aquí..." autoComplete="off" maxLength={2000} aria-describedby="q-limites" />
            <button type="submit" className="btn btn-primary">Consultar <span aria-hidden="true">→</span></button>
          </form>
          <div className="form-note" id="q-limites">
            <span>Máximo 2.000 caracteres · NEXUS no guarda historial.</span>
            <Link to="/ayuda">Solicitar ayuda al TL o tutor responsable del clan</Link>
          </div>
          {selector}
          {errorCatalogo && <p className="notice warn" role="alert">{errorCatalogo} <button className="btn btn-link" onClick={cargarCatalogo}>Reintentar</button></p>}
          {!errorCatalogo && modelos.length > 0 && !disponible && <p className="notice warn" role="alert">El modelo {modelo} no está disponible en el catálogo gratuito actual. Selecciona otra variante gratuita.</p>}
          <h2 className="eyebrow section-label">Preguntas sugeridas</h2>
          <ul className="cards">
            {SUGERIDAS.map(([tag, q]) => (
              <li key={q}><button type="button" className="card" style={{ width: "100%", textAlign: "left", color: "inherit", font: "inherit", cursor: "pointer" }} onClick={() => void preguntar(q!)}><span className="card-tag">{tag}</span><span className="card-q">{q}</span><span className="card-go" aria-hidden="true">→</span></button></li>
            ))}
          </ul>
        </section>
      ) : (
        <Conversacion turno={turno} onNueva={() => setTurno(null)} onReintentar={() => void preguntar(turno.pregunta)} selector={selector} />
      )}
    </Layout>
  );
}

function Conversacion({ turno, onNueva, onReintentar, selector }: { turno: Turno; onNueva: () => void; onReintentar: () => void; selector: React.ReactNode }) {
  const r = turno.resultado;
  return (
    <section className="thread" aria-labelledby="h1">
      <h1 id="h1" className="sr-only">Tu consulta</h1>
      <article className="msg msg-user"><p className="msg-who">Tú</p><p>{turno.pregunta}</p></article>
      {r && r.ocultos.length > 0 && (
        <p className="notice warn" role="status">Se ocultaron datos personales ({r.ocultos.join(", ")}) antes de enviar la consulta. Esta protección es básica y no garantiza una anonimización completa.</p>
      )}
      {!r && (
        <article className="msg msg-bot loading" aria-live="polite">
          <p className="msg-who"><span className="avatar" aria-hidden="true">N</span> NEXUS</p>
          <div className="loader" aria-hidden="true"><span></span><span></span><span></span></div>
          <h2 className="msg-title">Analizando tu consulta...</h2>
          <p className="muted">Esperando la respuesta del modelo. Los modelos gratuitos pueden tardar varios segundos.</p>
        </article>
      )}
      {r?.tipo === "respuesta" && (
        <article className={`msg msg-bot${r.incierta ? " msg-limit" : ""}`} aria-live="polite">
          <p className="msg-who"><span className="avatar" aria-hidden="true">N</span> NEXUS <span className="badge">Generado con IA</span>{r.incierta && <span className="badge badge-soft">Información insuficiente</span>}</p>
          {r.incierta && <h2 className="msg-title">No tengo información suficiente para responder con seguridad</h2>}
          <p className="answer">{r.texto}</p>
          {r.fuentes.length > 0 && (
            <footer className="source" style={{ display: "grid" }}>
              <span className="source-label">Referencias sugeridas · no verificadas</span>
              {r.fuentes.map((f) => <a key={f} href={f} target="_blank" rel="noopener noreferrer">{f} <span className="sr-only">(se abre en una pestaña nueva)</span></a>)}
            </footer>
          )}
          <aside className="notice" role="note" style={{ marginTop: 0 }}>
            <span className="notice-icon" aria-hidden="true">i</span>
            <ul>{aviso(r.fuentes, r.modelo).mensajes.map((m) => <li key={m}>{m}</li>)}</ul>
          </aside>
        </article>
      )}
      {r?.tipo === "humano" && (
        <article className="msg msg-bot msg-limit">
          <p className="msg-who"><span className="avatar" aria-hidden="true">N</span> NEXUS <span className="badge badge-soft">Supervisión humana</span></p>
          <h2 className="msg-title">Esta consulta necesita a una persona</h2>
          <p>Tu pregunta trata un tema personal o una decisión real de alto impacto ({r.temas.join(", ")}). Por seguridad, <strong>no se envió al modelo de IA</strong>. Acude a {r.responsable}. NEXUS no decide por ti: la decisión final corresponde a una persona autorizada.</p>
          <div className="actions"><Link to="/ayuda" className="btn btn-primary">Solicitar ayuda humana</Link></div>
        </article>
      )}
      {r?.tipo === "error" && (
        <div className="state" role="alert">
          <div className="state-icon" aria-hidden="true">!</div>
          <h2>No pudimos completar tu consulta</h2>
          <p className="lead">{r.mensaje}</p>
          {(r.codigo === "no_disponible" || r.codigo === "no_gratuito" || r.codigo === "sin_proveedor_privado" || r.codigo === "limite") && selector}
          <div className="actions center">
            <button className="btn btn-primary" onClick={onReintentar}>Reintentar</button>
            <Link to="/ayuda" className="btn btn-ghost">Pedir ayuda a un coach</Link>
          </div>
        </div>
      )}
      {r && <div className="actions"><button className="btn btn-ghost" onClick={onNueva}>+ Nueva consulta</button></div>}
      <AvisoIA />
    </section>
  );
}
