import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SITE } from "../../seo/siteSeo";

// Shader de Paper: se carga recién cuando el footer se acerca al viewport
const LiquidLogo = lazy(() => import("./LiquidLogo"));

const PRODUCTS = [
  ["Mallas electrosoldadas", "/productos/mallas-electrosoldadas"],
  ["Mallas plegadas", "/productos/mallas-plegadas"],
  ["Hierro cortado y doblado", "/productos/hierro-cortado-y-doblado"],
  ["Armaduras de pilotes", "/productos/armaduras-de-pilotes"],
  ["Pasadores", "/productos/pasadores"],
  ["Trelizas", "/productos/trelizas"],
  ["Barras conformadas", "/productos/barras-conformadas"],
  ["Barras lisas", "/productos/barras-lisas"],
];
const COMPANY = [["Inicio", "/"], ["Empresa", "/sobre-nosotros"], ["Productos", "/productos"], ["Contacto", "/contacto"], ["Trabajá con nosotros", "/trabaja-con-nosotros"]];
const LEGAL = [["Privacidad", "/privacidad"], ["Términos", "/terminos"]];
const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3280.1781069733797!2d-56.2442349109211!3d-34.70068739278997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95a1cd0dee1b74d7%3A0x9d3355e7c66adcd2!2sAcerospaisano%20S.A.!5e0!3m2!1ses-419!2suy!4v1776969216181!5m2!1ses-419!2suy";
const MAP_LINK = "https://www.google.com/maps/search/?api=1&query=Acerospaisano+S.A.+Ruta+5+km+25.500";

