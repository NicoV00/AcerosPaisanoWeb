import React, { useEffect, useRef, useState } from "react";
import {
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  FormControlLabel,
  Checkbox,
  Alert,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import * as emailjs from "emailjs-com";
import { SITE } from "../../seo/siteSeo";
import { trackEvent } from "../../utils/analytics";

const servicesList = [
  "Estribos a Medida",
  "Barras Lisas",
  "Barras Conformadas",
  "Mallas Electrosoldadas",
  "Mallas Plegadas",
  "Hierro Cortado y Doblado",
  "Armaduras de Pilotes",
  "Pasadores",
  "Trelizas",
  "Columnas y Vigas",
  "Otros",
];

// Botones con el mismo lenguaje que el CTA de productos (.cta-pill en ProductDetail.css)
const pillBase = {
  height: 38,
  px: 2,
  borderRadius: "3px",
  border: "1px solid transparent",
  fontFamily: "'Inter', sans-serif",
  fontSize: "0.875rem",
  fontWeight: 560,
  letterSpacing: "-0.005em",
  textTransform: "none",
  boxShadow: "none",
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
    boxShadow: "none",
  },
};

// Botones secundarios: rectángulo con borde blanco fino sobre la foto
const pillSecondary = {
  ...pillBase,
  height: 52,
  px: 1.5,
  borderRadius: "4px",
  fontSize: "0.9rem",
  fontWeight: 500,
  color: "#fff",
  background: "transparent",
  boxShadow: "inset 0 0 0 1px rgba(241,241,241,0.45)",
  "&:hover": { background: "#fff", color: "var(--ap-black)", boxShadow: "inset 0 0 0 1px #fff" },
};

// Cada fila arranca con una línea blanca llena de lado a lado (más presente,
// como q-industrial) y lleva más aire
const fieldSx = {
  borderTop: "1px solid var(--ap-gray-10)",
  pt: { xs: "16px", md: "18px" },
  pb: { xs: "20px", md: "18px" },
};

// Fila en escritorio: etiqueta en el primer tercio y el campo en los otros
// dos (en mobile la etiqueta va arriba)
const rowOnGridSx = {
  display: { md: "grid" },
  gridTemplateColumns: { md: "minmax(0, 1fr) minmax(0, 2fr)" },
  columnGap: { md: "var(--grid-gap, 20px)" },
  alignItems: { md: "start" },
  "& > :first-child": { gridColumn: { md: "1 / 2" }, pt: { md: "4px" } },
  "& > :not(:first-child)": { gridColumn: { md: "2 / 3" } },
};

const labelStyle = {
  fontFamily: "'Inter', sans-serif",
  color: "#fff",
  fontSize: { xs: "0.95rem", md: "1rem" },
  fontWeight: 400,
  display: "block",
  lineHeight: 1.3,
};

const errorSx = {
  color: "var(--ap-red)",
  fontSize: "0.78rem",
  mt: 0.6,
  fontFamily: "'Inter', sans-serif",
};

const textFieldStyle = {
  "& .MuiInput-underline:before": { borderColor: "rgba(230,230,230,0.45)" },
  "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
    borderColor: "rgba(230,230,230,0.75)",
  },
  "& .MuiInput-underline:after": { borderColor: "var(--ap-red)" },
  "& input, & textarea": {
    color: "#fff",
    fontFamily: "'Inter', sans-serif",
    fontSize: { xs: "1.2rem", md: "1.25rem" },
    letterSpacing: "-0.02em",
    py: { xs: 1, md: 0.9 },
    lineHeight: 1.4,
  },
  "& input::placeholder, & textarea::placeholder": {
    color: "rgba(255,255,255,0.45)",
    opacity: 1,
  },
  // autocompletar de Chrome sin fondo amarillo/blanco
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "#fff",
    transition: "background-color 9999s ease-out",
  },
};

const infoItems = [
  {
    icon: <MailOutlineIcon sx={{ fontSize: 20 }} />,
    label: "EMAIL",
    lines: [
      {
        text: "ventas@acerospaisano.com.uy",
        href: "mailto:ventas@acerospaisano.com.uy",
      },
    ],
  },
  {
    icon: <LocalPhoneOutlinedIcon sx={{ fontSize: 20 }} />,
    label: "TELÉFONOS",
    lines: [
      {
        text: "+598 99 914 939 / 2365 0000",
        href: SITE.whatsappHref,
      },
    ],
  },
  {
    icon: <PlaceOutlinedIcon sx={{ fontSize: 20 }} />,
    label: "DIRECCIÓN",
    lines: [{ text: "Ruta 5 Km 25.500, Las Piedras, Canelones, Uruguay" }],
  },
  {
    icon: <AccessTimeOutlinedIcon sx={{ fontSize: 20 }} />,
    label: "HORARIO",
    lines: [{ text: "Oficina: Lun–Vie 8:00–17:00 hs" }],
  },
];

