// Fuente unica de SEO: la usan el componente <Seo> (en el navegador) y
// scripts/prerender-seo.mjs (en el build) para generar el HTML de cada ruta.
// Es JS plano, sin JSX ni imports de React, para que Node lo pueda leer.
import { productsData } from '../data/productDetails.js';
import { catalogueProducts } from '../data/catalogueProducts.js';

export const SITE = {
  name: 'Aceros Paisano',
  url: 'https://acerospaisano.com.uy',
  locale: 'es_UY',
  foundingDate: '2010',
  email: 'ventas@acerospaisano.com.uy',
  phone: '+598 2365 0000',
  phoneHref: 'tel:+59823650000',
  whatsapp: '+598 99 914 939',
  // api.whatsapp.com (y no wa.me) para que el trigger de GTM "click_whatsapp",
  // que busca "whatsapp" en la URL del link, registre el clic.
  whatsappHref:
    'https://api.whatsapp.com/send?phone=59899914939&text=Hola%2C%20les%20escribo%20desde%20la%20web%20de%20Aceros%20Paisano.',
  // Igual que WhatsApp: el mail sale con asunto y texto ya escritos, así ventas
  // reconoce los que vienen de la web y los puede anotar en la planilla.
  emailHref:
    'mailto:ventas@acerospaisano.com.uy?subject=Consulta%20desde%20la%20web&body=Hola%2C%20les%20escribo%20desde%20la%20web%20de%20Aceros%20Paisano.%0A%0A',
  address: {
    street: 'Ruta 5 Km 25.500',
    locality: 'Las Piedras',
    region: 'Canelones',
    country: 'UY',
    full: 'Ruta 5 Km 25.500, Las Piedras, Canelones, Uruguay',
  },
  hours: 'Lunes a viernes de 8:00 a 17:00 hs',
  logo: '/images/paisanologo.png',
  defaultImage: '/images/og/home.jpg',
};

export const absoluteUrl = (path = '/') =>
  `${SITE.url}${path === '/' ? '/' : path.replace(/\/$/, '')}`;

// Titulos y descripciones pensados para busquedas reales en Uruguay
// ("malla electrosoldada", "hierro cortado y doblado", "barras ADN 500"...).
const productSeo = {
  'mallas-electrosoldadas': {
    title: 'Mallas Electrosoldadas en Uruguay | Aceros Paisano',
    description:
      'Mallas electrosoldadas para hormigón bajo norma UNIT 845:1995. Paños de 600x240 cm y rollos, diámetros de 3 a 12 mm, stock permanente y entrega en todo Uruguay.',
  },
  'mallas-plegadas': {
    title: 'Mallas Plegadas a Medida | Aceros Paisano Uruguay',
    description:
      'Mallas plegadas con plegadora automatizada: armaduras prefabricadas a medida de tu obra que reducen hasta 60% la mano de obra. Entregas programadas en todo Uruguay.',
  },
  'mallas-galvanizadas': {
    title: 'Mallas Galvanizadas Triple Capa | Aceros Paisano',
    description:
      'Mallas galvanizadas con alambre de triple capa de galvanizado, calibres de 1,8 a 4,0 mm, para exteriores y ambientes húmedos. Stock permanente y envíos a todo Uruguay.',
  },
  'hierro-cortado-y-doblado': {
    title: 'Hierro Cortado y Doblado en Uruguay | Aceros Paisano',
    description:
      'Hierro cortado y doblado según planilla: barras de 6 a 32 mm listas para armar, identificadas por colores y con cero desperdicio. Entregas programadas en todo Uruguay.',
  },
  'barras-conformadas': {
    title: 'Barras Conformadas ADN 500 en Uruguay | Aceros Paisano',
    description:
      'Barras de acero conformado ADN 500 S bajo norma UNIT 34:1995, de 6 a 32 mm en largos de 12 m. Hierro para hormigón armado con stock permanente en Uruguay.',
  },
  'barras-lisas': {
    title: 'Barras Lisas AL-220 en Uruguay | Aceros Paisano',
    description:
      'Barras de acero liso AL-220 bajo norma UNIT 34:1995, de 6 a 25 mm en largos de 12 m. Stock permanente y corte a medida con entrega en todo Uruguay.',
  },
  'armaduras-de-pilotes': {
    title: 'Armaduras de Pilotes a Medida | Aceros Paisano Uruguay',
    description:
      'Armaduras de pilotes prefabricadas en acero ADN 500 según plano: zuncho helicoidal de paso uniforme y rigidizadores para izaje. Entrega según cronograma de obra.',
  },
  pasadores: {
    title: 'Pasadores para Pavimentos de Hormigón | Aceros Paisano',
    description:
      'Pasadores de acero liso AL-220 (UNIT 34:95) cortados a medida para juntas de pavimentos: Ø20, Ø25 y Ø32 mm en 40 y 50 cm, con corte limpio sin rebabas.',
  },
  trelizas: {
    title: 'Trelizas Electrosoldadas para Premoldeados | Aceros Paisano',
    description:
      'Trelizas de sección triangular en acero nervurado de 600 MPa para prelosas, viguetas y premoldeados. Grandes luces, montaje rápido y entregas en todo Uruguay.',
  },
};

