import React, { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./App.css";
// These existing styles include global resets used by every route. Keep their
// loading order while splitting the Home JavaScript to preserve the design.
import "./pages/home/Home.css";
import "./pages/home/Home-performance.css";
import "./pages/home/Home-improvements.css";
import "./pages/home/Home-fixes.css";
import { initAnalytics } from "./utils/analytics";
import { legacyRedirects } from "./seo/redirects";
import { CONTAINED_LAYOUT } from "./config/layout";
import GridOverlay from "./components/GridOverlay";

// Lazy load all pages to reduce main bundle size
const Home = lazy(() => import("./pages/home/Home").then(m => ({ default: m.Home })));
const About = lazy(() => import("./pages/about/About").then(m => ({ default: m.About })));
const CatalogueNew = lazy(() => import("./pages/catalogue/CatalogueNew"));
const Contact = lazy(() => import("./pages/contact/Contact").then(m => ({ default: m.Contact })));
const ProductDetail = lazy(() => import("./pages/ProductDetail/ProductDetail"));
const Legal = lazy(() => import("./pages/legal/Legal"));
const NotFound = lazy(() => import("./pages/notfound/Notfound"));
import Lenis from "@studio-freight/lenis";
import { loadMotion } from "./utils/motion";

function App() {
  const location = useLocation();

  useEffect(() => {
    // Inercia por lerp (como propagande.studio): cada frame recorre el 10%
    // de lo que falta. Sin duración fija, así cada tick de la rueda no
    // reinicia una curva de 1.2s (eso daba el tirón de "acelera y frena").
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    // La intro del home la frena mientras corre (ver HeroIntro.jsx)
    window.__lenis = lenis;

    let rafId;
    let tick = null;
    let gsapRef = null;
    let offScroll = null;
    let alive = true;

    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Cuando GSAP carga, Lenis pasa a correr en su ticker y avisa a
    // ScrollTrigger en el mismo frame: los scrub y los pin no van un frame
    // atrasados respecto del scroll.
    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (!alive) return;
      cancelAnimationFrame(rafId);
      offScroll = lenis.on("scroll", ScrollTrigger.update);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      gsapRef = gsap;
    });

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      if (gsapRef && tick) gsapRef.ticker.remove(tick);
      offScroll?.();
      if (window.__lenis === lenis) delete window.__lenis;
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
      document.querySelectorAll("video[autoplay]:not([data-managed-video])").forEach((video) => {
        const rect = video.getBoundingClientRect();
        if (document.hidden || rect.bottom <= 0 || rect.top >= window.innerHeight || rect.width === 0) return;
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
      <Suspense fallback={<div style={{ backgroundColor: '#000', height: '100vh', width: '100vw' }} />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sobre-nosotros" element={<About />} />
          <Route path="/productos" element={<CatalogueNew />} />
          <Route path="/contacto" element={<Contact key="obra" />} />
          <Route path="/trabaja-con-nosotros" element={<Contact key="cv" mode="cv" />} />
          <Route path="/privacidad" element={<Legal doc="privacidad" />} />
          <Route path="/terminos" element={<Legal doc="terminos" />} />

          {/* URLs viejas de producto -> URL canonica /productos/:slug */}
          {Object.entries(legacyRedirects).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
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