const ContactComponent = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));


  const formRef = useRef(null);

  // Los campos de texto son no controlados: escribir no re-renderiza el
  // componente (evita trabajo de MUI por tecla y mejora el INP). Solo el
  // Select, el checkbox y los errores viven en estado de React.
  const [services, setServices] = useState([]);
  const [agree, setAgree] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    services: "",
    agree: "",
  });

  const [success, setSuccess] = useState(false);

  const toggleService = (s) => {
    setServices((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
    setErrors((prev) => (prev.services ? { ...prev, services: "" } : prev));
  };

  useEffect(() => {
    emailjs.init("mG1zb3WhQquVBDEy5");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData(formRef.current);
    const name = (data.get("name") || "").toString();
    const email = (data.get("email") || "").toString();
    const company = (data.get("company") || "").toString();
    const message = (data.get("message") || "").toString();

    const newErrors = {
      name: name.trim() === "" ? "Requerido" : "",
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Email inválido" : "",
      services: services.length === 0 ? "Elegí al menos uno" : "",
      agree: !agree ? "Tenés que aceptar para enviar" : "",
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some((x) => x !== "")) return;

    const templateParams = {
      from_name: name,
      email,
      company: company || "No especificada",
      to_name: "Ventas Aceros Paisano",
      services: services.join(", "),
      message: message || "Sin mensaje",
      agree: agree ? "Sí" : "No",
    };

    emailjs
      .send(
        "service_u25ou8s",
        "template_t3qai7e",
        templateParams,
        "mG1zb3WhQquVBDEy5"
      )
      .then(() => {
        trackEvent("generate_lead", {
          form_name: "contacto",
          services: templateParams.services,
        });
        setSuccess(true);
        formRef.current?.reset();
        setServices([]);
        setAgree(false);
        setErrors({ name: "", email: "", services: "", agree: "" });
      })
      .catch(() => alert("Error al enviar."));
  };

  return (
    <Box
      sx={{
        height: { xs: "auto", md: "100dvh" },
        // sin 100dvh en mobile: cambia al esconderse la barra del navegador y
        // hacía "saltar" el contenido mientras se scrollea
        minHeight: "unset",
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        color: "#fff",
        overflow: "hidden",
        px: { xs: "16px", sm: "22px", md: "var(--gutter, 3.5vw)" },
        // la foto arranca desde arriba de todo: logo y Menú flotan sobre ella
        pt: { xs: "100px", sm: "106px", md: "104px" },
        pb: { xs: "28px", sm: "34px", md: "36px" },
        display: "flex",
        alignItems: { xs: "flex-start", md: "center" },
        backgroundColor: "var(--ap-black)",
        backgroundImage:
          "linear-gradient(rgba(10, 14, 20, 0.6), rgba(10, 14, 20, 0.6)), url('/images/contactnew.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          @import url('https://cdn.jsdelivr.net/npm/geist@1.3.0/dist/mono.css');
          footer, .footer, #footer { display: none !important; }
          body { margin: 0; padding: 0; background: var(--ap-black); }
          .contact { margin-top: 0 !important; }
          @media (min-width: 900px) {
            html, body, #root { overflow: hidden !important; height: 100%; }
          }
        `}
      </style>

      <Grid
        container
        sx={{ width: "100%", margin: 0 }}
        columnSpacing={{ xs: 0, md: "var(--grid-gap, 20px)" }}
        rowSpacing={{ xs: 4, md: 0 }}
        alignItems={{ xs: "center", md: "flex-start" }}
      >
        {/* IZQUIERDA — info */}
        {/* columnas 1–7 de la grilla (info) */}
        <Grid item xs={12} md={7}>
          <Typography
            component="h1"
            sx={{
              fontFamily: "'Inter', sans-serif",
              fontSize: { xs: "2.7rem", sm: "2.6rem", md: "3rem", lg: "3.5rem" },
              textWrap: "balance",
              fontWeight: 400,
              lineHeight: { xs: 1.02, md: 1.08 },
              letterSpacing: "-0.04em",
              mb: { xs: 2.2, md: 3.2 },
            }}
          >
            ¿Qué necesita tu
            <Box component="br" sx={{ display: { xs: "inline", md: "none" } }} />
            {" "}próxima obra?
          </Typography>

          <Typography
            sx={{
              fontFamily: "'Inter', sans-serif",
              fontSize: { xs: "0.95rem", md: "1.08rem" },
              lineHeight: 1.75,
              color: "rgba(255,255,255,0.82)",
              maxWidth: "500px",
              mb: { xs: 3, md: 4 },
            }}
          >
            Cada proyecto presenta desafíos diferentes. Contanos qué necesitás
            y te ayudamos a encontrar una solución de acero que permita
            optimizar tiempos, procesos y recursos.
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, md: 2.6 } }}>
            {infoItems.map((item) => (
              <Box key={item.label} sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "#fff",
                    color: "#111",
                    borderRadius: "7px",
                  }}
                >
                  {item.icon}
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: { xs: "0.68rem", md: "0.74rem" },
                      letterSpacing: "0.14em",
                      color: "rgba(255,255,255,0.65)",
                      mb: 0.3,
                    }}
                  >
                    {item.label}
                  </Typography>
                  {item.lines.map((line) =>
                    line.href ? (
                      <Typography
                        key={line.text}
                        component="a"
                        href={line.href}
                        target={line.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        sx={{
                          display: "block",
                          fontFamily: "'Inter', sans-serif",
                          fontSize: { xs: "1rem", md: "1.1rem" },
                          lineHeight: 1.5,
                          color: "#fff",
                          textDecoration: "none",
                          transition: "color 0.2s",
                          "&:hover": { color: "var(--ap-red)" },
                        }}
                      >
                        {line.text}
                      </Typography>
                    ) : (
                      <Typography
                        key={line.text}
                        sx={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: { xs: "1rem", md: "1.1rem" },
                          lineHeight: 1.5,
                          color: "#fff",
                        }}
                      >
                        {line.text}
                      </Typography>
                    )
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        </Grid>

        {/* DERECHA — formulario sin card, directo sobre la foto con textura:
            campos separados por líneas, productos como grilla de botones */}
        {/* columnas 8–12 de la grilla (formulario) */}
        <Grid item xs={12} md={5} sx={{ display: "flex", justifyContent: { md: "flex-end" } }}>
          <Box
            component="form"
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            data-lenis-prevent={isMobile ? undefined : true}
            sx={{
              color: "#fff",
              width: "100%",
              // columnas 7–12 de la grilla (todo el ancho de la columna derecha)
              maxWidth: "none",
              boxSizing: "border-box",
              // en escritorio la vista no scrollea: el form scrollea adentro si no entra
              maxHeight: { md: "calc(100dvh - 140px)" },
              overflowY: { md: "auto" },
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            <Box
              sx={{
                ...rowOnGridSx,
                display: { xs: "flex", md: "grid" },
                alignItems: { xs: "baseline", md: "end" },
                justifyContent: "space-between",
                gap: { xs: 2, md: undefined },
                pb: { xs: "16px", md: "18px" },
                "& > :first-child": { gridColumn: { md: "1 / 2" } },
              }}
            >
              <Typography
                sx={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: { xs: "1.6rem", md: "1.85rem" },
                  fontWeight: 400,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.1,
                }}
              >
                Escribinos
              </Typography>
              <Typography sx={{ fontFamily: "'Inter', sans-serif", fontSize: "0.9rem", whiteSpace: "nowrap", color: "rgba(255,255,255,0.75)" }}>
                *Campos obligatorios
              </Typography>
            </Box>

            {success && (
              <Alert
                severity="success"
                sx={{
                  mb: 2,
                  bgcolor: "transparent",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.5)",
                  borderRadius: "3px",
                  py: 0.2,
                  "& .MuiAlert-icon": { color: "var(--ap-red)" },
                  "& .MuiAlert-message": { fontFamily: "'Inter', sans-serif", fontSize: "0.9rem" },
                }}
              >
                ¡Consulta enviada! Te respondemos a la brevedad.
              </Alert>
            )}

            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-name" sx={labelStyle}>Nombre*</Typography>
              <TextField id="cf-name" fullWidth variant="standard" placeholder="Tu nombre" name="name" defaultValue="" error={!!errors.name} sx={textFieldStyle} />
              {!!errors.name && <Typography sx={errorSx}>{errors.name}</Typography>}
            </Box>

            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-email" sx={labelStyle}>Email*</Typography>
              <TextField id="cf-email" fullWidth variant="standard" placeholder="tu@email.com" name="email" type="email" defaultValue="" error={!!errors.email} sx={textFieldStyle} />
              {!!errors.email && <Typography sx={errorSx}>{errors.email}</Typography>}
            </Box>

            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-company" sx={labelStyle}>Empresa</Typography>
              <TextField id="cf-company" fullWidth variant="standard" placeholder="Nombre de la empresa (opcional)" name="company" defaultValue="" sx={textFieldStyle} />
            </Box>

            {/* En escritorio el form ocupa 5 columnas de la grilla: la etiqueta va
                en la 1ª y los botones en las 4 restantes, cada uno de 2 columnas */}
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography sx={labelStyle}>Productos y servicios*</Typography>
              <Box
                role="group"
                aria-label="Productos y servicios"
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "6px",
                  mt: { xs: 1.2, md: 0 },
                }}
              >
                {servicesList.map((s) => {
                  const on = services.includes(s);
                  return (
                    <Box
                      key={s}
                      component="button"
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleService(s)}
                      sx={{
                        minHeight: 52,
                        px: 1.5,
                        border: 0,
                        borderRadius: "4px",
                        background: on ? "#fff" : "transparent",
                        color: on ? "var(--ap-black)" : "#fff",
                        boxShadow: on ? "none" : "inset 0 0 0 1px rgba(241,241,241,0.45)",
                        fontFamily: "'Inter', sans-serif",
                        fontSize: { xs: "0.88rem", md: "0.9rem" },
                        fontWeight: 500,
                        lineHeight: 1.2,
                        cursor: "pointer",
                        transition: "background-color 0.18s ease-out, color 0.18s ease-out, box-shadow 0.18s ease-out",
                        WebkitTapHighlightColor: "transparent",
                        "&:hover": on ? {} : { boxShadow: "inset 0 0 0 1px #fff", background: "rgba(255,255,255,0.08)" },
                        "&:focus-visible": { outline: "2px solid var(--ap-red)", outlineOffset: "2px" },
                      }}
                    >
                      {s}
                    </Box>
                  );
                })}
              </Box>
              {!!errors.services && <Typography sx={errorSx}>{errors.services}</Typography>}
            </Box>

            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-message" sx={labelStyle}>Mensaje</Typography>
              <TextField
                id="cf-message"
                fullWidth
                variant="standard"
                placeholder="Contanos sobre la obra, plazos y cantidades"
                name="message"
                multiline
                minRows={isMobile ? 2 : 1}
                defaultValue=""
                sx={{ ...textFieldStyle, "& textarea": { resize: "none" } }}
              />
            </Box>

            {/* EmailJS no envia archivos en este plan: los planos y
                planillas se piden por WhatsApp o mail, que ademas se
                miden como click_whatsapp / click_email. */}
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography sx={labelStyle}>¿Tenés planos o planilla de hierros?</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", mt: { xs: 1.2, md: 0 } }}>
                <Button disableElevation component="a" href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer" sx={pillSecondary}>
                  Enviar por WhatsApp
                </Button>
                <Button disableElevation component="a" href={`mailto:${SITE.email}`} sx={pillSecondary}>
                  Enviar por mail
                </Button>
              </Box>
            </Box>

            <Box sx={{ ...fieldSx, pb: 0 }}>
              <FormControlLabel
                sx={{ ml: -0.6, mr: 0 }}
                control={
                  <Checkbox
                    size="small"
                    sx={{ color: "rgba(255,255,255,0.55)", p: 0.6, "&.Mui-checked": { color: "var(--ap-red)" } }}
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    name="agree"
                  />
                }
                label={
                  <Typography
                    sx={{
                      color: errors.agree ? "var(--ap-red)" : "rgba(255,255,255,0.7)",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "0.92rem",
                      lineHeight: 1.3,
                    }}
                  >
                    Acepto la{" "}
                    <Box
                      component="a"
                      href="/privacidad"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      sx={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: "3px" }}
                    >
                      política de privacidad
                    </Box>
                  </Typography>
                }
              />
              {!!errors.agree && <Typography sx={errorSx}>{errors.agree}</Typography>}
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disableElevation
              sx={{ ...pillPrimary, borderRadius: "4px", mt: { xs: 2.5, md: 2 }, height: 56, fontSize: "1rem", fontWeight: 460 }}
            >
              Enviar consulta
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ContactComponent;
