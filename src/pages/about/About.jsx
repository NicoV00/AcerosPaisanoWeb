import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./About.css";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import { Box, Typography } from "@mui/material";
import Seo from "../../components/Seo.jsx";
import { aboutContent } from "../../data/aboutContent.js";
import { blurReveal } from "../../utils/motion";
import { Link } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

const content = aboutContent;

/* Adorno del CTA: barras nervadas con la forma del isologo (tapa elíptica y
   nervios en media luna cada 72u, lado derecho desfasado medio paso), de largo
   variable, como arranques que salen del borde inferior. La central, en blanco. */
const BAR_W = 165;
const BAR_GAP = 64;
const BAR_VIEW_H = 640;
const BAR_TOPS = [230, 30, 140];
const BAR_ACCENT = 1;
const BAR_PITCH = 72;

const rib = (ys, side) => {
  // Nervio del isologo: baja pegado al borde y al final barre hacia adentro.
  const m = (x) => (side < 0 ? BAR_W - x : x);
  return `M${m(5)} ${ys}C${m(1)} ${ys + 55} ${m(18)} ${ys + 86} ${m(63)} ${ys + 102}C${m(30)} ${ys + 80} ${m(19)} ${ys + 60} ${m(18)} ${ys + 30}Q${m(18)} ${ys + 6} ${m(10)} ${ys - 3}Z`;
};

const brandBarPath = (length) => {
  const parts = ["M3 29a79.5 28 0 1 0 159 0a79.5 28 0 1 0 -159 0Z"];
  for (let y = 56; y < length; y += BAR_PITCH) parts.push(rib(y, 1));
  for (let y = 44; y < length; y += BAR_PITCH) parts.push(rib(y, -1));
  return parts.join("");
};

const BRAND_BARS = BAR_TOPS.map((top, i) => ({
  x: i * (BAR_W + BAR_GAP),
  top,
  d: brandBarPath(BAR_VIEW_H - top + BAR_PITCH),
}));

const sections = [
  { content: content[0], video: "/videos/13.mp4", reverse: false },
  { content: content[1], video: "/videos/home3.mp4", reverse: true },
  { content: content[2], video: "/videos/9.mp4", reverse: false },
];

