// Analitica: GTM (GTM-KD7JSL9V) es la unica via de carga. El contenedor ya
// incluye la Google Tag de GA4 (G-CPCFV23NH9) y el evento click_whatsapp, por
// eso no se carga gtag.js aparte (duplicaba los page_view).
const GTM_ID = 'GTM-KD7JSL9V';

window.dataLayer = window.dataLayer || [];
// Las llamadas a gtag() quedan en el dataLayer y las procesa la Google Tag
// que carga GTM, aunque se hagan antes de que GTM termine de cargar.
window.gtag =
  window.gtag ||
  function gtag() {
    window.dataLayer.push(arguments);
  };

let loaded = false;

const loadGtm = () => {
  if (loaded) return;
  loaded = true;
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
};

// Carga diferida para no competir con el video del hero, pero sin perder
// visitas: se carga con la primera interaccion o a los 2s del evento load.
export const initAnalytics = () => {
  const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
  const onFirstInteraction = () => {
    events.forEach((e) => window.removeEventListener(e, onFirstInteraction, true));
    loadGtm();
  };
  events.forEach((e) =>
    window.addEventListener(e, onFirstInteraction, { passive: true, capture: true })
  );

  const afterLoad = () => setTimeout(loadGtm, 2000);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });

  trackContactClicks();
  trackAiReferral();
};

// Visitas que llegan desde asistentes de IA (ChatGPT, Perplexity, Gemini...).
// Se detectan por el referrer o por el utm_source que agrega ChatGPT, y se
// mandan como evento ai_referral para medir la IA separada de Google.
const AI_SOURCES = [
  ['chatgpt.com', 'chatgpt'],
  ['chat.openai.com', 'chatgpt'],
  ['openai.com', 'chatgpt'],
  ['perplexity.ai', 'perplexity'],
  ['gemini.google.com', 'gemini'],
  ['bard.google.com', 'gemini'],
  ['copilot.microsoft.com', 'copilot'],
  ['claude.ai', 'claude'],
  ['deepseek.com', 'deepseek'],
  ['meta.ai', 'meta_ai'],
  ['grok.com', 'grok'],
  ['you.com', 'you'],
];

const detectAiSource = (value) => {
  const v = (value || '').toLowerCase();
  const hit = AI_SOURCES.find(([domain]) => v === domain || v.endsWith(`.${domain}`));
  return hit ? hit[1] : null;
};

const trackAiReferral = () => {
  let referrerHost = '';
  try {
    referrerHost = document.referrer ? new URL(document.referrer).hostname : '';
  } catch {
    referrerHost = '';
  }
  const utmSource = new URLSearchParams(window.location.search).get('utm_source');
  const source = detectAiSource(referrerHost) || detectAiSource(utmSource);
  if (!source) return;
  trackEvent('ai_referral', {
    ai_source: source,
    landing_page: window.location.pathname,
  });
};

export const trackEvent = (name, params = {}) => {
  window.gtag('event', name, params);
};

// Clics en telefono y email desde cualquier parte del sitio. WhatsApp lo
// mide el tag click_whatsapp de GTM, asi que no se duplica aca.
const trackContactClicks = () => {
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('a[href^="tel:"], a[href^="mailto:"]');
      if (!link) return;
      const href = link.getAttribute('href');
      trackEvent(href.startsWith('tel:') ? 'click_phone' : 'click_email', {
        link_url: href,
        page_path: window.location.pathname,
      });
    },
    true
  );
};
