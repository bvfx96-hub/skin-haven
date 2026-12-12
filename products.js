(async () => {
  const grid = document.querySelector('#product-grid');
  const empty = document.querySelector('#product-empty');
  try {
    const response = await fetch('/api/products');
    const result = await response.json();
    const products = (result.products || []);
    if (!products.length) { empty.hidden = false; return; }
    products.forEach(product => {
      const card = document.createElement('article');
      card.className = 'product-card';
      if (product.image) { const img = document.createElement('img'); img.src = product.image; img.alt = product.name; img.loading = 'lazy'; card.append(img); }
      const body = document.createElement('div');
      body.className = 'product-body';
      const name = document.createElement('h3'); name.textContent = product.name;
      const desc = document.createElement('p'); desc.textContent = product.description || '';
      const priceRow = document.createElement('div'); priceRow.className = 'product-price-row';
      const price = document.createElement('span'); price.className = 'product-price'; price.textContent = '₹' + Number(product.price).toFixed(0);
      priceRow.append(price);
      if (product.offer_text) { const offer = document.createElement('span'); offer.className = 'product-offer'; offer.textContent = product.offer_text; priceRow.append(offer); }
      body.append(name, desc, priceRow);
      if (product.in_stock === false) {
        const out = document.createElement('p'); out.className = 'product-out'; out.textContent = 'Out of stock';
        body.append(out);
      } else {
        const add = document.createElement('button'); add.type = 'button'; add.textContent = 'Add to Cart';
        add.onclick = () => { SkinHavenCart.add(product); add.textContent = 'Added ✓'; setTimeout(() => add.textContent = 'Add to Cart', 1200); };
        body.append(add);
      }
      card.append(body);
      grid.append(card);
    });
  } catch { empty.hidden = false; empty.textContent = 'Could not load products right now. Please try again later.'; }
})();
