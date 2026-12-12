import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Typography } from '@mui/material';
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from '../../components/footer/Footer.jsx';
import ProductGallery from '../../components/ProductComponents/ProductGallery';
import ProcessVideo from '../../components/ProductComponents/ProcessVideo';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Seo from '../../components/Seo.jsx';
import './ProductDetail.css';
import ButtonHoverBg from '../../components/CustomButton/ButtonHoverBg.jsx';
import { productsData } from '../../data/productDetails.js';
import { catalogueProducts } from '../../data/catalogueProducts.js';
import NotFound from '../notfound/Notfound';
import { SITE } from "../../seo/siteSeo";

gsap.registerPlugin(ScrollTrigger);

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

// Sistema de íconos de la ficha (grilla 24, trazo 1.5, puntas y uniones redondas, radio 2).
// Fuente: Figma · "Sistema de íconos · ficha de producto · v4".
const svgBase = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const FeatureIcons = {
  clock: (
    <svg {...svgBase}><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>
  ),
  cube: (
    <svg {...svgBase}><path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z"/><path d="M4.8 7.9L12 12l7.2-4.1M12 12v8.3"/></svg>
  ),
  geometry: (
    <svg {...svgBase}><path d="M5 19.5V7.4c0-.9 1.1-1.3 1.7-.7l11.6 11.6c.6.6.2 1.7-.7 1.7H5z"/><path d="M8.5 16v-2.6l2.6 2.6z"/></svg>
  ),
  tag: (
    <svg {...svgBase}><path d="M3.5 11.4V5a1.5 1.5 0 0 1 1.5-1.5h6.4c.4 0 .8.2 1.1.4l7.6 7.6c.6.6.6 1.5 0 2.1l-6.5 6.5c-.6.6-1.5.6-2.1 0l-7.6-7.6a1.5 1.5 0 0 1-.4-1.1z"/><circle cx="8" cy="8" r="1.3"/></svg>
  ),
  headset: (
    <svg {...svgBase}><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13" width="4" height="6.5" rx="2"/><rect x="16.5" y="13" width="4" height="6.5" rx="2"/></svg>
  ),
  bolt: (
    <svg {...svgBase}><path d="M13.5 2.5L5.5 13.5h6l-1 8 8-11h-6z"/></svg>
  ),
  leaf: (
    <svg {...svgBase}><path d="M5 19c0-8.3 5.7-14 14-14 0 8.3-5.7 14-14 14z"/><path d="M5 19l6.5-6.5"/></svg>
  ),
  shield: (
    <svg {...svgBase}><path d="M12 3.5l7 2.6v5.4c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6.1z"/><path d="M9.2 12.2l2 2 3.6-3.8"/></svg>
  ),
  arrows: (
    <svg {...svgBase}><path d="M4 12h16"/><path d="M7.5 8.5L4 12l3.5 3.5M16.5 8.5L20 12l-3.5 3.5"/></svg>
  ),
  layers: (
    <svg {...svgBase}><path d="M12 4l8 4.2-8 4.2-8-4.2z"/><path d="M4 12.2l8 4.2 8-4.2"/><path d="M4 16.2l8 4.2 8-4.2"/></svg>
  ),
  box: (
    <svg {...svgBase}><rect x="3.5" y="4.5" width="17" height="4" rx="1.5"/><path d="M5 8.5v9.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V8.5"/><path d="M10 12.5h4"/></svg>
  ),
  people: (
    <svg {...svgBase}><circle cx="9" cy="8" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="7" r="2.2"/><path d="M17 13.2a4.8 4.8 0 0 1 3.5 4.6"/></svg>
  ),
  link: (
    <svg {...svgBase}><path d="M10 14l4-4"/><path d="M8.5 11.5l-1.8 1.8a3.5 3.5 0 0 0 5 5l1.8-1.8M15.5 12.5l1.8-1.8a3.5 3.5 0 0 0-5-5l-1.8 1.8"/></svg>
  ),
  scissors: (
    <svg {...svgBase}><circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.6 8.4L19.5 17M8.6 15.6L19.5 7"/></svg>
  ),
  clipboard: (
    <svg {...svgBase}><rect x="5" y="4.5" width="14" height="16" rx="2.5"/><rect x="9" y="3" width="6" height="3" rx="1"/><path d="M9 11h6M9 15h4"/></svg>
  ),
  diameter: (
    <svg {...svgBase}><circle cx="12" cy="12" r="8.5"/><path d="M8 16l8-8"/><path d="M12.8 8H16v3.2M11.2 16H8v-3.2"/></svg>
  ),
  mesh: (
    <svg {...svgBase}><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/></svg>
  ),
  seal: (
    <svg {...svgBase}><path d="M12.00 3.00L14.35 4.77L17.29 4.72L18.15 7.53L20.56 9.22L19.60 12.00L20.56 14.78L18.15 16.47L17.29 19.28L14.35 19.23L12.00 21.00L9.65 19.23L6.71 19.28L5.85 16.47L3.44 14.78L4.40 12.00L3.44 9.22L5.85 7.53L6.71 4.72L9.65 4.77Z"/><path d="M9.2 12.2l2 2 3.6-3.8"/></svg>
  ),
  trend: (
    <svg {...svgBase}><path d="M4 17l5-5 3.5 3.5L20 8"/><path d="M15 8h5v5"/></svg>
  ),
  speed: (
    <svg {...svgBase}><path d="M4.5 17a7.5 7.5 0 1 1 15 0"/><path d="M12 17l3.5-4.5"/><circle cx="12" cy="17" r="1"/></svg>
  ),
  flow: (
    <svg {...svgBase}><path d="M10 7h9.5M10 12h9.5M10 17h9.5"/><path d="M4.5 7l1.2 1.2 2-2.2M4.5 12l1.2 1.2 2-2.2M4.5 17l1.2 1.2 2-2.2"/></svg>
  ),
};

