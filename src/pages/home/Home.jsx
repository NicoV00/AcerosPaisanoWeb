import DeferredBackground from "../../components/DeferredBackground";
import ManagedVideo from "../../components/ManagedVideo";
import React, {
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
  useCallback,
  useMemo,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { CONTAINED_LAYOUT } from "../../config/layout";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import Seo from "../../components/Seo.jsx";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
const ProductServicePage = lazy(() => import("../ProductServicePage/ProductServicePage"));
import { blurReveal, CUT_CLIP, CUT_VARS } from "../../utils/motion";
import HeroIntro from "../../components/homeComponents/HeroIntro";

// Hover de las cards de producto: ya no es rojo; la foto se oscurece
// (como la referencia), más hacia abajo para que el texto se lea mejor.
const redVeilStyles = {
  position: "absolute",
  inset: 0,
  zIndex: 1,
  pointerEvents: "none",
  opacity: 0,
  transition: "opacity 0.45s ease-out",
  backgroundImage:
    "linear-gradient(180deg, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.42) 55%, rgba(0,0,0,0.6) 100%)",
};

// Lazy load heavy components
const SlidingContainers = lazy(() =>
  import("../../components/carousel/SlidingContainers")
);
const ParallaxBox = lazy(() =>
  import("../../components/parallaxBox/ParallaxBox")
);
const ParallaxBoxColumn = lazy(() =>
  import("../../components/parallaxBox/ParallaxBoxColumn")
);
const ParallaxVideoBox = lazy(() =>
  import("../../components/parallaxBox/ParallaxVideoBox")
);
const HomeModal = lazy(() =>
  import("../../components/homeComponents/HomeModal").then((module) => ({
    default: module.HomeModal,
  }))
);
const OptimizedImage = lazy(() =>
  import("../../components/OptimizedImage/OptimizedImage")
);

// Lazy load GSAP only when needed
let gsap, ScrollTrigger;
const loadGSAP = async () => {
  if (!gsap) {
    const gsapModule = await import("gsap");
    const scrollTriggerModule = await import("gsap/ScrollTrigger");
    gsap = gsapModule.default;
    ScrollTrigger = scrollTriggerModule.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
  }
  return { gsap, ScrollTrigger };
};

export const Home = () => {
  const descubrirRef = useRef();
  const imageRef = useRef();
  const lineWrapperRef = useRef([]);
  const mallaParallaxRef = useRef();
  const heroVideoRef = useRef();
  const heroIntroRef = useRef(null);
  const heroWordmarkRef = useRef(null);
  const mallaCutRef = useRef(null);

  // Intro de marca (negro → ACEROS PAISANO se ensancha → isologo). Sin intro con reduced motion.
  const [introActive, setIntroActive] = useState(
    () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const introRanRef = useRef(introActive);

  // Texto del hero: con intro entra cuando sube el negro (rápido y fino); sin intro, al cargar
  const heroRevealCleanup = useRef(() => {});
  const revealHero = useCallback((withWordmark) => {
    const el = heroIntroRef.current;
    const wm = heroWordmarkRef.current;
    const targets = [...(withWordmark && wm ? wm.children : []), ...(el ? el.children : [])];
    if (!targets.length) return;
    blurReveal(
      targets,
      withWordmark
        ? { immediate: true, delay: 0.25, stagger: 0.12 }
        : { immediate: true, delay: 0.15, stagger: 0.06, y: 8, blur: 6 }
    ).then((c) => (heroRevealCleanup.current = c));
  }, []);

  useEffect(() => {
    if (!introRanRef.current) revealHero(true);
    return () => heroRevealCleanup.current();
  }, [revealHero]);


  const benefitsTitleLeftRef = useRef();
  const benefitsTitleRightRef = useRef();
  const benefitItemsRef = useRef([]);

  const [videoLoaded, setVideoLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 768px)").matches);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [animationsInitialized, setAnimationsInitialized] = useState(false);

  // Secondary video lazy-load state
  const [electroVideoVisible, setElectroVideoVisible] = useState(false);
  const [cornerVideoVisible, setCornerVideoVisible] = useState(false);
  const electroVideoRef = useRef();
  const cornerVideoRef = useRef();

  const [selectedService, setSelectedService] = useState(null);

  const navigate = useNavigate();

  const homeText = `Le damos forma al acero: soluciones eficientes para el hormigón armado`;

  const splitText = (text, parts) => {
    const partLength = Math.ceil(text.length / parts);
    const result = [];
    let start = 0;

    for (let i = 0; i < parts; i++) {
      let end = start + partLength;

      if (end < text.length) {
        while (end > start && text[end] !== " ") end--;
      }

      result.push(text.substring(start, end).trim());
      start = end + 1;
    }

    if (start < text.length) {
      result[result.length - 1] += " " + text.substring(start).trim();
    }

    return result;
  };

  const isSmallScreen = isMobile || window.innerWidth <= 768;
  const textParts = useMemo(() => {
    if (isSmallScreen) {
      // En móvil: dejar un solo bloque para que el navegador haga el salto (wrap) de forma natural
      // y llene los espacios vacíos, evitando los saltos duros forzados.
      return [homeText];
    }
    return splitText(homeText, 3);
  }, [homeText, isSmallScreen]);


  const HERO_BEFORE_SLIDER_SPACING_DESKTOP = "180px"; // probá 140–240px
  const HERO_BEFORE_SLIDER_SPACING_MOBILE = "120px";  // probá 90–160px

  // =========================================================
  // ✅ AJUSTE 2: INTERLINEADO más apretado del hero
  // =========================================================
  const heroLineSx = useMemo(
    () => ({
      // ✅ Tamaño calcado del componente inferior para xs
      // Mobile calcado de q-industrial: ~8.4vw, peso 300, ocupa todo el ancho
      fontSize: { xs: "11vw", sm: "48px", md: "64px", lg: CONTAINED_LAYOUT ? "90px" : "112px" },

      lineHeight: { xs: 1.05, sm: 1.15, md: 1.2, lg: 1.2 },

      textAlign: "left",
      fontFamily: "Inter, sans-serif",
      fontWeight: 300,
      letterSpacing: { xs: "-0.03em", sm: "-0.045em" },
      m: 0,
      p: 0,
      // Match the later statement on mobile, including tablets below 769px.
      // Mismo peso e interlineado que "Soluciones en acero…" (400 / 1.0)
      "@media (max-width: 768px)": {
        fontSize: "2.75rem",
        fontWeight: 400,
        lineHeight: 1.0,
        letterSpacing: "-0.05em",
        opacity: 0.95,
      },
    }),
    []
  );

  const heroOverlaySx = useMemo(
    () => ({
      ...heroLineSx,
      // color: "#fff", // si querés forzar overlay a blanco, descomentá
    }),
    [heroLineSx]
  );

  // ✅ Ajuste fino extra: espaciado adecuado ENTRE líneas
  // (porque cada línea es un <div> separado)
  // Interlineado mucho más apretado
  const HERO_LINE_GAP_TIGHT_DESKTOP = "-0.55em"; // antes -0.6em: +3px entre líneas (paso = 1.0× la letra)
  const HERO_LINE_GAP_TIGHT_MOBILE = "0em";

  // Initialize scroll animations only when user starts scrolling
  // Utility to yield to the main thread between tasks
  const yieldToMain = () => new Promise(resolve => setTimeout(resolve, 0));

  const initializeScrollAnimations = useCallback(async () => {
    if (animationsInitialized || prefersReducedMotion) return;

    // Keep your existing delay — gives browser time to paint first
    await new Promise((resolve) => setTimeout(resolve, 500));
    const { gsap } = await loadGSAP();

    // Slice refs before the loop
    lineWrapperRef.current = lineWrapperRef.current.slice(0, textParts.length);

    // Scroll-triggered text reveal animation
    for (const wrapper of lineWrapperRef.current) {
      if (!wrapper) continue;
      const overlay = wrapper.querySelector(".line-overlay");
      if (!overlay) continue;

      // Yield BEFORE each heavy ScrollTrigger registration
      await yieldToMain();

      overlay.style.willChange = "clip-path";
      gsap.fromTo(
        overlay,
        { clipPath: "polygon(0% -25%, 0% -25%, 0% 125%, 0% 125%)" },
        {
          clipPath: "polygon(0% -25%, 100% -25%, 100% 125%, 0% 125%)",
          scrollTrigger: {
            trigger: wrapper,
            start: "top 85%",
            end: "top 40%",
            scrub: 1,
            onComplete: () => {
              overlay.style.willChange = "auto";
            },
          },
        }
      );
    }

    // ✅ Yield before setting up descubrir animation
    if (descubrirRef.current) {
      await yieldToMain();
      descubrirRef.current.style.willChange = "opacity, transform";
      gsap.fromTo(
        descubrirRef.current,
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: -20,
          scrollTrigger: {
            trigger: descubrirRef.current,
            start: "top 70%",
            end: "top 20%",
            scrub: 1,
            onComplete: () => {
              descubrirRef.current.style.willChange = "auto";
            },
          },
        }
      );
    }

    // ✅ Yield before imageRef animation
    if (imageRef.current) {
      await yieldToMain();
      imageRef.current.style.willChange = "opacity";
      gsap.fromTo(
        imageRef.current,
        { opacity: 1 },
        {
          opacity: 0,
          scrollTrigger: {
            trigger: descubrirRef.current,
            start: "top 70%",
            end: "top 20%",
            scrub: 1,
            onComplete: () => {
              imageRef.current.style.willChange = "auto";
            },
          },
        }
      );
    }

    // ✅ Parallax sutil en la imagen de malla
    if (mallaParallaxRef.current) {
      await yieldToMain();
      mallaParallaxRef.current.style.willChange = "transform";
      gsap.fromTo(
        mallaParallaxRef.current,
        { yPercent: -11 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: mallaParallaxRef.current.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }

    // ✅ Benefits Section Animations (Innovaciones en Acero)
    if (benefitsTitleLeftRef.current && benefitsTitleRightRef.current) {
      await yieldToMain();
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: benefitsTitleLeftRef.current,
          start: "top 85%",
          end: "top 45%",
          scrub: 1.5,
        }
      });

      tl.fromTo(benefitsTitleLeftRef.current,
        { x: isMobile ? -30 : -80, opacity: 0 },
        { x: isMobile ? 10 : 40, opacity: 1, duration: 1, ease: "power2.out" }
      ).fromTo(benefitsTitleRightRef.current,
        { x: isMobile ? 30 : 80, opacity: 0 },
        { x: isMobile ? -10 : -40, opacity: 1, duration: 1, ease: "power2.out" },
        "-=0.8"
      );
    }

    benefitItemsRef.current.forEach((item, index) => {
      if (!item) return;
      gsap.fromTo(item,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          scrollTrigger: {
            trigger: item,
            start: "top 95%",
            end: "top 75%",
            scrub: 1.5,
          }
        }
      );
    });

    setAnimationsInitialized(true);
  }, [animationsInitialized, prefersReducedMotion, textParts.length]);

  // Optimize mobile and motion detection with debounce
  useEffect(() => {
    let resizeTimer;

    const checkMobile = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setIsMobile(window.innerWidth <= 768);
      }, 150);
    };

    const checkReducedMotion = () => {
      setPrefersReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    };

    setIsMobile(window.innerWidth <= 768);
    checkReducedMotion();

    window.addEventListener("resize", checkMobile, { passive: true });

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", checkReducedMotion);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", checkMobile);
      motionQuery.removeEventListener("change", checkReducedMotion);
    };
  }, []);

  // Lazy load video with IntersectionObserver
  useEffect(() => {
    if (isMobile || prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !videoLoaded) {
            setVideoLoaded(true);
          }
        });
      },
      { rootMargin: "100px", threshold: 0.1 }
    );

    if (heroVideoRef.current) observer.observe(heroVideoRef.current);

    return () => {
      if (heroVideoRef.current) observer.unobserve(heroVideoRef.current);
    };
  }, [isMobile, prefersReducedMotion, videoLoaded]);

  // Lazy-load secondary videos with IntersectionObserver
  useEffect(() => {
    const observers = [];

    const makeObserver = (ref, setter) => {
      if (!ref.current) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setter(true);
            obs.disconnect();
          }
        },
        { rootMargin: "200px", threshold: 0 }
      );
      obs.observe(ref.current);
      observers.push(obs);
    };

    makeObserver(electroVideoRef, setElectroVideoVisible);
    makeObserver(cornerVideoRef, setCornerVideoVisible);

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Initialize scroll animations
  useEffect(() => {
    if (animationsInitialized || prefersReducedMotion) return;

    const handleScroll = () => {
      if (!animationsInitialized) {
        initializeScrollAnimations();
        window.removeEventListener("scroll", handleScroll);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animationsInitialized) {
            initializeScrollAnimations();
            observer.disconnect();
          }
        });
      },
      { rootMargin: "100px" }
    );

    const elementsToObserve = [
      descubrirRef.current,
      ...lineWrapperRef.current,
      benefitsTitleLeftRef.current,
      ...benefitItemsRef.current
    ].filter(Boolean);
    elementsToObserve.forEach((el) => el && observer.observe(el));

    window.addEventListener("scroll", handleScroll, { passive: true, once: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [animationsInitialized, prefersReducedMotion, initializeScrollAnimations]);

  return (
    <section id="home" className="home">
      <Seo path="/" />
      <h1 className="sr-only">
        Aceros Paisano: mallas electrosoldadas, hierro cortado y doblado y barras de acero para la construcción en Uruguay
      </h1>
      <NavBar />

      {introActive && (
        <HeroIntro
          wordmarkRef={heroWordmarkRef}
          onReveal={() => revealHero(false)}
          onDone={() => setIntroActive(false)}
        />
      )}

      <div className="home-container" style={{ zIndex: 1 }}>
        {/* Top Section with Hero Video */}
        <div className="top">
          <div className="home-top-row">
            <div className="home-top-grid">
            </div>
          </div>

          {/* "ACEROS" y "PAISANO" recortados del logotipo (letras custom) a cada margen, isologo al medio */}
          <div className={`hero-wordmark${introActive ? " is-intro" : ""}`} ref={heroWordmarkRef} aria-hidden="true">
            <img className="hero-wordmark__word" src="/images/logo-word-aceros.png" alt="" />
            <img className="hero-wordmark__iso" src="/images/logo-iso-trim.png" alt="" />
            <img className="hero-wordmark__word hero-wordmark__word--end" src="/images/logo-word-paisano.png" alt="" />
          </div>

          <div className="Portada-video" ref={heroVideoRef}>
            <ManagedVideo
              autoPlay
              loop
              muted
              playsInline
              eager
              preload="auto"
              poster="/images/hero-poster.jpg"
              fetchPriority="high"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            >
              {/* Mobile: recorte vertical 608x1080 del original 1080p (nítido en celular) */}
              <source src="/14-mobile-hd.mp4" type="video/mp4" media="(max-width: 768px)" />
              {/* Desktop: full quality */}
              <source src="/14.mp4" type="video/mp4" />
            </ManagedVideo>
          </div>
        </div>

        {/* Middle Row */}
        <div className="home-middle-row">
          <Box
            sx={{
              paddingBottom: { xs: "38px", sm: "0px", md: "0px", lg: "0px" },
              width: { xs: "100%", sm: "460px" },
              maxWidth: "100%",
            }}
            className="catalogue-section hero-intro"
            ref={heroIntroRef}
          >
            <Typography variant="h1" component="p" className="hero-intro-title">
              Acero industrializado
              <br />
              para obras más eficientes
            </Typography>
            <Typography component="p" className="hero-intro-text">
              Mallas, cortado y doblado y armaduras a medida que reducen tiempos y mano de obra. Por expertos en la industria desde 2010.
            </Typography>
            <Link to={"/productos"} className="hero-intro-actions">
              <span className="catalogue-button hero-intro-cta">Explorar productos</span>
              <span className="catalogue-button hero-intro-arrow" aria-hidden="true">
                {/* Flecha custom: trazo grueso con puntas redondas; las patas
                    llegan casi hasta donde arranca el asta (~70% de su largo) */}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 11L11 3M3.8 3H11V10.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          </Box>

          <Box
            sx={{ paddingBottom: { xs: "60px", sm: "0px", md: "0px", lg: "0px" }, fontFamily: '"Inter", sans-serif', fontSize: { xs: "15px", md: "17px" }, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", color: "#fff" }}
            ref={descubrirRef}
            className="scroll-indicator"
            variant="h6"
          >
            <span className="scroll-indicator__wave" aria-label="Scroll">
              {"[Scroll]".split("").map((ch, i) => (
                <span key={i} aria-hidden="true" style={{ "--i": i }}>{ch}</span>
              ))}
            </span>
          </Box>
        </div>

        {/* Bottom Row - Text Animation */}
        <Box
          className="home-bottom-row"
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            // ✅ MÁS ESPACIO antes del slider
            paddingBottom: isMobile
              ? HERO_BEFORE_SLIDER_SPACING_MOBILE
              : HERO_BEFORE_SLIDER_SPACING_DESKTOP,
            paddingLeft: { xs: "16px", md: "var(--gutter, 3.5vw)" },
            paddingRight: { xs: "16px", md: "var(--gutter, 3.5vw)" },
            width: "100%",
            boxSizing: "border-box"
          }}
        >
          <Box
            className="about-intro"
            sx={{
              width: "100%",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "flex-start",
              // Los márgenes ya están en el padre (home-bottom-row)
            }}
          >
            {textParts.map((part, index) => (
              <div
                key={index}
                ref={(el) => (lineWrapperRef.current[index] = el)}
                className="line-wrapper"
                style={{
                  width: "100%",

                  // ✅ Cierra el espacio ENTRE líneas (solo desde la 2da)
                  marginTop:
                    index === 0
                      ? "0em"
                      : (isMobile ? HERO_LINE_GAP_TIGHT_MOBILE : HERO_LINE_GAP_TIGHT_DESKTOP),
                }}
              >
                <Typography
                  component="h2"
                  variant="inherit"
                  className="line"
                  sx={{
                    ...heroLineSx,
                    color: "#fff", // Fijo en blanco
                  }}
                >
                  {part}
                </Typography>
              </div>
            ))}
          </Box>
        </Box>

        {/* Products Slider */}
        <div className="home-products-slider">
          <Suspense
            fallback={
              <div style={{ height: "400px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                Cargando...
              </div>
            }
          >
            <SlidingContainers />
          </Suspense>
        </div>

        {/* Single flat image with opposite cut corners */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            boxSizing: "border-box",
            py: { xs: "32px", md: "64px" },
            marginTop: "40px",
            marginBottom: "40px",
          }}
        >
          <Box
            ref={mallaCutRef}
            sx={{
              position: "relative",
              width: "100%",
              height: { xs: "60vh", md: "88vh" },
              minWidth: 0,
              overflow: "hidden",
              // mismo corte a 45° que el video y la imagen de Sobre nosotros
              ...CUT_VARS,
              clipPath: CUT_CLIP,
            }}
          >
            <img
              ref={mallaParallaxRef}
              src="/images/malla10.jpg"
              loading="lazy"
              decoding="async"
              alt=""
              style={{
                width: "100%",
                height: "106%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>
        </Box>

        {/* First Product Row - Mallas Plegadas & Mallas Electrosoldadas */}
        <Box
          sx={{
            backgroundColor: "var(--ap-black)",
            width: "100%",
            boxSizing: "border-box",
            px: { xs: "16px", md: "var(--gutter, 40px)" },
            pt: { xs: "40px", md: "40px" },
            pb: { xs: "40px", md: "40px" },
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              width: "100%",
              gap: { xs: "12px", md: "12px" },
            }}
          >
            {[
              {
                slug: "mallas-plegadas",
                title: "Mallas Plegadas",
                image: "/images/plegadasobra.webp",
                description:
                  "Combina las ventajas del cortado y doblado + mallas. Tecnología de punta en plegado con plegadora automatizada para optimización total de su proyecto constructivo.",
              },
              {
                slug: "mallas-electrosoldadas",
                title: "Mallas Electrosoldadas",
                image: "/images/malla10.jpg",
                description:
                  "Mallas electrosoldadas para hormigón fabricadas bajo norma UNIT 845:1995 que garantizan rapidez y una solución estructural óptima. Con medidas estándar en stock permanente y fabricación de medidas especiales, aseguramos la disponibilidad inmediata para su obra con la máxima calidad certificada.",
              },
            ].map((product) => (
              <Box
                key={product.slug}
                onClick={() => setSelectedService(product.slug)}
                sx={{
                  position: "relative",
                  width: { xs: "100%", md: "50%" },
                  height: { xs: "66vh", md: "90vh" },
                  cursor: "pointer",
                  overflow: "hidden",
                  borderRadius: { xs: "8px", md: "12px" },
                  backgroundColor: "var(--ap-black)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  /* Solo en dispositivos con hover real (no touch) */
                "@media (hover: hover) and (pointer: fine)": {
                  "&:hover .red-veil": { opacity: 1 },
                },
                }}
              >
                <DeferredBackground
                  className="hover-img"
                  sx={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `url(${product.image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
                <Box className="red-veil" sx={redVeilStyles} />
                <Box
                  sx={{
                    position: "absolute",
                    zIndex: 2,
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.55) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    textAlign: "left",
                    padding: { xs: "24px", md: "44px" },
                    boxSizing: "border-box",
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: { xs: "2rem", md: CONTAINED_LAYOUT ? "2.4rem" : "3rem" },
                      fontWeight: 400,
                      fontFamily: "Inter, sans-serif",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {product.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      opacity: 0.92,
                      fontSize: { xs: "0.95rem", md: "1.1rem" },
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 400,
                      lineHeight: 1.45,
                      maxWidth: "560px",
                    }}
                  >
                    {product.description}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </div>
      {/* END of home-container */}

      {/* First Parallax Video — lazy: only mounts when scrolled into view */}
      <div className="Home" style={{ marginTop: "60px", marginBottom: "60px" }} ref={electroVideoRef}>
        {electroVideoVisible ? (
          <Suspense fallback={<Box sx={{ height: { xs: "60vh", md: "88vh" }, backgroundColor: "var(--ap-black)" }} />}>
            <ParallaxVideoBox
              videoSrc="/videos/Electro.mp4"
              height={{ xs: "60vh", md: "88vh" }}
              cut
            />
          </Suspense>
        ) : (
          <Box sx={{ height: { xs: "60vh", md: "88vh" }, backgroundColor: "var(--ap-black)" }} />
        )}
      </div>

      {/* Second Product Row - Armaduras de Pilotes & Pasadores */}
      <Box
        sx={{
          backgroundColor: "var(--ap-black)",
          px: { xs: "16px", md: "var(--gutter, 40px)" },
          pt: { xs: "40px", md: "80px" },
          pb: { xs: "40px", md: "80px" },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            width: "100%",
            gap: { xs: "12px", md: "12px" },
          }}
        >
          {[
            {
              slug: "armaduras-de-pilotes",
              title: "Armaduras de Pilotes",
              image: "/images/Pilotes2.webp",
              description:
                "Jaulas de acero fabricadas industrialmente que garantizan la precisión milimétrica y eliminan el desperdicio en la obra.",
            },
            {
              slug: "pasadores",
              title: "Pasadores",
              image: "/images/pasadores3.webp",
              description:
                "Barras de acero liso AL 220 cortadas a medida para transferir cargas entre losas de hormigón, permitiendo el movimiento por dilatación o contracción.",
            },
          ].map((product) => (
            <Box
              key={product.slug}
              onClick={() => setSelectedService(product.slug)}
              sx={{
                position: "relative",
                width: { xs: "100%", md: "50%" },
                height: { xs: "66vh", md: "90vh" },
                cursor: "pointer",
                overflow: "hidden",
                borderRadius: { xs: "8px", md: "12px" },
                backgroundColor: "var(--ap-black)",
                border: "1px solid rgba(255,255,255,0.12)",
                /* Solo en dispositivos con hover real (no touch) */
                "@media (hover: hover) and (pointer: fine)": {
                  "&:hover .red-veil": { opacity: 1 },
                },
              }}
            >
              <DeferredBackground
                className="hover-img"
                sx={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url(${product.image})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <Box className="red-veil" sx={redVeilStyles} />
              <Box
                sx={{
                  position: "absolute",
                  zIndex: 2,
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.55) 100%)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: { xs: "24px", md: "44px" },
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: { xs: "2rem", md: CONTAINED_LAYOUT ? "2.4rem" : "3rem" },
                      fontWeight: 400,
                      fontFamily: "Inter, sans-serif",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {product.title}
                  </Typography>

                  <Box
                    sx={{
                      fontFamily: '"Geist Mono", monospace',
                      fontSize: { xs: "11px", md: "12px" },
                      letterSpacing: "0.08em",
                      color: "var(--ap-black)",
                      backgroundColor: "#fff",
                      borderRadius: "999px",
                      padding: "6px 14px",
                      flexShrink: 0,
                    }}
                  >
                    NUEVO
                  </Box>
                </Box>

                <Typography
                  sx={{
                    color: "#fff",
                    opacity: 0.92,
                    fontSize: { xs: "0.95rem", md: "1.1rem" },
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                    lineHeight: 1.45,
                    maxWidth: "560px",
                  }}
                >
                  {product.description}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Last Video Section - Phrase + Corner Video */}
      <Box
        sx={{
          backgroundColor: "var(--ap-black)",
          minHeight: { xs: "70vh", md: "95vh" },
          width: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          // Reforzamos el padding lateral para asegurar el margen
          px: { xs: "16px", md: "var(--gutter, 3.5vw)" },
          pt: { xs: "80px", md: "120px" },
          pb: { xs: "16px", md: "20px" },
          justifyContent: "space-between",
          boxSizing: "border-box"
        }}
      >
        <Typography
          sx={{
            color: "#fff",
            fontSize: { xs: "2.5rem", md: CONTAINED_LAYOUT ? "4rem" : "5rem" },
            fontWeight: 400,
            fontFamily: "Inter, sans-serif",
            lineHeight: 1.0,
            maxWidth: { xs: "100%", md: "1100px" },
            textAlign: "left",
            zIndex: 2,
            letterSpacing: "-0.05em",
            opacity: 0.95,
            // Subimos la frase en móvil para quitar espacio negro, y mantenemos elevación en web
            marginTop: { xs: "-40px", md: "-60px" }
          }}
        >
          Soluciones en acero para proyectos que exigen precisión
        </Typography>

        <Box
          sx={{
            alignSelf: "stretch",
            width: "100%",
            display: "flex",
            // En móvil lo mandamos a la derecha pero con un ancho menor para que deje margen izquierdo
            justifyContent: { xs: "flex-end", md: "flex-end" },
            // un poco más de aire entre la frase y el video
            marginTop: { xs: "128px", md: "140px" },
            zIndex: 1,
          }}
        >
          <Box
            ref={cornerVideoRef}
            className="home-corner-video"
            sx={{
              // escritorio: columnas 9–12 de la grilla (termina en el margen) y
              // apenas más alto que ancho (9:10)
              width: { xs: "80%", md: "calc((100% - 11 * var(--grid-gap, 20px)) / 12 * 3 + 3 * var(--grid-gap, 20px))" },
              height: { xs: "54vh", md: "auto" },
              aspectRatio: { md: "9 / 10" },
              borderRadius: { xs: "8px", md: "12px" },
              overflow: "hidden",
              boxShadow: "none",
              transition: "transform 0.6s cubic-bezier(0.2, 1, 0.3, 1)",
              "&:hover": {
                transform: { md: "translateY(-10px) scale(1.03)" }
              }
            }}
          >
            {/* Corner video — only starts loading once section is in viewport */}
            {cornerVideoVisible && (
              <ManagedVideo
                autoPlay
                loop
                muted
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 65%" }}
              >
                <source src="/videos/19.mp4" type="video/mp4" />
              </ManagedVideo>
            )}
          </Box>
        </Box>
      </Box>

      {/* Animated Benefits Section - INNOVACIONES (Mismo ancho que card Footer) */}
      <Box
        sx={{
          backgroundColor: "var(--ap-black)",
          pt: { xs: "80px", md: "140px" },
          pb: 0,
          px: { xs: "16px", md: "var(--gutter, 40px)" },
          display: "flex",
          justifyContent: "center",
          overflow: "hidden"
        }}
      >
        <Box
          sx={{
            backgroundColor: "#fff",
            borderRadius: { xs: "8px", md: "12px" },
            width: "100%",
            padding: { xs: "60px 24px", md: "120px 100px" },
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: { xs: "80px", md: "120px" },
            boxSizing: "border-box",
            position: "relative"
          }}
        >
          {/* Titles: Meeting towards the center */}
          <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
            <Box sx={{ width: "100%", display: "flex", justifyContent: "flex-start" }}>
              <Typography
                ref={benefitsTitleLeftRef}
                sx={{
                  fontSize: { xs: "2.2rem", md: CONTAINED_LAYOUT ? "5.5rem" : "7rem" },
                  fontWeight: 400,
                  color: "#999",
                  fontFamily: "Inter, sans-serif",
                  lineHeight: 0.85,
                  letterSpacing: "-0.05em"
                }}
              >
                Innovaciones
              </Typography>
            </Box>
            <Box sx={{ width: "100%", display: "flex", justifyContent: "flex-end" }}>
              <Typography
                ref={benefitsTitleRightRef}
                sx={{
                  fontSize: { xs: "2.2rem", md: CONTAINED_LAYOUT ? "5.5rem" : "7rem" },
                  fontWeight: 400,
                  color: "#111",
                  fontFamily: "Inter, sans-serif",
                  lineHeight: 0.85,
                  letterSpacing: "-0.05em"
                }}
              >
                en acero industrial
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "60px",
              width: "100%",
              maxWidth: "600px", // Even narrower to force centering and neatness
              alignItems: "stretch",
              mx: "auto", // Absolute centering
              transform: { md: "translateX(40px)" } // Offset slightly right for visual balance
            }}
          >
            {[
              {
                num: "1",
                title: "Calidad certificada",
                desc: "Barras y mallas certificadas bajo normas UNIT, asegurando la máxima seguridad estructural y resistencia en cada proyecto."
              },
              {
                num: "2",
                title: "Velocidad y eficiencia",
                desc: "Entrega inmediata y procesos automatizados que optimizan los tiempos de obra y la rentabilidad de su inversión."
              },
              {
                num: "3",
                title: "Flexibilidad y servicio",
                desc: "Soluciones a medida que se adaptan a las demandas técnicas y arquitectónicas más exigentes de la industria nacional."
              },
              {
                num: "4",
                title: "Innovación tecnológica",
                desc: "Incorporamos maquinaria de última generación para garantizar cortes precisos y una optimización total del acero."
              },
              {
                num: "5",
                title: "Soporte especializado",
                desc: "Décadas de trayectoria brindando asesoramiento experto para maximizar los resultados técnicos en sus construcciones."
              }
            ].map((benefit, idx) => (
              <Box
                key={idx}
                ref={(el) => (benefitItemsRef.current[idx] = el)}
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center", // Mejor alineación vertical con el círculo más grande
                  gap: { xs: "30px", md: "40px" },
                  opacity: 0,
                  paddingBottom: "40px",
                  position: "relative"
                }}
              >
                <Box
                  sx={{
                    // círculos un poco más grandes, solo contorno fino (como la referencia)
                    minWidth: { xs: "52px", md: "72px" },
                    height: { xs: "52px", md: "72px" },
                    borderRadius: "50%",
                    // contorno como sombra interna: Home-fixes.css anula los border de .MuiBox-root
                    boxShadow: "inset 0 0 0 1px rgba(var(--ap-black-rgb),0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: '"Inter", sans-serif',
                    fontSize: { xs: "17px", md: "21px" },
                    fontWeight: 400,
                    color: "var(--ap-black)",
                    backgroundColor: "transparent",
                    flexShrink: 0
                  }}
                >
                  {benefit.num}
                </Box>
                <Box sx={{ textAlign: "left" }}>
                  <Typography
                    sx={{
                      fontSize: { xs: "1.3rem", md: "1.7rem" },
                      fontWeight: 600,
                      color: "var(--ap-black)",
                      fontFamily: "Inter, sans-serif",
                      marginBottom: "6px",
                      letterSpacing: "-0.01em"
                    }}
                  >
                    {benefit.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "0.85rem", md: "0.96rem" },
                      color: "#666",
                      fontFamily: "Inter, sans-serif",
                      lineHeight: 1.4,
                      maxWidth: { xs: "100%", md: "460px" },
                      fontWeight: 500
                    }}
                  >
                    {benefit.desc}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Last Product Row - Hierro Cortado y Doblado & Trelizas */}
      <Box
        sx={{
          backgroundColor: "var(--ap-black)",
          px: { xs: "16px", md: "var(--gutter, 40px)" },
          pt: { xs: "12px", md: "12px" },
          pb: { xs: "40px", md: "80px" },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            width: "100%",
            gap: { xs: "12px", md: "12px" },
          }}
        >
          {[
            {
              slug: "trelizas",
              title: "Trelizas",
              image: "/images/trelizasss.webp",
              isNew: true,
              description:
                "Armaduras de sección triangular, electrosoldadas, para uso en prelosas, viguetas y elementos premoldeados.",
            },
            {
              slug: "hierro-cortado-y-doblado",
              title: "Hierro Cortado y Doblado",
              image: "/images/doblado2.jpg",
              description:
                "Sistema Industrializado de corte y doblado de varillas que garantiza la precisión de sus armaduras y el cero desperdicio. Nuestro proceso automatizado reduce hasta un 60% los tiempos de obra, optimizando recursos y garantizando la calidad estructural de su proyecto.",
            },
          ].map((product) => (
            <DeferredBackground
              key={product.slug}
              onClick={() => setSelectedService(product.slug)}
              sx={{
                position: "relative",
                width: { xs: "100%", md: "50%" },
                height: { xs: "66vh", md: "90vh" },
                cursor: "pointer",
                overflow: "hidden",
                borderRadius: { xs: "8px", md: "12px" },
                backgroundImage: `url(${product.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                /* Solo en dispositivos con hover real (no touch) */
                "@media (hover: hover) and (pointer: fine)": {
                  "&:hover .red-veil": { opacity: 1 },
                },
              }}
            >
              <Box className="red-veil" sx={redVeilStyles} />
              <Box
                sx={{
                  position: "absolute",
                  zIndex: 2,
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.55) 100%)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: { xs: "24px", md: "44px" },
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: { xs: "2rem", md: CONTAINED_LAYOUT ? "2.4rem" : "3rem" },
                      fontWeight: 400,
                      fontFamily: "Inter, sans-serif",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {product.title}
                  </Typography>

                  {product.isNew && (
                    <Box
                      sx={{
                        fontFamily: '"Geist Mono", monospace',
                        fontSize: { xs: "11px", md: "12px" },
                        letterSpacing: "0.08em",
                        color: "var(--ap-black)",
                        backgroundColor: "#fff",
                        borderRadius: "999px",
                        padding: "6px 14px",
                        flexShrink: 0,
                      }}
                    >
                      NUEVO
                    </Box>
                  )}
                </Box>

                <Typography
                  sx={{
                    color: "#fff",
                    opacity: 0.92,
                    fontSize: { xs: "0.95rem", md: "1.1rem" },
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                    lineHeight: 1.45,
                    maxWidth: "560px",
                  }}
                >
                  {product.description}
                </Typography>
              </Box>
            </DeferredBackground>
          ))}
        </Box>
      </Box>

      {/* Modal and Suspense removed - now using routes */}
      {
        selectedService && (
          <Suspense fallback={null}><ProductServicePage
            serviceSlug={selectedService}
            onClose={() => setSelectedService(null)}
          /></Suspense>
        )
      }

      <Footer />
    </section >
  );
};
