import React from "react";
import { Link } from "react-router-dom";
import "./Legal.css";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import Seo from "../../components/Seo.jsx";
import { LEGAL_DOCS } from "./legalContent.jsx";

// Plantilla de documentos legales: marco de grilla con líneas guía,
// índice lateral fijo y cuerpo a medida de lectura (~68ch).
const Legal = ({ doc }) => {
  const data = LEGAL_DOCS[doc];

  return (
    <main className="legal">
      <Seo path={data.path} />
      <NavBar />

      <div className="legal-frame">
        <div className="legal-grid">
          {/* Índice lateral estilo lista: documento activo arriba con sus
              secciones indentadas debajo; el otro documento al final. */}
          <aside className="legal-toc" aria-label="Documentos legales">
            {Object.values(LEGAL_DOCS).map((d) => {
              const active = d.path === data.path;
              return (
                <div key={d.path} className={`legal-toc-doc${active ? " is-active" : ""}`}>
                  <Link to={d.path} className="legal-toc-doc-link" aria-current={active ? "page" : undefined}>
                    {d.short}
                  </Link>
                  {active && (
                    <ol>
                      {data.sections.map((s) => (
                        <li key={s.id}>
                          <a href={`#${s.id}`}>{s.title}</a>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })}
          </aside>

          <article className="legal-body">
            <header className="legal-head">
              <h1 className="legal-title">{data.title}</h1>
              <p className="legal-meta">Última actualización: {data.updated}</p>
            </header>
            {data.intro}
            {data.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="legal-section">
                <h2>
                  <span className="legal-num">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </div>

      <Footer />
    </main>
  );
};

export default Legal;
