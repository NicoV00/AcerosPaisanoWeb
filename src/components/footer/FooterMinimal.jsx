import React from "react";
import { Link, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SITE } from "../../seo/siteSeo";

/* Footer minimal (referencia: accessgrid.com): fondo a sangre, contenido en la columna (--gutter),
   marca a la izquierda y columnas de links con etiqueta chica a la derecha.
   Para volver al footer anterior: FOOTER_MINIMAL = false en Footer.jsx */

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

const NAV = [
  ["Inicio", "/"],
  ["Sobre nosotros", "/sobre-nosotros"],
  ["Productos", "/productos"],
  ["Contacto", "/contacto"],
];

export const FooterMinimal = () => {
  const { pathname } = useLocation();
  const isLight = pathname.startsWith("/productos");

  const C = {
    bg: isLight ? "transparent" : "var(--ap-black)",
    text: isLight ? "var(--ap-black)" : "#f2f2f2",
    muted: isLight ? "#6f6f6f" : "rgba(255,255,255,0.5)",
    label: "var(--ap-red)",
    line: isLight ? "rgba(var(--ap-black-rgb),0.08)" : "rgba(255,255,255,0.1)",
  };
  const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const mono = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  const labelSx = { fontFamily: sans, fontSize: "13px", fontWeight: 500, color: C.label, mb: 2 };
  const linkSx = {
    display: "block", fontFamily: sans, fontSize: "14px", lineHeight: 1.5, color: C.text,
    textDecoration: "none", mb: 1, transition: "color 0.2s ease",
    "&:hover, &:focus-visible": { color: C.label, outline: "none" },
  };
  const Col = ({ title, children, sx }) => (
    <Box sx={{ minWidth: 0, ...sx }}>
      <Typography sx={labelSx}>{title}</Typography>
      {children}
    </Box>
  );

  return (
    <Box component="footer" sx={{ bgcolor: C.bg, borderTop: `1px solid ${C.line}`, px: { xs: "24px", md: "var(--gutter, 3.5vw)" } }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "1.4fr 1fr 1.6fr 1.2fr" },
          gap: { xs: "40px 24px", md: "32px" },
          pt: { xs: 7, md: 10 },
          pb: { xs: 6, md: 9 },
        }}
      >
        {/* Marca */}
        <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
          <Box
            component="img"
            src="/images/logo-small.png"
            alt="Aceros Paisano"
            sx={{ height: 40, display: "block", mb: 3 }}
          />
          <Typography sx={{ fontFamily: sans, fontSize: "15px", lineHeight: 1.45, color: C.muted, maxWidth: 260 }}>
            Construyendo el futuro del acero en Uruguay. Desde 2010.
          </Typography>
        </Box>

        <Col title="Navegación">
          {NAV.map(([t, to]) => (
            <Typography key={to} component={Link} to={to} sx={linkSx}>{t}</Typography>
          ))}
        </Col>

        <Col title="Productos">
          {PRODUCTS.map(([t, to]) => (
            <Typography key={to} component={Link} to={to} sx={linkSx}>{t}</Typography>
          ))}
        </Col>

        <Col title="Contacto" sx={{ gridColumn: { xs: "1 / -1", sm: "auto" } }}>
          <Typography component="a" href="mailto:ventas@acerospaisano.com.uy" sx={linkSx}>ventas@acerospaisano.com.uy</Typography>
          <Typography component="a" href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer" sx={linkSx}>+598 99 914 939</Typography>
          <Typography component="a" href={SITE.phoneHref} sx={linkSx}>2365 0000</Typography>
          <Typography sx={{ ...linkSx, color: C.muted, "&:hover": {} }}>
            Brig. Gral. F. Rivera km 25.500
            <br />
            18 de Mayo, Canelones
          </Typography>
        </Col>
      </Box>

      {/* Cierre */}
      <Box
        sx={{
          borderTop: `1px solid ${C.line}`, py: 3, display: "flex", justifyContent: "space-between",
          alignItems: "center", gap: 2, flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 24, height: 16,
              backgroundImage: "url(https://upload.wikimedia.org/wikipedia/commons/f/fe/Flag_of_Uruguay.svg)",
              backgroundSize: "cover",
              filter: isLight ? "grayscale(1) opacity(0.4)" : "grayscale(1) brightness(2) opacity(0.45)",
            }}
          />
          <Typography sx={{ fontFamily: mono, fontSize: "11px", letterSpacing: "0.12em", color: C.muted }}>
            FORJADO EN URUGUAY
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
          {[["PRIVACIDAD", "/privacidad"], ["TÉRMINOS", "/terminos"]].map(([t, to]) => (
            <Typography
              key={to}
              component={Link}
              to={to}
              sx={{ fontFamily: mono, fontSize: "11px", letterSpacing: "0.12em", color: C.muted, textDecoration: "none", transition: "color 0.2s ease", "&:hover, &:focus-visible": { color: C.label, outline: "none" } }}
            >
              {t}
            </Typography>
          ))}
          <Typography sx={{ fontFamily: mono, fontSize: "11px", letterSpacing: "0.12em", color: C.muted }}>
            ©2026 ACEROS PAISANO S.A.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default FooterMinimal;
