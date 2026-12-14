const https = require('node:https');
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || '';
const configured = () => Boolean(SUPABASE_URL && SUPABASE_KEY);
function request(method, urlPath, body, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    if (!configured()) return reject(Error('Supabase is not configured yet.'));
    const isBuffer = Buffer.isBuffer(body);
    const payload = body === undefined ? undefined : (isBuffer ? body : Buffer.from(JSON.stringify(body)));
    const headers = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, ...extraHeaders };
    if (payload !== undefined) {
      if (!isBuffer) headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = payload.length;
    }
    const req = https.request(SUPABASE_URL + urlPath, { method, headers, timeout: 15000 }, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 400) return reject(Error('Supabase error ' + res.statusCode + ': ' + data.slice(0, 300)));
        if (!data) return resolve(null);
        try { resolve(JSON.parse(data)); } catch { resolve(data); }
      });
    });
    req.on('timeout', () => req.destroy(Error('Supabase request timed out.')));
    req.on('error', reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });
}
const table = name => ({
  list: (query = 'select=*&order=created_at.desc') => request('GET', `/rest/v1/${name}?${query}`),
  insert: row => request('POST', `/rest/v1/${name}`, row, { Prefer: 'return=representation' }),
  update: (id, row) => request('PATCH', `/rest/v1/${name}?id=eq.${encodeURIComponent(id)}`, row, { Prefer: 'return=representation' }),
  remove: id => request('DELETE', `/rest/v1/${name}?id=eq.${encodeURIComponent(id)}`, undefined, { Prefer: 'return=representation' })
});
function uploadImage(bucket, filename, bytes, contentType) {
  return request('POST', `/storage/v1/object/${bucket}/${encodeURIComponent(filename)}`, bytes, { 'Content-Type': contentType, 'x-upsert': 'true' })
    .then(() => `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${filename}`);
}
function upsert(name, row, onConflict = 'id') {
  return request('POST', `/rest/v1/${name}?on_conflict=${encodeURIComponent(onConflict)}`, row, { Prefer: 'resolution=merge-duplicates,return=representation' });
}
module.exports = { table, uploadImage, upsert, configured };
