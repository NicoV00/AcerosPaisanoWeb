import React, { useState, useEffect, useRef, useMemo } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import useMediaQuery from "@mui/material/useMediaQuery";
import useTheme from "@mui/material/styles/useTheme";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import GlobalStyles from "@mui/material/GlobalStyles";

import { Link, useLocation } from "react-router-dom";
import { setThemeColor } from "../../utils/themeColor";
import { CONTAINED_LAYOUT } from "../../config/layout";

// Dos líneas que se cruzan en X al abrir (transform only, ease-out)
const AnimatedMenuIcon = ({ isOpen }) => (
  <Box
    aria-hidden="true"
    sx={{
      width: "18px",
      height: "15px",
      position: "relative",
      flex: "none",
      "& > span": {
        position: "absolute",
        left: 0,
        width: "100%",
        height: "1.5px",
        top: "8px",
        backgroundColor: "currentColor",
        transition: "transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)",
      },
    }}
  >
    <span style={{ transform: isOpen ? "rotate(45deg)" : "translateY(-3.25px)" }} />
    <span style={{ transform: isOpen ? "rotate(-45deg)" : "translateY(3.25px)" }} />
  </Box>
);

// contained: alinea logo y links al ancho de contenido (Container lg, 1200px) en vistas contenidas

// Vive mientras dure la sesión de la SPA (se reinicia al recargar la página)
let visitedOtherSection = false;

