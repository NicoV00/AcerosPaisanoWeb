import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { Helmet } from "react-helmet";
// Mismos botones que el resto de la web (ver .cta-pill en ProductDetail.css)
const pillBase = {
  height: 38,
  px: 2,
  minWidth: "auto",
  borderRadius: "3px",
  border: "1px solid transparent",
  fontFamily: "Inter, sans-serif",
  fontSize: "0.875rem",
  fontWeight: 560,
  letterSpacing: "-0.005em",
  textTransform: "none",
  transition: "background 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease",
  "&:active": { transform: "scale(0.98)" },
};

const pillPrimary = {
  ...pillBase,
  color: "#fff",
  background: "var(--ap-red)",
  boxShadow: "none",
  "&:hover": {
    background: "var(--ap-red-hover)",
  },
};

// Sobre fondo negro: el gris claro de "Contactar ventas" invertido
const pillSecondaryDark = {
  ...pillBase,
  color: "#fff",
  background: "rgba(255, 255, 255, 0.1)",
  "&:hover": { background: "rgba(255, 255, 255, 0.16)" },
};

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Página no encontrada | Aceros Paisano</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
    <Box
      sx={{
        minHeight: "100dvh",
        backgroundColor: "var(--ap-black)",
        color: "#fff",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Contenedor principal */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          px: { xs: "16px", sm: "20px", md: "28px", lg: "36px" },
          py: { xs: "16px", sm: "18px", md: "20px" },
        }}
      >
        {/* =========================================================
            BLOQUE SUPERIOR (más hacia el centro, como la referencia)
           ========================================================= */}
        <Box
          sx={{
            position: "absolute",
            zIndex: 6,

            // Mobile: arriba izquierda
            top: { xs: "18px", sm: "18px", md: "70px" },
            left: {
              xs: "16px",
              sm: "20px",
              md: "58%", // desktop/tablet: mover hacia el centro-derecha
              lg: "58%",
            },
            right: "auto",

            width: {
              xs: "240px",
              sm: "250px",
              md: "220px",
              lg: "240px",
            },
            maxWidth: "42vw",
            textAlign: "left",
          }}
        >
          <Typography
            sx={{
              fontFamily: "Inter, sans-serif",
              fontSize: { xs: "12px", md: "14px", lg: "16px" },
              fontWeight: 500,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.92)",
              letterSpacing: "0.005em",
              mb: 1.25,
            }}
          >
            La estructura que buscás no está
            disponible ahora. Seguimos forjando
            una mejor experiencia.
          </Typography>

          <Button component={RouterLink} to="/contacto" sx={pillSecondaryDark}>
            Contactar asistencia
            <Box component="span" aria-hidden sx={{ ml: "6px", opacity: 0.6, fontSize: "16px", lineHeight: 1 }}>
              ›
            </Box>
          </Button>
        </Box>

        {/* =========================================================
            404 (reducido para que no quede tan masivo)
           ========================================================= */}
        <Typography
          aria-hidden
          sx={{
            position: "absolute",
            zIndex: 2,
            userSelect: "none",
            pointerEvents: "none",
            whiteSpace: "nowrap",

            // En desktop queda centrado pero levemente hacia la izquierda
            left: { xs: "50%", md: "50%" },
            top: { xs: "44%", sm: "44%", md: "46%" },
            transform: "translate(-50%, -50%)",

            fontFamily: "Inter, sans-serif",
            fontWeight: 600,

            // ✅ Más chico que antes (más parecido a la 2da imagen)
            fontSize: {
              xs: "104px",
              sm: "118px",
              md: "190px",
              lg: "200px",
              xl: "220px",
            },

            lineHeight: 1,
            letterSpacing: "-0.045em",
            color: "#f1f1f1",
          }}
        >
          404
        </Typography>

        {/* =========================================================
            Título abajo izquierda (más compacto como referencia)
           ========================================================= */}
        <Box
          sx={{
            position: "absolute",
            zIndex: 5,
            left: { xs: "16px", sm: "20px", md: "28px", lg: "36px" },
            bottom: { xs: "18px", sm: "22px", md: "24px", lg: "28px" },
            maxWidth: { xs: "280px", sm: "320px", md: "420px", lg: "700px" },
          }}
        >
          <Typography
            sx={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 400,

              // ✅ Reducido respecto a tu versión anterior (que estaba muy grande)
              fontSize: {
                xs: "44px",
                sm: "52px",
                md: "54px",
                lg: "66px",
                xl: "120px",
              },

              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              color: "#fff",
            }}
          >
            Esta Escena
            No Existe
          </Typography>

          <Button component={RouterLink} to="/" sx={{ ...pillPrimary, mt: { xs: 2, md: 2.6 } }}>
            Volver al inicio
          </Button>
        </Box>
      </Box>
    </Box>
    </>
  );
}
