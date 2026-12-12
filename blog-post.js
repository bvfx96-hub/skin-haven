(async () => {
  const slug = location.pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
  const heading = document.querySelector('#blog-post-heading');
  const body = document.querySelector('#blog-post-body');
  try {
    const response = await fetch('/api/blog/' + encodeURIComponent(slug));
    if (!response.ok) { heading.textContent = 'Article not found'; body.textContent = 'This article may have been removed or unpublished.'; return; }
    const result = await response.json();
    const post = result.post;
    document.title = post.title + ' | Skin Haven Blog';
    heading.textContent = post.title;
    if (post.image) { const img = document.createElement('img'); img.src = post.image; img.alt = ''; img.style.width = '100%'; img.style.borderRadius = '16px'; img.style.margin = '20px 0'; body.append(img); }
    String(post.content || '').split(/\n{2,}/).forEach(para => { if (!para.trim()) return; const p = document.createElement('p'); p.style.fontSize = '14px'; p.style.lineHeight = '1.9'; p.style.margin = '0 0 18px'; p.textContent = para.trim(); body.append(p); });
  } catch { heading.textContent = 'Could not load this article'; body.textContent = 'Please try again later.'; }
})();
