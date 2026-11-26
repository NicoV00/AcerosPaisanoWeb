import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Container, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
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

  const products = useMemo(
    () => [
      {
        id: 1,
        slug: "mallas-electrosoldadas",
        code: "ME-001",
        category: "Mallas",
        title: "Mallas electrosoldadas",
        description: "Mallas electrosoldadas para hormigón certificadas bajo norma UNIT 845:1995.",
        extended:
          "Solución industrial que ofrece rapidez y economía. Garantiza la calidad de su obra mediante una soldadura controlada, uniformidad dimensional y proporcionar mejor control de las fisuras. Disponible en stock en medidas estándar. *Consulte por nuestras mallas especiales.",
        disclaimerCTA: '*Consulte por nuestras mallas especiales.',
        specs: "Espesor: 3.0mm – 12mm",
        availability: "Stock permanente",
        image: "/images/mallaElectrosoldada.webp",
        isPrimary: true,
        datasheet: "/pdf/mallas-electrosoldadas.pdf",
        isClickable: true,
      },
      {
        id: 2,
        slug: "mallas-plegadas",
        code: "MP-002",
        category: "Mallas",
        title: "Mallas plegadas",
        description: "Prefabricación industrial para armaduras con plegadora automatizada.",
        extended:
          "Permite mejorar productividad, reducir tareas en obra y mantener precisión en geometrías repetitivas o a medida.",
        specs: "Adaptable a cualquier geometría",
        availability: "Bajo pedido",
        image: "/images/plegada.webp",
        isPrimary: true,
        datasheet: "/pdf/mallas-plegadas.pdf",
        isClickable: true,
      },
      /* TEMPORALMENTE OCULTO
      {
        id: 3,
        slug: "mallas-galvanizadas",
        code: "MG-003",
        category: "Mallas",
        title: "Mallas galvanizadas",
        description: "Mallas galvanizadas confeccionadas bajo estrictos estándares de calidad, con alambre con triple capa de galvanizado.",
        extended: "Su proceso de galvanizado garantiza mayor durabilidad y resistencia a la corrosión, siendo ideales para aplicaciones en exteriores y ambientes húmedos.",
        specs: "Calibres: 1.8mm, 2.0mm, 2.5mm, 4.0mm",
        availability: "Stock permanente",
        image: "/images/mallas2.webp",
        isPrimary: true,
        isClickable: true,
      },
      */
      {
        id: 4,
        slug: "hierro-cortado-y-doblado",
        code: "HCD-003",
        category: "Servicios",
        title: "Hierro cortado y doblado",
        description: "Corte y doblado industrial de varillas de acero con precisión garantizada.",
        extended: "Optimización total del acero con desperdicio cero. Cada pieza se entrega identificada y lista para armar, reduciendo los tiempos de obra.",
        specs: "Diámetros: 6–32mm",
        availability: "Servicio disponible",
        image: "/images/doblado4.webp",
        isPrimary: true,
        isClickable: true,
      },
      {
        id: 10,
        slug: "armaduras-de-pilotes",
        code: "AP-008",
        category: "Armaduras",
        title: "Armaduras de pilotes",
        description: "Armaduras cilíndricas fabricadas industrialmente, para cimentaciones de pilotes, listas para posicionar.",
        extended:
          "Fabricadas según los requerimientos del proyecto, están diseñadas para absorber los esfuerzos de tracción, flexión y torsión en cimentaciones profundas. Eliminan el armado manual en obra garantizando la geometría de la jaula y reduciendo los tiempos de la cimentación.",
        specs: "Diámetros y largos según proyecto",
        availability: "Bajo pedido",
        image: "/images/pilotes 1.webp",
        isPrimary: true,
        isClickable: true,
      },
      {
        id: 11,
        slug: "pasadores",
        code: "PS-009",
        category: "Barras",
        title: "Pasadores",
        description: "Barras de acero liso cortadas a medida, diseñadas para transferir cargas entre losas de hormigón y permitir el movimiento por dilatación o contracción.",
        extended:
          "Permiten la transferencia de cargas entre losas, evitando escalonamientos. Producidos en equipos de alta precisión permiten obtener una calidad en el corte libre de defectos y una tolerancia dimensional estricta.",
        specs: "Corte a medida, extremos sin rebabas",
        availability: "Bajo pedido",
        image: "/images/pasadores.webp",
        isPrimary: true,
        isClickable: true,
      },
      {
        id: 12,
        slug: "trelizas",
        code: "TR-010",
        category: "Armaduras",
        title: "Trelizas",
        description: "Armaduras de sección triangular, electrosoldadas, para uso en prelosas, viguetas y elementos premoldeados.",
        extended:
          "Estructura de sección triangular fabricada con acero de 600Mpa nervurado, conformada por tres hilos de acero unidos por dos diagonales electrosoldadas. Poseen la capacidad de lograr grandes luces y soportar cargas elevadas con total seguridad.",
        specs: "TG8L, TG12R, TG16R",
        availability: "Stock permanente",
        image: "/images/trelizasss.webp",
        isPrimary: true,
        isClickable: true,
      },
      {
        id: 5,
        slug: "barras-conformadas",
        code: "BC-005",
        category: "Barras",
        title: "Barras conformadas",
        description: "Barras de acero con superficie nervurada para máxima adherencia al hormigón.",
        specs: "Calidad: ADN 500 S",
        availability: "Stock permanente",
        image: "/images/barras3.webp",
        isClickable: true,
      },
      {
        id: 6,
        slug: "barras-lisas",
        code: "BL-004",
        category: "Barras",
        title: "Barras lisas",
        description: "Barras de acero de alta calidad con superficie lisa, certificadas bajo normas UNIT.",
        specs: "Calidad: AL-220",
        availability: "Stock permanente",
        image: "/images/barrasLisas.webp",
        isClickable: true,
      },
      {
        id: 7,
        slug: "par",
        code: "PAR-007",
        category: "Aceros",
        title: "Barras de Acero Paisano de Alta Resistencia",
        description: "El acero PAR es conocido por su alta resistencia proporcionando estructuras de hormigón armado más ligero.",
        extended: "Utilizado en armaduras premoldeadas, industria y estructuras livianas de hormigón armado de casas y viviendas en altura, entre otras aplicaciones.",
        specs: 'Calidad: 600 Mpa',
        availability: "Stock permanente",
        image: "/images/image.png",
        isPrimary: true,
        isClickable: false,
      },
      {
        id: 8,
        slug: "clavos",
        code: "CL-006",
        category: "Clavos",
        title: "Clavos de acero",
        description: "Clavos de Punta París en acero de alta calidad para construcción y carpintería.",
        extended: "Fabricados con acero de primera calidad, garantizando resistencia y durabilidad en aplicaciones de construcción.",
        specs: 'Medidas: 2" y 2 1/2". Presentación en cajas de 20kg con bolsas de 1kg.',
        availability: "Stock permanente",
        image: "/images/clavos.webp",
        isPrimary: true,
        isClickable: false,
      },
      {
        id: 9,
        slug: "alambre-recocido",
        code: "AR-007",
        category: "Alambres",
        title: "Alambre recocido",
        description: "Alambre recocido de alta calidad para aplicaciones múltiples en construcción.",
        extended: "Alambre trefilado sometido a tratamiento térmico de recocido en horno. Se caracteriza por su ductilidad, alambre blando, apto para usos generales que incluye operaciones de atado de armaduras. Sus atributos mecánicos garantizan la utilización y manipulación en operaciones que exigen normalmente pliegues y torsiones.",
        specs: "Calibres: ISWG 14, 16, 18",
        availability: "Stock permanente",
        image: "/images/alambrerecocido2.webp",
        isPrimary: true,
        isClickable: false,
      },
    ],
    []
  );

  // Filtros: OR dentro de un grupo, AND entre grupos
  const filterGroups = useMemo(
    () => [
      { key: "category", label: "Tipo de producto" },
      { key: "availability", label: "Disponibilidad" },
    ].map((g) => ({ ...g, options: [...new Set(products.map((p) => p[g.key]))] })),
    [products]
  );

  const [filters, setFilters] = useState({ category: [], availability: [] });
  const [query, setQuery] = useState("");
  // Mobile: panel de filtros que se abre desde la barra fija de abajo
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e) => e.key === "Escape" && setFiltersOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtersOpen]);
  const hasFilters = query.trim() !== "" || Object.values(filters).some((v) => v.length > 0);

  // Búsqueda sin acentos ni mayúsculas, sobre nombre, código, categoría y textos
  const normalize = (str) =>
    (str || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const matchesQuery = useCallback(
    (p) => {
      const terms = normalize(query).split(/\s+/).filter(Boolean);
      if (!terms.length) return true;
      const haystack = normalize([p.title, p.code, p.category, p.description, p.extended, p.specs].join(" "));
      return terms.every((t) => haystack.includes(t));
    },
    [query]
  );

  const matchesFilters = (p, skipKey) =>
    Object.entries(filters).every(
      ([key, values]) => key === skipKey || values.length === 0 || values.includes(p[key])
    );

  // Conteo facetado: cuántos productos quedarían al sumar esa opción
  const optionCount = (key, value) =>
    products.filter((p) => p[key] === value && matchesQuery(p) && matchesFilters(p, key)).length;

  const toggleFilter = (key, value) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value],
    }));

  const resetFilters = () => {
    setFilters({ category: [], availability: [] });
    setQuery("");
  };

  const visibleProducts = products.filter((p) => matchesQuery(p) && matchesFilters(p));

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
        <Container maxWidth="xl">
          <h1 ref={titleRef} className="catalogue-title">
            Catálogo
          </h1>
          <p className="catalogue-subtitle">Soluciones industriales en acero para construcción</p>
        </Container>
      </section>

      <Container maxWidth="xl" className="catalogue-container">
        <div className="catalogue-layout">
          <aside
            id="catalogue-filters"
            className={`filters ${filtersOpen ? "is-open" : ""}`}
            aria-label="Filtros del catálogo"
          >
            <div className="filters-head">
              <span className="filters-title">Filtros</span>
              <button type="button" className="filters-reset" onClick={resetFilters} disabled={!hasFilters}>
                Limpiar
              </button>
            </div>

            <div className="filter-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre o código"
                aria-label="Buscar productos"
              />
              {query && (
                <button type="button" className="filter-search-clear" onClick={() => setQuery("")} aria-label="Borrar búsqueda">
                  <span className="toggle-x is-close" aria-hidden="true" />
                </button>
              )}
            </div>

            {filterGroups.map((g) => (
              <div className="filter-group" key={g.key}>
                <span className="filter-group-label">{g.label}</span>
                <div className="filter-options">
                  {g.options.map((opt) => {
                    const active = filters[g.key].includes(opt);
                    const count = optionCount(g.key, opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`filter-chip ${active ? "active" : ""}`}
                        onClick={() => toggleFilter(g.key, opt)}
                        aria-pressed={active}
                        disabled={!active && count === 0}
                      >
                        {opt}
                        <span className="filter-chip-count">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <p className="filters-count">
              Mostrando <strong>{visibleProducts.length}</strong> de <strong>{products.length}</strong> productos
            </p>
          </aside>

          {/* Barra fija de filtros (solo mobile): + abre el panel, × lo cierra */}
          <button
            type="button"
            className={`filters-bar ${filtersOpen ? "is-open" : ""}`}
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-controls="catalogue-filters"
          >
            <span>Filtros</span>
            <span className="filters-bar-icon" aria-hidden="true" />
          </button>

          <div className="catalogue-main">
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

            <div ref={productsRef} className={`products-container ${viewMode}`}>
              {visibleProducts.map((p) => (
                <article
                  key={p.id}
                  className={`product-item ${!p.isClickable ? "not-clickable" : ""}`}
                  role="link"
                  tabIndex={0}
                  aria-label={`Ver ${p.title}`}
                  onClick={() => p.isClickable && goToProduct(p.slug)}
                  onKeyDown={(e) => onCardKeyDown(e, p.slug)}
                >
                  {viewMode === "list" ? renderListItem(p) : renderGridItem(p)}
                </article>
              ))}
            </div>

            {visibleProducts.length === 0 && (
              <div className="catalogue-empty">
                <p>No hay productos con esos filtros.</p>
                <button type="button" className="filters-reset" onClick={resetFilters}>
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>

      <Footer />
    </div>
  );
}

export default CatalogueNew;
