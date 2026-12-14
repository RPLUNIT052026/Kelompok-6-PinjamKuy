// Black-box: memanggil API PinjamKuy lewat HTTP, mencatat hasil sebagai baris tabel markdown.
const B = process.env.BASE || 'http://127.0.0.1:8044/index.php';
const rows = []; let n = {};
const d = (k) => { const x = new Date(); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
async function client(email, pw) {
  let cookie = '';
  const call = async (route, method = 'GET', body, raw) => {
    const r = await fetch(`${B}?r=${route}`, { method, headers: { 'Content-Type': raw ?? 'application/json', cookie }, body: method === 'GET' ? undefined : (typeof body === 'string' ? body : JSON.stringify(body || {})) });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    let j = null; try { j = await r.json(); } catch {}
    return { s: r.status, j };
  };
  if (email) await call('login', 'POST', { email, password: pw });
  return call;
}
// kelompok: BB-AU, BB-KT, ...
async function t(grp, kls, input, expected, fn) {
  n[grp] = (n[grp] || 0) + 1;
  const id = `BB-${grp}-${String(n[grp]).padStart(2, '0')}`;
  let actual, ok;
  try { [ok, actual] = await fn(); } catch (e) { ok = false; actual = 'ERROR ' + e.message; }
  rows.push({ grp, id, kls, input, expected, actual, status: ok ? 'PASS' : 'FAIL' });
}
const budi = await client('budi@pinjamkuy.id', 'user12345');
const sari = await client('sari@pinjamkuy.id', 'user12345');
const dani = await client('dani@pinjamkuy.id', 'user12345');
const admin = await client('admin@pinjamkuy.id', 'admin12345');
const anon = await client();
const st = (r, code) => [r.s === code, `HTTP ${r.s}`];

/* ---- AU: akun ---- */
await t('AU', 'Valid', 'Login budi@pinjamkuy.id / user12345', '200, data pengguna tanpa password', async () => { const c = await client(); const r = await c('login', 'POST', { email: 'budi@pinjamkuy.id', password: 'user12345' }); return [r.s === 200 && !('password' in r.j.data), `HTTP ${r.s}, tanpa field password`]; });
await t('AU', 'Invalid', 'Login dengan password salah', '401', async () => st(await (await client())('login', 'POST', { email: 'budi@pinjamkuy.id', password: 'salah12345' }), 401));
await t('AU', 'Invalid', 'Login dengan email tidak terdaftar', '401 (pesan sama dengan password salah)', async () => { const r = await (await client())('login', 'POST', { email: 'x@x.id', password: 'user12345' }); return [r.s === 401 && r.j.error === 'Email atau password salah', `HTTP ${r.s}: ${r.j.error}`]; });
await t('AU', 'Invalid', 'Login dengan body kosong', '401', async () => st(await (await client())('login', 'POST', {}), 401));
await t('AU', 'Invalid', 'POST dengan Content-Type bukan JSON', '415', async () => st(await (await client())('login', 'POST', 'email=a', 'text/plain'), 415));
const mk = (o = {}) => ({ nama: 'Uji Coba', email: `uji${Date.now()}${Math.random().toString(36).slice(2, 6)}@mail.id`, password: 'abcdefgh', no_hp: '081234567890', ...o });
await t('AU', 'Valid', 'Registrasi semua field valid', '201', async () => st(await anon('register', 'POST', mk()), 201));
await t('AU', 'Invalid', 'Registrasi dengan email yang sudah dipakai', '422', async () => st(await anon('register', 'POST', mk({ email: 'budi@pinjamkuy.id' })), 422));
await t('AU', 'Invalid', 'Format email salah ("bukan-email")', '422', async () => st(await anon('register', 'POST', mk({ email: 'bukan-email' })), 422));
await t('AU', 'BVA bawah', 'Password 7 karakter', '422', async () => st(await anon('register', 'POST', mk({ password: 'a'.repeat(7) })), 422));
await t('AU', 'BVA bawah', 'Password 8 karakter', '201', async () => st(await anon('register', 'POST', mk({ password: 'a'.repeat(8) })), 201));
await t('AU', 'BVA atas', 'Password 72 karakter', '201', async () => st(await anon('register', 'POST', mk({ password: 'a'.repeat(72) })), 201));
await t('AU', 'BVA atas', 'Password 73 karakter', '422', async () => st(await anon('register', 'POST', mk({ password: 'a'.repeat(73) })), 422));
await t('AU', 'Invalid', 'Nama kosong', '422', async () => st(await anon('register', 'POST', mk({ nama: '' })), 422));
await t('AU', 'BVA atas', 'Nama 100 karakter', '201', async () => st(await anon('register', 'POST', mk({ nama: 'n'.repeat(100) })), 201));
await t('AU', 'BVA atas', 'Nama 101 karakter', '422', async () => st(await anon('register', 'POST', mk({ nama: 'n'.repeat(101) })), 422));
await t('AU', 'Invalid', 'Nomor HP berisi huruf', '422', async () => st(await anon('register', 'POST', mk({ no_hp: '0812abc' })), 422));
await t('AU', 'BVA bawah', 'Nomor HP 7 digit', '422', async () => st(await anon('register', 'POST', mk({ no_hp: '1234567' })), 422));
await t('AU', 'BVA bawah', 'Nomor HP 8 digit', '201', async () => st(await anon('register', 'POST', mk({ no_hp: '12345678' })), 201));
await t('AU', 'Keamanan', 'Registrasi dengan "role":"admin" dalam body', '201, tetapi peran tetap user', async () => { const m = mk({ role: 'admin' }); await anon('register', 'POST', m); const c = await client(m.email, m.password); const r = await c('me'); return [r.j.data.role === 'user', `peran = ${r.j.data.role}`]; });
await t('AU', 'Valid', 'Logout lalu akses /me', 'data = null setelah logout', async () => { const c = await client('dani@pinjamkuy.id', 'user12345'); await c('logout', 'POST'); const r = await c('me'); return [r.j.data === null, `data = ${JSON.stringify(r.j.data)}`]; });

/* ---- KT: katalog ---- */
await t('KT', 'Valid', 'Buka katalog tanpa login', '200, 6 barang contoh', async () => { const r = await anon('items'); return [r.s === 200 && r.j.data.length >= 6, `HTTP ${r.s}, ${r.j.data.length} barang`]; });
await t('KT', 'Valid', 'Cari kata "kamera"', 'Hanya barang yang cocok', async () => { const r = await anon('items&q=kamera'); return [r.j.data.length === 1 && /Kamera/.test(r.j.data[0].nama_barang), `${r.j.data.length} hasil: ${r.j.data[0]?.nama_barang}`]; });
await t('KT', 'Invalid', 'Cari kata yang tidak ada ("zzzz")', '200, daftar kosong', async () => { const r = await anon('items&q=zzzz'); return [r.s === 200 && r.j.data.length === 0, `HTTP ${r.s}, ${r.j.data.length} hasil`]; });
await t('KT', 'Keamanan', 'Cari dengan karakter khusus "%" dan "_"', 'Tidak dianggap wildcard, hasil kosong', async () => { const r = await anon('items&q=%25'); return [r.s === 200 && r.j.data.length === 0, `HTTP ${r.s}, ${r.j.data.length} hasil`]; });
await t('KT', 'Keamanan', 'Cari dengan injeksi SQL (\' OR 1=1 --)', 'Diperlakukan sebagai teks, hasil kosong', async () => { const r = await anon("items&q=" + encodeURIComponent("' OR 1=1 --")); return [r.s === 200 && r.j.data.length === 0, `HTTP ${r.s}, ${r.j.data.length} hasil`]; });
await t('KT', 'Valid', 'Filter kategori Fotografi', 'Hanya barang kategori itu', async () => { const cats = (await anon('categories')).j.data; const id = cats.find(c => c.nama_kategori === 'Fotografi').id; const r = await anon('items&category=' + id); return [r.j.data.length >= 1 && r.j.data.every(i => i.nama_kategori === 'Fotografi'), `${r.j.data.length} barang, semua Fotografi`]; });
await t('KT', 'Valid', 'Detail barang #1', '200 + daftar tanggal terisi + ulasan', async () => { const r = await anon('items/1'); return [r.s === 200 && Array.isArray(r.j.data.booked) && Array.isArray(r.j.data.ulasan), `HTTP ${r.s}`]; });
await t('KT', 'Invalid', 'Detail barang yang tidak ada (#9999)', '404', async () => st(await anon('items/9999'), 404));
await t('KT', 'Invalid', 'Barang Saya (mine=1) tanpa login', '401', async () => st(await anon('items&mine=1'), 401));
await t('KT', 'Valid', 'Barang Saya sebagai Budi', 'Hanya barang milik Budi', async () => { const r = await budi('items&mine=1'); return [r.j.data.length >= 3 && r.j.data.every(i => i.owner_nama === 'Budi Pemilik'), `${r.j.data.length} barang milik Budi`]; });

/* ---- BR: tambah barang ---- */
const ib = (o = {}) => ({ nama_barang: 'Barang Uji', category_id: 1, kondisi: 'baik', harga_per_hari: 10000, ...o });
await t('BR', 'Valid', 'Tambah barang lengkap', '201', async () => st(await sari('items', 'POST', ib()), 201));
await t('BR', 'Invalid', 'Tambah barang tanpa login', '401', async () => st(await anon('items', 'POST', ib()), 401));
await t('BR', 'Invalid', 'Nama barang kosong', '422', async () => st(await sari('items', 'POST', ib({ nama_barang: '' })), 422));
await t('BR', 'BVA bawah', 'Harga 0', '422', async () => st(await sari('items', 'POST', ib({ harga_per_hari: 0 })), 422));
await t('BR', 'BVA bawah', 'Harga 1', '201', async () => st(await sari('items', 'POST', ib({ harga_per_hari: 1 })), 201));
await t('BR', 'BVA atas', 'Harga 100.000.000', '201', async () => st(await sari('items', 'POST', ib({ harga_per_hari: 100000000 })), 201));
await t('BR', 'BVA atas', 'Harga 100.000.001', '422', async () => st(await sari('items', 'POST', ib({ harga_per_hari: 100000001 })), 422));
await t('BR', 'Invalid', 'Harga berupa teks ("murah")', '422', async () => st(await sari('items', 'POST', ib({ harga_per_hari: 'murah' })), 422));
await t('BR', 'Invalid', 'Kondisi tidak dikenal ("rusak")', '422', async () => st(await sari('items', 'POST', ib({ kondisi: 'rusak' })), 422));
await t('BR', 'Invalid', 'Kategori tidak ada (id 999)', '422', async () => st(await sari('items', 'POST', ib({ category_id: 999 })), 422));
await t('BR', 'Keamanan', 'URL foto "javascript:alert(1)"', '422 (hanya http/https)', async () => st(await sari('items', 'POST', ib({ foto: 'javascript:alert(1)' })), 422));
await t('BR', 'Valid', 'URL foto https valid', '201', async () => st(await sari('items', 'POST', ib({ foto: 'https://example.com/a.jpg' })), 201));
await t('BR', 'Keamanan', 'Nama barang berisi tag HTML', 'Tersimpan sebagai teks apa adanya (ditampilkan lewat textContent)', async () => { const r = await sari('items', 'POST', ib({ nama_barang: '<img src=x onerror=alert(1)>' })); return [r.s === 201 && r.j.data.nama_barang === '<img src=x onerror=alert(1)>', `HTTP ${r.s}, teks utuh`]; });

/* ---- PJ: pengajuan ---- */
const pj = (item, a, z) => ({ item_id: item, tanggal_mulai: d(a), tanggal_selesai: d(z) });
let L = {};
await t('PJ', 'Valid', 'Dani ajukan barang #4 (Bor, Rp30.000) 3 hari', '201, total = 3 x 30.000 = 90.000, status menunggu', async () => { const r = await dani('loans', 'POST', pj(4, 1, 3)); L.a = r.j?.data?.id; return [r.s === 201 && r.j.data.total_biaya === 90000 && r.j.data.status === 'menunggu', `HTTP ${r.s}, total ${r.j.data?.total_biaya}, ${r.j.data?.status}`]; });
await t('PJ', 'BVA bawah', 'Tanggal mulai = tanggal selesai (1 hari)', '201, total = 1 hari', async () => { const r = await dani('loans', 'POST', pj(5, 1, 1)); return [r.s === 201 && r.j.data.total_biaya === 60000, `HTTP ${r.s}, total ${r.j.data?.total_biaya}`]; });
await t('PJ', 'BVA atas', 'Lama pinjam tepat 30 hari', '201', async () => st(await dani('loans', 'POST', pj(6, 10, 39)), 201));
await t('PJ', 'BVA atas', 'Lama pinjam 31 hari', '422', async () => st(await dani('loans', 'POST', pj(6, 50, 80)), 422));
await t('PJ', 'BVA bawah', 'Tanggal mulai hari ini', '201', async () => st(await dani('loans', 'POST', pj(3, 0, 0)), 201));
await t('PJ', 'BVA bawah', 'Tanggal mulai kemarin', '422', async () => st(await dani('loans', 'POST', pj(2, -1, 1)), 422));
await t('PJ', 'Invalid', 'Tanggal selesai sebelum tanggal mulai', '422', async () => st(await dani('loans', 'POST', pj(2, 5, 3)), 422));
await t('PJ', 'Invalid', 'Format tanggal salah ("5-12-2026")', '422', async () => st(await dani('loans', 'POST', { item_id: 2, tanggal_mulai: '5-12-2026', tanggal_selesai: d(3) }), 422));
await t('PJ', 'Invalid', 'Tanggal tidak ada di kalender (30 Februari)', '422', async () => st(await dani('loans', 'POST', { item_id: 2, tanggal_mulai: '2027-02-30', tanggal_selesai: '2027-03-02' }), 422));
await t('PJ', 'Invalid', 'Tanggal kosong', '422', async () => st(await dani('loans', 'POST', { item_id: 2 }), 422));
await t('PJ', 'Invalid', 'Barang tidak ada (#9999)', '404', async () => st(await dani('loans', 'POST', pj(9999, 1, 2)), 404));
await t('PJ', 'Invalid', 'item_id bukan angka', '422', async () => st(await dani('loans', 'POST', { item_id: 'abc', tanggal_mulai: d(1), tanggal_selesai: d(2) }), 422));
await t('PJ', 'Invalid', 'Ajukan tanpa login', '401', async () => st(await anon('loans', 'POST', pj(2, 1, 2)), 401));
await t('PJ', 'Aturan bisnis', 'Pemilik meminjam barangnya sendiri', '403', async () => st(await budi('loans', 'POST', pj(1, 1, 2)), 403));
await t('PJ', 'Aturan bisnis', 'Ajukan ulang rentang yang sama saat pengajuan masih menunggu', '409', async () => st(await dani('loans', 'POST', pj(4, 2, 4)), 409));

/* ---- PS: persetujuan & status ---- */
await t('PS', 'Keamanan', 'Peminjam mencoba menyetujui pengajuannya sendiri', '403', async () => st(await dani(`loans/${L.a}`, 'PATCH', { action: 'setujui' }), 403));
await t('PS', 'Keamanan', 'Pemilik barang lain (Budi) menyetujui pengajuan barang Sari', '403', async () => st(await budi(`loans/${L.a}`, 'PATCH', { action: 'setujui' }), 403));
await t('PS', 'Invalid', 'Aksi tidak dikenal ("hapus")', '422', async () => st(await sari(`loans/${L.a}`, 'PATCH', { action: 'hapus' }), 422));
await t('PS', 'Invalid', 'Pengajuan tidak ada (#9999)', '404', async () => st(await sari('loans/9999', 'PATCH', { action: 'setujui' }), 404));
await t('PS', 'Aturan bisnis', 'Kontak peminjam belum terlihat sebelum disetujui', 'Field kontak tidak ada', async () => { const r = await sari('loans/incoming'); const l = r.j.data.find(x => x.id === L.a); return [!('kontak_peminjam' in l), `kontak_peminjam ada? ${'kontak_peminjam' in l}`]; });
await t('PS', 'Aturan bisnis', 'Urutan salah: serahkan sebelum disetujui', '409', async () => st(await sari(`loans/${L.a}`, 'PATCH', { action: 'serahkan' }), 409));
await t('PS', 'Valid', 'Pemilik menyetujui pengajuan', '200, status disetujui', async () => { const r = await sari(`loans/${L.a}`, 'PATCH', { action: 'setujui' }); return [r.s === 200 && r.j.data.status === 'disetujui', `HTTP ${r.s}, ${r.j.data?.status}`]; });
await t('PS', 'Aturan bisnis', 'Kontak terlihat setelah disetujui (kedua pihak)', 'Pemilik melihat HP peminjam, peminjam melihat HP pemilik', async () => { const a = (await sari('loans/incoming')).j.data.find(x => x.id === L.a); const b = (await dani('loans/mine')).j.data.find(x => x.id === L.a); return [a.kontak_peminjam === '081200000004' && b.kontak_pemilik === '081200000003', `peminjam=${a.kontak_peminjam}, pemilik=${b.kontak_pemilik}`]; });
await t('PS', 'Aturan bisnis', 'Setujui dua kali', '409', async () => st(await sari(`loans/${L.a}`, 'PATCH', { action: 'setujui' }), 409));
await t('PS', 'Aturan bisnis', 'Pengajuan lain pada tanggal bentrok dengan yang sudah disetujui', '409', async () => st(await (await client('budi@pinjamkuy.id', 'user12345'))('loans', 'POST', pj(4, 2, 5)), 409));
await t('PS', 'Aturan bisnis', 'Tanggal terisi muncul di detail barang', 'booked berisi rentang tanggal', async () => { const r = await anon('items/4'); return [r.j.data.booked.length >= 1, `${r.j.data.booked.length} rentang`]; });
await t('PS', 'Valid', 'Serahkan barang', '200, status dipinjam, barang jadi "dipinjam"', async () => { const r = await sari(`loans/${L.a}`, 'PATCH', { action: 'serahkan' }); const it = (await anon('items/4')).j.data; return [r.j.data.status === 'dipinjam' && it.status === 'dipinjam', `${r.j.data?.status}; barang ${it.status}`]; });
await t('PS', 'Valid', 'Kembalikan barang', '200, status selesai, barang jadi "tersedia"', async () => { const r = await sari(`loans/${L.a}`, 'PATCH', { action: 'kembalikan' }); const it = (await anon('items/4')).j.data; return [r.j.data.status === 'selesai' && it.status === 'tersedia', `${r.j.data?.status}; barang ${it.status}`]; });
await t('PS', 'Valid', 'Tolak pengajuan', '200, status ditolak', async () => { const r0 = await (await client('budi@pinjamkuy.id', 'user12345'))('loans', 'POST', pj(5, 20, 21)); const r = await sari(`loans/${r0.j.data.id}`, 'PATCH', { action: 'tolak' }); L.tolak = r0.j.data.id; return [r.j.data.status === 'ditolak', r.j.data?.status]; });
await t('PS', 'Aturan bisnis', 'Setujui pengajuan yang sudah ditolak', '409', async () => st(await sari(`loans/${L.tolak}`, 'PATCH', { action: 'setujui' }), 409));
await t('PS', 'Aturan bisnis', 'Barang masih dipinjam: serahkan pengajuan kedua', '409', async () => {
  const bd = await client('budi@pinjamkuy.id', 'user12345');
  const x = await dani('loans', 'POST', pj(6, 1, 2)); const y = await bd('loans', 'POST', pj(6, 4, 5));
  await sari(`loans/${x.j.data.id}`, 'PATCH', { action: 'setujui' }); await sari(`loans/${y.j.data.id}`, 'PATCH', { action: 'setujui' });
  await sari(`loans/${x.j.data.id}`, 'PATCH', { action: 'serahkan' });
  const r = await sari(`loans/${y.j.data.id}`, 'PATCH', { action: 'serahkan' }); return st(r, 409); });
await t('PS', 'Valid', 'Riwayat peminjam & permintaan masuk dapat dimuat', '200', async () => { const a = await dani('loans/mine'); const b = await sari('loans/incoming'); return [a.s === 200 && b.s === 200 && a.j.data.length >= 3, `riwayat ${a.j.data.length}, masuk ${b.j.data.length}`]; });
await t('PS', 'Invalid', 'Filter status tidak dikenal pada permintaan masuk', '422', async () => st(await sari('loans/incoming&status=aneh'), 422));
await t('PS', 'Valid', 'Filter status "selesai" pada permintaan masuk', 'Semua baris berstatus selesai', async () => { const r = await sari('loans/incoming&status=selesai'); return [r.j.data.length >= 1 && r.j.data.every(x => x.status === 'selesai'), `${r.j.data.length} baris`]; });

/* ---- S4: batalkan, chat, ulasan, bayar ---- */
const bd = await client('budi@pinjamkuy.id', 'user12345');
const nb = await dani('loans', 'POST', pj(1, 60, 61)); const LB = nb.j.data.id;
await t('S4', 'Keamanan', 'Pemilik mencoba membatalkan pengajuan', '403', async () => st(await bd(`loans/${LB}`, 'PATCH', { action: 'batalkan' }), 403));
await t('S4', 'Valid', 'Peminjam membatalkan pengajuan menunggu', '200, status dibatalkan', async () => { const r = await dani(`loans/${LB}`, 'PATCH', { action: 'batalkan' }); return [r.j.data.status === 'dibatalkan', r.j.data?.status]; });
await t('S4', 'Aturan bisnis', 'Membatalkan pengajuan yang sudah dibatalkan', '409', async () => st(await dani(`loans/${LB}`, 'PATCH', { action: 'batalkan' }), 409));
await t('S4', 'Aturan bisnis', 'Membatalkan pengajuan yang sudah disetujui', '409', async () => { const x = await dani('loans', 'POST', pj(2, 70, 71)); await bd(`loans/${x.j.data.id}`, 'PATCH', { action: 'setujui' }); L.s4 = x.j.data.id; return st(await dani(`loans/${x.j.data.id}`, 'PATCH', { action: 'batalkan' }), 409); });
await t('S4', 'Aturan bisnis', 'Kirim chat pada pengajuan dibatalkan', '409 (chat ditutup)', async () => st(await dani(`loans/${LB}/messages`, 'POST', { isi_pesan: 'halo' }), 409));
const LC = L.s4;
await t('S4', 'Keamanan', 'Orang luar (Sari) membaca chat', '404', async () => st(await sari(`loans/${LC}/messages`), 404));
await t('S4', 'Keamanan', 'Admin membaca chat orang lain', '404', async () => st(await admin(`loans/${LC}/messages`), 404));
await t('S4', 'Invalid', 'Chat tanpa login', '401', async () => st(await anon(`loans/${LC}/messages`), 401));
await t('S4', 'Invalid', 'Pesan kosong / spasi saja', '422', async () => st(await dani(`loans/${LC}/messages`, 'POST', { isi_pesan: '   ' }), 422));
await t('S4', 'BVA atas', 'Pesan 1000 karakter', '201', async () => st(await dani(`loans/${LC}/messages`, 'POST', { isi_pesan: 'x'.repeat(1000) }), 201));
await t('S4', 'BVA atas', 'Pesan 1001 karakter', '422', async () => st(await dani(`loans/${LC}/messages`, 'POST', { isi_pesan: 'x'.repeat(1001) }), 422));
await t('S4', 'Valid', 'Pemilik membalas, peminjam membaca', 'Pesan tampil dengan penanda dari_saya yang benar', async () => { await bd(`loans/${LC}/messages`, 'POST', { isi_pesan: 'Siap kak' }); const r = await dani(`loans/${LC}/messages`); const last = r.j.data.at(-1); return [last.isi_pesan === 'Siap kak' && last.dari_saya === false, `terakhir: "${last.isi_pesan}", dari_saya=${last.dari_saya}`]; });
await t('S4', 'Valid', 'Ambil hanya pesan baru (after=ID)', 'Hanya pesan setelah ID', async () => { const all = (await dani(`loans/${LC}/messages`)).j.data; const r = await dani(`loans/${LC}/messages&after=${all[0].id}`); return [r.j.data.length === all.length - 1, `${r.j.data.length} dari ${all.length}`]; });
await t('S4', 'Aturan bisnis', 'Bayar sebelum disetujui (pengajuan menunggu)', '409', async () => { const x = await dani('loans', 'POST', pj(3, 80, 81)); L.w = x.j.data.id; return st(await dani(`loans/${L.w}/pay`, 'POST', { metode: 'qris' }), 409); });
await t('S4', 'Keamanan', 'Pemilik mencoba membayar', '403', async () => st(await bd(`loans/${LC}/pay`, 'POST', { metode: 'qris' }), 403));
await t('S4', 'Invalid', 'Metode pembayaran tidak dikenal ("bitcoin")', '422', async () => st(await dani(`loans/${LC}/pay`, 'POST', { metode: 'bitcoin' }), 422));
await t('S4', 'Valid', 'Bayar dengan QRIS setelah disetujui', '201, jumlah = total biaya, kode PK-xxxx', async () => { const r = await dani(`loans/${LC}/pay`, 'POST', { metode: 'qris' }); return [r.s === 201 && /^PK-[0-9A-F]{8}$/.test(r.j.data.kode) && r.j.data.simulasi === true, `HTTP ${r.s}, ${r.j.data?.kode}, jumlah ${r.j.data?.jumlah}`]; });
await t('S4', 'Aturan bisnis', 'Bayar dua kali', '409', async () => st(await dani(`loans/${LC}/pay`, 'POST', { metode: 'qris' }), 409));
await t('S4', 'Aturan bisnis', 'Ulasan sebelum status selesai', '409', async () => st(await dani(`loans/${LC}/review`, 'POST', { rating: 5 }), 409));
await bd(`loans/${LC}`, 'PATCH', { action: 'serahkan' }); await bd(`loans/${LC}`, 'PATCH', { action: 'kembalikan' });
await t('S4', 'Keamanan', 'Pemilik memberi ulasan', '403', async () => st(await bd(`loans/${LC}/review`, 'POST', { rating: 5 }), 403));
for (const [v, c, lbl] of [[0, 422, 'BVA bawah'], [6, 422, 'BVA atas'], ['lima', 422, 'Invalid'], [3.5, 422, 'Invalid']])
  await t('S4', lbl, `Rating ${JSON.stringify(v)}`, String(c), async () => st(await dani(`loans/${LC}/review`, 'POST', { rating: v }), c));
await t('S4', 'BVA bawah', 'Rating 1', '201', async () => { const x = await dani('loans', 'POST', pj(2, 90, 91)); await bd(`loans/${x.j.data.id}`, 'PATCH', { action: 'setujui' }); await bd(`loans/${x.j.data.id}`, 'PATCH', { action: 'serahkan' }); await bd(`loans/${x.j.data.id}`, 'PATCH', { action: 'kembalikan' }); return st(await dani(`loans/${x.j.data.id}/review`, 'POST', { rating: 1, komentar: 'kurang' }), 201); });
await t('S4', 'BVA atas', 'Rating 5 + komentar', '201, sudah_diulas = true', async () => { const r = await dani(`loans/${LC}/review`, 'POST', { rating: 5, komentar: 'Mantap' }); return [r.s === 201 && r.j.data.sudah_diulas === true, `HTTP ${r.s}`]; });
await t('S4', 'Aturan bisnis', 'Ulasan kedua untuk peminjaman yang sama', '409', async () => st(await dani(`loans/${LC}/review`, 'POST', { rating: 2 }), 409));
await t('S4', 'Valid', 'Rata-rata rating muncul di detail barang', 'rating_avg = rata-rata ulasan, rating_count = jumlah', async () => { const r = (await anon('items/2')).j.data; return [r.rating_count === 2 && r.rating_avg === 3, `rata-rata ${r.rating_avg} dari ${r.rating_count} ulasan`]; });

/* ---- AD: admin ---- */
await t('AD', 'Keamanan', 'Pengguna biasa membuka admin/stats', '403', async () => st(await dani('admin/stats'), 403));
await t('AD', 'Keamanan', 'Tanpa login membuka admin/users', '401', async () => st(await anon('admin/users'), 401));
await t('AD', 'Valid', 'Admin membuka statistik', '200, ada jumlah status dibatalkan', async () => { const r = await admin('admin/stats'); return [r.s === 200 && 'dibatalkan' in r.j.data.loans_status, `HTTP ${r.s}, ${JSON.stringify(r.j.data.loans_status)}`]; });
await t('AD', 'Keamanan', 'Daftar pengguna admin tidak memuat password', 'Tidak ada field password', async () => { const r = await admin('admin/users'); return [r.s === 200 && r.j.data.every(u => !('password' in u)), `${r.j.data.length} pengguna, tanpa password`]; });
await t('AD', 'Valid', 'Admin membuka semua peminjaman dan barang', '200', async () => { const a = await admin('admin/loans'); const b = await admin('admin/items'); return [a.s === 200 && b.s === 200, `peminjaman ${a.j.data.length}, barang ${b.j.data.length}`]; });
await t('AD', 'Invalid', 'Rute tidak ada', '404', async () => st(await anon('tidak-ada'), 404));
await t('AD', 'Invalid', 'Metode salah (DELETE ke /items)', '405', async () => st(await anon('items', 'DELETE'), 405));

import fs from 'fs';
fs.writeFileSync(process.env.OUT || 'hasil_bb.json', JSON.stringify(rows, null, 1));
const p = rows.filter(r => r.status === 'PASS').length;
console.log(`BB total ${rows.length}, PASS ${p}, FAIL ${rows.length - p}`);
for (const r of rows.filter(r => r.status === 'FAIL')) console.log('FAIL', r.id, r.input, '=>', r.actual);
