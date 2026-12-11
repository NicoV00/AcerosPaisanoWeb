import { SITE, pagesSeo, absoluteUrl, productPath } from './siteSeo.js';
import { productsData } from '../data/productDetails.js';
import { catalogueProducts } from '../data/catalogueProducts.js';
const img = (src) => `${SITE.url}${encodeURI(src)}`;

const ORG_ID = `${SITE.url}/#organization`;

const organization = {
  '@type': 'LocalBusiness',
  '@id': ORG_ID,
  name: SITE.name,
  url: `${SITE.url}/`,
  logo: img(SITE.logo),
  image: img(SITE.defaultImage),
  description:
    'Empresa uruguaya que provee y elabora acero para la construcción: mallas electrosoldadas, mallas plegadas, hierro cortado y doblado, armaduras de pilotes, barras conformadas y lisas, pasadores y trelizas.',
  foundingDate: SITE.foundingDate,
  email: SITE.email,
  telephone: SITE.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.locality,
    addressRegion: SITE.address.region,
    addressCountry: SITE.address.country,
  },
  areaServed: { '@type': 'Country', name: 'Uruguay' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '17:00',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: SITE.phone,
      email: SITE.email,
      areaServed: 'UY',
      availableLanguage: 'es',
    },
  ],
  knowsAbout: [
    'Malla electrosoldada',
    'Hierro cortado y doblado',
    'Armaduras de pilotes',
    'Barras de acero conformado ADN 500',
    'Barras de acero liso AL-220',
    'Norma UNIT 845:1995',
    'Norma UNIT 34:1995',
    'Hormigón armado',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Productos de acero para la construcción',
    itemListElement: catalogueProducts.map((product) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: product.title,
        description: product.description,
        url: absoluteUrl(product.isClickable ? productPath(product.slug) : '/productos'),
      },
    })),
  },
};

const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absoluteUrl(p),
  })),
});

export const structuredDataFor = (route) => {
  if (!pagesSeo[route]) return null;
  const graph = [organization];
  if (route === '/') {
    graph.push({ '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: `${SITE.url}/`, name: SITE.name, inLanguage: 'es-UY', publisher: { '@id': ORG_ID } });
  } else if (route.startsWith('/productos/')) {
    const p = productsData[pagesSeo[route].productSlug];
    graph.push(breadcrumb([['Inicio', '/'], ['Productos', '/productos'], [p.title, route]]));
  } else {
    const names = { '/productos': 'Productos', '/sobre-nosotros': 'Sobre nosotros', '/contacto': 'Contacto', '/trabaja-con-nosotros': 'Trabajá con nosotros', '/privacidad': 'Privacidad', '/terminos': 'Términos' };
    graph.push(breadcrumb([['Inicio', '/'], [names[route], route]]));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};

