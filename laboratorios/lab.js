const product = document.querySelector('#product');
const cart = document.querySelector('#cart');
const count = document.querySelector('#count');
const add = document.querySelector('#add');
const reset = document.querySelector('#reset');
const message = document.querySelector('#message');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

add.addEventListener('click', async () => {
  if (add.getAttribute('aria-disabled') === 'true') return;
  add.setAttribute('aria-disabled', 'true');
  reset.disabled = true;
  add.textContent = 'Agregando…';

  if (!reducedMotion.matches) {
    const source = product.getBoundingClientRect();
    const destination = count.getBoundingClientRect();
    const x = destination.left + (destination.width - source.width) / 2 - source.left;
    const y = destination.top + (destination.height - source.height) / 2 - source.top;
    const thumbnail = product.cloneNode();
    thumbnail.removeAttribute('id');
    thumbnail.setAttribute('aria-hidden', 'true');
    thumbnail.className = 'flying-product';
    Object.assign(thumbnail.style, {
      left: source.left + 'px', top: source.top + 'px',
      width: source.width + 'px', height: source.height + 'px'
    });
    document.body.append(thumbnail);

    try {
      await thumbnail.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${x * .48}px,${y * .24 - 20}px) rotate(12deg) scale(.55)`, offset: .55 },
        { transform: `translate(${x}px,${y}px) rotate(22deg) scale(.08)`, opacity: 0 }
      ], { duration: 650, easing: 'ease-in-out', fill: 'forwards' }).finished;
    } finally {
      thumbnail.remove();
    }
    cart.animate([
      { transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }
    ], { duration: 220 });
  }

  count.textContent = '1';
  cart.setAttribute('aria-label', 'Carrito: 1 artículo');
  add.textContent = '1 en el carrito';
  message.textContent = 'Guantes Gorilla Grip agregados al carrito.';
  reset.disabled = false;
});

reset.addEventListener('click', () => {
  count.textContent = '0';
  cart.setAttribute('aria-label', 'Carrito: 0 artículos');
  message.textContent = '';
  add.textContent = 'Agregar al carrito';
  add.removeAttribute('aria-disabled');
  add.focus();
});
