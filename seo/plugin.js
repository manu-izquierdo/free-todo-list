// Páginas por idioma para buscadores. En el build, a partir de dist/index.html genera:
//   dist/<lang>/index.html  la app con el <head> y la sección indexable en ese idioma
//   dist/index.html         una página mínima que redirige al idioma del navegador (o a /en/)
//   dist/sitemap.xml        las 5 URL con sus alternativas hreflang
//   dist/robots.txt         con la ruta del sitemap
// En desarrollo sirve /es/, /en/, … con el mismo HTML, y / en español.
// Las URL absolutas (canonical, og, hreflang, sitemap, JSON-LD) salen de SITE_URL (.env).
import fs from 'node:fs'
import path from 'node:path'
import { PAGES, LANG_CODES, FALLBACK_LANG } from './pages.js'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const LANG_PATH = new RegExp(`^/(${LANG_CODES.join('|')})(/|/index\\.html)?$`)
const LANG_PREFIX = new RegExp(`^/(${LANG_CODES.join('|')})/(?=(icons|img|fonts)/)`)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const pageTitle = (lang) => JSON.parse(fs.readFileSync(path.join(ROOT, `src/i18n/${lang}.json`), 'utf8')).pageTitle
// JSON dentro de <script>: que ningún texto pueda cerrar la etiqueta
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c')

function alternates(site) {
  return [
    ...LANG_CODES.map((l) => `<link rel="alternate" hreflang="${PAGES[l].htmlLang}" href="${site}${l}/">`),
    `<link rel="alternate" hreflang="x-default" href="${site}${FALLBACK_LANG}/">`,
  ].join('\n    ')
}

function head(lang, site) {
  const p = PAGES[lang]
  const url = `${site}${lang}/`
  const image = `${site}img/og.jpg`
  const title = pageTitle(lang)
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'ToDo.',
        url,
        description: p.description,
        inLanguage: p.htmlLang,
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        image,
        author: { '@type': 'Person', name: 'Manu Izquierdo', url: 'https://github.com/manu-izquierdo' },
      },
      {
        '@type': 'FAQPage',
        inLanguage: p.htmlLang,
        mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  }
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(p.description)}">
    <link rel="canonical" href="${url}">
    ${alternates(site)}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="ToDo.">
    <meta property="og:title" content="${esc(p.ogTitle)}">
    <meta property="og:description" content="${esc(p.ogDescription)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(p.ogImageAlt)}">
    <meta property="og:locale" content="${p.ogLocale}">
    ${LANG_CODES.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${PAGES[l].ogLocale}">`).join('\n    ')}
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${jsonLd(graph)}</script>`
}

// Sección bajo la app: H1, ventajas y preguntas frecuentes (plegables), más enlaces a los
// otros idiomas para que los buscadores los encuentren también sin JavaScript.
function body(lang) {
  const p = PAGES[lang]
  return `<section class="seo container" aria-labelledby="seo-title">
      <h1 id="seo-title" class="seo-title">${esc(p.h1)}</h1>
      <p class="seo-intro">${esc(p.intro)}</p>
      <h2 class="seo-h2">${esc(p.perksTitle)}</h2>
      <ul class="seo-perks">
        ${p.perks.map(([t, d]) => `<li><strong>${esc(t)}</strong> ${esc(d)}</li>`).join('\n        ')}
      </ul>
      <h2 class="seo-h2">${esc(p.faqTitle)}</h2>
      <div class="seo-faq">
        ${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ')}
      </div>
      <p class="seo-langs">${esc(p.langsLabel)} ${LANG_CODES.filter((l) => l !== lang)
        .map((l) => `<a href="../${l}/" hreflang="${PAGES[l].htmlLang}" lang="${PAGES[l].htmlLang}">${esc(PAGES[l].name)}</a>`)
        .join(' · ')}</p>
    </section>`
}

export function renderPage(html, lang, site) {
  return html
    .replace(/<html lang="[^"]*">/, `<html lang="${PAGES[lang].htmlLang}">`)
    .replace('<!--seo-head-->', head(lang, site))
    .replace('<!--seo-body-->', body(lang))
}

// Raíz: elige idioma igual que la app (guardado, luego el navegador) y redirige; sin
// JavaScript, a /en/.
function rootPage(site) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(pageTitle(FALLBACK_LANG))}</title>
    <meta name="description" content="${esc(PAGES[FALLBACK_LANG].description)}">
    <link rel="canonical" href="${site}${FALLBACK_LANG}/">
    ${alternates(site)}
    <link rel="icon" type="image/svg+xml" href="./icons/favicon.svg">
    <script>
      (function () {
        var langs = ${JSON.stringify(LANG_CODES)}, saved
        try { saved = localStorage.getItem('lang') || localStorage.getItem('uiineed-todos-lang') } catch (e) {}
        var wanted = [saved].concat(navigator.languages || [], navigator.language)
        for (var i = 0; i < wanted.length; i++) {
          var code = String(wanted[i] || '').split('-')[0].toLowerCase()
          if (langs.indexOf(code) > -1) return location.replace(code + '/' + location.hash)
        }
        location.replace('${FALLBACK_LANG}/' + location.hash)
      })()
    </script>
    <noscript><meta http-equiv="refresh" content="0; url=${FALLBACK_LANG}/"></noscript>
  </head>
  <body>
    <p>${LANG_CODES.map((l) => `<a href="./${l}/" hreflang="${PAGES[l].htmlLang}">${esc(PAGES[l].name)}</a>`).join(' · ')}</p>
  </body>
</html>
`
}

function sitemap(site) {
  const today = new Date().toISOString().slice(0, 10)
  const links = LANG_CODES.map((l) => `    <xhtml:link rel="alternate" hreflang="${PAGES[l].htmlLang}" href="${site}${l}/"/>`)
    .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${site}${FALLBACK_LANG}/"/>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANG_CODES.map((l) => `  <url>
    <loc>${site}${l}/</loc>
    <lastmod>${today}</lastmod>
${links}
  </url>`).join('\n')}
</urlset>
`
}

export default function seoPages(siteUrl) {
  const site = siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`
  let outDir
  return {
    name: 'seo-pages',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    // desarrollo: /es/, /en/, … sirven index.html, y cada uno se rellena en su idioma
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [pathname, query = ''] = req.url.split('?')
        if (LANG_PATH.test(pathname)) req.url = `/index.html${query ? `?${query}` : ''}`
        // archivos de public/ pedidos con ruta relativa desde /es/ (./icons/… → /es/icons/…)
        else if (LANG_PREFIX.test(pathname)) req.url = req.url.replace(LANG_PREFIX, '/')
        next()
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!ctx.server) return html // en el build se rellena al escribir (writeBundle)
        const lang = (ctx.originalUrl ?? '').split('?')[0].match(LANG_PATH)?.[1] ?? 'es'
        return renderPage(html, lang, site)
      },
    },
    writeBundle() {
      const built = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      // la página está un nivel más abajo: ./assets → ../assets
      const nested = built.replace(/(href|src)="\.\//g, '$1="../')
      for (const lang of LANG_CODES) {
        fs.mkdirSync(path.join(outDir, lang), { recursive: true })
        fs.writeFileSync(path.join(outDir, lang, 'index.html'), renderPage(nested, lang, site))
      }
      fs.writeFileSync(path.join(outDir, 'index.html'), rootPage(site))
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap(site))
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`)
    },
  }
}
