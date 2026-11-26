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
        <header className="legal-head">
          <span className="legal-eyebrow">Legal</span>
          <h1 className="legal-title">{data.title}</h1>
          <p className="legal-meta">Última actualización: {data.updated}</p>
          <nav className="legal-switch" aria-label="Documentos legales">
            {Object.values(LEGAL_DOCS).map((d) => (
              <Link key={d.path} to={d.path} className={d.path === data.path ? "is-active" : ""}>
                {d.short}
              </Link>
            ))}
          </nav>
        </header>

        <div className="legal-grid">
          <aside className="legal-toc" aria-label="Contenido">
            <span className="legal-toc-label">Contenido</span>
            <ol>
              {data.sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>
                    <span className="legal-toc-num">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="legal-body">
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
