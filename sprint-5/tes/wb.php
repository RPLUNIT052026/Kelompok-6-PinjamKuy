<?php
// White-box: memanggil fungsi di api.php langsung dan memeriksa tiap cabang (if/else).
declare(strict_types=1);
define('PINJAMKUY', true);
$root = $argv[1];
require $root . '/config.php';
require $root . '/api.php';

$rows = []; $n = 0;
function wb(string $fn, string $branch, string $input, string $expected, callable $f): void {
    global $rows, $n;
    $n++;
    $id = sprintf('WB-%02d', $n);
    try { [$ok, $actual] = $f(); } catch (Throwable $e) { $ok = false; $actual = 'ERROR ' . $e->getMessage(); }
    $rows[] = compact('id', 'fn', 'branch', 'input', 'expected', 'actual') + ['status' => $ok ? 'PASS' : 'FAIL'];
}
$d = fn(string $s) => parse_date($s);
$T = '2026-12-14';
$j = fn($v) => json_encode($v, JSON_UNESCAPED_UNICODE);

/* parse_date */
wb('parse_date', 'format benar -> objek', "'2026-12-05'", 'DateTimeImmutable', fn() => [parse_date('2026-12-05') instanceof DateTimeImmutable, 'objek tanggal']);
wb('parse_date', 'tanggal tidak ada di kalender -> null', "'2026-02-30'", 'null', fn() => [parse_date('2026-02-30') === null, $j(parse_date('2026-02-30'))]);
wb('parse_date', 'tahun kabisat valid', "'2028-02-29'", 'objek', fn() => [parse_date('2028-02-29') !== null, 'objek tanggal']);
wb('parse_date', 'bukan kabisat -> null', "'2027-02-29'", 'null', fn() => [parse_date('2027-02-29') === null, $j(parse_date('2027-02-29'))]);
wb('parse_date', 'format salah -> null', "'2026-2-3', 'besok', ''", 'null semua', fn() => [parse_date('2026-2-3') === null && parse_date('besok') === null && parse_date('') === null, 'null, null, null']);
/* loan_days */
wb('loan_days', 'tanggal sama = 1 hari', "5 Des - 5 Des", '1', fn() => [loan_days($d('2026-12-05'), $d('2026-12-05')) === 1, (string) loan_days($d('2026-12-05'), $d('2026-12-05'))]);
wb('loan_days', 'lintas bulan dan tahun', "30 Des 2026 - 2 Jan 2027", '4', fn() => [loan_days($d('2026-12-30'), $d('2027-01-02')) === 4, (string) loan_days($d('2026-12-30'), $d('2027-01-02'))]);
wb('loan_days', 'lintas 29 Februari (kabisat)', "28 Feb 2028 - 1 Mar 2028", '3', fn() => [loan_days($d('2028-02-28'), $d('2028-03-01')) === 3, (string) loan_days($d('2028-02-28'), $d('2028-03-01'))]);
/* validate_loan_dates: setiap cabang */
$v = fn($a, $b) => validate_loan_dates($a, $b, $T);
wb('validate_loan_dates', 'cabang: mulai tidak valid', "mulai='abc'", 'error tanggal_mulai', fn() => [isset($v('abc', '2026-12-20')['errors']['tanggal_mulai']), $j(array_keys($v('abc', '2026-12-20')['errors']))]);
wb('validate_loan_dates', 'cabang: mulai < hari ini', "mulai=13 Des (hari ini 14 Des)", 'error tanggal_mulai', fn() => [isset($v('2026-12-13', '2026-12-20')['errors']['tanggal_mulai']), $j(array_keys($v('2026-12-13', '2026-12-20')['errors']))]);
wb('validate_loan_dates', 'batas: mulai = hari ini', "mulai=14 Des", 'tanpa error', fn() => [$v($T, $T)['errors'] === [] && $v($T, $T)['days'] === 1, 'errors=[], days=1']);
wb('validate_loan_dates', 'cabang: selesai tidak valid', "selesai='xyz'", 'error tanggal_selesai', fn() => [isset($v('2026-12-15', 'xyz')['errors']['tanggal_selesai']), $j(array_keys($v('2026-12-15', 'xyz')['errors']))]);
wb('validate_loan_dates', 'cabang: selesai < mulai', "15 Des - 14 Des", 'error tanggal_selesai', fn() => [isset($v('2026-12-15', '2026-12-14')['errors']['tanggal_selesai']), $j(array_keys($v('2026-12-15', '2026-12-14')['errors']))]);
wb('validate_loan_dates', 'batas: tepat 30 hari', "15 Des - 13 Jan (30 hari)", 'tanpa error, days=30', fn() => [$v('2026-12-15', '2027-01-13')['errors'] === [] && $v('2026-12-15', '2027-01-13')['days'] === 30, 'days=' . $v('2026-12-15', '2027-01-13')['days']]);
wb('validate_loan_dates', 'cabang: 31 hari > MAX_LOAN_DAYS', "15 Des - 14 Jan (31 hari)", 'error tanggal_selesai', fn() => [isset($v('2026-12-15', '2027-01-14')['errors']['tanggal_selesai']), $j($v('2026-12-15', '2027-01-14')['errors'])]);
wb('validate_loan_dates', 'dua field salah sekaligus', "mulai='', selesai=''", 'dua error', fn() => [count($v('', '')['errors']) === 2, $j(array_keys($v('', '')['errors']))]);
/* field_str */
wb('field_str', 'string di-trim', "['a'=>'  hai  ']", "'hai'", fn() => [field_str(['a' => '  hai  '], 'a') === 'hai', "'" . field_str(['a' => '  hai  '], 'a') . "'"]);
wb('field_str', 'bukan string -> kosong', "['a'=>123], ['a'=>[]], tanpa kunci", "'' semua", fn() => [field_str(['a' => 123], 'a') === '' && field_str(['a' => []], 'a') === '' && field_str([], 'a') === '', "'', '', ''"]);
/* LOAN_TRANSITIONS */
wb('LOAN_TRANSITIONS', 'tabel alur status lengkap', '5 aksi', 'setujui, tolak, serahkan, kembalikan, batalkan', fn() => [array_keys(LOAN_TRANSITIONS) === ['setujui', 'tolak', 'serahkan', 'kembalikan', 'batalkan'], $j(array_keys(LOAN_TRANSITIONS))]);
wb('LOAN_TRANSITIONS', 'rantai normal menunggu -> selesai', 'setujui -> serahkan -> kembalikan', 'tiap "to" = "from" aksi berikutnya', fn() => [LOAN_TRANSITIONS['setujui']['to'] === LOAN_TRANSITIONS['serahkan']['from'] && LOAN_TRANSITIONS['serahkan']['to'] === LOAN_TRANSITIONS['kembalikan']['from'] && LOAN_TRANSITIONS['kembalikan']['to'] === 'selesai', 'menunggu>disetujui>dipinjam>selesai']);
wb('LOAN_TRANSITIONS', 'hanya "batalkan" oleh peminjam', 'kolom actor', 'batalkan=borrower, lainnya=owner', fn() => [LOAN_TRANSITIONS['batalkan']['actor'] === 'borrower' && count(array_filter(LOAN_TRANSITIONS, fn($t) => $t['actor'] === 'owner')) === 4, '1 borrower, 4 owner']);
wb('LOAN_STATUSES', 'semua tujuan transisi terdaftar sebagai status sah', 'semua "to" dan "from"', 'ada di LOAN_STATUSES', fn() => [count(array_diff(array_merge(array_column(LOAN_TRANSITIONS, 'to'), array_column(LOAN_TRANSITIONS, 'from')), LOAN_STATUSES)) === 0, count(LOAN_STATUSES) . ' status']);
wb('PAYMENT_METHODS', 'metode pembayaran terdaftar', 'qris, va_bca, tunai', 'ada, "bitcoin" tidak ada', fn() => [isset(PAYMENT_METHODS['qris'], PAYMENT_METHODS['va_bca'], PAYMENT_METHODS['tunai']) && !isset(PAYMENT_METHODS['bitcoin']), count(PAYMENT_METHODS) . ' metode']);
/* shape_loan: visibilitas kontak */
$base = ['id' => 1, 'item_id' => 1, 'nama_barang' => 'X', 'harga_per_hari' => 1000, 'owner_id' => 10, 'owner_nama' => 'O', 'borrower_id' => 20, 'borrower_nama' => 'B', 'tanggal_mulai' => '2026-12-15', 'tanggal_selesai' => '2026-12-16', 'total_biaya' => 2000, 'status' => 'disetujui', 'created_at' => '2026-12-14 08:00:00', 'owner_no_hp' => '0811', 'borrower_no_hp' => '0822', 'ulasan_count' => 0, 'bayar_count' => 0];
wb('shape_loan', 'status aktif + peminjam melihat', 'viewer=20 (peminjam), status disetujui', 'kontak_pemilik ada, kontak_peminjam tidak', fn() => [($o = shape_loan($base, 20)) && $o['kontak_pemilik'] === '0811' && !isset($o['kontak_peminjam']), $j(array_filter($o, fn($k) => str_starts_with($k, 'kontak'), ARRAY_FILTER_USE_KEY))]);
wb('shape_loan', 'status aktif + pemilik melihat', 'viewer=10 (pemilik), status dipinjam', 'kontak_peminjam ada, kontak_pemilik tidak', fn() => [($o = shape_loan(['status' => 'dipinjam'] + $base, 10)) && $o['kontak_peminjam'] === '0822' && !isset($o['kontak_pemilik']), $j(array_filter($o, fn($k) => str_starts_with($k, 'kontak'), ARRAY_FILTER_USE_KEY))]);
wb('shape_loan', 'orang ketiga', 'viewer=99', 'tidak ada kontak', fn() => [!isset(shape_loan($base, 99)['kontak_pemilik']) && !isset(shape_loan($base, 99)['kontak_peminjam']), 'tanpa kontak']);
wb('shape_loan', 'tanpa viewer (admin)', 'viewer=null', 'tidak ada kontak', fn() => [!isset(shape_loan($base)['kontak_pemilik']) && !isset(shape_loan($base)['kontak_peminjam']), 'tanpa kontak']);
foreach (['menunggu', 'ditolak', 'selesai', 'dibatalkan'] as $s)
    wb('shape_loan', "status tidak aktif ($s)", "viewer=20, status $s", 'kontak disembunyikan', fn() => [!isset(shape_loan(['status' => $s] + $base, 20)['kontak_pemilik']), 'tanpa kontak']);
