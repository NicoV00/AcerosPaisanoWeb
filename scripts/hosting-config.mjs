import { pagesSeo } from '../src/seo/siteSeo.js';
import { legacyRedirects } from '../src/seo/redirects.js';

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const hostingConfig = ({ staticUpload = false } = {}) => ({
  $schema: 'https://openapi.vercel.sh/vercel.json',
  buildCommand: staticUpload ? null : 'npm run build',
  framework: null,
  outputDirectory: staticUpload ? '.' : 'dist',
  routes: [
    // Preview URLs remain viewable but must not compete with the real domain.
    { src: '/(.*)', has: [{ type: 'host', value: '.*\\.vercel\\.app' }], headers: { 'X-Robots-Tag': 'noindex, follow' }, continue: true },
    { src: '/(.*)', headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' }, continue: true },
    { src: '/assets/(.*)', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true },
    { src: '/(?:images|videos|fonts)/(.*)', headers: { 'Cache-Control': 'public, max-age=86400, must-revalidate' }, continue: true },
    { src: '/(14(?:-mobile(?:-hd)?)?\\.mp4)', headers: { 'Cache-Control': 'public, max-age=86400, must-revalidate' }, continue: true },
    ...Object.entries(legacyRedirects).map(([from, to]) => ({ src: `^${escape(from)}/?$`, status: 301, headers: { Location: to } })),
    { src: '^/(.+)/$', status: 301, headers: { Location: '/$1' } },
    ...Object.keys(pagesSeo).filter((route) => route !== '/').map((route) => ({ src: `^${escape(route)}$`, dest: `/_static${route}.html` })),
    { handle: 'filesystem' },
    { src: '/.*', dest: '/404.html', status: 404 },
  ],
});
