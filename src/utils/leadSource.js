// De dónde vino cada visita: se guarda al entrar por primera vez en la sesión
// (antes de navegar dentro del sitio) y viaja con la consulta del formulario.
const KEY = "ap_origen";

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|search\.brave)\./;
const SOCIAL = {
  facebook: "Facebook",
  "fb.": "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  "lnkd.in": "LinkedIn",
  "t.co": "X / Twitter",
  twitter: "X / Twitter",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  "wa.me": "WhatsApp",
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function describe({ ref, utm_source, utm_medium, utm_campaign, gclid, fbclid }) {
  if (gclid) return "Google Ads";
  if (utm_source) {
    const medio = utm_medium ? ` (${utm_medium})` : "";
    const camp = utm_campaign ? ` · ${utm_campaign}` : "";
    return `${cap(utm_source)}${medio}${camp}`;
  }
  if (fbclid) return "Facebook / Instagram";
  if (!ref) return "Directo";
  let host = "";
  try {
    host = new URL(ref).hostname.replace(/^www\./, "");
  } catch {
    return "Directo";
  }
  if (SEARCH.test(host)) return `${cap(host.split(".")[0])} (búsqueda)`;
  const red = Object.keys(SOCIAL).find((k) => host.includes(k));
  if (red) return SOCIAL[red];
  return host;
}

export function captureLeadSource() {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(KEY)) return;
    const q = new URLSearchParams(window.location.search);
    let ref = document.referrer || "";
    // un referrer del propio sitio no es un origen
    try {
      if (ref && new URL(ref).hostname === window.location.hostname) ref = "";
    } catch {
      ref = "";
    }
    const data = {
      ref,
      utm_source: q.get("utm_source") || "",
      utm_medium: q.get("utm_medium") || "",
      utm_campaign: q.get("utm_campaign") || "",
      gclid: q.get("gclid") || "",
      fbclid: q.get("fbclid") || "",
      landing: window.location.pathname,
    };
    data.canal = describe(data);
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* sin storage: se manda sin origen */
  }
}

export function getLeadSource() {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (d) return { canal: d.canal, landing: d.landing };
  } catch {
    /* nada */
  }
  return { canal: "Desconocido", landing: "" };
}
