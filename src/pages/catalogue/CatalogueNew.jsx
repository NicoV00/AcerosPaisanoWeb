import React, { useEffect, useRef, useState, useCallback } from "react";
import { Container, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
import { catalogueProducts } from "../../data/catalogueProducts.js";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import "./CatalogueNew.css";

gsap.registerPlugin(ScrollTrigger);

// Íconos de vista: cuadrado redondeado; grilla = líneas cruzadas (4 celdas),
// lista = líneas horizontales
const GridViewIcon = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="2.75" y="2.75" width="14.5" height="14.5" rx="2.5" />
    <line x1="10" y1="2.75" x2="10" y2="17.25" />
    <line x1="2.75" y1="10" x2="17.25" y2="10" />
  </svg>
);

const ListViewIcon = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="2.75" y="2.75" width="14.5" height="14.5" rx="2.5" />
    <line x1="2.75" y1="7.6" x2="17.25" y2="7.6" />
    <line x1="2.75" y1="12.4" x2="17.25" y2="12.4" />
  </svg>
);

const PdfIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M7 2.75h7.2L19.25 7.8V20a1.25 1.25 0 0 1-1.25 1.25H7A1.25 1.25 0 0 1 5.75 20V4A1.25 1.25 0 0 1 7 2.75Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M14 2.9V8h5.1" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M8.25 16.25h7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M8.25 13.25h5.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export function CatalogueNew() {
  const [viewMode, setViewMode] = useState(() => localStorage.getItem("catalogueViewMode") || "grid");
  const [openExtended, setOpenExtended] = useState({});

  useEffect(() => {
    localStorage.setItem("catalogueViewMode", viewMode);
  }, [viewMode]);

  const navigate = useNavigate();
  const titleRef = useRef(null);
  const containerRef = useRef(null);
  const productsRef = useRef(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const products = catalogueProducts;

  const visibleProducts = products;

  // Mobile siempre grid
  useEffect(() => {
    if (isMobile) setViewMode("grid");
  }, [isMobile]);

  // Animaciones clean
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { y: -6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
        );
      }

      if (productsRef.current) {
        const items = productsRef.current.querySelectorAll(".product-item");
        gsap.fromTo(
          items,
          { y: 6, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.22,
            stagger: 0.04,
            ease: "power2.out",
            scrollTrigger: { trigger: productsRef.current, start: "top 90%", once: true },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [viewMode]);

  const goToProduct = useCallback((slug) => navigate(`/productos/${slug}`), [navigate]);

  const onCardKeyDown = (e, slug) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      goToProduct(slug);
    }
  };

  const onViewDetailsClick = (e, slug) => {
    e.stopPropagation();
    goToProduct(slug);
  };

  const onDatasheetClick = (e, href) => {
    e.stopPropagation();
    if (!href) return;
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const toggleExtended = (e, id) => {
    e.stopPropagation();
    setOpenExtended((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderPills = (p) => (
    <>
      <span className="pill pill-code">{p.code}</span>
      <span className="pill pill-category">{p.category}</span>
    </>
  );

  const renderTitle = (p) => (
    <h2 className="product-title">
      {p.isClickable ? (
        <Link
          to={`/productos/${p.slug}`}
          onClick={(e) => e.stopPropagation()}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {p.title}
        </Link>
      ) : (
        p.title
      )}
    </h2>
  );

  const renderIso = (p) => (
    <img
      src={`/images/iconos/${p.slug}.svg`}
      alt=""
      aria-hidden="true"
      className="product-iso"
      width="44"
      height="44"
      loading="lazy"
    />
  );

  const renderActions = (p) => (
    <>
      <span className="availability-badge">{p.availability}</span>
      {p.isClickable && (
        <button type="button" className="view-details-btn" onClick={(e) => onViewDetailsClick(e, p.slug)}>
          Ver detalles
          <svg className="arrow" width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2.5 11.5L10.6 3.4M4 3.4H10.6V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt" strokeLinejoin="miter" />
          </svg>
        </button>
      )}
    </>
  );

  // Lista: sin card, la info queda suspendida al lado de la foto
  const renderListItem = (p) => {
    const isOpen = !!openExtended[p.id];
    return (
      <>
        <div className="product-image-container">
          <img src={p.image} alt={p.title} className="product-image" loading="lazy" />
        </div>

        <div className="product-content">
          <div>
            <div className="list-head">
              {renderPills(p)}
              {renderTitle(p)}
              {renderIso(p)}
            </div>
            <p className="product-description">{p.description}</p>
          </div>

          <div className="list-foot">
            <div className="list-spec">
              <span className="row-label">Especificaciones</span>
              <span className="row-value">{p.specs}</span>
            </div>

            {p.isPrimary ? (
              <div className="list-extended">
                <button
                  type="button"
                  className={`list-extended-toggle ${isOpen ? "is-open" : ""}`}
                  onClick={(e) => toggleExtended(e, p.id)}
                  aria-expanded={isOpen}
                  aria-controls={`extended-${p.id}`}
                >
                  <span className="row-label">Descripción extendida</span>
                  <span className="toggle-x" aria-hidden="true" />
                </button>
                <div
                  id={`extended-${p.id}`}
                  className={`list-extended-panel ${isOpen ? "open" : ""}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div>
                    <p className="extended-text">{p.extended}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div />
            )}

            <div className="list-actions">{renderActions(p)}</div>
          </div>
        </div>
      </>
    );
  };

  const renderGridItem = (p) => {
    const isOpen = !!openExtended[p.id];
    return (
      <>
        <div className="product-image-container">
          <img src={p.image} alt={p.title} className="product-image" loading="lazy" />
        </div>

        <div className="product-content">
          <div>
            <div className="product-header">
              {renderPills(p)}
              {renderIso(p)}
            </div>
            {renderTitle(p)}
            <p className="product-description">{p.description}</p>

            <div className="product-rows">
              <div className="row">
                <span className="row-label">Especificaciones</span>
                <span className="row-value">{p.specs}</span>
              </div>

              {p.isPrimary && (
                <>
                  <div
                    className={`row row-action toggle ${isOpen ? "is-open" : ""}`}
                    onClick={(e) => toggleExtended(e, p.id)}
                  >
                    <span className="row-label">Descripción extendida</span>
                    <span className="toggle-x" aria-hidden="true" />
                  </div>

                  <div
                    id={`extended-${p.id}`}
                    className={`extended-panel ${isOpen ? "open" : ""}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="extended-text">{p.extended}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="product-bottom">{renderActions(p)}</div>
        </div>
      </>
    );
  };

  return (
    <div className="catalogue-wrapper is-light" ref={containerRef}>
      <Seo path="/productos" />
      <NavBar whiteBackground={true} disableInitialHidden={true} />

      <section className="catalogue-header">
        <Container maxWidth="xl" className="catalogue-header-inner">
          <div>
          <h1 ref={titleRef} className="catalogue-title">
            Catálogo
          </h1>
          <p className="catalogue-subtitle">Soluciones industriales en acero para construcción</p>
          </div>
        {!isMobile && (
          <div className="view-controls">
            <div className="view-toggle" aria-label="Cambiar vista del catálogo">
              <button
                type="button"
                className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label="Vista lista"
                title="Lista"
              >
                <ListViewIcon />
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label="Vista grilla"
                title="Grilla"
              >
                <GridViewIcon />
              </button>
            </div>
          </div>
        )}
        </Container>
      </section>

      <Container maxWidth="xl" className="catalogue-container">
        <div className="catalogue-layout">
          <div className="catalogue-main">
            <div ref={productsRef} className={`products-container ${viewMode}`}>
              {visibleProducts.map((p) => (
                <article
                  key={p.id}
                  className={`product-item ${!p.isClickable ? "not-clickable" : ""}`}
                  role={p.isClickable ? "link" : undefined}
                  tabIndex={p.isClickable ? 0 : undefined}
                  aria-label={p.isClickable ? `Ver ${p.title}` : undefined}
                  onClick={() => p.isClickable && goToProduct(p.slug)}
                  onKeyDown={(e) => p.isClickable && onCardKeyDown(e, p.slug)}
                >
                  {viewMode === "list" ? renderListItem(p) : renderGridItem(p)}
                </article>
              ))}
            </div>

          </div>
        </div>
      </Container>

      <Footer />
    </div>
  );
}

export default CatalogueNew;
