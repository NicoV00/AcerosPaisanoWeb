import React, { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./App.css";
import { initAnalytics } from "./utils/analytics";
import { PRODUCT_SLUGS } from "./seo/siteSeo";
import { CONTAINED_LAYOUT } from "./config/layout";
import GridOverlay from "./components/GridOverlay";

// Lazy load all pages to reduce main bundle size
import { Home } from "./pages/home/Home";
const About = lazy(() => import("./pages/about/About").then(m => ({ default: m.About })));
const CatalogueNew = lazy(() => import("./pages/catalogue/CatalogueNew"));
const Contact = lazy(() => import("./pages/contact/Contact").then(m => ({ default: m.Contact })));
const ProductDetail = lazy(() => import("./pages/ProductDetail/ProductDetail"));
const Legal = lazy(() => import("./pages/legal/Legal"));
const NotFound = lazy(() => import("./pages/notfound/Notfound"));
import Lenis from "@studio-freight/lenis";

function App() {
  const location = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      smooth: true,
      duration: 1.2,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });

    let rafId;

    function raf(time) {
      if (lenis) {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      }
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const hash = location.hash;
    if (hash) {
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  // Safari iOS bloquea autoplay en modo de bajo consumo / ahorro de datos.
  // En el primer gesto del usuario reintentamos play() en todos los videos
  // con autoplay que hayan quedado pausados.
  useEffect(() => {
    const resumeVideos = () => {
      document.querySelectorAll("video[autoplay]").forEach((video) => {
        video.muted = true;
        video.defaultMuted = true;
        if (video.paused) video.play().catch(() => {});
      });
    };

    const events = ["touchend", "pointerdown", "scroll"];
    events.forEach((e) =>
      window.addEventListener(e, resumeVideos, { passive: true, capture: true })
    );

    return () =>
      events.forEach((e) =>
        window.removeEventListener(e, resumeVideos, { capture: true })
      );
  }, []);

  // GTM (incluye GA4) diferido hasta la primera interaccion o load + 2s
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <div className={CONTAINED_LAYOUT ? "App layout-contained" : "App"}>
      <GridOverlay />
      <Suspense fallback={<div style={{ backgroundColor: 'var(--ap-black)', height: '100vh', width: '100vw' }} />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sobre-nosotros" element={<About />} />
          <Route path="/productos" element={<CatalogueNew />} />
          <Route path="/productos-y-servicios" element={<Navigate to="/productos" replace />} />
          <Route path="/contacto" element={<Contact />} />
          <Route path="/privacidad" element={<Legal doc="privacidad" />} />
          <Route path="/terminos" element={<Legal doc="terminos" />} />

          {/* URLs viejas de producto -> URL canonica /productos/:slug */}
          {PRODUCT_SLUGS.map((slug) => (
            <Route key={slug} path={`/${slug}`} element={<Navigate to={`/productos/${slug}`} replace />} />
          ))}

          <Route path="/productos/:slug" element={<ProductDetail />} />

          {/* RUTA 404: Captura cualquier ruta que no exista */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