export const PRODUCT_SLUGS = Object.keys(productsData);

export const productPath = (slug) => `/productos/${slug}`;

export const pagesSeo = {
  '/': {
    title: 'Aceros Paisano | Mallas, Hierro Cortado y Doblado en Uruguay',
    description:
      'Desde 2010 en Las Piedras, Canelones: mallas electrosoldadas, hierro cortado y doblado, armaduras de pilotes y barras certificadas UNIT, con entrega en todo Uruguay.',
    image: '/images/og/home.jpg',
  },
  '/sobre-nosotros': {
    title: 'Sobre Nosotros | Aceros Paisano, acero para construcción desde 2010',
    description:
      'Aceros Paisano nació en 2010 para aportar soluciones de acero que generen valor en la construcción uruguaya: productos elaborados que reducen tareas y tiempos en obra.',
    image: '/images/og/home.jpg',
  },
  '/productos': {
    title: 'Productos de Acero para Construcción | Catálogo Aceros Paisano',
    description:
      'Catálogo de mallas electrosoldadas, plegadas y galvanizadas, hierro cortado y doblado, barras conformadas y lisas, armaduras de pilotes, pasadores y trelizas en Uruguay.',
    image: '/images/og/mallas-electrosoldadas.jpg',
  },
  '/privacidad': {
    title: 'Política de Privacidad | Aceros Paisano',
    description:
      'Cómo Aceros Paisano recopila, usa y protege sus datos personales según la Ley N° 18.331 de Protección de Datos Personales de Uruguay.',
    image: '/images/og/home.jpg',
  },
  '/terminos': {
    title: 'Términos y Condiciones | Aceros Paisano',
    description:
      'Condiciones de uso del sitio web de Aceros Paisano: información de productos, cotizaciones, propiedad intelectual y ley aplicable.',
    image: '/images/og/home.jpg',
  },
  '/contacto': {
    title: 'Contacto y Cotizaciones | Aceros Paisano',
    description:
      'Pedí tu cotización de mallas, hierro cortado y doblado o barras de acero. WhatsApp +598 99 914 939, teléfono 2365 0000. Ruta 5 Km 25.500, Las Piedras, Canelones.',
    image: '/images/og/home.jpg',
  },
  '/trabaja-con-nosotros': {
    title: 'Trabajá con nosotros | Aceros Paisano',
    description:
      'Dejanos tu CV para sumarte al equipo de Aceros Paisano: perfil industrial y de planta, logística, ventas y administración. Las Piedras, Canelones.',
    image: '/images/og/home.jpg',
  },
};

PRODUCT_SLUGS.forEach((slug) => {
  pagesSeo[productPath(slug)] = {
    ...productSeo[slug],
    image: `/images/og/${slug}.jpg`,
    productSlug: slug,
    noindex: !catalogueProducts.some((product) => product.slug === slug),
  };
});

export const getPageSeo = (path) => pagesSeo[path] || pagesSeo['/'];
