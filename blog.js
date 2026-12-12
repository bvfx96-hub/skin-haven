(async () => {
  const grid = document.querySelector('#blog-grid');
  const empty = document.querySelector('#blog-empty');
  try {
    const response = await fetch('/api/blog');
    const result = await response.json();
    const posts = result.posts || [];
    if (!posts.length) { empty.hidden = false; return; }
    posts.forEach(post => {
      const card = document.createElement('article');
      card.className = 'health-tip-card';
      const url = '/blog/' + post.slug;
      const imgLink = document.createElement('a');
      imgLink.className = 'health-tip-image';
      imgLink.href = url;
      if (post.image) { const img = document.createElement('img'); img.src = post.image; img.alt = ''; img.loading = 'lazy'; img.width = 700; img.height = 500; imgLink.append(img); }
      const body = document.createElement('div');
      body.className = 'health-tip-body';
      const category = document.createElement('p'); category.className = 'health-tip-category'; category.textContent = 'Blog';
      const heading = document.createElement('h3'); const title = document.createElement('a'); title.href = url; title.textContent = post.title; heading.append(title);
      const desc = document.createElement('p'); desc.textContent = post.excerpt || '';
      const footer = document.createElement('div'); footer.className = 'health-tip-footer';
      const by = document.createElement('span'); by.textContent = 'Skin Haven';
      const link = document.createElement('a'); link.href = url; link.textContent = 'Read More ↗';
      footer.append(by, link);
      body.append(category, heading, desc, footer);
      card.append(imgLink, body);
      grid.append(card);
    });
  } catch { empty.hidden = false; empty.textContent = 'Could not load articles right now. Please try again later.'; }
})();
