import React, { useRef, useState } from "react";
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
import { Link } from "react-router-dom";
import { SITE } from "../../seo/siteSeo";
import { trackEvent } from "../../utils/analytics";
import { getLeadSource } from "../../utils/leadSource";

// Envío por Apps Script (scripts/leads/Code.gs): guarda la fila en la planilla
// de leads, los planos/CV en Drive y manda el mail con la marca a ventas.
// La URL del script va en VITE_LEADS_ENDPOINT (en .env.local y en el build).
const LEADS_ENDPOINT = import.meta.env.VITE_LEADS_ENDPOINT || "";
const MAX_FILES = 5;
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;
const FILE_ACCEPT = ".pdf,.dwg,.dxf,.jpg,.jpeg,.png,.webp,.heic,.xls,.xlsx,.csv,.zip";

// Postulaciones ("Dejanos tu CV"): un solo archivo, liviano
const CV_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic";
const CV_MAX_BYTES = 5 * 1024 * 1024;
const cvAreas = ["Perfil industrial", "Logística", "Ventas", "Administración", "Otra"];

// Textos que cambian entre "Cotizar una obra" y "Dejanos tu CV"
const COPY = {
  obra: {
    title: ["¿Qué necesita tu", "próxima obra?"],
    intro:
      "Cada proyecto presenta desafíos diferentes. Contanos qué necesitás y te ayudamos a encontrar una solución de acero que permita optimizar tiempos, procesos y recursos.",
    choiceLabel: "Productos y servicios*",
    choices: null,
    choiceError: "Elegí al menos uno",
    messageLabel: "Mensaje",
    messagePh: "Contanos sobre la obra, plazos y cantidades",
    submit: "Enviar consulta",
    ok: "¡Consulta enviada! Te respondemos a la brevedad.",
    fail: "No pudimos enviar la consulta. Intentá nuevamente o escribinos por WhatsApp.",
  },
  cv: {
    title: ["¿Te gustaría trabajar", "con nosotros?"],
    intro:
      "Siempre estamos buscando gente para sumar al equipo, sobre todo en planta. Compartinos tus datos, tu experiencia y referencias, y te contactamos cuando surja una búsqueda que encaje con tu perfil.",
    choiceLabel: "Área de interés*",
    choices: cvAreas,
    choiceError: "Elegí al menos una",
    messageLabel: "Experiencia y referencias",
    messagePh: "Dónde trabajaste, qué sabés hacer y a quién podemos consultar",
    submit: "Enviar postulación",
    ok: "¡Gracias! Recibimos tus datos y te contactamos si surge una búsqueda.",
    fail: "No pudimos enviar tus datos. Intentá nuevamente o mandá tu CV por mail.",
  },
};

const TABS = [
  { mode: "obra", label: "Cotizar una obra", to: "/contacto" },
  { mode: "cv", label: "Dejanos tu CV", to: "/trabaja-con-nosotros" },
];