// Datos técnicos (pasadores, trelizas)
const RoadIcons = {
  road: (
    <svg {...svgBase}><path d="M7 20L9.5 4M17 20L14.5 4"/><path d="M12 5.5v2M12 11v2M12 16.5v2"/></svg>
  ),
  norm: (
    <svg {...svgBase}><path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/><path d="M8.5 12.5h7M8.5 16h5"/></svg>
  ),
  bar: (
    <svg {...svgBase}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  length: (
    <svg {...svgBase}><rect x="3.5" y="15" width="17" height="4" rx="2"/><path d="M4 9h16"/><path d="M6.5 6.5L4 9l2.5 2.5M17.5 6.5L20 9l-2.5 2.5"/></svg>
  ),
  spacing: (
    <svg {...svgBase}><rect x="3.5" y="4" width="3.5" height="16" rx="1.75"/><rect x="17" y="4" width="3.5" height="16" rx="1.75"/><path d="M9.5 12h5"/><path d="M11 10.5L9.5 12l1.5 1.5M13 10.5l1.5 1.5-1.5 1.5"/></svg>
  ),
  edge: (
    <svg {...svgBase}><rect x="3.5" y="4" width="17" height="11" rx="2"/><circle cx="14.5" cy="9.5" r="1.8"/><path d="M14.5 19.5h6M14.5 18v3M20.5 18v3"/></svg>
  ),
  depth: (
    <svg {...svgBase}><rect x="3.5" y="5" width="13" height="14" rx="2"/><circle cx="10" cy="12" r="1.8"/><path d="M20 5v7M18.5 5h3M18.5 12h3"/></svg>
  ),
  steel: (
    <svg {...svgBase}><path d="M6 8h12.5a4 4 0 0 1 0 8H6"/><ellipse cx="6" cy="12" rx="2" ry="4"/></svg>
  ),
  ribbed: (
    <svg {...svgBase}><path d="M4.00 20.00L20.00 4.00"/><path d="M7.87 19.38L5.89 14.86M10.75 16.50L8.77 11.98M13.63 13.62L11.65 9.10M16.51 10.74L14.53 6.22M19.39 7.86L17.41 3.34"/></svg>
  ),
  truss: (
    <svg {...svgBase}><path d="M3.5 17.5h17"/><path d="M5 17.5l3.5-10 3.5 10 3.5-10 3.5 10"/><path d="M7 7.5h10.5"/></svg>
  ),
  package: (
    <svg {...svgBase}><circle cx="8.5" cy="15.5" r="3.2"/><circle cx="15.5" cy="15.5" r="3.2"/><circle cx="12" cy="9.3" r="3.2"/><path d="M4 20.5h16"/></svg>
  ),
};

const stripAccents = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const getFeatureIcon = (text) => {
  const t = stripAccents(text);
  const has = (...ks) => ks.some((k) => t.includes(k));

  if (has('cortad', 'guillotina', 'tijera')) return FeatureIcons.scissors;
  if (has('control', 'planilla', 'registro')) return FeatureIcons.clipboard;
  if (has('diametro')) return FeatureIcons.diameter;
  if (has('malla', 'entramado', 'bigote', 'plegad')) return FeatureIcons.mesh;
  if (has('geometr', 'precis', 'dimensional', 'espiral', 'paso ', 'a medida')) return FeatureIcons.geometry;
  if (has('soldad', 'soldable')) return FeatureIcons.bolt;
  if (has('transferencia', 'movimiento', 'junta', 'escalonam')) return FeatureIcons.arrows;
  if (has('adheren', 'superficie', 'nervurada', 'capa', 'galvaniz')) return FeatureIcons.layers;
  if (has('desperdicio', 'optimiz', 'economia', 'econom', 'residuo')) return FeatureIcons.leaf;
  if (has('calidad', 'certific', 'garantiz', 'resist', 'norma', 'fluencia', 'mpa')) return FeatureIcons.shield;
  if (has('mano de obra', 'operad')) return FeatureIcons.people;
  if (has('productiv', 'rendimiento')) return FeatureIcons.trend;
  if (has('rapidez', 'rapido', 'velocidad', 'montaje')) return FeatureIcons.speed;
  if (has('racionaliz', 'organiz', 'ejecuc', 'ordenad')) return FeatureIcons.flow;
  if (has('tiempo', 'cronograma', 'entrega', 'programad', 'reduc')) return FeatureIcons.clock;
  if (has('identif', 'plano', 'etiquet', 'trazab', 'color')) return FeatureIcons.tag;
  if (has('asisten', 'asesor', 'tecnic', 'soporte')) return FeatureIcons.headset;
  if (has('mano de obra', 'operad')) return FeatureIcons.people;
  if (has('empalme', 'anclaje', 'solap')) return FeatureIcons.link;
  if (has('stock', 'presentac', 'atado', 'paquete', 'roll', 'paño', 'pano')) return FeatureIcons.box;
  if (has('armado', 'jaula', 'estructura', 'manipul', 'transporte', 'rigid', 'premold', 'prefabric', 'izaje', 'obra')) return FeatureIcons.cube;
  return FeatureIcons.seal;
};


const ProductDetail = ({ serviceSlug }) => {
  const params = useParams();
  const resolvedSlug =
    serviceSlug || params.serviceSlug || params.slug || params.productSlug || null;

  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const containerRef = useRef(null);
  const mainGridRef = useRef(null);
  const infoRef = useRef(null);

  // La imagen principal no puede ser más alta que la card de info:
  // se publica la altura de la card como --info-h en la grilla.
  useEffect(() => {
    const grid = mainGridRef.current;
    const info = infoRef.current;
    if (!grid || !info || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      grid.style.setProperty('--info-h', `${Math.round(entry.borderBoxSize?.[0]?.blockSize ?? info.offsetHeight)}px`);
    });
    ro.observe(info);
    return () => ro.disconnect();
  });

  // Categoría real del catálogo (Mallas, Barras…) y 3 datos clave de la ficha
  const category =
    catalogueProducts.find((p) => p.slug === resolvedSlug)?.category || 'Productos de acero';
  const keyFacts = Object.entries(product?.technicalInfo || {}).slice(0, 3);

  useEffect(() => {
    const productData = productsData[resolvedSlug];

    if (!productData) {
      setProduct(null);
      return;
    }

    setProduct(productData);
    window.scrollTo(0, 0);
  }, [resolvedSlug, navigate]);

  useEffect(() => {
    if (!product) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.product-hero',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
      );

      const sections = gsap.utils.toArray('.product-content-section');
      sections.forEach((section, i) => {
        gsap.fromTo(
          section,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            delay: i * 0.03,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });

      gsap.fromTo(
        '.spec-row',
        { opacity: 0, x: -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.35,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.tech-specs-container',
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [product]);

  const handleOpenDatasheet = () => {
    if (!product?.datasheetPdf) return;
    window.open(product.datasheetPdf, '_blank', 'noopener,noreferrer');
  };

  if (!productsData[resolvedSlug]) return <NotFound />;
  if (!product) return null;

  const technicalEntries = Object.entries(product.technicalInfo || {});
  const hasTechnicalInfo = technicalEntries.length > 0;

  return (
    <>
      <Seo path={`/productos/${resolvedSlug}`} />

      <div className="product-detail-wrapper" ref={containerRef}>
        {/* vista contenida: nav y contenido en la columna centrada de 1200px */}
        <NavBar whiteBackground={true} />

        <Container maxWidth="xl" sx={{ px: { xs: "16px", md: "24px" } }}>
          {/* Breadcrumbs */}
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">INICIO</Link>
            <span className="separator">/</span>
            <Link to="/productos">PRODUCTOS</Link>
            <span className="separator">/</span>
            <span className="current">{product.title.toUpperCase()}</span>
          </nav>

          {/* Hero Section */}
          <div className="product-hero">
            <div className="hero-header">
              <span className="product-id">[{product.id}]</span>
              <h1 className="product-title">{product.title}</h1>
              <p className="product-subtitle">{product.subtitle}</p>
            </div>

            {/* Main Grid - Gallery left, Info right */}
            <div className="main-grid" ref={mainGridRef}>
              <div className="gallery-section">
                <ProductGallery
                  images={product.images}
                  productTitle={product.title}
                />
              </div>

              <div className="info-section" ref={infoRef}>
                <div className="info-card">
                  <div className="info-header">
                    <span className="info-label">CATEGORÍA</span>
                    <h3 className="info-value">{category}</h3>
                  </div>

                  {/* Datos clave: los primeros de la ficha técnica que ya tiene cada producto */}
                  {keyFacts.length > 0 && (
                    <dl className="info-facts">
                      {keyFacts.map(([k, v]) => (
                        <div className="info-fact" key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="info-description">
                    <span className="info-label">DESCRIPCIÓN</span>
                    <p>{product.description}</p>

                    {product.disclaimerCTA && (
                      <div>
                        <Typography variant="p" sx={{ fontSize: '12px', color: '#8a8a8aff', marginTop: '15px' }}>
                          {product.disclaimerCTA}
                        </Typography>
                      </div>
                    )}
                  </div>


                  <div className="info-availability">
                    <span className="availability-text">{product.availability}</span>
                  </div>

                  {/* TEMPORALMENTE OCULTO - Ficha técnica
                  <button
                    type="button"
                    className={`datasheet-row ${!product.datasheetPdf ? 'is-disabled' : ''}`}
                    onClick={handleOpenDatasheet}
                    disabled={!product.datasheetPdf}
                    aria-label={
                      product.datasheetPdf
                        ? 'Abrir ficha técnica PDF'
                        : 'Ficha técnica no disponible'
                    }
                  >
                    <span className="datasheet-icon" aria-hidden="true">
                      <img src="/images/image copy.png" alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
                    </span>

                    <span className="datasheet-text">Ficha técnica</span>
                  </button>
                  */}

                  {/* Single CTA Button */}
                  <button className="cta-button primary" onClick={() => navigate('/contacto')}>
                    <span className="cta-text">Solicitar información</span>
                    <span className="cta-arrow">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <path d="M2.5 11.5L10.6 3.4M4 3.4H10.6V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt" strokeLinejoin="miter" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Specifications Section */}
          {/* <section className="tech-specs-section product-content-section">
            <div className="section-header">
              <h2 className="section-title">Ficha Técnica</h2>
              <span className="section-subtitle">ESPECIFICACIONES TÉCNICAS</span>
            </div>

            <div className={product.threeDImage ? 'tech-specs-with-3d' : ''}>
              <div className="tech-specs-container">
                {hasTechnicalInfo ? (
                  <>
                    <div className="specs-grid">
                      {technicalEntries.map(([key, value], index) => (
                        <div className="spec-row" key={key}>
                          <span className="spec-index">[{String(index + 1).padStart(2, '0')}]</span>
                          <span className="spec-label">{key}</span>
                          <span className="spec-separator"></span>
                          <span className="spec-value">{value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="specs-footer">
                      <span className="certification-badge">
                        <span className="badge-icon">✓</span>
                        <span className="badge-text">CERTIFICADO</span>
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="specs-grid">
                    <div className="spec-row">
                      <span className="spec-label">Ficha técnica</span>
                      <span className="spec-value">No disponible</span>
                    </div>
                  </div>
                )}
              </div>

              {product.threeDImage && (
                <div className="tech-3d-container">
                  <img
                    src={product.threeDImage.src}
                    alt={product.threeDImage.alt || `Plano 3D ${product.title}`}
                    className="tech-3d-image is-dark-lines"
                  />
                </div>
              )}
            </div>
          </section> */}

          {/* Datos técnicos viales - solo Pasadores */}
          {product.id === '08' && (
            <section className="road-data-section product-content-section">
              <div className="section-header">
                <h2 className="section-title">Uso en pavimentos</h2>
                <span className="section-subtitle">DATOS TÉCNICOS PARA OBRAS VIALES</span>
              </div>

              <div className="road-data-grid">
                {/* Cuadro 1: referencia + espesor de losa */}
                <div className="road-card">
                  <div className="road-card-head">
                    <span className="road-card-head-icon">{RoadIcons.road}</span>
                    <h3 className="road-card-title">Espesor de losa para pavimentos de carreteras</h3>
                  </div>

                  <div className="road-ref-row">
                    <div className="road-ref-item">
                      <span className="road-ref-icon">{RoadIcons.norm}</span>
                      <div>
                        <span className="road-ref-label">Referencia</span>
                        <span className="road-ref-value">Norma <strong>UNIT 34:95</strong></span>
                      </div>
                    </div>
                    <div className="road-ref-item">
                      <span className="road-ref-icon">{RoadIcons.bar}</span>
                      <div>
                        <span className="road-ref-label">Liso</span>
                        <span className="road-ref-value"><strong>AL-220</strong></span>
                      </div>
                    </div>
                  </div>

                  <table className="road-table">
                    <thead>
                      <tr>
                        <th>Espesor de losa</th>
                        <th>Diám. (mm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>20 cm</td>
                        <td className="road-td-accent">25 mm</td>
                      </tr>
                      <tr>
                        <td>20 cm - 25 cm</td>
                        <td className="road-td-accent">32 mm</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Cuadro 2: dimensiones características */}
                <div className="road-card">
                  <div className="road-card-head">
                    <span className="road-card-head-icon">{RoadIcons.length}</span>
                    <h3 className="road-card-title">Dimensiones características en obras viales</h3>
                  </div>
                  <table className="road-table road-table-dims">
                    <thead>
                      <tr>
                        <th>Parámetro de Diseño</th>
                        <th>Medida Sugerida</th>
                        <th>Criterio de Colocación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          icon: RoadIcons.length,
                          param: 'Longitud del pasador',
                          medida: '45 cm a 50 cm',
                          criterio: 'Centrado (la mitad a cada lado de la junta).',
                        },
                        {
                          icon: RoadIcons.spacing,
                          param: 'Separación entre pasadores',
                          medida: '30 cm de centro a centro',
                          criterio: 'Colocados en paralelo al eje de la calzada.',
                        },
                        {
                          icon: RoadIcons.edge,
                          param: 'Distancia al borde',
                          medida: '15 cm de centro a borde',
                          criterio: 'Evita concentraciones de tensiones en la esquina.',
                        },
                        {
                          icon: RoadIcons.depth,
                          param: 'Ubicación en altura',
                          medida: 'Mitad del espesor (e/2)',
                          criterio: 'Perfectamente nivelado para evitar la trabazón.',
                        },
                        {
                          icon: RoadIcons.steel,
                          param: 'Tipo de acero',
                          medida: 'Acero liso AL-220',
                          criterio: 'Permite el movimiento libre por dilatación térmica.',
                        },
                      ].map((row) => (
                        <tr key={row.param}>
                          <td>
                            <span className="road-param">
                              <span className="road-param-icon">{row.icon}</span>
                              {row.param}
                            </span>
                          </td>
                          <td className="road-td-accent">{row.medida}</td>
                          <td className="road-td-muted">{row.criterio}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Datos técnicos - solo Trelizas */}
          {product.id === '09' && (
            <section className="road-data-section product-content-section">
              <div className="section-header">
                <h2 className="section-title">Medidas y presentación</h2>
                <span className="section-subtitle">TRELIZAS — MEDIDAS COMERCIALES</span>
              </div>

              <div className="road-data-grid road-data-grid-single">
                <div className="road-card">
                  <div className="road-ref-row">
                    <div className="road-ref-item">
                      <span className="road-ref-icon">{RoadIcons.ribbed}</span>
                      <div>
                        <span className="road-ref-label">Material</span>
                        <span className="road-ref-value"><strong>ATR 600</strong> nervurado</span>
                      </div>
                    </div>
                    <div className="road-ref-item">
                      <span className="road-ref-icon">{RoadIcons.length}</span>
                      <div>
                        <span className="road-ref-label">Largos comerciales</span>
                        <span className="road-ref-value"><strong>8 m</strong> y <strong>12 m</strong></span>
                      </div>
                    </div>
                    <div className="road-ref-item">
                      <span className="road-ref-icon">{RoadIcons.package}</span>
                      <div>
                        <span className="road-ref-label">Presentación</span>
                        <span className="road-ref-value">Paquetes de <strong>10, 8 o 6</strong> un.</span>
                      </div>
                    </div>
                  </div>

                  <table className="road-table road-table-dims road-table-trelizas">
                    <thead>
                      <tr>
                        <th rowSpan={2}>Designación</th>
                        <th rowSpan={2}>Peso <span className="road-th-unit">(kg/pieza)</span></th>
                        <th rowSpan={2}>Altura <span className="road-th-unit">(cm)</span></th>
                        <th rowSpan={2}>Largo <span className="road-th-unit">(m)</span></th>
                        <th rowSpan={2}>Un./paquete</th>
                        <th colSpan={3} className="road-th-group">Diámetros <span className="road-th-unit">(mm)</span></th>
                      </tr>
                      <tr>
                        <th>Barra superior</th>
                        <th>Diagonal</th>
                        <th>Barra inferior</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['TG8 L', '5,88', '8', '8', '10', '6,0', '4,2', '4,2'],
                        ['TG12 R', '12,2', '12', '12', '8', '6,0', '4,2', '6,0'],
                        ['TG16 R', '14,02', '16', '12', '6', '7,0', '4,2', '6,0'],
                      ].map((row) => (
                        <tr key={row[0]}>
                          <td className="road-td-accent">{row[0]}</td>
                          {row.slice(1).map((cell, i) => (
                            <td key={i} className="road-td-mono">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Features Section */}
          {product.features && (
            <section className="features-section product-content-section">
              <div className="section-header">
                <h2 className="section-title">Características</h2>
                <span className="section-subtitle">VENTAJAS DEL PRODUCTO</span>
              </div>

              <div className="features-grid">
                {product.features.map((feature, i) => (
                  <div className="feature-item" key={i}>
                    <span className="feature-icon">{getFeatureIcon(feature)}</span>
                    <p className="feature-text">{feature}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Specifications Section */}
          {product.specifications && (
            <section className="specifications-section product-content-section">
              <div className="section-header">
                <h2 className="section-title">Especificaciones</h2>
                <span className="section-subtitle">DETALLES TÉCNICOS</span>
              </div>

              <div className="specifications-grid">
                {product.specifications.map((spec, i) => (
                  <div className="specification-item" key={i}>
                    <span className="spec-number">{String(i + 1).padStart(2, '0')}</span>
                    <p className="spec-text">{spec}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Proceso: tomas de planta, despues de la info tecnica y antes del CTA */}
          {product.processVideos?.length > 0 && (
            <section className="process-section product-content-section">
              <div className="section-header">
                <h2 className="section-title">Proceso</h2>
                <span className="section-subtitle">ASÍ LO FABRICAMOS</span>
              </div>
              <ProcessVideo sources={product.processVideos} title={product.title} />
            </section>
          )}

          {/* CTA Section */}
          <section className="cta-section">
            <div className="cta-content">
              <h3 className="cta-title">
                Acero a medida.
                <br />
                Cero desperdicio.
              </h3>
              <div className="cta-actions">
                <button className="cta-pill cta-pill--primary" onClick={() => navigate('/contacto')}>
                  Pedir cotización
                </button>
                <a className="cta-pill cta-pill--secondary" href={SITE.emailHref}>
                  Contactar ventas
                  <span className="cta-pill-chevron" aria-hidden="true">›</span>
                </a>
              </div>
            </div>
          </section>
        </Container>

        <Footer />
      </div>
    </>
  );
};

export default ProductDetail;
