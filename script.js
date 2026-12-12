document.documentElement.classList.add('js');

// เมนูบนมือถือ
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}
btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

// กรองผลงานตามหมวดหมู่
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(f => f.addEventListener('click', () => {
  const key = f.dataset.filter;
  filters.forEach(x => x.setAttribute('aria-pressed', String(x === f)));
  document.querySelectorAll('.card').forEach(card => {
    card.hidden = key !== 'all' && !card.dataset.cat.split(' ').includes(key);
  });
}));

// คลิกรูปเพื่อขยาย (กด Esc หรือคลิกพื้นหลังเพื่อปิด)
const zooms = document.querySelectorAll('a.zoom');
if (zooms.length && typeof HTMLDialogElement === 'function') {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = '<button type="button">ปิด ✕</button><img alt="">';
  document.body.appendChild(dialog);
  const big = dialog.querySelector('img');
  zooms.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    big.src = a.href;
    big.alt = a.querySelector('img').alt;
    dialog.showModal();
  }));
  dialog.addEventListener('click', e => { if (e.target !== big) dialog.close(); });
}