export const NavBar = ({ whiteBackground = false, disableInitialHidden = false, disableScrollHide = false, contained = false }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isTablet = useMediaQuery(theme.breakpoints.between("md", "lg"));

  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  // "Inicio" solo se marca si ya pasaste por otra sección y volviste al home;
  // al entrar directo a la web no aparece seleccionado.
  if (pathname !== "/") visitedOtherSection = true;
  const isActivePath = (path) =>
    path === "/"
      ? pathname === "/" && visitedOtherSection
      : pathname === path || pathname.startsWith(`${path}/`);
  const [hidden, setHidden] = useState(!disableInitialHidden);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [delayedHidden, setDelayedHidden] = useState(hidden);
  // true cuando ya se scrolleó fuera del tope: la navbar pasa a fondo sólido
  const [scrolled, setScrolled] = useState(false);

  const appBarRef = useRef(null);
  const [navHeight, setNavHeight] = useState(76);
  const scrollYRef = useRef(0);

  // ✅ Geist Mono stack
  const navMono = useMemo(
    () =>
      `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`,
    []
  );

  // Inter, la fuente del proyecto, para los links (en minúscula)
  const navSans = `"Inter", sans-serif`;

  // El cambio logotipo -> isologo ocurre mientras la nav está oculta (después
  // de que terminó de salir), así nunca se ve el cambio: sale con el logotipo
  // y vuelve a aparecer ya con el isologo. Arriba de todo vuelve el logotipo.
  const [compactLogo, setCompactLogo] = useState(false);
  useEffect(() => {
    if (!scrolled) {
      setCompactLogo(false);
      return;
    }
    if (hidden) {
      const t = setTimeout(() => setCompactLogo(true), 450); // > transición de 0.4s
      return () => clearTimeout(t);
    }
  }, [hidden, scrolled]);
  // Prueba: solo el isologo en la nav (mobile y web). true = logotipo completo
  const showFullLogo = false;
  // Prueba: isologo + ACEROS / PAISANO a la derecha (mobile y web). false = solo isologo
  const logoLockup = false;

  // Links de escritorio: rectángulo con borde fino. Hover: se llena casi de
  // blanco (texto negro). Sección actual: lleno del todo (blanco sobre navbar
  // oscura, negro sobre navbar blanca).
  const renderNavLink = (item) => {
    const active = isActivePath(item.path);
    const ink = whiteBackground ? "11, 11, 11" : "255, 255, 255";
    return (
      <Button
        key={item.path}
        component={Link}
        to={item.path}
        onClick={handleNavClick}
        aria-current={active ? "page" : undefined}
        color="inherit"
        disableRipple
        sx={{
          textTransform: "none",
          height: "40px",
          padding: "0 16px",
          minWidth: "auto",
          borderRadius: "4px",
          fontFamily: navSans,
          fontSize: webNavFontSize,
          // Inter variable: 350 para que blanco sobre negro no se vea "bold" en Windows
          fontWeight: 350,
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          lineHeight: 1,
          // Sección actual: pill rellena en tinta (blanca sobre nav oscura, negra sobre nav blanca)
          color: active ? (whiteBackground ? "#fff" : "var(--ap-black)") : `rgb(${ink})`,
          backgroundColor: active ? `rgb(${ink})` : "transparent",
          boxShadow: active ? `inset 0 0 0 1px rgb(${ink})` : `inset 0 0 0 1px rgba(${ink}, 0.4)`,
          transition: "box-shadow 0.2s ease-out, background-color 0.2s ease-out, color 0.2s ease-out",
          "&:hover": {
            color: whiteBackground ? "#fff" : "var(--ap-black)",
            backgroundColor: active ? `rgb(${ink})` : `rgba(${ink}, 0.88)`,
            boxShadow: `inset 0 0 0 1px rgba(${ink}, 0.88)`,
          },
        }}
      >
        {item.title}
      </Button>
    );
  };

  // tamaños
  const webNavFontSize = useMemo(() => "15px", []);
  const mobileDrawerFontSize = useMemo(() => "14px", []);

  useEffect(() => {
    if (hidden) {
      const timeout = setTimeout(() => setDelayedHidden(true), 2000);
      return () => clearTimeout(timeout);
    } else {
      setDelayedHidden(false);
    }
  }, [hidden]);

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  useEffect(() => {
    if (disableInitialHidden) return; // ✅ Skip timeout if already visible
    const timer = setTimeout(() => setHidden(false), 1000);
    return () => clearTimeout(timer);
  }, [disableInitialHidden]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      if (menuOpen) return;
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      // umbral chico para que no titile con micro-scrolls (trackpad, rebote iOS)
      if (Math.abs(delta) < 6) return;

      // Igual en toda la web y en mobile: bajando se va, subiendo vuelve
      if (delta > 0 && currentScrollY > 50) setHidden(true);
      else setHidden(false);

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, menuOpen]);

  // ✅ inject Geist Mono


  useEffect(() => {
    if (menuOpen) setHidden(false);
  }, [menuOpen]);

  // medir altura navbar
  useEffect(() => {
    const measure = () => {
      if (!appBarRef.current) return;
      const h = appBarRef.current.getBoundingClientRect().height;
      if (h && Math.abs(h - navHeight) > 1) setNavHeight(Math.round(h));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, menuOpen]);

  // lock scroll (iOS friendly)
  useEffect(() => {
    const html = document.documentElement;

    if (menuOpen) {
      scrollYRef.current = window.scrollY;

      html.style.overscrollBehavior = "none";
      html.style.backgroundColor = "#000";
      document.body.style.backgroundColor = "#000";

      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollYRef.current}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
    } else {
      const y = scrollYRef.current;

      html.style.overscrollBehavior = "";
      html.style.backgroundColor = "";
      document.body.style.backgroundColor = "";

      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";

      window.scrollTo(0, y);
    }
  }, [menuOpen]);

  // theme-color acompaña el fondo de la navbar (menú abierto = negro)
  useEffect(() => {
    setThemeColor(
      menuOpen ? "#ffffff" : whiteBackground && scrolled ? "#ffffff" : "#000000"
    );
  }, [menuOpen, whiteBackground, scrolled]);

  const navItems = [
    { title: "Inicio", path: "/" },
    { title: "Empresa", path: "/sobre-nosotros" },
    { title: "Productos", path: "/productos" },
    { title: "Trabajá con nosotros", path: "/trabaja-con-nosotros" },
    { title: "Contacto", path: "/contacto" },
  ];

  const handleNavClick = () => {
    scrollYRef.current = 0; // Reset stored scroll to avoid restoring to a previous position when closing menu
    window.scrollTo(0, 0);
    if (menuOpen) setMenuOpen(false);
  };

  return (
    <>
      <GlobalStyles
        styles={{
          "button:focus, a:focus": { outline: "none" },
          "a, button": { WebkitTapHighlightColor: "transparent" },
        }}
      />

      {/* Franja opaca que cubre SIEMPRE el safe area superior (reloj/notch).
          Sin esto el contenido de la página scrollea visible por detrás del
          status bar en Safari iOS, tanto en vistas claras como oscuras. */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "env(safe-area-inset-top, 0px)",
          backgroundColor: menuOpen ? "#FFFFFF" : "transparent",
          transition: "background-color 0.3s ease-in-out",
          zIndex: 2202,
          pointerEvents: "none",
        }}
      />

      <Box
        sx={{
          position: "fixed",
          right: "auto",
          zIndex: menuOpen ? 2200 : delayedHidden ? -1 : 100,
          width: "100vw",
          height: "100px",
        }}
      >
        <AppBar
          ref={appBarRef}
          position="fixed"
          sx={{
            right: "auto",
            width: "100vw",
            // --gutter: margen lateral común (App.css); con CONTAINED_LAYOUT alinea la barra a la columna de 1200px
            padding: { xs: "6px 16px", md: "3px var(--gutter, 3.5vw)" },
            /* La navbar cubre el safe area superior (notch/status bar) con su propio fondo */
            paddingTop: {
              xs: "calc(env(safe-area-inset-top, 0px) + 6px)",
              md: "calc(env(safe-area-inset-top, 0px) + 3px)",
            },
            // Entra con ease-out largo y suave; sale más rápido
            transition:
              hidden && !menuOpen
                ? "transform 0.32s cubic-bezier(0.4, 0, 1, 1), background-color 0.3s ease-out"
                : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s ease-out",
            transform: hidden && !menuOpen ? "translateY(-100%)" : "translateY(0)",

            /* ✅ SIN glass en secciones oscuras/transparente
               ✅ SOLO blanco en vistas whiteBackground */
            // Sin fondo: logo y links flotan sobre el contenido
            // Vistas claras (catálogo, etc.): barra blanca sólida, distinta del gris de la página
            backgroundColor: whiteBackground && !menuOpen ? "#ffffff" : "transparent",

            backdropFilter: "none",
            WebkitBackdropFilter: "none",

            boxShadow: "none",
            borderBottom: "none",
            zIndex: 2201,
          }}
        >
          <Toolbar
            disableGutters
            sx={{
              display: "flex",
              justifyContent: "space-between",
              position: "relative",
              padding: 0,
              minHeight: contained ? (isMobile ? "52px" : "56px") : isMobile ? "60px" : "70px",
              // con CONTAINED_LAYOUT ya alinea el --gutter; esto queda para el layout original
              ...(contained && !isMobile && !CONTAINED_LAYOUT && {
                width: "100%",
                maxWidth: "1200px",
                mx: "auto",
                px: "24px",
                boxSizing: "border-box",
              }),
            }}
          >
            {/* Logo: arriba de todo (hero) va el logotipo completo y grande;
                al scrollear queda solo el isologo, en blanco (negro en vistas claras). */}
            <Button
              component={Link}
              to="/"
              onClick={handleNavClick}
              color="inherit"
              sx={{ padding: "0px", minWidth: "auto" }}
            >
              {showFullLogo ? (
                <Box
                  component="img"
                  src="/images/paisanologowhite1.png"
                  alt="Aceros Paisano"
                  fetchPriority="high"
                  sx={{
                    // en vistas con navbar blanca: un poco más chico y centrado
                    // con los links; en el hero oscuro queda más grande y bajo
                    height: isMobile ? 44 : whiteBackground ? 44 : 48,
                    width: "auto",
                    display: "block",
                    mt: whiteBackground ? 0 : isMobile ? "6px" : "8px",
                    filter: whiteBackground || menuOpen ? "brightness(0)" : "none",
                    transition: "filter 0.25s ease-out 0.12s",
                    // al volver arriba de todo entra con un fade corto, sin salto
                    "@keyframes navLogoIn": { from: { opacity: 0 }, to: { opacity: 1 } },
                    animation: "navLogoIn 0.3s ease-out",
                  }}
                />
              ) : logoLockup ? (
                // Prueba: isologo a la izquierda y ACEROS / PAISANO apilado
                // a la derecha (el lockup original los tiene al revés)
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: isMobile ? "10px" : "12px",
                    ml: isMobile ? "6px" : 0, // en mobile, un poco más adentro del margen
                    filter: whiteBackground || menuOpen ? "brightness(0)" : "brightness(0) invert(1)",
                  }}
                >
                  <Box
                    component="img"
                    src="/images/logo-iso-trim.png"
                    alt="Aceros Paisano"
                    sx={{ height: isMobile ? 40 : 44, width: "auto", display: "block" }}
                  />
                  <Box sx={{ display: "flex", flexDirection: "column", gap: isMobile ? "7px" : "8px" }}>
                    <Box component="img" src="/images/logo-word-aceros.png" alt="" sx={{ height: isMobile ? 12 : 13, width: "auto", display: "block" }} />
                    <Box component="img" src="/images/logo-word-paisano.png" alt="" sx={{ height: isMobile ? 12 : 13, width: "auto", display: "block" }} />
                  </Box>
                </Box>
              ) : (
                <Box
                  component="img"
                  src="/images/logo-iso-trim.png"
                  alt="Aceros Paisano"
                  sx={{
                    // recortado sin aire transparente: el trazo tocaría el margen,
                    // así que se corre apenas hacia adentro
                    height: isMobile ? 38 : 42,
                    ml: isMobile ? "6px" : "4px",
                    width: "auto",
                    display: "block",
                    // el PNG es gris: se lleva a blanco puro (o negro en vistas claras)
                    filter: whiteBackground || menuOpen ? "brightness(0)" : "brightness(0) invert(1)",
                  }}
                />
              )}
            </Button>

            {/* WEB NAV: Inicio / Empresa / Productos agrupados a 3/4 del
                ancho; Carreras y Contacto juntos, contra el margen derecho. */}
            {!isMobile && (
              <>
                <Box
                  sx={{
                    position: "absolute",
                    // Arranca en la columna 8 de la grilla de 12 (Shift+G):
                    // inicio de la col. N = (N-1) × (ancho + gap) / 12
                    left: "calc((100% + var(--grid-gap, 20px)) * 7 / 12)",
                    top: "50%",
                    transform: "translateY(-50%)",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    flexWrap: "nowrap",
                  }}
                >
                  {navItems.slice(0, -2).map((item) => renderNavLink(item))}
                </Box>
                {/* Carreras y Contacto juntos contra el margen derecho */}
                <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {navItems.slice(-2).map((item) => renderNavLink(item))}
                </Box>
              </>
            )}

            {/* MOBILE HAMBURGER */}
            {isMobile && (
              <Box
                component="button"
                type="button"
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuOpen}
                onClick={toggleMenu}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "12px",
                  height: "40px",
                  padding: "0 14px",
                  // el borde de la pill queda alineado al margen; las líneas van adentro
                  margin: 0,
                  borderRadius: "8px",
                  // línea de 1px como sombra interna: Home-fixes.css anula
                  // los border de todo .MuiBox-root con !important
                  border: 0,
                  boxShadow: `inset 0 0 0 1px ${whiteBackground || menuOpen ? "rgba(var(--ap-black-rgb), 0.2)" : "rgba(255, 255, 255, 0.3)"}`,
                  backgroundColor: "transparent",
                  color: whiteBackground || menuOpen ? "var(--ap-black)" : "#fff",
                  fontFamily: navSans,
                  fontSize: "15px",
                  fontWeight: 400,
                  letterSpacing: "-0.005em",
                  lineHeight: 1,
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  transition: "box-shadow 0.25s ease-out 0.12s, color 0.25s ease-out 0.12s, transform 0.12s ease-out",
                  "&:active": { transform: "scale(0.97)" },
                }}
              >
                Menú
                <AnimatedMenuIcon isOpen={menuOpen} />
              </Box>
            )}
          </Toolbar>
        </AppBar>

        {/* Drawer debajo de navbar — panel compacto (~1/3 de la vista) con fondo blurred */}
        <Drawer
          anchor="top"
          open={menuOpen}
          onClose={toggleMenu}
          ModalProps={{
            keepMounted: true,
            // dentro del contenedor de la navbar: así el panel queda por
            // detrás del logo y de la pill (AppBar zIndex 2201 > 2100)
            disablePortal: true,
            disableScrollLock: true,
            BackdropProps: {
              sx: {
                top: `${navHeight}px`,
                backgroundColor: "rgba(0,0,0,0.55)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              },
            },
          }}
          // La raíz del modal cubre toda la pantalla y tapaba el botón Menú/X
          // de la navbar: solo el panel y el fondo reciben toques.
          sx={{
            zIndex: 2100,
            pointerEvents: "none",
            "& .MuiDrawer-paper, & .MuiBackdrop-root": { pointerEvents: "auto" },
          }}
          PaperProps={{
            sx: {
              width: "100%",
              /* -1px: solapa la navbar para que no quede una hendija con
                 el contenido de la página asomando entre ambas */
              top: 0,
              height: "auto",
              maxHeight: "100dvh",
              /* negro sólido, igual que la navbar — sin transparencia */
              backgroundColor: "#FFFFFF",
              backdropFilter: "none",
              WebkitBackdropFilter: "none",
              backgroundImage: "none",
              color: "var(--ap-black)",
              overflow: "hidden",
              overscrollBehavior: "none",
              WebkitTapHighlightColor: "transparent",
              borderRadius: 0,
              boxShadow: "none",
              borderTop: "none",
              borderBottom: "none",
              margin: 0,
            },
          }}
          transitionDuration={{ enter: 400, exit: 350 }}
          // entra desde la derecha
          SlideProps={{ direction: "left" }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              paddingLeft: "16px",
              paddingRight: "16px",
              paddingTop: `${navHeight + 76}px`,
              // sin aire abajo: la fila activa (roja) llega hasta el borde del panel
              paddingBottom: 0,
            }}
          >
            {/* etiqueta chica en rojo, alineada con los nombres */}
            <Typography
              sx={{
                fontFamily: navSans,
                fontSize: "14px",
                fontWeight: 400,
                color: "var(--ap-red)",
                pl: "36px",
                mb: "14px",
                lineHeight: 1,
              }}
            >
              Menú
            </Typography>
            <List sx={{ width: "100%", padding: 0, margin: 0 }}>
              {navItems.map((item, index) => (
                <ListItem
                  key={index}
                  sx={{
                    // la fila de la página actual va en rojo, a sangre
                    mx: "-16px",
                    px: "16px",
                    py: 0,
                    width: "calc(100% + 32px)",
                    justifyContent: "flex-start",
                    borderTop: "1px solid rgba(var(--ap-black-rgb),0.12)",
                    // la letra queda negra también en la fila activa (roja)
                    color: "var(--ap-black)",
                    backgroundColor: isActivePath(item.path) ? "var(--ap-red)" : "transparent",
                    "& .nav-num": {
                      color: isActivePath(item.path) ? "rgba(var(--ap-black-rgb),0.6)" : "rgba(var(--ap-black-rgb),0.4)",
                    },
                  }}
                >
                  <ListItemText
                    sx={{ margin: 0 }}
                    primary={
                      <Button
                        component={Link}
                        to={item.path}
                        color="inherit"
                        onClick={handleNavClick}
                        sx={{
                          padding: "22px 0",
                          minWidth: "auto",
                          width: "100%",
                          justifyContent: "flex-start",
                          alignItems: "center",
                          gap: "14px",
                          "&:hover": { backgroundColor: "transparent" },
                        }}
                      >
                        <Typography
                          component="span"
                          className="nav-num"
                          sx={{
                            fontFamily: navMono,
                            fontWeight: 400,
                            fontSize: "10px",
                            letterSpacing: "0.1em",
                            minWidth: "22px",
                          }}
                        >
                          0{index + 1}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: navSans,
                            fontWeight: 400,
                            fontSize: '36px',
                            letterSpacing: "-0.02em",
                            lineHeight: 1,
                            textTransform: "none",
                            textShadow: "none",
                          }}
                        >
                          {item.title}
                          {item.title === "Productos" && (
                            <sup style={{ fontSize: "11px", marginLeft: "6px" }}>11</sup>
                          )}
                        </Typography>
                      </Button>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
      </Box>
    </>
  );
};

export default NavBar;
