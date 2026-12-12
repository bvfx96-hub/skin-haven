const supabase = require('./supabase');
const posts = supabase.table('blog_posts');
const send = (res, code, data) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(data));
async function handle(req, res) {
  if (req.method !== 'GET') return send(res, 405, { message: 'Method not allowed' });
  if (!supabase.configured()) return send(res, 200, { configured: false, posts: [] });
  const pathname = req.url.split('?')[0];
  try {
    if (pathname === '/api/blog') {
      const rows = await posts.list('select=id,title,slug,excerpt,image,created_at&published=eq.true&order=created_at.desc');
      return send(res, 200, { configured: true, posts: rows || [] });
    }
    const slug = decodeURIComponent(pathname.replace('/api/blog/', ''));
    if (!/^[a-z0-9-]+$/.test(slug)) return send(res, 404, { message: 'Not found' });
    const rows = await posts.list(`select=*&published=eq.true&slug=eq.${slug}&limit=1`);
    if (!rows || !rows.length) return send(res, 404, { message: 'Post not found' });
    return send(res, 200, { configured: true, post: rows[0] });
  } catch (e) {
    return send(res, 502, { message: 'Could not load blog content right now.' });
  }
}
module.exports = { handle };
