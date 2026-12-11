import { PRODUCT_SLUGS } from './siteSeo.js';

// Shared by Apache, Vercel and client navigation.
export const legacyRedirects = {
  '/productos-y-servicios': '/productos',
  ...Object.fromEntries(PRODUCT_SLUGS.map((slug) => [`/${slug}`, `/productos/${slug}`])),
  '/productos/malla-electrosoldada': '/productos/mallas-electrosoldadas',
  '/productos/malla-plegada': '/productos/mallas-plegadas',
  '/productos/hierro-cortado-doblado': '/productos/hierro-cortado-y-doblado',
  '/productos/varillas-hierro-liso': '/productos/barras-lisas',
  '/productos/varillas-hierro-conformado': '/productos/barras-conformadas',
  '/productos/barras-lisas-y-conformadas': '/productos/barras-conformadas',
};
