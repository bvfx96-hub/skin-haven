const fs = require('node:fs');
const data = require('./content/legal-data');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const home = fs.readFileSync('contact.html', 'utf8');
const header = home.match(/<header class="header">[\s\S]*?<\/header>/)[0];
const notice = home.match(/<dialog class="page-notice"[\s\S]*?<\/dialog>/)[0];
const footer = home.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)[0];

data.forEach(d => {
  const updated = 'Effective date: 14 December 2026.';
  const body = d.sections.map(([heading, paras]) => `<h2>${esc(heading)}</h2>${paras.map(p => `<p>${p}</p>`).join('')}`).join('');
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.skinhavenbhilai.com/' }, { '@type': 'ListItem', position: 2, name: d.h1, item: `https://www.skinhavenbhilai.com/${d.slug}` }] },
    { '@type': 'WebPage', name: d.title, description: d.description, inLanguage: 'en-IN', url: `https://www.skinhavenbhilai.com/${d.slug}` }
  ] });
  const output = `<!doctype html><html lang="en"><head><script async src="https://www.googletagmanager.com/gtag/js?id=G-F0Z1D2VCJ6"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('config','G-F0Z1D2VCJ6');</script><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.title)}</title><meta name="description" content="${esc(d.description)}"><link rel="canonical" href="https://www.skinhavenbhilai.com/${d.slug}"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/assets/skin-haven-logo.jpg"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.description)}"><meta property="og:type" content="website"><meta property="og:url" content="https://www.skinhavenbhilai.com/${d.slug}"><meta name="twitter:card" content="summary_large_image"><meta name="robots" content="noindex,follow"><script type="application/ld+json">${schema}</script></head><body class="about-page">${header}<main class="contact-main"><p class="section-kicker">SKIN HAVEN · POLICIES</p><h1>${esc(d.h1)}</h1><p style="font-size:13px;color:#8c7480;margin:6px 0 30px">${updated}</p><article class="treatment-article" style="max-width:860px">${body}</article></main>${notice}<script src="/script.js"></script>${footer}<script src="/consent.js"></script></body></html>`;
  fs.writeFileSync(`${d.slug}.html`, output);
});
console.log(`Built ${data.length} legal pages.`);
