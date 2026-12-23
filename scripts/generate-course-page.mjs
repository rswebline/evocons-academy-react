import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = 'https://academy.evocons.it';
const home = await readFile(join('dist', 'index.html'), 'utf8');

async function generate({ route, title, description, course, pageType = course ? 'WebPage' : 'CollectionPage' }) {
  const url = base + route;
  let html = home;

  function replaceTag(selector, value) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`<meta\\b(?=[^>]*\\b(?:name|property)="${escaped}")[^>]*>`, 'i');
    const original = html.match(pattern)?.[0];
    if (!original) throw new Error(`Meta tag missing: ${selector}`);
    html = html.replace(pattern, original.replace(/\bcontent="[^"]*"/i, `content="${value}"`));
  }
  function replaceLink(rel, href) {
    const pattern = new RegExp(`<link\\b(?=[^>]*\\brel="${rel}")[^>]*>`, 'i');
    const original = html.match(pattern)?.[0];
    if (!original) throw new Error(`Link missing: ${rel}`);
    html = html.replace(pattern, original.replace(/\bhref="[^"]*"/i, `href="${href}"`));
  }
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`);
  replaceTag('description', description);
  replaceLink('canonical', url);
  replaceTag('og:title', title);
  replaceTag('og:description', description);
  replaceTag('og:url', url);
  replaceTag('og:type', course ? 'article' : 'website');
  replaceTag('twitter:title', title);
  replaceTag('twitter:description', description);


  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': 'https://www.evocons.it/#organization', name: 'Evocons', url: 'https://www.evocons.it/' },
      { '@type': 'WebSite', '@id': `${base}/#website`, name: 'Evocons Academy', url: `${base}/`, publisher: { '@id': 'https://www.evocons.it/#organization' } },
      { '@type': pageType, '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'it-IT', isPartOf: { '@id': `${base}/#website` }, ...(course && { mainEntity: { '@id': `${url}#course` } }) },
      ...(course ? [{ '@type': 'Course', '@id': `${url}#course`, description, url, inLanguage: 'it-IT', provider: { '@id': 'https://www.evocons.it/#organization' }, ...course }] : [])
    ]
  };
  const jsonLd = `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
  const existingSchema = /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (!existingSchema.test(html)) throw new Error('JSON-LD block missing');
  html = html.replace(existingSchema, jsonLd);

  const dest = join('dist', route);
  await mkdir(dest, { recursive: true });
  await writeFile(join(dest, 'index.html'), html);
  console.log(`Generated static SEO entry: ${route}`);
}

await generate({
  route: '/corsi/',
  title: 'Catalogo corsi | Evocons Academy',
  description: 'Consulta il catalogo dei corsi di Evocons Academy. Filtra per ambito formativo e tipologia e scopri programmi e prossime edizioni.',
});

await generate({
  route: '/corsi/ai-per-il-lavoro/',
  title: 'AI per il lavoro: strumenti e produttività | Evocons Academy',
  description: 'Micro-corso online in diretta di 10 ore: impara a utilizzare l’AI generativa nel lavoro, con esercitazioni pratiche e confronto con il docente.',
  course: { name: 'AI per il lavoro', timeRequired: 'PT10H', educationalLevel: 'Beginner' },
});

await generate({
  route: '/metodo/',
  title: 'Il metodo formativo | EvoCons Academy',
  description: 'Scopri il metodo formativo di EvoCons Academy: apprendimento esperienziale, esercitazioni e confronto per costruire competenze professionali.',
  pageType: 'WebPage',
});

await generate({
  route: '/sviluppo-professionale/',
  title: 'Sviluppo professionale | EvoCons Academy',
  description: 'Scopri come costruire il tuo percorso professionale con EvoCons Academy, dalla consapevolezza digitale alla competenza applicativa e alla specializzazione.',
  pageType: 'WebPage',
});

await generate({
  route: '/aziende/',
  title: 'Academy for Business | EvoCons Academy',
  description: 'Scegli i corsi per il tuo team e applica le competenze ai processi e agli strumenti della tua azienda.',
  pageType: 'WebPage',
});

await generate({
  route: '/contatti/',
  title: 'Contatti | EvoCons Academy',
  description: 'Scrivi a EvoCons Academy per informazioni sui percorsi del catalogo e sulla formazione per la tua azienda.',
  pageType: 'ContactPage',
});