export const Footer = () => {
  const { pathname } = useLocation();
  const light = pathname.includes("productos") || pathname.includes("catalogo") || pathname.includes("detalle");
  const videoRef = useRef(null);
  const [loadVideo, setLoadVideo] = useState(false);
  // el iframe del mapa se carga recién en el primer hover/foco de la dirección
  const [mapReady, setMapReady] = useState(false);
  useEffect(() => {
    if (!videoRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setLoadVideo(true); observer.disconnect(); }
    }, { rootMargin: "600px" });
    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, [pathname]);

  const ink = light ? "var(--ap-black)" : "#fff";
  const muted = light ? "var(--ap-gray-70)" : "rgba(255,255,255,0.5)";
  const linkSx = {
    display: "block", width: "fit-content", maxWidth: "100%", mb: "10px",
    fontFamily: '"Inter", sans-serif', fontSize: { xs: "13px", md: "14px" },
    fontWeight: 400, lineHeight: 1.4, textDecoration: "none", color: ink,
    overflowWrap: "anywhere", transition: "color 0.18s ease",
    "&:hover": { color: "var(--ap-red)" },
    "&:focus-visible": { outline: "2px solid var(--ap-red)", outlineOffset: "3px" },
  };
  const labelSx = {
    fontFamily: '"Geist Mono", monospace', fontSize: { xs: "10px", md: "11px" },
    fontWeight: 500, lineHeight: 1.4, letterSpacing: "0.1em", textTransform: "uppercase",
    color: muted, mb: "16px",
  };
  const internalLinks = (items) => items.map(([label, to]) => (
    <Typography key={to} component={Link} to={to} onClick={() => window.scrollTo(0, 0)} sx={linkSx}>{label}</Typography>
  ));

  return (
    <Box component="footer" className="site-footer" sx={{ background: light ? "transparent" : "#000", px: { xs: "16px", md: "var(--gutter, 40px)" }, pt: "16px", pb: { xs: "24px", md: "32px" } }}>
      <Box className="site-footer__card" sx={{ background: light ? "#fff" : "#121212", borderRadius: { xs: "8px", md: "12px" }, px: { xs: "16px", sm: "32px", lg: "56px" }, pt: { xs: "36px", md: "72px" }, pb: { xs: "24px", md: "40px" }, color: ink }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "8px", mb: { xs: "32px", lg: "64px" } }}>
          <Box sx={{ width: "6px", height: "6px", flexShrink: 0, borderRadius: "50%", background: "var(--ap-red)" }} />
          <Typography sx={{ ...labelSx, fontSize: { xs: "9px", sm: "11px" }, mb: 0 }}>Sistema industrial Aceros Paisano / 2026</Typography>
        </Box>

        {/* Escritorio: la tarjeta va de margen a margen de la web, así que esta
            fila sale del padding (mx -56px) y usa la grilla de 12 columnas de
            la página (Shift+G). Marca en 1–6; Empresa, Productos y Contacto
            arrancan en las columnas 7, 9 y 11, a la misma distancia. */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "repeat(12, minmax(0, 1fr))" }, rowGap: { xs: "40px" }, columnGap: { lg: "var(--grid-gap, 20px)" }, mx: { lg: "-56px" } }}>
          <Box className="site-footer__brand" sx={{ gridColumn: { lg: "1 / 7" }, pl: { lg: "56px" } }}>
            <Box className="site-footer__logo" sx={{ width: { xs: "112px", sm: "140px", lg: "164px" }, height: { xs: "112px", sm: "140px", lg: "164px" }, mb: { xs: "24px", lg: "40px" } }}>
              {light ? (
                <Box component="img" src="/images/logo-small.png" alt="" aria-hidden="true" loading="lazy" sx={{ height: "100%", width: "auto", filter: "brightness(0)", opacity: 0.4 }} />
              ) : (
                <Box ref={videoRef} aria-hidden="true" sx={{ width: "100%", height: "100%" }}>
                  {loadVideo && (
                    <Suspense fallback={<Box component="img" src="/images/logo-small.png" alt="" sx={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0) invert(1)" }} />}>
                      <LiquidLogo />
                    </Suspense>
                  )}
                </Box>
              )}
            </Box>
            <Typography component="p" className="site-footer__statement" sx={{ fontFamily: '"Inter", sans-serif', fontSize: { xs: "clamp(28px, 7.8vw, 34px)", sm: "40px", lg: "clamp(30px, 2.7vw, 42px)" }, fontWeight: 400, lineHeight: 1.02, letterSpacing: "-0.04em", m: 0 }}>
              <Box component="span" sx={{ display: "block", whiteSpace: { sm: "nowrap" } }}>Construyendo el futuro</Box>
              <Box component="span" sx={{ display: "block", whiteSpace: { sm: "nowrap" } }}>del acero en Uruguay</Box>
            </Typography>
          </Box>

          <Box className="site-footer__links" sx={{ gridColumn: { lg: "7 / 13" }, display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }, columnGap: { xs: "20px", lg: "var(--grid-gap, 20px)" }, rowGap: "32px", alignContent: "start", pt: { lg: "20px" } }}>
            <Box className="site-footer__company" component="nav" aria-label="Empresa">
              <Typography component="h2" sx={labelSx}>Empresa</Typography>
              {internalLinks(COMPANY)}
            </Box>
            <Box className="site-footer__products" component="nav" aria-label="Productos">
              <Typography component="h2" sx={labelSx}>Productos</Typography>
              {internalLinks(PRODUCTS)}
            </Box>
            <Box className="site-footer__contact" sx={{ gridColumn: { xs: "1 / -1", lg: "auto" } }}>
              <Typography component="h2" sx={labelSx}>Contacto</Typography>
              <Typography component="a" href={SITE.emailHref} sx={{ ...linkSx, whiteSpace: "nowrap", overflowWrap: "normal" }}>ventas@acerospaisano.com.uy</Typography>
              <Typography component="a" href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer" sx={linkSx}>+598 99 914 939</Typography>
              <Typography component="a" href={SITE.phoneHref} sx={linkSx}>2365 0000</Typography>
              <Box
                className="site-footer__address"
                onMouseEnter={() => setMapReady(true)}
                onFocus={() => setMapReady(true)}
                sx={{
                  position: "relative", width: "fit-content", mt: "20px",
                  "@media (hover: hover) and (pointer: fine)": {
                    "&:hover .site-footer__map, &:focus-within .site-footer__map": {
                      opacity: 1, visibility: "visible", transform: "translateY(0) scale(1)",
                      transition: "opacity 0.22s ease-out, transform 0.22s ease-out, visibility 0s",
                    },
                  },
                }}
              >
                <Typography component="a" href={MAP_LINK} target="_blank" rel="noopener noreferrer" aria-label="Ruta 5 km 25.500, 18 de Mayo, Canelones. Abrir en Google Maps" sx={{ ...linkSx, color: muted, mb: 0 }}>
                  Ruta 5 km 25.500<br />18 de Mayo, Canelones
                </Typography>

                {/* Mapa custom: aparece sobre la dirección al pasar el mouse; click abre Google Maps */}
                <Box
                  component="a"
                  href={MAP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="site-footer__map"
                  sx={{
                    position: "absolute", left: 0, bottom: "calc(100% + 14px)", zIndex: 5,
                    display: { xs: "none", md: "block" },
                    width: "300px", aspectRatio: "5 / 3", overflow: "hidden",
                    borderRadius: "8px",
                    background: light ? "var(--ap-gray-10)" : "#1c1c1c",
                    border: light ? "1px solid rgba(var(--ap-black-rgb), 0.12)" : "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
                    opacity: 0, visibility: "hidden",
                    transform: "translateY(6px) scale(0.98)", transformOrigin: "bottom left",
                    transition: "opacity 0.15s ease-out, transform 0.15s ease-out, visibility 0s 0.15s",
                    textDecoration: "none",
                    "@media (prefers-reduced-motion: reduce)": { transform: "none !important" },
                  }}
                >
                  {mapReady && (
                    <Box
                      component="iframe"
                      src={MAP_EMBED}
                      title="Mapa de la planta de Aceros Paisano"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      sx={{
                        display: "block", width: "100%", height: "calc(100% + 60px)", mt: "-30px", border: 0,
                        pointerEvents: "none",
                        filter: light ? "grayscale(1) contrast(1.05)" : "invert(0.92) grayscale(1) contrast(0.9)",
                      }}
                    />
                  )}
                  <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", justifyContent: "space-between", alignItems: "center", px: "12px", py: "9px", background: light ? "#fff" : "#121212", borderTop: light ? "1px solid rgba(var(--ap-black-rgb), 0.08)" : "1px solid rgba(255,255,255,0.08)", fontFamily: '"Geist Mono", monospace', fontSize: "10px", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", color: ink }}>
                    <span>Planta industrial</span>
                    <Box component="span" sx={{ color: muted }}>Abrir en Maps ↗</Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box className="site-footer__bottom" sx={{ mt: { xs: "48px", lg: "112px" }, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", columnGap: "12px", rowGap: "12px" }}>
          <Typography component="p" className="site-footer__copyright" sx={{ m: 0, textAlign: "left", fontFamily: '"Inter", sans-serif', fontSize: { xs: "10px", sm: "12px" }, fontWeight: 400, lineHeight: 1.6, color: muted }}>
            <Box component="span" sx={{ whiteSpace: "nowrap" }}>© 2026 Aceros Paisano.</Box>{" "}
            <Box component="span" sx={{ display: { xs: "block", sm: "inline" }, whiteSpace: "nowrap" }}>Derechos reservados.</Box>
          </Typography>
          <Box className="site-footer__legal" component="nav" aria-label="Legal" sx={{ display: "flex", gap: { xs: "12px", sm: "20px" }, ml: "auto" }}>
            {LEGAL.map(([label, to]) => (
              <Typography key={to} component={Link} to={to} onClick={() => window.scrollTo(0, 0)} sx={{ ...linkSx, fontSize: { xs: "11px", sm: "12px" }, color: muted, mb: 0, whiteSpace: "nowrap" }}>{label}</Typography>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;
