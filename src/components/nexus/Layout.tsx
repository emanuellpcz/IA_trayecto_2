import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", icono: "I", texto: "Inicio" },
  { to: "/comparar", icono: "M", texto: "Comparar modelos" },
  { to: "/responsable", icono: "U", texto: "Uso responsable" },
  { to: "/evidencias", icono: "E", texto: "Evidencias" },
  { to: "/ayuda", icono: "A", texto: "Ayuda" },
] as const;

export function Layout({ miga, children }: { miga: string; children: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="skip">Saltar al contenido</a>
      <div className="app">
        <aside className="sidebar" aria-label="Barra lateral">
          <Link to="/" className="brand" aria-label="NEXUS, ir al inicio">
            <span className="brand-mark" aria-hidden="true">N</span>
            <span><span className="brand-name">NEXUS</span><span className="brand-tag">Tu conexión con el conocimiento.</span></span>
          </Link>
          <a href="/" className="btn btn-primary btn-block">+ Nueva consulta</a>
          <nav aria-label="Navegación principal">
            <ul className="nav-list">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="nav-link" activeProps={{ className: "nav-link is-active", "aria-current": "page" }} activeOptions={{ exact: true }}>
                    <span className="nav-icon" aria-hidden="true">{n.icono}</span>{n.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="status"><span className="dot" aria-hidden="true"></span> Conectado a OpenRouter · solo modelos gratuitos</p>
        </aside>
        <div className="main">
          <header className="topbar">
            <p className="crumb"><Link to="/">NEXUS</Link> <span aria-hidden="true">/</span> {miga}</p>
          </header>
          <main id="contenido" className="content">{children}</main>
        </div>
      </div>
    </>
  );
}

export function AvisoIA() {
  return (
    <aside className="notice" role="note">
      <span className="notice-icon" aria-hidden="true">i</span>
      <div className="notice-copy">
        <strong>NEXUS es un asistente académico experimental.</strong>
        <p>Puede equivocarse y generar información incorrecta. No sustituye a docentes, tutores ni profesionales, ni toma decisiones académicas, médicas, legales o financieras. No garantiza que las fuentes sugeridas sean correctas o estén actualizadas.</p>
        <p>No accede a Moodle, calificaciones, horarios ni información privada de RIWI. La pregunta protegida se envía a OpenRouter solo para generar la respuesta; NEXUS no guarda historial. Usa información ficticia y no confidencial: Nemotron gratuito registra información de uso.</p>
      </div>
    </aside>
  );
}
