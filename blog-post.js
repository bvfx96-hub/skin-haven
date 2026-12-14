(async () => {
  const slug = location.pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
  const heading = document.querySelector('#blog-post-heading');
  const body = document.querySelector('#blog-post-body');
  try {
    const response = await fetch('/api/blog/' + encodeURIComponent(slug));
    if (!response.ok) { heading.textContent = 'Article not found'; body.textContent = 'This article may have been removed or unpublished.'; return; }
    const result = await response.json();
    const post = result.post;
    const url = 'https://www.skinhavenbhilai.com/blog/' + slug;
    document.title = post.title + ' | Skin Haven Blog';
    heading.textContent = post.title;
    if (post.image) { const img = document.createElement('img'); img.src = post.image; img.alt = ''; img.style.width = '100%'; img.style.borderRadius = '16px'; img.style.margin = '20px 0'; body.append(img); }
    String(post.content || '').split(/\n{2,}/).forEach(para => { if (!para.trim()) return; const p = document.createElement('p'); p.style.fontSize = '14px'; p.style.lineHeight = '1.9'; p.style.margin = '0 0 18px'; p.textContent = para.trim(); body.append(p); });
    const setMeta = (name, content, attr = 'name') => { let el = document.head.querySelector(`meta[${attr}="${name}"]`); if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.append(el); } el.setAttribute('content', content); };
    const excerpt = (post.excerpt || String(post.content || '').slice(0, 155)).trim();
    setMeta('description', excerpt);
    setMeta('og:title', post.title, 'property');
    setMeta('og:description', excerpt, 'property');
    setMeta('og:type', 'article', 'property');
    setMeta('og:url', url, 'property');
    if (post.image) setMeta('og:image', post.image, 'property');
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
    canonical.href = url;
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.skinhavenbhilai.com/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.skinhavenbhilai.com/blog' },
          { '@type': 'ListItem', position: 3, name: post.title, item: url }
        ] },
        { '@type': 'BlogPosting', headline: post.title, description: excerpt, image: post.image || undefined, datePublished: post.created_at || undefined, dateModified: post.updated_at || post.created_at || undefined, mainEntityOfPage: url,
          author: { '@type': 'Person', name: 'Dr. Sampreeti Sendur', jobTitle: 'Dermatologist' },
          publisher: { '@type': 'MedicalClinic', name: 'Skin Haven – Skin, Hair & Aesthetic Dermatology Clinic', telephone: '+916268327733', address: { '@type': 'PostalAddress', streetAddress: 'Arihant medical store, Sobhagya Complex, near new bus stand', addressLocality: 'Durg', addressRegion: 'Chhattisgarh', postalCode: '491001', addressCountry: 'IN' } } }
      ]
    });
    document.head.append(schema);
  } catch { heading.textContent = 'Could not load this article'; body.textContent = 'Please try again later.'; }
})();
