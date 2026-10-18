const PUBLISHABLE_KEY = 'pk_36cdadfe9d45c10aa6a7fb76be5e8044331815ffe94218a661649f92250fce74';

window.MedusaClient = {
  headers: {
    'Content-Type': 'application/json',
    'x-publishable-api-key': PUBLISHABLE_KEY
  },
  fetchProducts: function() {
    return fetch('http://localhost:9000/store/products', { headers: this.headers }).then(r => r.json());
  },
  fetchProductByHandle: function(handle) {
    return fetch('http://localhost:9000/store/products?handle=' + handle, { headers: this.headers }).then(r => r.json());
  },
  getOrCreateCart: function() {
    let cartId = localStorage.getItem('cart_id');
    if (!cartId) {
      return fetch('http://localhost:9000/store/carts', {
        method: 'POST',
        headers: this.headers
      }).then(r => r.json()).then(data => {
        cartId = data.cart.id;
        localStorage.setItem('cart_id', cartId);
        return cartId;
      });
    }
    return Promise.resolve(cartId);
  },
  addToCart: function(variantId, quantity) {
    return this.getOrCreateCart().then(cartId => {
      return fetch('http://localhost:9000/store/carts/' + cartId + '/line-items', {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ variant_id: variantId, quantity: quantity })
      }).then(r => r.json());
    });
  },
  getCart: function() {
    let cartId = localStorage.getItem('cart_id');
    return fetch('http://localhost:9000/store/carts/' + cartId, { headers: this.headers }).then(r => r.json());
  }
};
