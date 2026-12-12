const SkinHavenCart = (() => {
  const KEY = 'skinhaven_cart';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = items => { localStorage.setItem(KEY, JSON.stringify(items)); render(); };
  const add = (product, qty = 1) => {
    const items = read();
    const existing = items.find(i => i.id === product.id);
    if (existing) existing.qty += qty; else items.push({ id: product.id, name: product.name, price: product.price, qty });
    write(items);
  };
  const remove = id => write(read().filter(i => i.id !== id));
  const clear = () => write([]);
  const total = () => read().reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = () => read().reduce((sum, i) => sum + i.qty, 0);
  const render = () => {
    const bar = document.querySelector('#cart-bar');
    if (!bar) return;
    const n = count();
    bar.hidden = n === 0;
    const countEl = document.querySelector('#cart-count');
    if (countEl) countEl.textContent = `${n} item${n === 1 ? '' : 's'} · ₹${total().toFixed(0)}`;
  };
  const checkoutMessage = () => {
    const items = read();
    const lines = ['Hello Skin Haven, I would like to order the following products:', ''];
    items.forEach(i => lines.push(`${i.name} x${i.qty} — ₹${(i.price * i.qty).toFixed(0)}`));
    lines.push('', `Total: ₹${total().toFixed(0)}`, '', 'Please confirm availability and delivery/pickup.');
    return lines.join('\n');
  };
  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('click', event => {
    if (event.target.id === 'cart-checkout') {
      if (!read().length) return;
      window.open(`https://wa.me/916268327733?text=${encodeURIComponent(checkoutMessage())}`, '_blank', 'noopener,noreferrer');
      if (typeof gtag === 'function') gtag('event', 'generate_lead', { method: 'whatsapp', source: 'product_cart' });
    }
    if (event.target.id === 'cart-clear') clear();
  });
  render();
  return { add, remove, clear, total, count, read };
})();
