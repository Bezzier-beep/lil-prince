/**
 * Lil Prince Burger Bar — penerima form feedback
 * Tempel seluruh isi file ini di Google Sheet > Ekstensi > Apps Script.
 * Lalu jalankan setupSheet() sekali, dan Deploy sebagai Web App (lihat SETUP.md).
 */

const SHEET_RESPONSES = 'Responses';
const SHEET_SUMMARY = 'Ringkasan';

// Urutan kolom di Sheet. [judul kolom, nama field dari form]
const COLUMNS = [
  ['Waktu', null],
  ['Sumber QR', 'sumber_qr'],
  ['Meja', 'meja'],
  ['Menu dipesan', 'menu'],
  ['Rasa (1-5)', 'rasa'],
  ['Porsi (1-5)', 'porsi'],
  ['Penyajian (1-5)', 'penyajian'],
  ['Keramahan (1-5)', 'keramahan'],
  ['Kecepatan (1-5)', 'kecepatan'],
  ['Suasana (1-5)', 'suasana'],
  ['Kebersihan (1-5)', 'kebersihan'],
  ['Harga sepadan (1-5)', 'harga'],
  ['Rekomendasi (0-10)', 'nps'],
  ['Bundling / merch', 'bundling'],
  ['Tahu dari', 'tahu_dari'],
  ['Komentar', 'komentar'],
  ['Nama', 'nama'],
  ['WA / IG', 'kontak'],
  ['Izin dihubungi', 'izin'],
];
const NUMERIC = ['rasa', 'porsi', 'penyajian', 'keramahan', 'kecepatan', 'suasana', 'kebersihan', 'harga', 'nps'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return out_('ignored'); // honeypot anti-bot
    const sheet = getResponses_();
    const row = COLUMNS.map(([, key]) => {
      if (!key) return new Date();
      let v = (p[key] || '').toString().slice(0, 600);
      if (NUMERIC.includes(key)) return v === '' ? '' : Number(v);
      if (/^[=+\-@]/.test(v)) v = "'" + v; // cegah formula injection
      return v;
    });
    sheet.appendRow(row);
    return out_('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out_('Lil Prince feedback endpoint aktif ✨');
}

/** Jalankan SEKALI dari editor: bikin tab Responses + Ringkasan. */
function setupSheet() {
  const sheet = getResponses_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sum = ss.getSheetByName(SHEET_SUMMARY) || ss.insertSheet(SHEET_SUMMARY);
  sum.clear();
  const R = SHEET_RESPONSES;
  const col = key => {
    const i = COLUMNS.findIndex(c => c[1] === key);
    return String.fromCharCode(65 + i); // A, B, C...
  };
  const avg = key => `=IFERROR(ROUND(AVERAGE(${R}!${col(key)}2:${col(key)}),2),"-")`;
  const n = col('nps');
  const rows = [
    ['Ringkasan feedback Lil Prince', ''],
    ['Total respons', `=COUNTA(${R}!A2:A)`],
    ['', ''],
    ['Rata-rata (skala 1-5)', ''],
    ['Rasa', avg('rasa')],
    ['Porsi', avg('porsi')],
    ['Penyajian & kesegaran', avg('penyajian')],
    ['Keramahan', avg('keramahan')],
    ['Kecepatan', avg('kecepatan')],
    ['Suasana & vibe', avg('suasana')],
    ['Kebersihan', avg('kebersihan')],
    ['Harga sepadan', avg('harga')],
    ['', ''],
    ['Rekomendasi (0-10)', ''],
    ['Rata-rata skor', avg('nps')],
    ['Promoter (9-10)', `=COUNTIF(${R}!${n}2:${n},">=9")`],
    ['Passive (7-8)', `=COUNTIFS(${R}!${n}2:${n},">=7",${R}!${n}2:${n},"<=8")`],
    ['Detractor (0-6)', `=COUNTIFS(${R}!${n}2:${n},"<=6",${R}!${n}2:${n},"<>")`],
    ['NPS (-100 s/d 100)', `=IFERROR(ROUND((B16-B18)/COUNT(${R}!${n}2:${n})*100),"-")`],
    ['', ''],
    ['Kontak yang setuju dihubungi', `=COUNTIF(${R}!${col('izin')}2:${col('izin')},"Ya")`],
  ];
  // Label pakai setValues, rumus pakai setFormula; kalau #ERROR!, coba lagi dengan pemisah ';'
  sum.getRange(1, 1, rows.length, 1).setValues(rows.map(r => [r[0]]));
  rows.forEach((r, i) => {
    const cell = sum.getRange(i + 1, 2);
    if (!String(r[1]).startsWith('=')) return cell.setValue(r[1]);
    cell.setFormula(r[1]);
    SpreadsheetApp.flush();
    // Locale Indonesia (dan sejenisnya) pakai ";" sebagai pemisah argumen
    if (cell.getDisplayValue() === '#ERROR!') cell.setFormula(r[1].replace(/,/g, ';'));
  });
  sum.getRange('A1').setFontSize(14).setFontWeight('bold').setFontColor('#1F4A33');
  sum.getRangeList(['A4', 'A14']).setFontWeight('bold').setFontColor('#7B2331');
  sum.setColumnWidth(1, 240);
  sum.setColumnWidth(2, 120);
}

function getResponses_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_RESPONSES);
  if (!sheet) sheet = ss.insertSheet(SHEET_RESPONSES, 0);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(c => c[0]));
    sheet.getRange(1, 1, 1, COLUMNS.length)
      .setFontWeight('bold').setBackground('#1F4A33').setFontColor('#FBF4E3');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function out_(msg) {
  return ContentService.createTextOutput(msg).setMimeType(ContentService.MimeType.TEXT);
}