wb('shape_loan', 'penanda ulasan dan pembayaran', 'ulasan_count=1, bayar_count=2', 'sudah_diulas=true, sudah_bayar=true', fn() => [($o = shape_loan(['ulasan_count' => 1, 'bayar_count' => 2] + $base, 20)) && $o['sudah_diulas'] === true && $o['sudah_bayar'] === true, $j([$o['sudah_diulas'], $o['sudah_bayar']])]);
wb('shape_loan', 'tipe data angka', 'id, total_biaya dari string', 'int', fn() => [($o = shape_loan(['id' => '7', 'total_biaya' => '2000'] + $base)) && $o['id'] === 7 && $o['total_biaya'] === 2000, 'int']);
/* shape_item */
$it = ['id' => 1, 'nama_barang' => 'X', 'deskripsi' => null, 'kondisi' => 'baik', 'harga_per_hari' => '1000', 'foto' => null, 'status' => 'tersedia', 'category_id' => null, 'nama_kategori' => null, 'owner_id' => '2', 'owner_nama' => 'B'];
wb('shape_item', 'tanpa ulasan', 'rating_avg tidak ada', 'rating_avg=null, rating_count=0', fn() => [($o = shape_item($it)) && $o['rating_avg'] === null && $o['rating_count'] === 0, $j([$o['rating_avg'], $o['rating_count']])]);
wb('shape_item', 'rating dibulatkan 1 desimal', "rating_avg='4.3333'", '4.3', fn() => [shape_item(['rating_avg' => '4.3333', 'rating_count' => '3'] + $it)['rating_avg'] === 4.3, (string) shape_item(['rating_avg' => '4.3333', 'rating_count' => '3'] + $it)['rating_avg']]);
wb('shape_item', 'category_id null dipertahankan', 'category_id=null', 'null', fn() => [shape_item($it)['category_id'] === null, 'null']);
/* shape_message */
$msg = ['id' => '5', 'sender_id' => '20', 'sender_nama' => 'B', 'isi_pesan' => '<b>hi</b>', 'created_at' => '2026-12-14 08:00:00'];
wb('shape_message', 'pesan dari saya', 'viewer=20', 'dari_saya=true', fn() => [shape_message($msg, 20)['dari_saya'] === true, 'true']);
wb('shape_message', 'pesan dari lawan bicara', 'viewer=10', 'dari_saya=false', fn() => [shape_message($msg, 10)['dari_saya'] === false, 'false']);
wb('shape_message', 'isi pesan tidak diubah (HTML aman karena textContent di frontend)', "'<b>hi</b>'", 'teks apa adanya', fn() => [shape_message($msg, 10)['isi_pesan'] === '<b>hi</b>', 'teks utuh']);

file_put_contents($argv[2], json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
$p = count(array_filter($rows, fn($r) => $r['status'] === 'PASS'));
echo "WB total " . count($rows) . ", PASS $p, FAIL " . (count($rows) - $p) . "\n";
foreach ($rows as $r) if ($r['status'] !== 'PASS') echo "FAIL {$r['id']} {$r['fn']} {$r['branch']} => {$r['actual']}\n";
