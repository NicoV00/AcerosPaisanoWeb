import PropTypes from 'prop-types';
import { structuredDataFor } from '../seo/structuredData.js';
import { Helmet } from 'react-helmet';
import { SITE, absoluteUrl, getPageSeo } from '../seo/siteSeo.js';

// Head de cada pagina. El HTML pre-generado en el build trae estas mismas
// etiquetas marcadas con data-react-helmet, asi Helmet las reemplaza al
// navegar en vez de duplicarlas.
const Seo = ({ path, noindex = false }) => {
  const seo = getPageSeo(path);
  const structuredData = structuredDataFor(path);
  const url = absoluteUrl(path);
  const image = `${SITE.url}${encodeURI(seo.image || SITE.defaultImage)}`;

  return (
    <Helmet>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <meta name="robots" content={noindex || seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:locale" content={SITE.locale} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={image} />
      {structuredData && <script type="application/ld+json">{JSON.stringify(structuredData).replace(/</g, '\u003c')}</script>}
    </Helmet>
  );
};

Seo.propTypes = { path: PropTypes.string.isRequired, noindex: PropTypes.bool };

export default Seo;
