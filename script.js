(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BASE = new URL('.', document.currentScript.src);   // โฟลเดอร์หลักของเว็บ
  const onView = (els, fn, options) => {
    if (!('IntersectionObserver' in window)) return els.forEach(fn);
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
    }), options);
    els.forEach(el => io.observe(el));
  };

  /* เมนูมือถือ */
  const btn = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* บอกว่าอยู่ส่วนไหนของหน้าแรก */
  const spots = $$('a', nav).filter(a => a.hash && a.pathname === location.pathname);
  if (spots.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(list => list.forEach(e => {
      const link = spots.find(a => a.hash === `#${e.target.id}`);
      if (link) link.classList.toggle('on', e.isIntersecting);
    }), { rootMargin: '-45% 0px -50% 0px' });
    spots.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });
  }

  /* เลื่อนแล้วค่อยแสดง */
  onView($$('.reveal'), el => el.classList.add('in'), { rootMargin: '0px 0px -8% 0px' });

  /* ป้ายบอกขนาดจริงของกรอบ DEE */
  const select = $('.select');
  if (select && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      const r = select.getBoundingClientRect();
      $('.size', select).textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    }).observe(select);
  }

  /* กรองหมวดหมู่ */
  const chips = $$('[data-filter]');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const key = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    $$('.cat').forEach(cat => {
      cat.hidden = key !== 'all' && cat.dataset.cat !== key;
      if (!cat.hidden) $$('.reveal', cat).forEach(el => el.classList.add('in'));
    });
  }));

  /* ภาพตัวอย่างจาก Drive: ถ้าโหลดไม่ได้ ให้แสดงตัวอย่างไฟล์จริงแทน */
  const frameFor = (src, title) => {
    const f = document.createElement('iframe');
    f.src = src; f.title = title; f.allow = 'autoplay; fullscreen';
    return f;
  };
  $$('.drive-thumb').forEach(img => {
    const swap = () => { const f = frameFor(img.dataset.preview, img.alt); f.loading = 'lazy'; img.replaceWith(f); };
    if (img.complete && img.getAttribute('src') && !img.naturalWidth && img.loading !== 'lazy') swap();
    else img.addEventListener('error', swap, { once: true });
  });
  $$('.play').forEach(b => b.addEventListener('click', () => {
    b.parentElement.replaceChildren(frameFor(b.dataset.video, 'วิดีโอ Visual Effects ซอมบี้'));
  }));

  /* แท็บเลือกเอกสาร */
  const tabs = $$('[role="tab"]');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      t.setAttribute('aria-selected', String(t === tab));
      document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
    });
  }));

  /* คัดลอกอีเมล */
  const copy = $('.copy');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'คัดลอกแล้ว ✓'; }
    catch { copy.textContent = 'คัดลอกไม่ได้'; }
    setTimeout(() => (copy.textContent = 'คัดลอก'), 2000);
  });

  /* ขยายรูป */
  const zooms = $$('a.zoom');
  if (zooms.length && typeof HTMLDialogElement === 'function') {
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<button type="button">ปิด ✕</button><img alt="">';
    document.body.appendChild(dialog);
    const big = $('img', dialog);
    zooms.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      big.src = a.href;
      big.alt = $('img', a).alt;
      dialog.showModal();
    }));
    dialog.addEventListener('click', e => { if (e.target !== big) dialog.close(); });
  }

  /* ตัวอ่าน PDF (PDF.js) — โหลดเมื่อเลื่อนมาใกล้เท่านั้น */
  let library;
  const loadLibrary = () => (library ||= import(new URL('assets/pdfjs/pdf.min.js', BASE).href).then(lib => {
    lib.GlobalWorkerOptions.workerSrc = new URL('assets/pdfjs/pdf.worker.min.js', BASE).href;
    return lib;
  }));

  // โหลดไม่สำเร็จ: แจ้งเตือนและให้ลิงก์สำรอง / เปิดไฟล์จากเครื่อง: ใช้ตัวอ่านของเบราว์เซอร์
  function fallback(reader, failed) {
    const stage = $('.r-stage', reader);
    $('.r-tools', reader).remove();
    if (failed) {
      stage.innerHTML = `<p class="r-alert" role="alert">โหลดเอกสารไม่สำเร็จ<br><a href="${reader.dataset.pdf}" target="_blank" rel="noopener">เปิดไฟล์ PDF โดยตรง</a> หรือ <a href="https://drive.google.com/drive/folders/1oI0bqczyU4Ij2PO6kxoBT228xXDj6Mol?usp=sharing" target="_blank" rel="noopener">ดูใน Google Drive</a></p>`;
      return;
    }
    stage.classList.add('embed');
    stage.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.title = stage.getAttribute('aria-label');
    frame.src = reader.dataset.pdf;
    stage.appendChild(frame);
  }

  async function start(reader) {
    const stage = $('.r-stage', reader);
    let pdf;
    try {
      if (location.protocol === 'file:') return fallback(reader);
      const lib = await loadLibrary();
      pdf = await lib.getDocument({
        url: reader.dataset.pdf,
        wasmUrl: new URL('assets/pdfjs/wasm/', BASE).href
      }).promise;
    } catch (error) {
      console.warn('PDF viewer:', error);
      return fallback(reader, true);
    }

    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const box = document.createElement('div');
      box.className = 'r-page-wrap';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', `หน้า ${n} จาก ${pdf.numPages}`);
      pages.push({ page, box, view: page.getViewport({ scale: 1 }), width: 0, task: null, visible: false });
    }
    stage.innerHTML = '';
    pages.forEach(p => stage.appendChild(p.box));

    let zoom = 1, current = 0;
    const label = $('.r-page', reader), zoomLabel = $('.r-zoom', reader);
    const button = a => $(`[data-a="${a}"]`, reader);

    async function draw(p) {
      const width = parseFloat(p.box.style.width);
      if (!width || p.width === width) return;
      p.width = width;
      if (p.task) p.task.cancel();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = p.page.getViewport({ scale: Math.min(width * ratio, 2400) / p.view.width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      p.task = p.page.render({ canvas, viewport });
      try { await p.task.promise; p.box.replaceChildren(canvas); }
      catch (error) { if (error.name !== 'RenderingCancelledException') { p.width = 0; console.warn(error); } }
    }

    const watcher = new IntersectionObserver(list => list.forEach(e => {
      const p = pages.find(x => x.box === e.target);
      p.visible = e.isIntersecting;
      if (p.visible) draw(p);
    }), { root: stage, rootMargin: '300px 0px' });

    function layout() {
      const style = getComputedStyle(stage);
      const room = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const base = Math.min(room, 1000);
      pages.forEach(p => {
        p.box.style.width = `${Math.floor(base * zoom)}px`;
        p.box.style.height = `${Math.floor(base * zoom * p.view.height / p.view.width)}px`;
        if (p.visible) draw(p);
      });
    }

    function show(i) {
      current = i;
      label.textContent = `${i + 1} / ${pages.length}`;
      button('prev').disabled = i === 0;
      button('next').disabled = i === pages.length - 1;
    }
    const top = p => p.box.offsetTop - pages[0].box.offsetTop;
    function go(i) {
      i = Math.max(0, Math.min(pages.length - 1, i));
      stage.scrollTo({ top: top(pages[i]), behavior: 'auto' });
      show(i);
    }
    function setZoom(value) {
      const page = current;
      zoom = Math.max(0.5, Math.min(3, value));
      zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
      button('out').disabled = zoom <= 0.5;
      button('in').disabled = zoom >= 3;
      layout();
      go(page);
    }

    button('prev').addEventListener('click', () => go(current - 1));
    button('next').addEventListener('click', () => go(current + 1));
    button('out').addEventListener('click', () => setZoom(zoom - 0.25));
    button('in').addEventListener('click', () => setZoom(zoom + 0.25));
    stage.addEventListener('scroll', () => {
      const middle = stage.scrollTop + stage.clientHeight / 2;
      let i = 0;
      pages.forEach((p, n) => { if (top(p) <= middle) i = n; });
      // ถ้าเลื่อนสุดแล้วให้นับเป็นหน้าสุดท้าย
      if (stage.scrollTop > 0 && stage.scrollTop + stage.clientHeight >= stage.scrollHeight - 2) i = pages.length - 1;
      if (i !== current) show(i);
    }, { passive: true });

    const box = $('.r-box', reader);
    if (box.requestFullscreen) {
      button('full').hidden = false;
      button('full').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else box.requestFullscreen();
      });
    }

    layout();
    pages.forEach(p => watcher.observe(p.box));
    show(0);
    setZoom(1);
    let lastWidth = stage.clientWidth, timer;
    new ResizeObserver(() => {
      if (stage.clientWidth === lastWidth) return;
      lastWidth = stage.clientWidth;
      clearTimeout(timer);
      timer = setTimeout(() => { layout(); go(current); }, 150);
    }).observe(stage);
    reader.dataset.ready = '';
  }
  onView($$('.reader[data-pdf]'), start, { rootMargin: '500px 0px' });
})();
