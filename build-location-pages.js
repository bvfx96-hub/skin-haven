const fs = require('node:fs');
const data = require('./content/location-data');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const nameToSlug = {};
data.forEach(d => { nameToSlug[d.slug] = d; });

const home = fs.readFileSync('index.html', 'utf8');
const header = home.match(/<header class="header">[\s\S]*?<\/header>/)[0]
  .replace(/href="#([^" ]+)"/g, 'href="/index.html#$1"')
  .replace(/src="assets\//g, 'src="/assets/')
  .replace('class="active"', '');
const notice = home.match(/<dialog class="page-notice"[\s\S]*?<\/dialog>/)[0];
const footer = home.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)[0]
  .replace(/href="#([^" ]+)"/g, 'href="/index.html#$1"')
  .replace(/src="assets\//g, 'src="/assets/');

const heroImages = [
  'skin-haven-clinic-reception-bhilai-durg.webp',
  'skin-haven-clinic-specialist-bhilai-durg.webp',
  'skin-haven-consultation-room-bhilai-durg.webp',
  'skin-haven-front-desk-bhilai-durg.webp',
  'skin-haven-clinic-waiting-area-bhilai-durg.webp'
];

const fullAreaServed = ['Durg', 'Bhilai', 'Risali', 'Supela', 'Nehru Nagar', 'Smriti Nagar', 'Raipur', 'Rajnandgaon', 'Kawardha', 'Khairagarh', 'Balod', 'Dongargarh', 'Dhamdha', 'Bemetara', 'Korba', 'Chhattisgarh'];

data.forEach((d, i) => {
  const heroImage = `/assets/${heroImages[i % heroImages.length]}`;
  const whyUs = d.whyUs.map(([t, b]) => `<li><strong>${esc(t)}:</strong> ${esc(b)}</li>`).join('');
  const faqHtml = d.faq.map(([q, a], idx) => `<details class="treatment-faq"><summary>${esc(q)}</summary><div><p>${esc(a)}</p></div></details>`).join('');
  const introHtml = d.intro.map(p => `<p>${p}</p>`).join('');
  const relatedHtml = d.related.map(slug => {
    const r = nameToSlug[slug];
    return r ? `<a href="/${r.slug}">${esc(r.h1.split(' — ')[0])}<span aria-hidden="true">↗</span></a>` : '';
  }).join('');
  const areaServedOrdered = [...d.areaFirst, ...fullAreaServed.filter(a => !d.areaFirst.includes(a))];

  const article = `<p class="treatment-intro"></p>${introHtml}
    <h2 id="travel">Travelling to Skin Haven from ${esc(d.city)}</h2><p>${d.travel}</p>
    <h2 id="why-us">Why patients from ${esc(d.city)} choose Skin Haven</h2><ul>${whyUs}</ul>
    <h2 id="treatments-offered">Skin, hair &amp; aesthetic treatments available</h2><p>Skin Haven offers consultations and treatment for acne &amp; acne scars, pigmentation &amp; dark spots, hair loss &amp; alopecia, dry &amp; dull skin, dark circles, stretch marks, sun tan removal and skin lightening, along with aesthetic procedures including Botox, dermal fillers, thread lifts and laser hair reduction — all guided by Dr. Sampreeti Sendur after a proper clinical consultation.</p>
    <h2 id="location-faqs">Frequently asked questions</h2>${faqHtml}`;

  const toc = [...article.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2]}</a>`).join('');

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'MedicalClinic', '@id': '#skin-haven', name: 'Skin Haven – Skin, Hair & Aesthetic Dermatology Clinic', telephone: '+916268327733', medicalSpecialty: 'Dermatology',
        address: { '@type': 'PostalAddress', streetAddress: 'Arihant medical store, Sobhagya Complex, near new bus stand', addressLocality: 'Durg', addressRegion: 'Chhattisgarh', postalCode: '491001', addressCountry: 'IN' },
        areaServed: areaServedOrdered, hasMap: 'https://www.google.com/maps?cid=7357031609215245511',
        aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.6', reviewCount: '92', bestRating: '5', worstRating: '1' },
        sameAs: ['https://www.instagram.com/theskinhaven_clinic/', 'https://www.facebook.com/skinclinicinbhilai/', 'https://www.google.com/maps?cid=7357031609215245511'],
        openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '14:00', closes: '18:00' }] },
      { '@type': 'Person', '@id': '#doctor', name: 'Dr. Sampreeti Sendur', jobTitle: 'Dermatologist', medicalSpecialty: 'Dermatology',
        alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Chhattisgarh Institute of Medical Sciences, Bilaspur' }, { '@type': 'CollegeOrUniversity', name: 'IPGME&R, Kolkata (West Bengal University of Health Sciences)' }],
        hasCredential: [{ '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'M.B.B.S.' }, { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'DDVL — Diploma in Dermatology, Venereology & Leprosy' }, { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'IADVL Observership in Laser Dermatology — Talwar Skin Clinic, Lucknow' }, { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Aesthetic Procedures Training (Botox, Fillers, Thread Lifts) under Dr. Ishmail Shekh, Mumbai' }],
        memberOf: { '@type': 'Organization', name: 'IADVL (Indian Association of Dermatologists, Venereologists and Leprologists)' }, worksFor: { '@id': '#skin-haven' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.skinhavenbhilai.com/' }, { '@type': 'ListItem', position: 2, name: d.h1.split(' — ')[0], item: `https://www.skinhavenbhilai.com/${d.slug}` }] },
      { '@type': 'MedicalWebPage', name: d.title, description: d.description, inLanguage: 'en-IN', publisher: { '@id': '#skin-haven' } },
      { '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  });

  const output = `<!doctype html><html lang="en"><head><script async src="https://www.googletagmanager.com/gtag/js?id=G-F0Z1D2VCJ6"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('config','G-F0Z1D2VCJ6');</script><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(d.title)}</title><meta name="description" content="${esc(d.description)}"><link rel="canonical" href="https://www.skinhavenbhilai.com/${d.slug}"><link rel="icon" href="/assets/skin-haven-logo.jpg"><link rel="stylesheet" href="/style.css"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.description)}"><meta property="og:type" content="website"><meta property="og:url" content="https://www.skinhavenbhilai.com/${d.slug}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${schema}</script></head><body class="treatment-page">${header}<main><section class="treatment-hero treatment-photo-hero"><div><nav class="treatment-breadcrumb" aria-label="Breadcrumb"><a href="/index.html">Home</a><span>/</span><a href="/index.html#treatments">Treatments</a></nav><p class="section-kicker">${esc(d.kicker)}</p><h1>${esc(d.h1)}</h1><p class="treatment-byline">Dr. Sampreeti Sendur <span>MBBS, DDVL – Dermatologist</span></p><a class="about-link" href="#visit-clinic">Book a Consultation ↗</a></div><figure><img src="${heroImage}" alt="Skin Haven clinic — serving patients from ${esc(d.city)}" width="700" height="500"><figcaption>Skin Haven Clinic, Durg.</figcaption></figure></section><div class="treatment-layout"><aside class="treatment-toc"><p>ON THIS PAGE</p><nav aria-label="On this page">${toc}</nav></aside><article class="treatment-article">${article}<section class="visit-clinic" id="visit-clinic" aria-labelledby="visit-title"><p class="section-kicker">PERSONAL CARE. CLOSE TO HOME.</p><h2 id="visit-title">Visit Skin Haven Clinic</h2><p>Skin Haven – Skin, Hair, Aesthetic &amp; Laser Clinic provides personalised dermatology and aesthetic care for patients from ${esc(d.city)} and across Chhattisgarh.</p><div class="visit-doctor"><strong>Dr. Sampreeti Sendur</strong><span>MBBS, DDVL – Dermatologist</span></div><p class="visit-note">Treatment recommendations and results vary according to the patient's diagnosis, skin type and individual response. A clinical consultation is required before beginning any procedure.</p><div class="visit-actions"><a class="about-link" href="/index.html#appointment">Book Appointment <span aria-hidden="true">↗</span></a><a class="contact-action" href="tel:+916268327733">Call Now</a><a class="contact-action" href="https://wa.me/916268327733" target="_blank" rel="noopener noreferrer">WhatsApp Us</a></div></section></article></div><section class="related-conditions"><p class="section-kicker">EXPLORE MORE</p><h2>More ways we can help</h2><div>${relatedHtml}<a href="/index.html#treatments">All Treatments<span aria-hidden="true">↗</span></a><a href="/blog">Blog<span aria-hidden="true">↗</span></a></div></section></main>${notice}<script src="/script.js"></script>${footer}<script src="/language-switch.js"></script><script src="/site-content.js"></script><script src="/consent.js"></script></body></html>`;

  fs.mkdirSync(d.slug, { recursive: true });
  fs.writeFileSync(`${d.slug}/index.html`, output);
});

console.log(`Built ${data.length} location pages.`);
