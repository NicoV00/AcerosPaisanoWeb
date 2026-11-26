// Post-build: genera un HTML por ruta con su <head> propio (titulo, descripcion,
// canonical, Open Graph, JSON-LD) y el contenido real de la pagina en texto,
// para que Google y los bots de IA (ChatGPT, Claude, Perplexity) que no
// ejecutan JavaScript entiendan el sitio. React reemplaza ese contenido al
// montar, asi que para el visitante el sitio se ve igual que antes.
//
// Salida en dist/:
//   index.html             -> home
//   _static/<ruta>.html    -> resto de las paginas (.htaccess las sirve)
//   404.html               -> app sin contenido, noindex (rutas inexistentes)
//   sitemap.xml, llms.txt
import fs from 'node:fs';
import path from 'node:path';
import { SITE, pagesSeo, absoluteUrl, PRODUCT_SLUGS, productPath } from '../src/seo/siteSeo.js';
import { productsData } from '../src/data/productDetails.js';
import { aboutContent } from '../src/data/aboutContent.js';

const DIST = path.resolve('dist');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const today = new Date().toISOString().slice(0, 10);

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = (src) => `${SITE.url}${encodeURI(src)}`;
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const ORG_ID = `${SITE.url}/#organization`;

const organization = {
  '@type': 'LocalBusiness',
  '@id': ORG_ID,
  name: SITE.name,
  url: `${SITE.url}/`,
  logo: img(SITE.logo),
  image: img(SITE.defaultImage),
  description:
    'Empresa uruguaya que provee y elabora acero para la construcción: mallas electrosoldadas, mallas plegadas y galvanizadas, hierro cortado y doblado, armaduras de pilotes, barras conformadas y lisas, pasadores y trelizas.',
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
    itemListElement: PRODUCT_SLUGS.map((slug) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: productsData[slug].title,
        description: pagesSeo[productPath(slug)].description,
        url: absoluteUrl(productPath(slug)),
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

// ---------- Contenido visible (texto real de cada pagina) ----------

const nav = `<nav aria-label="Principal"><ul>
<li><a href="/">Inicio</a></li>
<li><a href="/productos">Productos</a></li>
<li><a href="/sobre-nosotros">Sobre nosotros</a></li>
<li><a href="/contacto">Contacto</a></li>
</ul></nav>`;

const contactBlock = `<section>
<h2>Contacto y cotizaciones</h2>
<ul>
<li>WhatsApp: <a href="${esc(SITE.whatsappHref)}">${SITE.whatsapp}</a></li>
<li>Teléfono: <a href="${SITE.phoneHref}">2365 0000</a></li>
<li>Email: <a href="mailto:${SITE.email}">${SITE.email}</a></li>
<li>Dirección: ${SITE.address.full}</li>
<li>Horario: ${SITE.hours}</li>
</ul>
</section>`;

const productLinks = `<ul>${PRODUCT_SLUGS.map(
  (slug) =>
    `<li><a href="${productPath(slug)}">${esc(productsData[slug].title)}</a>: ${esc(productsData[slug].subtitle)}</li>`
).join('\n')}</ul>`;

const footer = `<footer>
<h2>Productos</h2>
${productLinks}
<p>${SITE.name} · ${SITE.address.full} · <a href="${SITE.phoneHref}">2365 0000</a> · <a href="mailto:${SITE.email}">${SITE.email}</a></p>
</footer>`;

const homeHighlights = [
  ['Calidad certificada', 'Barras y mallas certificadas bajo normas UNIT, asegurando la máxima seguridad estructural y resistencia en cada proyecto.'],
  ['Velocidad y eficiencia', 'Entrega inmediata y procesos automatizados que optimizan los tiempos de obra y la rentabilidad de su inversión.'],
  ['Flexibilidad y servicio', 'Soluciones a medida que se adaptan a las demandas técnicas y arquitectónicas más exigentes de la industria nacional.'],
  ['Innovación tecnológica', 'Incorporamos maquinaria de última generación para garantizar cortes precisos y una optimización total del acero.'],
  ['Soporte especializado', 'Décadas de trayectoria brindando asesoramiento experto para maximizar los resultados técnicos en sus construcciones.'],
];

const productCards = PRODUCT_SLUGS.map((slug) => {
  const p = productsData[slug];
  return `<article>
<h3><a href="${productPath(slug)}">${esc(p.title)}</a></h3>
<p>${esc(p.description)}</p>
</article>`;
}).join('\n');

const bodies = {
  '/': () => `<h1>Aceros Paisano: mallas electrosoldadas, hierro cortado y doblado y barras de acero para la construcción en Uruguay</h1>
<p>Desde 2010, en ${SITE.address.full}, proveemos y elaboramos soluciones de acero para constructoras, ingenieros, arquitectos e industrias de todo el país, con entregas en todo Uruguay.</p>
<section>
<h2>Nuestros productos</h2>
${productCards}
</section>
<section>
<h2>Por qué elegir Aceros Paisano</h2>
<ul>${homeHighlights.map(([t, d]) => `<li><strong>${t}.</strong> ${d}</li>`).join('\n')}</ul>
</section>
${contactBlock}`,

  '/sobre-nosotros': () => `<h1>Sobre Aceros Paisano</h1>
${aboutContent
  .map((c) => `<section>\n<h2>${esc(c.title)}</h2>\n${c.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('\n')}\n</section>`)
  .join('\n')}
${contactBlock}`,

  '/productos': () => `<h1>Catálogo de productos de acero para la construcción</h1>
<p>Soluciones industriales en acero para construcción, con stock permanente en medidas estándar, fabricación a medida y entregas en todo Uruguay.</p>
${productCards}
${contactBlock}`,

  '/contacto': () => `<h1>Contacto: ¿Qué necesita tu próxima obra?</h1>
<p>Pedí tu cotización de mallas electrosoldadas, hierro cortado y doblado, armaduras de pilotes, barras y más. La planilla de hierros o los planos de tu obra los podés mandar por WhatsApp o por email.</p>
${contactBlock}`,

  '/privacidad': () => `<h1>${esc(pagesSeo['/privacidad'].title)}</h1>
<p>${esc(pagesSeo['/privacidad'].description)}</p>
${contactBlock}`,

  '/terminos': () => `<h1>${esc(pagesSeo['/terminos'].title)}</h1>
<p>${esc(pagesSeo['/terminos'].description)}</p>
${contactBlock}`,
};

PRODUCT_SLUGS.forEach((slug) => {
  bodies[productPath(slug)] = () => {
    const p = productsData[slug];
    const list = (title, items) =>
      items?.length ? `<section>\n<h2>${title}</h2>\n<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('\n')}</ul>\n</section>` : '';
    const specs = Object.entries(p.technicalInfo || {});
    return `<nav aria-label="Breadcrumb"><a href="/">Inicio</a> / <a href="/productos">Productos</a> / ${esc(p.title)}</nav>
<h1>${esc(p.title)}</h1>
<p><strong>${esc(p.subtitle)}</strong></p>
<p>${esc(p.description)}</p>
${p.images?.[0] ? `<img src="${encodeURI(p.images[0].src)}" alt="${esc(p.images[0].alt)}">` : ''}
${list('Especificaciones', p.specifications)}
${specs.length ? `<section>\n<h2>Información técnica</h2>\n<table><tbody>${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>\n</section>` : ''}
${list('Ventajas', p.features)}
<p>${esc(p.availability || '')}</p>
${p.cta ? `<section>\n<h2>${esc(p.cta.title)}</h2>\n<p>${esc(p.cta.description)} <a href="/contacto">${esc(p.cta.button)}</a></p>\n</section>` : ''}
${contactBlock}`;
  };
});

// ---------- JSON-LD por pagina ----------

const schemaFor = (route) => {
  const graph = [organization];
  if (route === '/') {
    graph.push({ '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: `${SITE.url}/`, name: SITE.name, inLanguage: 'es-UY', publisher: { '@id': ORG_ID } });
  } else if (route.startsWith('/productos/')) {
    const p = productsData[pagesSeo[route].productSlug];
    graph.push(breadcrumb([['Inicio', '/'], ['Productos', '/productos'], [p.title, route]]));
  } else {
    const names = { '/productos': 'Productos', '/sobre-nosotros': 'Sobre nosotros', '/contacto': 'Contacto', '/privacidad': 'Privacidad', '/terminos': 'Términos' };
    graph.push(breadcrumb([['Inicio', '/'], [names[route], route]]));
  }
  return jsonLd({ '@context': 'https://schema.org', '@graph': graph });
};

// ---------- Armado de cada HTML ----------

const headFor = (route, { noindex = false } = {}) => {
  const seo = pagesSeo[route];
  const url = absoluteUrl(route);
  const image = img(seo.image || SITE.defaultImage);
  const h = 'data-react-helmet="true"';
  return `<!-- SEO -->
  <meta name="description" ${h} content="${esc(seo.description)}" />
  <meta name="robots" ${h} content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
  <link rel="canonical" ${h} href="${url}" />
  <meta property="og:type" ${h} content="website" />
  <meta property="og:site_name" ${h} content="${SITE.name}" />
  <meta property="og:locale" ${h} content="${SITE.locale}" />
  <meta property="og:url" ${h} content="${url}" />
  <meta property="og:title" ${h} content="${esc(seo.title)}" />
  <meta property="og:description" ${h} content="${esc(seo.description)}" />
  <meta property="og:image" ${h} content="${image}" />
  <meta property="og:image:width" ${h} content="1200" />
  <meta property="og:image:height" ${h} content="630" />
  <meta name="twitter:card" ${h} content="summary_large_image" />
  <meta name="twitter:title" ${h} content="${esc(seo.title)}" />
  <meta name="twitter:description" ${h} content="${esc(seo.description)}" />
  <meta name="twitter:image" ${h} content="${image}" />
  ${schemaFor(route)}`;
};

const SEO_BLOCK = /<!-- SEO:START[\s\S]*?<!-- SEO:END -->/;
const VIDEO_PRELOAD = /\s*<link rel="preload" as="video"[^>]*>/g;
const TITLE = /<title>[\s\S]*?<\/title>/;

if (!SEO_BLOCK.test(template)) {
  throw new Error('dist/index.html no tiene los marcadores SEO:START / SEO:END');
}

const render = (route) => {
  let html = template
    .replace(SEO_BLOCK, headFor(route))
    .replace(TITLE, `<title>${esc(pagesSeo[route].title)}</title>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root"><div id="seo-content">\n${nav}\n<main>\n${bodies[route]()}\n</main>\n${footer}\n</div></div>`
    );
  if (route !== '/') html = html.replace(VIDEO_PRELOAD, '');
  return html;
};

const routes = Object.keys(pagesSeo);
fs.mkdirSync(path.join(DIST, '_static', 'productos'), { recursive: true });

routes.forEach((route) => {
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, '_static', `${route.slice(1)}.html`);
  fs.writeFileSync(file, render(route));
});

// 404: la app tal cual (React muestra la pagina de "no encontrada"), sin indexar
fs.writeFileSync(
  path.join(DIST, '404.html'),
  template
    .replace(SEO_BLOCK, '<meta name="robots" data-react-helmet="true" content="noindex, follow" />')
    .replace(TITLE, '<title>Página no encontrada | Aceros Paisano</title>')
    .replace(VIDEO_PRELOAD, '')
);

// ---------- .htaccess: rutas que se sirven con su HTML pre-generado ----------

const htaccessPath = path.join(DIST, '.htaccess');
const htaccess = fs.readFileSync(htaccessPath, 'utf8');
if (!htaccess.includes('__SEO_ROUTES__') || !htaccess.includes('__PRODUCT_SLUGS__')) {
  throw new Error('dist/.htaccess no tiene los marcadores __SEO_ROUTES__ / __PRODUCT_SLUGS__');
}
fs.writeFileSync(
  htaccessPath,
  htaccess
    .replace('__SEO_ROUTES__', routes.filter((r) => r !== '/').map((r) => r.slice(1)).join('|'))
    .replace('__PRODUCT_SLUGS__', PRODUCT_SLUGS.join('|'))
);

// ---------- sitemap.xml ----------

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${routes
  .map((route) => {
    const slug = pagesSeo[route].productSlug;
    const images = slug
      ? productsData[slug].images.slice(0, 4).map((i) => `\n    <image:image><image:loc>${esc(img(i.src))}</image:loc></image:image>`).join('')
      : '';
    return `  <url>\n    <loc>${absoluteUrl(route)}</loc>\n    <lastmod>${today}</lastmod>${images}\n  </url>`;
  })
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

// ---------- llms.txt (resumen del sitio para asistentes de IA) ----------

const llms = `# ${SITE.name}

> Empresa uruguaya fundada en 2010, con planta en ${SITE.address.full}. Provee y elabora acero para la construcción: mallas electrosoldadas, mallas plegadas y galvanizadas, hierro cortado y doblado, armaduras de pilotes, barras conformadas (ADN 500) y lisas (AL-220), pasadores y trelizas. Trabaja con constructoras, ingenieros, arquitectos e industrias y entrega en todo Uruguay.

## Productos

${PRODUCT_SLUGS.map((slug) => {
  const p = productsData[slug];
  const specs = Object.entries(p.technicalInfo || {}).map(([k, v]) => `${k}: ${v}`).join('; ');
  return `- [${p.title}](${absoluteUrl(productPath(slug))}): ${p.description}${specs ? ` (${specs})` : ''}`;
}).join('\n')}

## Empresa

- [Sobre nosotros](${absoluteUrl('/sobre-nosotros')}): ${aboutContent[0].paragraphs[0]}
- [Catálogo completo](${absoluteUrl('/productos')})

## Contacto y cotizaciones

- WhatsApp: ${SITE.whatsapp}
- Teléfono: 2365 0000
- Email: ${SITE.email}
- Dirección: ${SITE.address.full}
- Horario: ${SITE.hours}
- [Formulario de contacto](${absoluteUrl('/contacto')}): consultas y cotizaciones. La planilla de hierros o los planos de la obra se envían por WhatsApp o por email.

## Preguntas frecuentes

- ¿Hacen envíos? Sí, Aceros Paisano entrega en todo Uruguay, con entregas programadas según el cronograma de obra.
- ¿Bajo qué normas trabajan? Las mallas electrosoldadas se fabrican bajo la norma UNIT 845:1995 y las barras de acero bajo la norma UNIT 34:1995.
- ¿Tienen stock? Hay stock permanente de mallas electrosoldadas en medidas estándar (paños de 600x240 cm y rollos) y de barras conformadas y lisas en largos de 12 m.
- ¿Fabrican a medida? Sí: hierro cortado y doblado según planilla, mallas especiales y plegadas, armaduras de pilotes según plano y pasadores cortados a medida.
- ¿Cómo pido una cotización? Por WhatsApp (${SITE.whatsapp}), por email a ${SITE.email} o desde el formulario de ${absoluteUrl('/contacto')}, indicando productos, medidas y cantidades.
`;
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

console.log(`SEO: ${routes.length} paginas, 404.html, sitemap.xml y llms.txt generados en dist/`);