const formatBytes = (b) =>
  b > 1048576 ? `${(b / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });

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
        href: SITE.emailHref,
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

// eslint-disable-next-line react/prop-types
const ContactComponent = ({ mode = "obra" }) => {
  const isCv = mode === "cv";
  const copy = COPY[isCv ? "cv" : "obra"];
  const choiceList = copy.choices || servicesList;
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
    phone: "",
    services: "",
    agree: "",
  });

  const [success, setSuccess] = useState(false);
  const sendingRef = useRef(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);

  // consultas y postulaciones van por Apps Script (planilla + Drive + mail).
  // Sin la URL del script (VITE_LEADS_ENDPOINT) el form muestra WhatsApp/mail.
  const newForm = !!LEADS_ENDPOINT;
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const addFiles = (list) => {
    if (isCv) {
      const f = Array.from(list || [])[0];
      if (!f) return;
      if (f.size > CV_MAX_BYTES) return setFileError("El CV supera 5 MB: probá con un PDF más liviano");
      setFileError("");
      return setFiles([f]);
    }
    const next = [...files];
    for (const f of Array.from(list || [])) {
      if (next.some((x) => x.name === f.name && x.size === f.size)) continue;
      next.push(f);
    }
    const total = next.reduce((a, f) => a + f.size, 0);
    if (next.length > MAX_FILES) return setFileError(`Hasta ${MAX_FILES} archivos`);
    if (total > MAX_TOTAL_BYTES) return setFileError("Los archivos superan 20 MB: mandalos por WhatsApp o mail");
    setFileError("");
    setFiles(next);
  };

  const toggleService = (s) => {
    setServices((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
    setErrors((prev) => (prev.services ? { ...prev, services: "" } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sendingRef.current) return;

    const data = new FormData(formRef.current);
    const name = (data.get("name") || "").toString();
    const email = (data.get("email") || "").toString();
    const company = (data.get("company") || "").toString();
    const message = (data.get("message") || "").toString();
    const phone = (data.get("phone") || "").toString();

    const newErrors = {
      name: name.trim() === "" ? "Requerido" : "",
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Email inválido" : "",
      phone: isCv && phone.replace(/\D/g, "").length < 6 ? "Requerido" : "",
      services: services.length === 0 ? copy.choiceError : "",
      agree: !agree ? "Tenés que aceptar para enviar" : "",
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some((x) => x !== "")) return;

    sendingRef.current = true;
    setSending(true);
    setSuccess(false);
    setSendError(false);

    const send = (newForm ? Promise.resolve() : Promise.reject(new Error("sin_endpoint")))
      .then(() => Promise.all(
          files.map(async (f) => ({ name: f.name, type: f.type, data: await toBase64(f) }))
        )
          .then((encoded) =>
            fetch(LEADS_ENDPOINT, {
              method: "POST",
              // text/plain evita el preflight CORS, que Apps Script no responde
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({
                type: isCv ? "cv" : "lead",
                phone,
                name,
                email,
                company,
                services,
                message,
                page: window.location.href,
                source: getLeadSource(),
                website: (data.get("website") || "").toString(),
                files: encoded,
              }),
            })
          )
          .then((r) => r.json())
          .then((j) => {
            if (!j.ok) throw new Error(j.error || "envio_fallido");
          }));

    send
      .then(() => {
        if (isCv) {
          trackEvent("submit_cv", { form_name: "cv", areas: services.join(", ") });
        } else {
          trackEvent("generate_lead", {
            form_name: "contacto",
            services: services.join(", "),
          });
        }
        setSuccess(true);
        formRef.current?.reset();
        setServices([]);
        setFiles([]);
        setFileError("");
        setAgree(false);
        setErrors({ name: "", email: "", phone: "", services: "", agree: "" });
      })
      .catch(() => setSendError(true))
      .finally(() => {
        sendingRef.current = false;
        setSending(false);
      });
  };

  return (
    <Box
      sx={{
        // la vista scrollea entera (antes el form scrolleaba adentro con la
        // barra oculta y el botón de enviar quedaba escondido); sin 100dvh en
        // mobile porque salta al esconderse la barra del navegador
        minHeight: { xs: "unset", md: "100dvh" },
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        color: "#fff",
        px: { xs: "16px", sm: "22px", md: "var(--gutter, 3.5vw)" },
        // la foto arranca desde arriba de todo: logo y Menú flotan sobre ella
        pt: { xs: "100px", sm: "106px", md: "104px" },
        pb: { xs: "28px", sm: "34px", md: "36px" },
        display: "flex",
        alignItems: "flex-start",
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


          footer, .footer, #footer { display: none !important; }
          body { margin: 0; padding: 0; background: var(--ap-black); }
          .contact { margin-top: 0 !important; }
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
          <Box
            component="nav"
            aria-label="Tipo de contacto"
            sx={{
              display: "inline-flex",
              gap: "4px",
              p: "4px",
              mb: { xs: 2.6, md: 3.4 },
              borderRadius: "5px",
              boxShadow: "inset 0 0 0 1px rgba(241,241,241,0.35)",
            }}
          >
            {TABS.map((t) => {
              const on = t.mode === (isCv ? "cv" : "obra");
              return (
                <Box
                  key={t.mode}
                  component={Link}
                  to={t.to}
                  aria-current={on ? "page" : undefined}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    height: 36,
                    px: { xs: 1.4, md: 1.8 },
                    borderRadius: "3px",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: { xs: "0.85rem", md: "0.9rem" },
                    fontWeight: 500,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    color: on ? "var(--ap-black)" : "rgba(255,255,255,0.8)",
                    background: on ? "#fff" : "transparent",
                    transition: "background-color 0.18s ease-out, color 0.18s ease-out",
                    WebkitTapHighlightColor: "transparent",
                    "&:hover": on ? {} : { color: "#fff", background: "rgba(255,255,255,0.08)" },
                    "&:focus-visible": { outline: "2px solid var(--ap-red)", outlineOffset: "2px" },
                  }}
                >
                  {t.label}
                </Box>
              );
            })}
          </Box>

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
            {copy.title[0]}
            <Box component="br" sx={{ display: { xs: "inline", md: "none" } }} />
            {" "}{copy.title[1]}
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
            {copy.intro}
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
            sx={{
              color: "#fff",
              width: "100%",
              // columnas 7–12 de la grilla (todo el ancho de la columna derecha)
              maxWidth: "none",
              boxSizing: "border-box",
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

            {(success || sendError) && (
              <Alert
                severity={sendError ? "error" : "success"}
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
                {sendError ? copy.fail : copy.ok}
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

            {isCv ? (
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-phone" sx={labelStyle}>Teléfono*</Typography>
              <TextField id="cf-phone" fullWidth variant="standard" placeholder="099 123 456" name="phone" type="tel" inputProps={{ autoComplete: "tel" }} defaultValue="" error={!!errors.phone} sx={textFieldStyle} />
              {!!errors.phone && <Typography sx={errorSx}>{errors.phone}</Typography>}
            </Box>
            ) : (
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-company" sx={labelStyle}>Empresa</Typography>
              <TextField id="cf-company" fullWidth variant="standard" placeholder="Nombre de la empresa (opcional)" name="company" defaultValue="" sx={textFieldStyle} />
            </Box>
            )}

            {/* En escritorio el form ocupa 5 columnas de la grilla: la etiqueta va
                en la 1ª y los botones en las 4 restantes, cada uno de 2 columnas */}
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography sx={labelStyle}>{copy.choiceLabel}</Typography>
              <Box
                role="group"
                aria-label={copy.choiceLabel.replace("*", "")}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "6px",
                  mt: { xs: 1.2, md: 0 },
                }}
              >
                {choiceList.map((s) => {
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
              <Typography component="label" htmlFor="cf-message" sx={labelStyle}>{copy.messageLabel}</Typography>
              <TextField
                id="cf-message"
                fullWidth
                variant="standard"
                placeholder={copy.messagePh}
                name="message"
                multiline
                minRows={isCv ? 3 : isMobile ? 2 : 1}
                defaultValue=""
                sx={{ ...textFieldStyle, "& textarea": { resize: "none" } }}
              />
            </Box>

            {newForm ? (
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography component="label" htmlFor="cf-files" sx={labelStyle}>{isCv ? "CV (opcional)" : "Planos o planilla"}</Typography>
              <Box sx={{ mt: { xs: 1.2, md: 0 } }}>
                {/* campo trampa para bots: invisible para personas */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
                <input
                  id="cf-files"
                  ref={fileInputRef}
                  type="file"
                  multiple={!isCv}
                  accept={isCv ? CV_ACCEPT : FILE_ACCEPT}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <Box
                  component="button"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
                  sx={{
                    ...pillSecondary,
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    cursor: "pointer",
                    textAlign: "left",
                    boxShadow: dragging ? "inset 0 0 0 1px #fff" : pillSecondary.boxShadow,
                    background: dragging ? "rgba(255,255,255,0.08)" : "transparent",
                  }}
                >
                  <span>{isCv ? (files.length ? "Cambiar archivo" : "Adjuntar CV") : files.length ? "Agregar otro archivo" : "Adjuntar archivos"}</span>
                  <Box component="span" sx={{ fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: "0.7rem", letterSpacing: "0.06em", textTransform: "uppercase", opacity: 0.6 }}>
                    {isCv ? "PDF · Word · Foto" : "PDF · DWG · Excel · Fotos"}
                  </Box>
                </Box>
                {files.length > 0 && (
                  <Box component="ul" sx={{ listStyle: "none", m: 0, mt: "8px", p: 0, display: "grid", gap: "4px" }}>
                    {files.map((f) => (
                      <Box component="li" key={f.name + f.size} sx={{ display: "flex", alignItems: "baseline", gap: 1, fontFamily: "'Inter', sans-serif", fontSize: "0.85rem", color: "rgba(255,255,255,0.85)" }}>
                        <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</Box>
                        <Box component="span" sx={{ opacity: 0.55, fontSize: "0.78rem" }}>{formatBytes(f.size)}</Box>
                        <Box
                          component="button"
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((x) => x !== f))}
                          aria-label={`Quitar ${f.name}`}
                          sx={{ background: "none", border: 0, color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.78rem", textDecoration: "underline", textUnderlineOffset: "3px", p: 0, "&:hover": { color: "#fff" } }}
                        >
                          Quitar
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
                {!!fileError && <Typography sx={errorSx}>{fileError}</Typography>}
              </Box>
            </Box>
            ) : isCv ? (
            /* sin endpoint configurado no se pueden subir archivos */
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography sx={labelStyle}>¿Tenés CV?</Typography>
              <Box sx={{ mt: { xs: 1.2, md: 0 } }}>
                <Button disableElevation fullWidth component="a" href={`mailto:${SITE.email}?subject=${encodeURIComponent("CV · Postulación web")}`} sx={pillSecondary}>
                  Enviar CV por mail
                </Button>
              </Box>
            </Box>
            ) : (
            /* EmailJS no envia archivos en este plan: los planos y
                planillas se piden por WhatsApp o mail, que ademas se
                miden como click_whatsapp / click_email. */
            <Box sx={{ ...fieldSx, ...rowOnGridSx }}>
              <Typography sx={labelStyle}>¿Tenés planos o planilla de hierros?</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", mt: { xs: 1.2, md: 0 } }}>
                <Button disableElevation component="a" href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer" sx={pillSecondary}>
                  Enviar por WhatsApp
                </Button>
                <Button disableElevation component="a" href={SITE.emailHref} sx={pillSecondary}>
                  Enviar por mail
                </Button>
              </Box>
            </Box>
            )}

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
              disabled={sending}
              aria-busy={sending}
              fullWidth
              variant="contained"
              disableElevation
              sx={{ ...pillPrimary, borderRadius: "4px", mt: { xs: 2.5, md: 2 }, height: 56, fontSize: "1rem", fontWeight: 460 }}
            >
              {sending ? "Enviando…" : copy.submit}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ContactComponent;