export const About = () => {
  const sectionsRef = useRef([]);

  // HERO refs
  const titleRef = useRef(null);
  const taglineRef = useRef(null);
  const gridImgRef = useRef(null);
  const ctaBarsRef = useRef(null);

  // Barras del CTA: suben escalonadas desde el borde al entrar en pantalla.
  useEffect(() => {
    const root = ctaBarsRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(root.querySelectorAll("g"), {
        yPercent: 60,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: root, start: "top 85%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Guardamos SOLO los triggers creados acá
  const pinTriggersRef = useRef([]);
  const lineTriggersRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      if (gridImgRef.current) {
        // Revelado desde el centro: la imagen se descubre con un círculo
        // que crece desde el punto central hasta cubrirla por completo.
        gsap.fromTo(
          gridImgRef.current,
          { clipPath: "circle(0% at 50% 50%)", scale: 1.08 },
          {
            clipPath: "circle(75% at 50% 50%)",
            scale: 1,
            duration: 1.6,
            ease: "power3.inOut",
            delay: 0.35,
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Pin stacking (fix footer)
  useEffect(() => {
    pinTriggersRef.current.forEach((t) => t?.kill?.());
    pinTriggersRef.current = [];

    // En mobile no se pinea: las secciones scrollean normal, una tras otra
    if (window.innerWidth < 900) return;

    sectionsRef.current.forEach((sectionEl, idx) => {
      if (!sectionEl) return;

      // La última sección NO se pinea: scrollea normal y el footer la sigue
      // (evita el salto y el espacio negro variable antes del footer)
      const isLast = idx === sectionsRef.current.length - 1;
      if (isLast) return;

      const trigger = ScrollTrigger.create({
        trigger: sectionEl,
        start: "top top",
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        end: () => "+=" + Math.round(window.innerHeight),
        invalidateOnRefresh: true,
      });

      pinTriggersRef.current.push(trigger);
    });

    ScrollTrigger.refresh();

    return () => {
      pinTriggersRef.current.forEach((t) => t?.kill?.());
      pinTriggersRef.current = [];
    };
  }, []);

  // Aparición desde blur: título y bajada al cargar; el resto (títulos,
  // párrafos, videos e imagen grande) a medida que entra en pantalla.
  useEffect(() => {
    const cleanups = [];
    blurReveal([titleRef.current, taglineRef.current], { immediate: true, delay: 0.12, stagger: 0.16, y: 0 }).then((c) => cleanups.push(c));
    blurReveal(document.querySelectorAll(".about .reveal"), { stagger: 0.09 }).then((c) => cleanups.push(c));
    return () => cleanups.forEach((c) => c());
  }, []);

  return (
    <section id="about" className="about">
      <Seo path="/sobre-nosotros" />
      <NavBar />

      {/* HERO */}
      <header className="about-hero">
        {/* Marco de líneas que encapsula todo el hero */}
        <span className="about-hero__frameline about-hero__frameline--top" aria-hidden="true" />
        <span className="about-hero__frameline about-hero__frameline--v about-hero__frameline--v1" aria-hidden="true" />
        <span className="about-hero__frameline about-hero__frameline--v about-hero__frameline--v2" aria-hidden="true" />
        <span className="about-hero__frameline about-hero__frameline--v about-hero__frameline--v3" aria-hidden="true" />
        {/* Líneas de margen: llegan hasta la imagen grande cortando la divisoria final */}
        <span className="about-hero__frameline about-hero__frameline--margin about-hero__frameline--mleft" aria-hidden="true" />
        <span className="about-hero__frameline about-hero__frameline--margin about-hero__frameline--mright" aria-hidden="true" />

        <div className="about-hero__top">
          <h1 ref={titleRef} className="about-hero__headline">
            Acero que impulsa obras más eficientes
          </h1>

          <p ref={taglineRef} className="about-hero__subtext">
            Desde 2010 desarrollamos soluciones de acero de calidad certificada
            que ayudan a optimizar procesos, mejorar la productividad y generar
            más valor en cada proyecto. Trabajamos para entender las necesidades
            de cada proyecto y ofrecer soluciones que permitan simplificar
            procesos, optimizar recursos y mejorar la productividad en obra.
          </p>
        </div>

        {/* Imagen custom decorativa */}
        <div className="about-hero__gridDeco" aria-hidden="true">
          {/* Líneas horizontales: pasan por los lados de la imagen y llegan hasta la derecha */}
          <span className="about-hero__gridline about-hero__gridline--h about-hero__gridline--top" />
          <span className="about-hero__gridline about-hero__gridline--h about-hero__gridline--bottom" />
          {/* Puntos en los vértices recortados de la imagen */}
          <span className="about-hero__griddot about-hero__griddot--tl" />
          <span className="about-hero__griddot about-hero__griddot--br" />
          <div className="about-hero__gridImage">
            <img
              ref={gridImgRef}
              src="/images/sobre selllo.png"
              alt=""
              style={{ clipPath: "circle(0% at 50% 50%)", willChange: "clip-path, transform" }}
            />
          </div>
        </div>

        {/* Línea divisoria antes de la imagen grande */}
        <hr className="about-hero__divider" />

        <div className="about-hero__media reveal">
          <img src="/images/aa.webp" alt="" />
        </div>
      </header>

      {/* NO TOCAR: videos abajo */}
      <div className="about-sub-section">
        {sections.map((section, index) => (
          <Box
            key={index}
            className="about-panel"
            ref={(el) => (sectionsRef.current[index] = el)}
            display="flex"
            // Mobile: siempre texto arriba y video abajo (las secciones "reverse"
            // tienen el video primero en el JSX, así que se invierte la columna)
            flexDirection={{ xs: section.reverse ? "column-reverse" : "column", md: "row" }}
            sx={{
              backgroundColor: "#000",
              minHeight: { xs: "auto", md: "80vh" },
              justifyContent: "space-between",
              // El contenido (video incluido) termina en la línea de margen
              px: "var(--margin-x)",
              boxSizing: "border-box",
            }}
          >
            {/* Divisoria superior de la sección: elemento propio por encima del
                contenido (un border-top quedaba tapado según el zoom/scroll) */}
            <span className="about-panel__topline" aria-hidden="true" />
            {!section.reverse && (
              <Box width={{ xs: "100%", md: "50%" }} fontSize={"25px"}>
                <Box
                  display={"flex"}
                  flexDirection={"column"}
                  justifyContent="flex-start"
                  // Menos espacio arriba para que el título quede más centrado
                  paddingTop={{ xs: "16px", sm: "24px", md: "28px", xl: "36px" }}
                  paddingBottom={{ xs: "25px", sm: "50px", md: "60px", xl: "80px" }}
                  paddingX="calc(var(--headline-pad) - var(--margin-x))"
                >
                  <Typography
                    className="subtitle reveal"
                    variant="h2"
                    fontSize={{ xs: "22px", md: "27px", xl: "36px" }}
                    sx={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
                  >
                    {section.content.title}
                  </Typography>

                  <Box sx={{ mt: 5 }}>
                    {section.content.paragraphs.map((item, i) => (
                      <Typography
                        key={i}
                        component="p"
                        className="reveal"
                        fontSize={{ xs: "16px", md: "19px", xl: "22px" }}
                        sx={{
                          color: "#fff",
                          lineHeight: 1.45,
                          marginBottom: "16px",
                          fontWeight: 300,
                          opacity: 0.9,
                          fontFamily: "Inter, sans-serif"
                        }}
                      >
                        {item}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              </Box>
            )}

            <Box
              width={{ xs: "100%", md: "50%" }}
              height={{ xs: "350px", md: "760px" }}
              sx={{ overflow: "hidden" }}
              className="reveal"
            >
              <video
                autoPlay
                loop
                muted
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              >
                <source src={section.video} type="video/mp4" />
                Tu navegador no admite videos.
              </video>
            </Box>

            {section.reverse && (
              <Box width={{ xs: "100%", md: "50%" }} fontSize={"25px"}>
                <Box
                  display={"flex"}
                  flexDirection={"column"}
                  justifyContent="flex-start"
                  // Menos espacio arriba para que el título quede más centrado
                  paddingTop={{ xs: "16px", sm: "24px", md: "28px", xl: "36px" }}
                  paddingBottom={{ xs: "25px", sm: "50px", md: "60px", xl: "80px" }}
                  paddingX="calc(var(--headline-pad) - var(--margin-x))"
                >
                  <Typography
                    className="subtitle reveal"
                    variant="h2"
                    fontSize={{ xs: "22px", md: "27px", xl: "36px" }}
                    sx={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
                  >
                    {section.content.title}
                  </Typography>

                  <Box sx={{ mt: 5 }}>
                    {section.content.paragraphs.map((item, i) => (
                      <Typography
                        key={i}
                        component="p"
                        className="reveal"
                        fontSize={{ xs: "16px", md: "19px", xl: "22px" }}
                        sx={{
                          color: "#fff",
                          lineHeight: 1.45,
                          marginBottom: "16px",
                          fontWeight: 300,
                          opacity: 0.9,
                          fontFamily: "Inter, sans-serif"
                        }}
                      >
                        {item}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        ))}
      </div>

      {/* Línea final + espacio negro antes del footer */}
      <div className="about-footer-gap" aria-hidden="true" />

      {/* Tarjeta roja: mensaje, acción y barras nervadas con la forma del isologo. */}
      <section className="about-cta" aria-labelledby="about-cta-title">

        <div className="about-cta__card">
          <div className="about-cta__content">
            <h2 id="about-cta-title" className="about-cta__title reveal">
              Hablemos de
              <br />
              tu próxima obra.
            </h2>
            <p className="about-cta__description reveal">
              Contanos qué necesita tu proyecto y te asesoramos para encontrar la solución en acero justa, a medida y en tiempo.
            </p>
            <div className="reveal">
              <Link to="/contacto" className="about-cta__btn" onClick={() => window.scrollTo(0, 0)}>
                Solicitar cotización
                <svg className="about-cta__btn-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
                  <path d="M3 8h9.5M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="about-cta__graphic" ref={ctaBarsRef} aria-hidden="true">
            <svg
              viewBox={`0 0 ${BRAND_BARS.length * BAR_W + (BRAND_BARS.length - 1) * BAR_GAP} ${BAR_VIEW_H}`}
              preserveAspectRatio="xMidYMax meet"
              focusable="false"
            >
              {BRAND_BARS.map((bar, i) => (
                <g key={bar.x} transform={`translate(${bar.x} ${bar.top})`}>
                  <path
                    className={`about-cta__bar${i === BAR_ACCENT ? " about-cta__bar--accent" : ""}`}
                    d={bar.d}
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      <Footer />
    </section>
  );
};
