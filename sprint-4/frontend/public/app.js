/* PinjamKuy - Sprint 4 (frontend). JavaScript murni, tanpa library.
 *
 * Semua teks dari server disisipkan lewat textContent / append(string),
 * bukan innerHTML, sehingga nama barang atau nama pengguna yang berisi
 * tag HTML tidak akan dijalankan (aman dari XSS).
 */
(() => {
  'use strict';

  // Alamat API. Susunan folder: sprint-4/Backend dan sprint-4/frontend/public.
  // Jika letak foldernya berbeda, set window.PINJAMKUY_API sebelum app.js dimuat.
  const API_URL = window.PINJAMKUY_API || '../../Backend/index.php';

  const state = { user: null, categories: [] };
  const views = [];
  let routeToken = 0;

  /* ---------------- Utilitas ---------------- */

  class ApiError extends Error {
    constructor(status, message, errors) {
      super(message);
      this.status = status;
      this.errors = errors || {};
    }
  }

  async function api(route, { method = 'GET', body, query } = {}) {
    const url = new URL(API_URL, location.href);
    url.searchParams.set('r', route);
    for (const [k, v] of Object.entries(query || {})) {
      if (v !== '' && v != null) url.searchParams.set(k, v);
    }
    const opt = { method, credentials: 'same-origin', headers: {} };
    if (method !== 'GET') {
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify(body || {});
    }

    let res;
    try {
      res = await fetch(url, opt);
    } catch {
      throw new ApiError(0, 'Tidak bisa terhubung ke server. Pastikan Apache dan MySQL di XAMPP sudah menyala.');
    }
    let json = null;
    try { json = await res.json(); } catch { /* respons bukan JSON */ }

    if (!res.ok) {
      throw new ApiError(res.status, (json && json.error) || `Terjadi kesalahan (${res.status})`, json && json.errors);
    }
    return json ? json.data : null;
  }

  /** Buat elemen DOM. Anak berupa string selalu dimasukkan sebagai teks. */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    let value;
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') value = v; // diisi setelah <option> ada
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid);
    }
    if (value !== undefined) el.value = value;
    return el;
  }

  const rupiah = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  const parseYmd = (s) => s.split('-').map(Number);

  const tgl = (s) => {
    const [y, m, d] = parseYmd(s);
    return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  /** Jumlah hari, hari mulai dan selesai sama-sama dihitung (sama dengan backend). */
  const daysBetween = (a, b) => {
    const [y1, m1, d1] = parseYmd(a);
    const [y2, m2, d2] = parseYmd(b);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000) + 1;
  };

  const STATUS_LABEL = {
    menunggu: 'Menunggu', disetujui: 'Disetujui', ditolak: 'Ditolak',
    dipinjam: 'Dipinjam', selesai: 'Selesai', tersedia: 'Tersedia', dibatalkan: 'Dibatalkan',
  };
  const badge = (s) => h('span', { class: `badge ${s}` }, STATUS_LABEL[s] || s);

  /** Bintang rating, mis. ★★★★☆ */
  const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
  const ratingText = (it) => (it.rating_count
    ? `${stars(it.rating_avg)} ${it.rating_avg.toFixed(1)} (${it.rating_count})`
    : 'Belum ada ulasan');
  const waktu = (s) => new Date(s.replace(' ', 'T')).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  let toastTimer;
  function toast(msg, isError = false) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'show' + (isError ? ' error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, 4000);
  }

  let fieldCounter = 0;
  function field(label, input) {
    if (!input.id) input.id = `f${++fieldCounter}`;
    return h('div', { class: 'field' }, h('label', { for: input.id }, label), input);
  }

  function formError(el, err) {
    const lines = [err.message, ...Object.values(err.errors || {})];
    el.replaceChildren(...[...new Set(lines)].map((t) => h('div', {}, t)));
  }

  function table(headers, rows) {
    return h('div', { class: 'table-wrap' },
      h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, headers.map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { 'data-label': headers[i] }, c)))))));
  }

  /** Pasang handler submit yang menonaktifkan tombol selama permintaan berjalan. */
  function onSubmit(msgEl, fn) {
    return async (e) => {
      e.preventDefault();
      msgEl.replaceChildren();
      const btn = e.submitter;
      if (btn) btn.disabled = true;
      try {
        await fn();
      } catch (err) {
        formError(msgEl, err);
      } finally {
        if (btn) btn.disabled = false;
      }
    };
  }

  /* ---------------- Router ---------------- */

  const $app = () => document.getElementById('app');
  const mount = (node) => $app().replaceChildren(node);

  function go(path) {
    if (location.hash === '#' + path) route();
    else location.hash = path;
  }

  function registerView(path, fn, opts = {}) {
    views.push({ re: new RegExp('^' + path.replace(':id', '(\\d+)') + '$'), fn, auth: opts.auth || null });
  }

  function handleError(e) {
    if (e instanceof ApiError && e.status === 401) {
      state.user = null;
      toast('Silakan masuk terlebih dahulu.', true);
      go('/login');
      return;
    }
    mount(h('div', { class: 'empty error' }, e.message || 'Terjadi kesalahan.'));
  }

  /* ---------- Efek visual: muncul saat di-scroll, hitung naik, kartu miring ---------- */
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fx(root) {
    root.querySelectorAll('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count) || 0;
      if (reduceMotion || to === 0) { el.textContent = String(to); return; }
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 900);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const targets = root.querySelectorAll('.why-item, .how-step, .cta, .section-title, .panel, .detail');
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    targets.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', `${(i % 4) * 70}ms`); io.observe(el); });
  }
  document.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const c = e.target.closest && e.target.closest('.card');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--rx', `${(-(e.clientY - r.top) / r.height + 0.5) * 6}deg`);
    c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  const prog = document.getElementById('progress');
  addEventListener('scroll', () => {
    if (!prog) return;
    const m = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`;
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const hero = e.target.closest && e.target.closest('.hero');
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    hero.style.setProperty('--sx', `${e.clientX - r.left}px`);
    hero.style.setProperty('--sy', `${e.clientY - r.top}px`);
  });
  document.addEventListener('pointerout', (e) => {
    const c = e.target.closest && e.target.closest('.card');
    if (c) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
  });

  async function route() {
    const token = ++routeToken;
    const path = location.hash.replace(/^#/, '') || '/';
    renderNav();

    const view = views.find((v) => v.re.test(path));
    if (!view) { mount(h('div', { class: 'empty' }, 'Halaman tidak ditemukan.')); return; }
    if (view.auth && !state.user) { go('/login'); return; }
    if (view.auth === 'admin' && state.user.role !== 'admin') {
      mount(h('div', { class: 'empty' }, 'Halaman ini khusus admin.'));
      return;
    }

    mount(h('div', { class: 'skel-wrap', 'aria-label': 'Memuat' }, h('div', { class: 'skel skel-hero' }), h('div', { class: 'skel-row' }, h('div', { class: 'skel' }), h('div', { class: 'skel' }), h('div', { class: 'skel' }))));
    try {
      const node = await view.fn(...path.match(view.re).slice(1));
      if (token === routeToken) { mount(node); fx(node); }
    } catch (e) {
      if (token === routeToken) handleError(e);
    }
  }

  const initial = (name) => String(name || '?').trim().charAt(0).toUpperCase();

  function renderNav() {
    const cur = location.hash || '#/';
    const link = (href, label) => h('a', { href, 'aria-current': cur === href ? 'page' : null }, label);
    const items = [link('#/', 'Katalog')];

    if (state.user) {
      items.push(link('#/barang-saya', 'Barang Saya'), link('#/permintaan', 'Permintaan Masuk'), link('#/riwayat', 'Riwayat Saya'));
      if (state.user.role === 'admin') items.push(link('#/admin', 'Admin'));
      items.push(
        h('span', { class: 'who' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, initial(state.user.nama)), state.user.nama),
        h('button', { class: 'btn btn-light', type: 'button', onclick: logout }, 'Keluar'));
    } else {
      items.push(link('#/login', 'Masuk'), h('a', { class: 'btn btn-primary', href: '#/register' }, 'Daftar'));
    }
    const nav = document.getElementById('nav');
    nav.replaceChildren(...items);
    nav.classList.remove('open');
    const t = document.getElementById('navToggle');
    if (t) t.setAttribute('aria-expanded', 'false');
  }

  async function logout() {
    try { await api('logout', { method: 'POST' }); } catch { /* tetap keluar di sisi klien */ }
    state.user = null;
    toast('Kamu sudah keluar.');
    go('/');
  }

  /* ---------------- Halaman: katalog & detail ---------------- */

  const isHttpUrl = (s) => typeof s === 'string' && /^https?:\/\//i.test(s);

  // Gambar bawaan per kategori (folder img/) dipakai jika pemilik tidak memasang foto.
  const CAT_IMG = {
    elektronik: 'elektronik', fotografi: 'fotografi', outdoor: 'outdoor',
    peralatan: 'peralatan', olahraga: 'olahraga', buku: 'buku',
  };
  const catImg = (nama) => `img/${CAT_IMG[String(nama || '').toLowerCase()] || 'umum'}.svg`;
  const CAT_ICON = { Elektronik: '💡', Fotografi: '📷', Outdoor: '⛺', Peralatan: '🔧', Olahraga: '🚴', Buku: '📚' };

  function itemImage(it) {
    return isHttpUrl(it.foto)
      ? h('img', { src: it.foto, alt: it.nama_barang, loading: 'lazy', referrerpolicy: 'no-referrer',
        onerror: (e) => { e.currentTarget.onerror = null; e.currentTarget.src = catImg(it.nama_kategori); } })
      : h('img', { src: catImg(it.nama_kategori), alt: it.nama_barang, loading: 'lazy' });
  }

  const ratingLine = (it) => (it.rating_count
    ? h('span', { class: 'rating', title: `${it.rating_count} ulasan` }, `★ ${it.rating_avg.toFixed(1)} `, h('span', { class: 'none' }, `(${it.rating_count})`))
    : h('span', { class: 'rating' }, h('span', { class: 'none' }, '☆ Baru')));

  function itemCard(it) {
    return h('a', { class: 'card', href: `#/item/${it.id}`, 'data-cat': String(it.nama_kategori || '').toLowerCase() },
      h('div', { class: 'card-img' }, itemImage(it), badge(it.status)),
      h('div', { class: 'card-body' },
        h('span', { class: 'category' }, it.nama_kategori || 'Lainnya'),
        h('h3', {}, it.nama_barang),
        h('div', { class: 'owner' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, initial(it.owner_nama)), it.owner_nama),
        h('div', { class: 'card-foot' },
          h('p', { class: 'price' }, rupiah(it.harga_per_hari), h('small', {}, ' / hari')),
          ratingLine(it))));
  }

  registerView('/', async () => {
    const grid = h('div', { class: 'grid' });
    const q = h('input', { type: 'search', placeholder: 'Cari kamera, tenda, buku…', 'aria-label': 'Cari barang' });
    let catId = '';
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Kategori' });

    function drawChips() {
      const mk = (id, label, cat) => h('button', {
        class: 'chip', type: 'button', 'data-cat': cat || '', 'aria-pressed': String(catId === String(id)),
        onclick: () => { catId = String(id); drawChips(); safeLoad(); },
      }, label);
      chips.replaceChildren(mk('', 'Semua'),
        ...state.categories.map((c) => mk(c.id, `${CAT_ICON[c.nama_kategori] || '📦'} ${c.nama_kategori}`, String(c.nama_kategori).toLowerCase())));
    }

    async function load() {
      const rows = await api('items', { query: { q: q.value.trim(), category: catId } });
      grid.replaceChildren(...(rows.length
        ? rows.map(itemCard)
        : [h('div', { class: 'empty' }, 'Barang tidak ditemukan. Coba kata kunci atau kategori lain.')]));
      return rows;
    }
    const safeLoad = () => load().catch(handleError);

    let timer;
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(safeLoad, 300); });
    drawChips();

    const all = await load();
    const owners = new Set(all.map((i) => i.owner_id)).size;

    const cnt = (n) => h('strong', { 'data-count': String(n) }, '0');
    const hero = h('section', { class: 'hero' },
      h('i', { class: 'blob b1', 'aria-hidden': 'true' }), h('i', { class: 'blob b2', 'aria-hidden': 'true' }),
      h('div', {},
        h('span', { class: 'hero-tag' }, '🤝 Marketplace peminjaman barang'),
        h('h1', {}, 'Pinjam apa aja, ', h('span', {}, 'jadi gampang.')),
        h('p', {}, 'Butuh kamera, tenda, atau proyektor sebentar saja? Pinjam dari orang di sekitarmu, tanpa perlu membeli.'),
        h('form', { class: 'hero-search', onsubmit: (e) => { e.preventDefault(); safeLoad(); document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' }); } },
          q, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Cari')),
        h('div', { class: 'hero-stats' },
          h('div', {}, cnt(all.length), h('span', {}, 'barang tersedia')),
          h('div', {}, cnt(owners), h('span', {}, 'pemilik aktif')),
          h('div', {}, cnt(state.categories.length), h('span', {}, 'kategori')))),
      h('div', { class: 'hero-art', 'aria-hidden': 'true' },
        h('img', { src: 'img/fotografi.svg', alt: '' }), h('img', { src: 'img/outdoor.svg', alt: '' }),
        h('img', { src: 'img/olahraga.svg', alt: '' }), h('img', { src: 'img/buku.svg', alt: '' })));

    const tick = state.categories.map((c) => `${CAT_ICON[c.nama_kategori] || '📦'} ${c.nama_kategori}`);
    const strip = h('div', { class: 'marquee', 'aria-hidden': 'true' },
      h('div', { class: 'marquee-track' }, ...[...tick, ...tick, ...tick, ...tick].map((t) => h('span', {}, t))));

    const why = h('div', {},
      h('div', { class: 'section-title' }, h('h2', {}, 'Kenapa PinjamKuy?')),
      h('div', { class: 'why' },
        ...[['💸', 'Hemat', 'Cukup bayar sewa harian, tidak perlu beli barang yang jarang dipakai.'],
          ['💬', 'Chat langsung', 'Atur serah-terima dengan pemilik lewat chat di dalam aplikasi.'],
          ['⭐', 'Ulasan jujur', 'Rating dan ulasan dari peminjam sebelumnya bantu kamu memilih.'],
          ['🔒', 'Aman dan jelas', 'Status pinjaman tercatat: menunggu, disetujui, dipinjam, selesai.']]
          .map(([ic, t, d]) => h('div', { class: 'why-item' }, h('div', { class: 'why-ic' }, ic), h('h3', {}, t), h('p', {}, d)))));

    const how = h('div', {},
      h('div', { class: 'section-title' }, h('h2', {}, 'Cara kerjanya')),
      h('div', { class: 'how' },
        h('div', { class: 'how-step' }, h('div', { class: 'no' }, '1'), h('h3', {}, 'Cari barang'), h('p', {}, 'Telusuri katalog, lihat harga, rating, dan ulasan peminjam lain.')),
        h('div', { class: 'how-step' }, h('div', { class: 'no' }, '2'), h('h3', {}, 'Ajukan dan ngobrol'), h('p', {}, 'Pilih tanggal, tunggu persetujuan pemilik, lalu chat untuk atur serah-terima.')),
        h('div', { class: 'how-step' }, h('div', { class: 'no' }, '3'), h('h3', {}, 'Pakai lalu kembalikan'), h('p', {}, 'Setelah selesai, beri ulasan supaya peminjam berikutnya lebih yakin.'))));

    const cta = state.user ? null : h('section', { class: 'cta' },
      h('div', {}, h('h2', {}, 'Punya barang yang jarang dipakai?'), h('p', {}, 'Pasang di PinjamKuy dan biarkan orang lain memanfaatkannya.')),
      h('a', { class: 'btn btn-light btn-lg', href: '#/register' }, 'Daftar gratis'));

    return h('div', {},
      hero, strip,
      h('div', { class: 'section-title', id: 'katalog' }, h('h2', {}, 'Katalog Barang')),
      chips, grid, why, how, cta);
  });

  /** UC-07 Ajukan Peminjaman */
  function loanForm(it) {
    const mulai = h('input', { type: 'date', min: todayStr(), required: true });
    const selesai = h('input', { type: 'date', min: todayStr(), required: true });
    const total = h('p', { class: 'total' }, 'Pilih tanggal untuk melihat total biaya.');
    const msg = h('div', { class: 'form-msg', role: 'alert' });

    function recalc() {
      if (mulai.value && selesai.value && selesai.value >= mulai.value) {
        const d = daysBetween(mulai.value, selesai.value);
        total.textContent = `${d} hari × ${rupiah(it.harga_per_hari)} = ${rupiah(d * it.harga_per_hari)}`;
      } else {
        total.textContent = 'Pilih tanggal untuk melihat total biaya.';
      }
    }
    mulai.addEventListener('change', () => {
      selesai.min = mulai.value || todayStr();
      recalc();
    });
    selesai.addEventListener('change', recalc);

    return h('form', {
      class: 'loan-box',
      onsubmit: onSubmit(msg, async () => {
        await api('loans', {
          method: 'POST',
          body: { item_id: it.id, tanggal_mulai: mulai.value, tanggal_selesai: selesai.value },
        });
        toast('Pengajuan terkirim. Menunggu persetujuan pemilik.');
        go('/riwayat');
      }),
    },
      h('h2', {}, 'Ajukan Peminjaman'),
      h('div', { class: 'two' }, field('Tanggal mulai', mulai), field('Tanggal selesai', selesai)),
      total, msg,
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Ajukan Peminjaman'));
  }

  registerView('/item/:id', async (id) => {
    const it = await api(`items/${id}`);

    let loanBlock;
    if (!state.user) {
      loanBlock = h('p', { class: 'loan-box muted' }, 'Masuk dulu untuk mengajukan peminjaman. ', h('a', { href: '#/login' }, 'Masuk'));
    } else if (state.user.id === it.owner_id) {
      loanBlock = h('p', { class: 'loan-box muted' }, 'Ini barang milikmu.');
    } else {
      loanBlock = loanForm(it);
    }

    const booked = it.booked.length
      ? h('div', { class: 'notice' },
        h('strong', {}, 'Sudah dipesan pada tanggal:'),
        h('ul', {}, it.booked.map((b) => h('li', {}, `${tgl(b.tanggal_mulai)} – ${tgl(b.tanggal_selesai)}`))))
      : null;

    return h('section', {},
      h('p', { class: 'crumbs' }, h('a', { href: '#/' }, 'Katalog'), ' › ', it.nama_kategori || 'Lainnya', ' › ', it.nama_barang),
      h('div', { class: 'detail' },
        h('div', { class: 'detail-image' }, itemImage(it)),
        h('div', { class: 'panel' },
          h('div', { class: 'row' }, h('span', { class: 'category' }, it.nama_kategori || 'Lainnya'), badge(it.status)),
          h('h1', {}, it.nama_barang),
          h('p', { class: 'price big' }, `${rupiah(it.harga_per_hari)} / hari`),
          h('p', { class: 'rating' }, it.rating_count ? `★ ${it.rating_avg.toFixed(1)} · ${it.rating_count} ulasan` : 'Belum ada ulasan'),
          h('p', { class: 'desc' }, it.deskripsi || 'Tidak ada deskripsi.'),
          h('dl', { class: 'facts' },
            h('dt', {}, 'Kondisi'), h('dd', {}, it.kondisi),
            h('dt', {}, 'Pemilik'), h('dd', {}, it.owner_nama)),
          booked,
          loanBlock),
        h('div', { class: 'panel reviews' },
          h('h2', {}, 'Ulasan Peminjam'),
          it.ulasan.length
            ? it.ulasan.map((u) => h('div', { class: 'review' },
              h('div', { class: 'row' }, h('strong', {}, u.peminjam_nama), h('span', { class: 'rating' }, stars(u.rating))),
              u.komentar ? h('p', {}, u.komentar) : null,
              h('small', { class: 'muted' }, waktu(u.created_at))))
            : h('p', { class: 'muted' }, 'Belum ada ulasan untuk barang ini.'))));
  });

  /* ---------------- Halaman: akun ---------------- */

  function authLayout(title, points, form) {
    return h('div', { class: 'auth' },
      h('aside', { class: 'auth-side' }, h('h2', {}, title), h('ul', {}, points.map((p) => h('li', {}, p)))),
      form);
  }

  /* Link masuk otomatis untuk dosen penilai (akun demo, bukan admin). */
  async function demoLogin(email, label) {
    if (state.user) { try { await api('logout', { method: 'POST' }); } catch { /* lanjut */ } state.user = null; }
    state.user = await api('login', { method: 'POST', body: { email, password: 'user12345' } });
    toast(`Masuk otomatis sebagai ${label}.`);
    go('/');
    return h('div', { class: 'empty' }, 'Masuk otomatis…');
  }
  registerView('/dosen', () => demoLogin('dani@pinjamkuy.id', 'Peminjam (Dani)'));
  registerView('/dosen-pemilik', () => demoLogin('budi@pinjamkuy.id', 'Pemilik barang (Budi)'));

  registerView('/login', async () => {
    if (state.user) return h('div', { class: 'empty' }, 'Kamu sudah masuk. ', h('a', { href: '#/' }, 'Ke katalog'));

    const msg = h('div', { class: 'form-msg', role: 'alert' });
    const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
    const pass = h('input', { type: 'password', required: true, autocomplete: 'current-password' });

    return authLayout('Selamat datang kembali', ['Pinjam barang tanpa perlu membeli', 'Chat langsung dengan pemilik', 'Lihat rating dan ulasan'], h('form', {
      class: 'panel',
      onsubmit: onSubmit(msg, async () => {
        state.user = await api('login', { method: 'POST', body: { email: email.value, password: pass.value } });
        toast(`Halo, ${state.user.nama}!`);
        go('/');
      }),
    },
      h('h1', {}, 'Masuk'),
      field('Email', email), field('Password', pass), msg,
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Masuk'),
      h('p', { class: 'muted' }, 'Belum punya akun? ', h('a', { href: '#/register' }, 'Daftar'))));
  });

  registerView('/register', async () => {
    if (state.user) return h('div', { class: 'empty' }, 'Kamu sudah masuk. ', h('a', { href: '#/' }, 'Ke katalog'));

    const msg = h('div', { class: 'form-msg', role: 'alert' });
    const nama = h('input', { type: 'text', required: true, maxlength: 100, autocomplete: 'name' });
    const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
    const hp = h('input', { type: 'tel', placeholder: '08123456789 (opsional)', autocomplete: 'tel' });
    const pass = h('input', { type: 'password', required: true, minlength: 8, maxlength: 72, autocomplete: 'new-password' });

    return authLayout('Gabung PinjamKuy', ['Gratis dan cepat', 'Pasang barangmu dan dapatkan penghasilan tambahan', 'Aman: password disimpan terenkripsi'], h('form', {
      class: 'panel',
      onsubmit: onSubmit(msg, async () => {
        await api('register', {
          method: 'POST',
          body: { nama: nama.value, email: email.value, no_hp: hp.value, password: pass.value },
        });
        toast('Registrasi berhasil. Silakan masuk.');
        go('/login');
      }),
    },
      h('h1', {}, 'Daftar'),
      field('Nama lengkap', nama), field('Email', email), field('Nomor HP', hp), field('Password (minimal 8 karakter)', pass), msg,
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Daftar'),
      h('p', { class: 'muted' }, 'Sudah punya akun? ', h('a', { href: '#/login' }, 'Masuk'))));
  });

  /* ---------------- Halaman: peminjam ---------------- */

  const periode = (l) => `${tgl(l.tanggal_mulai)} – ${tgl(l.tanggal_selesai)}`;

  const chatOpen = (l) => !['ditolak', 'dibatalkan'].includes(l.status);

  async function batalkan(loan, btn) {
    if (!confirm(`Batalkan pengajuan "${loan.nama_barang}"?`)) return;
    btn.disabled = true;
    try {
      await api(`loans/${loan.id}`, { method: 'PATCH', body: { action: 'batalkan' } });
      toast('Pengajuan dibatalkan.');
    } catch (e) {
      if (e.status === 401) { handleError(e); return; }
      toast(e.message, true);
    }
    route();
  }

  function riwayatActions(l) {
    const a = [];
    if (l.status === 'menunggu') {
      a.push(h('button', { class: 'btn btn-danger', type: 'button', onclick: (ev) => batalkan(l, ev.currentTarget) }, 'Batalkan'));
    }
    if (['disetujui', 'dipinjam'].includes(l.status) && !l.sudah_bayar) {
      a.push(h('a', { class: 'btn btn-primary', href: `#/bayar/${l.id}` }, 'Bayar'));
    }
    if (l.status === 'selesai' && !l.sudah_diulas) {
      a.push(h('a', { class: 'btn btn-success', href: `#/ulas/${l.id}` }, 'Beri ulasan'));
    }
    a.push(h('a', { class: 'btn btn-light', href: `#/chat/${l.id}` }, 'Chat'));
    return h('div', { class: 'actions' }, a);
  }

  registerView('/riwayat', async () => {
    const rows = await api('loans/mine');
    return h('section', {},
      h('h1', {}, 'Riwayat Peminjaman Saya'),
      rows.length
        ? table(['Barang', 'Pemilik', 'Tanggal', 'Total', 'Status', 'Bayar', 'Kontak pemilik', 'Aksi'], rows.map((l) => [
          h('a', { href: `#/item/${l.item_id}` }, l.nama_barang),
          l.owner_nama, periode(l), rupiah(l.total_biaya), badge(l.status),
          l.sudah_bayar ? 'Lunas' : '-', l.kontak_pemilik || '-', riwayatActions(l),
        ]))
        : h('div', { class: 'empty' }, 'Belum ada peminjaman. ', h('a', { href: '#/' }, 'Cari barang untuk dipinjam')),
      h('p', { class: 'muted' }, 'Kamu bisa membatalkan pengajuan selama pemilik belum menjawab. Bayar setelah disetujui. Ulasan bisa diberikan setelah barang dikembalikan.'));
  }, { auth: 'user' });

  /* ---------------- Halaman: chat, bayar, ulasan (Sprint 4) ---------------- */

  const loanTitle = (l) => h('div', { class: 'panel' },
    h('div', { class: 'row' }, h('strong', {}, l.nama_barang), badge(l.status)),
    h('p', { class: 'muted' }, `${periode(l)} · ${rupiah(l.total_biaya)} · Pemilik: ${l.owner_nama} · Peminjam: ${l.borrower_nama}`));

  registerView('/chat/:id', async (id) => {
    const loan = await api(`loans/${id}`);
    const list = h('div', { class: 'chat-list', role: 'log', 'aria-live': 'polite' });
    const msg = h('div', { class: 'form-msg', role: 'alert' });
    let lastId = 0;
    let timer;

    function addMessages(rows) {
      if (!rows.length) return;
      list.querySelector('.empty-chat')?.remove();
      const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      for (const m of rows) {
        lastId = Math.max(lastId, m.id);
        list.append(h('div', { class: 'bubble ' + (m.dari_saya ? 'me' : 'them') },
          h('small', {}, m.dari_saya ? 'Kamu' : m.sender_nama),
          h('p', {}, m.isi_pesan),
          h('small', { class: 'time' }, waktu(m.created_at))));
      }
      if (nearBottom || rows.some((m) => m.dari_saya)) list.scrollTop = list.scrollHeight;
    }

    async function poll() {
      if (!location.hash.startsWith(`#/chat/${id}`)) return; // halaman sudah ditinggalkan
      try { addMessages(await api(`loans/${id}/messages`, { query: { after: lastId } })); } catch { /* coba lagi nanti */ }
      timer = setTimeout(poll, 4000);
    }

    const input = h('input', { type: 'text', maxlength: 1000, required: true, placeholder: 'Tulis pesan…', 'aria-label': 'Pesan', autocomplete: 'off' });
    const form = chatOpen(loan)
      ? h('form', {
        class: 'chat-form',
        onsubmit: onSubmit(msg, async () => {
          const m = await api(`loans/${id}/messages`, { method: 'POST', body: { isi_pesan: input.value } });
          input.value = '';
          addMessages([m]);
        }),
      }, input, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Kirim'))
      : h('p', { class: 'muted' }, 'Chat ditutup karena pengajuan ini sudah ' + loan.status + '.');

    addMessages(await api(`loans/${id}/messages`));
    if (!list.childElementCount) list.append(h('p', { class: 'muted empty-chat' }, 'Belum ada pesan. Mulai percakapan!'));
    timer = setTimeout(poll, 4000);
    window.addEventListener('hashchange', () => clearTimeout(timer), { once: true });

    const back = state.user.id === loan.owner_id ? '#/permintaan' : '#/riwayat';
    return h('section', {},
      h('p', { class: 'back' }, h('a', { href: back }, '← Kembali')),
      h('h1', {}, 'Chat Peminjaman'),
      loanTitle(loan),
      list,
      msg, form);
  }, { auth: 'user' });

  registerView('/bayar/:id', async (id) => {
    const [loan, methods] = await Promise.all([api(`loans/${id}`), api('payment-methods')]);
    if (state.user.id !== loan.borrower_id) return h('div', { class: 'empty' }, 'Hanya peminjam yang bisa membayar.');
    if (loan.sudah_bayar) return h('div', { class: 'empty' }, 'Peminjaman ini sudah dibayar. ', h('a', { href: '#/riwayat' }, 'Kembali ke riwayat'));
    if (!['disetujui', 'dipinjam'].includes(loan.status)) {
      return h('div', { class: 'empty' }, 'Pembayaran baru bisa dilakukan setelah pengajuan disetujui. ', h('a', { href: '#/riwayat' }, 'Kembali'));
    }

    const msg = h('div', { class: 'form-msg', role: 'alert' });
    const box = h('section', {});
    const radios = methods.map((m, i) => h('label', { class: 'pay-option' },
      h('input', { type: 'radio', name: 'metode', value: m.id, checked: i === 0 }), ' ', m.label));

    const form = h('form', {
      class: 'panel narrow',
      onsubmit: onSubmit(msg, async () => {
        const chosen = form.querySelector('input[name=metode]:checked');
        const r = await api(`loans/${id}/pay`, { method: 'POST', body: { metode: chosen ? chosen.value : '' } });
        toast('Pembayaran tercatat.');
        box.replaceChildren(
          h('h1', {}, 'Pembayaran Berhasil'),
          h('div', { class: 'panel narrow receipt' },
            h('p', {}, `Metode: ${r.metode}`),
            h('p', {}, `Jumlah: ${rupiah(r.jumlah)}`),
            h('p', {}, 'Kode: ', h('strong', {}, r.kode)),
            h('p', { class: 'muted' }, 'Ini pembayaran simulasi untuk tugas kuliah. Tidak ada uang sungguhan yang berpindah.'),
            h('a', { class: 'btn btn-primary', href: '#/riwayat' }, 'Kembali ke riwayat')));
      }),
    },
      h('h2', { style: 'margin-top:0' }, 'Pilih Metode Pembayaran'),
      h('p', { class: 'total' }, `Total yang dibayar: ${rupiah(loan.total_biaya)}`),
      h('div', { class: 'pay-list' }, radios), msg,
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Bayar Sekarang'),
      h('p', { class: 'muted' }, 'Pembayaran ini hanya simulasi (tidak memakai uang sungguhan).'));

    box.append(h('p', { class: 'back' }, h('a', { href: '#/riwayat' }, '← Kembali')), h('h1', {}, 'Pembayaran'), loanTitle(loan), form);
    return box;
  }, { auth: 'user' });

  registerView('/ulas/:id', async (id) => {
    const loan = await api(`loans/${id}`);
    if (state.user.id !== loan.borrower_id) return h('div', { class: 'empty' }, 'Hanya peminjam yang bisa memberi ulasan.');
    if (loan.status !== 'selesai') return h('div', { class: 'empty' }, 'Ulasan baru bisa diberikan setelah barang dikembalikan. ', h('a', { href: '#/riwayat' }, 'Kembali'));
    if (loan.sudah_diulas) return h('div', { class: 'empty' }, 'Kamu sudah memberi ulasan. ', h('a', { href: `#/item/${loan.item_id}` }, 'Lihat barang'));

    const msg = h('div', { class: 'form-msg', role: 'alert' });
    const rating = h('select', { required: true, 'aria-label': 'Rating' },
      [5, 4, 3, 2, 1].map((n) => h('option', { value: n }, `${stars(n)}  (${n})`)));
    const komentar = h('textarea', { rows: 4, maxlength: 1000, placeholder: 'Ceritakan pengalamanmu (opsional)' });

    return h('section', {},
      h('p', { class: 'back' }, h('a', { href: '#/riwayat' }, '← Kembali')),
      h('h1', {}, 'Beri Ulasan'),
      loanTitle(loan),
      h('form', {
        class: 'panel narrow',
        onsubmit: onSubmit(msg, async () => {
          await api(`loans/${id}/review`, { method: 'POST', body: { rating: Number(rating.value), komentar: komentar.value } });
          toast('Terima kasih atas ulasanmu!');
          go(`/item/${loan.item_id}`);
        }),
      },
        field('Rating', rating), field('Komentar', komentar), msg,
        h('button', { class: 'btn btn-primary', type: 'submit' }, 'Kirim Ulasan')));
  }, { auth: 'user' });

  /* ---------------- Halaman: pemilik ---------------- */

  /** UC-11 Setujui atau Tolak Pengajuan, plus serah-terima dan pengembalian. */
  const ACTIONS = {
    menunggu: [['setujui', 'Setujui', 'btn-success'], ['tolak', 'Tolak', 'btn-danger']],
    disetujui: [['serahkan', 'Barang diserahkan', 'btn-primary']],
    dipinjam: [['kembalikan', 'Barang dikembalikan', 'btn-dark']],
  };

  async function act(loan, action, label, btn) {
    if (action === 'tolak' && !confirm(`Tolak pengajuan ${loan.borrower_nama} untuk "${loan.nama_barang}"?`)) return;
    btn.disabled = true;
    try {
      await api(`loans/${loan.id}`, { method: 'PATCH', body: { action } });
      toast(`Berhasil: ${label}`);
    } catch (e) {
      if (e.status === 401) { handleError(e); return; }
      toast(e.message, true);
    }
    route(); // muat ulang daftar, juga setelah gagal karena status bisa saja sudah berubah
  }

  registerView('/permintaan', async () => {
    const rows = await api('loans/incoming');
    return h('section', {},
      h('h1', {}, 'Permintaan Peminjaman Masuk'),
      rows.length
        ? table(['Barang', 'Peminjam', 'Tanggal', 'Total', 'Status', 'Bayar', 'Kontak peminjam', 'Aksi'], rows.map((l) => [
          l.nama_barang, l.borrower_nama, periode(l), rupiah(l.total_biaya), badge(l.status),
          l.sudah_bayar ? 'Lunas' : '-', l.kontak_peminjam || '-',
          h('div', { class: 'actions' },
            (ACTIONS[l.status] || []).map(([action, label, cls]) =>
              h('button', { class: `btn ${cls}`, type: 'button', onclick: (ev) => act(l, action, label, ev.currentTarget) }, label)),
            h('a', { class: 'btn btn-light', href: `#/chat/${l.id}` }, 'Chat')),
        ]))
        : h('div', { class: 'empty' }, 'Belum ada permintaan untuk barang milikmu.'));
  }, { auth: 'user' });

  registerView('/barang-saya', async () => {
    const rows = await api('items', { query: { mine: '1' } });

    const msg = h('div', { class: 'form-msg', role: 'alert' });
    const nama = h('input', { type: 'text', required: true, maxlength: 150 });
    const kat = h('select', { required: true },
      h('option', { value: '' }, 'Pilih kategori'),
      state.categories.map((c) => h('option', { value: c.id }, c.nama_kategori)));
    const kond = h('select', {}, ['baik', 'baru', 'cukup'].map((k) => h('option', { value: k }, k)));
    const harga = h('input', { type: 'number', min: 1, step: 1, required: true, inputmode: 'numeric' });
    const foto = h('input', { type: 'url', placeholder: 'https://… (opsional)' });
    const desk = h('textarea', { rows: 3, maxlength: 2000 });

    const form = h('form', {
      class: 'panel',
      onsubmit: onSubmit(msg, async () => {
        await api('items', {
          method: 'POST',
          body: {
            nama_barang: nama.value, category_id: Number(kat.value), kondisi: kond.value,
            harga_per_hari: Number(harga.value), foto: foto.value, deskripsi: desk.value,
          },
        });
        toast('Barang ditambahkan ke katalog.');
        route();
      }),
    },
      h('h2', { style: 'margin-top:0' }, 'Tambah Barang'),
      field('Nama barang', nama), field('Kategori', kat),
      h('div', { class: 'two' }, field('Kondisi', kond), field('Harga / hari (Rp)', harga)),
      field('URL foto', foto), field('Deskripsi', desk), msg,
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Simpan Barang'));

    return h('section', {},
      h('h1', {}, 'Barang Saya'),
      h('div', { class: 'two-col' },
        form,
        rows.length
          ? table(['Barang', 'Kategori', 'Harga / hari', 'Status'], rows.map((it) => [
            h('a', { href: `#/item/${it.id}` }, it.nama_barang), it.nama_kategori || '-', rupiah(it.harga_per_hari), badge(it.status),
          ]))
          : h('div', { class: 'empty' }, 'Kamu belum memasang barang.')));
  }, { auth: 'user' });

  /* ---------------- Mulai ---------------- */

  // Dipakai admin.js
  window.PinjamKuy = { api, h, table, badge, rupiah, tgl, toast, registerView, state, go };

  async function init() {
    window.addEventListener('hashchange', route);
    const tg = document.getElementById('navToggle');
    if (tg) tg.addEventListener('click', () => {
      const open = document.getElementById('nav').classList.toggle('open');
      tg.setAttribute('aria-expanded', String(open));
    });
    try {
      [state.user, state.categories] = await Promise.all([api('me'), api('categories')]);
    } catch (e) {
      renderNav();
      mount(h('div', { class: 'empty error' }, e.message));
      return;
    }
    route();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
