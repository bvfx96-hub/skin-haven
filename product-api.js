const supabase = require('./supabase');
const products = supabase.table('products');
const send = (res, code, data) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(data));
async function handle(req, res) {
  if (req.method !== 'GET') return send(res, 405, { message: 'Method not allowed' });
  if (!supabase.configured()) return send(res, 200, { configured: false, products: [] });
  try {
    const rows = await products.list('select=id,name,description,price,image,in_stock,offer_text&order=created_at.desc');
    return send(res, 200, { configured: true, products: rows || [] });
  } catch (e) {
    return send(res, 502, { message: 'Could not load products right now.' });
  }
}
module.exports = { handle };
