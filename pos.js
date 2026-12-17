'use strict';
/* Kuantis PyM · documentos de venta: IVA, numeración DIAN, tirilla POS, PDF y envío por WhatsApp.
   - Se carga ANTES de app.js. Usa sus utilidades (money, esc, T, D, toast…) solo dentro de funciones,
     así que ninguna línea de este archivo se ejecuta antes de que app.js termine de cargar.
   - La facturación electrónica está en modo DEMO: los campos y la numeración son reales en forma,
     pero el CUDE/CUFE es simulado y ningún documento se transmite a la DIAN. Ver docs/ventas-pos/03-facturacion-electronica.md. */

/* ================= catálogos fiscales ================= */
const IVA_RATES = [0, 5, 19]; // tarifas de IVA en Colombia (0 = exento o excluido)
// Tipos de documento del adquiriente con su código DIAN (tabla 13.2.1 del anexo técnico).
const ID_TYPES = { CC: ['Cédula de ciudadanía', '13'], NIT: ['NIT', '31'], CE: ['Cédula de extranjería', '22'], PAS: ['Pasaporte', '41'], TI: ['Tarjeta de identidad', '12'] };
const REGIMES = { '48': 'Responsable de IVA', '49': 'No responsable de IVA' };
const CF = { type: 'CC', num: '222222222222', name: 'Consumidor final', email: '', phone: '', regime: '49' }; // consumidor final DIAN
const DOCS = {
  pos: { title: 'DOCUMENTO EQUIVALENTE ELECTRÓNICO', sub: 'Tiquete de máquina registradora con sistema P.O.S.', code: 'CUDE', short: 'Tiquete POS' },
  fe: { title: 'FACTURA ELECTRÓNICA DE VENTA', sub: 'Representación gráfica', code: 'CUFE', short: 'Factura electrónica' },
};
const KUANTIS_LOGO = 'icons/kuantis-k-128.png';

/* ================= utilidades fiscales ================= */
// Dígito de verificación del NIT (algoritmo DIAN, pesos primos de derecha a izquierda).
function nitDV(nit) {
  const d = String(nit).replace(/\D/g, '');
  if (!d) return '';
  const w = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
  let s = 0;
  [...d].reverse().forEach((c, i) => { s += Number(c) * (w[i] || 0); });
  const r = s % 11;
  return String(r > 1 ? 11 - r : r);
}
const fmtDMY = s => s.split('-').reverse().join('/');
const ivaLabel = r => (r ? `IVA ${r}%` : 'Exento / excluido');

// Valores por defecto del emisor y de las resoluciones de numeración. Campos planos para editarlos con data-cfg.
function feDefaults(t) {
  const y = TODAY.slice(0, 4);
  return {
    razonSocial: t.name, regime: '48', address: '', email: '', ciiu: '', terminal: 'Caja 1', provider: 'Pendiente por definir',
    posRes: '18764000000001', posResDate: `${y}-01-15`, posPrefix: 'POS', posFrom: 1, posTo: 50000, posValidTo: `${Number(y) + 2}-01-15`,
    feRes: '18764000000002', feResDate: `${y}-01-15`, fePrefix: 'FE', feFrom: 1, feTo: 5000, feValidTo: `${Number(y) + 2}-01-15`,
  };
}
const feOf = t => ({ ...feDefaults(t), ...(t.fe || {}) });

// Discrimina el IVA de precios que ya lo incluyen (práctica habitual en el comercio colombiano).
function taxesOf(items) {
  const by = {};
  items.forEach(i => {
    const r = Number(i.iva) || 0, gross = i.qty * i.price, base = Math.round(gross / (1 + r / 100));
    const g = (by[r] ??= { rate: r, base: 0, iva: 0 });
    g.base += base; g.iva += gross - base;
  });
  const rows = Object.values(by).sort((a, b) => a.rate - b.rate);
  return { rows, base: sum(rows, 'base'), iva: sum(rows, 'iva'), total: sum(items, i => i.qty * i.price) };
}

// Siguiente consecutivo autorizado por la resolución del tipo de documento.
function nextDocNumber(t, d, type) {
  const f = feOf(t);
  d.docSeq ??= {};
  const from = Number(f[type + 'From']) || 1;
  const n = d.docSeq[type] = Math.max(from - 1, d.docSeq[type] || 0) + 1;
  return { type, prefix: f[type + 'Prefix'], n, full: `${f[type + 'Prefix']}-${n}`, res: f[type + 'Res'], resDate: f[type + 'ResDate'], from, to: Number(f[type + 'To']) || 0, validTo: f[type + 'ValidTo'] };
}

// CUDE/CUFE SIMULADO: 96 caracteres hex, la misma longitud de un SHA-384.
// El real lo calcula el proveedor tecnológico con SHA-384 y la clave técnica de la resolución (anexo técnico DIAN).
function demoCode(str) {
  let out = '', h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let round = 0; out.length < 96; round++) {
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i) + round;
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    out += (h1 >>> 0).toString(16).padStart(8, '0');
  }
  return out.slice(0, 96);
}

// Completa una venta con cliente, impuestos, documento y código. La usan createSale() y los datos de ejemplo.
function fiscalize(t, d, sale, { client, docType = 'pos', received } = {}) {
  sale.client = { ...CF, ...(client || {}) };
  if (docType === 'fe' && sale.client.num === CF.num) docType = 'pos'; // la factura exige cliente identificado
  sale.tax = taxesOf(sale.items);
  sale.doc = nextDocNumber(t, d, docType);
  sale.doc.code = demoCode([sale.doc.full, sale.date, sale.time, sale.tax.base, sale.tax.iva, sale.tax.total, t.nit, sale.client.num].join('|'));
  if (sale.method === 'efectivo') { sale.received = Math.max(received || sale.total, sale.total); sale.change = sale.received - sale.total; }
  return sale;
}

const isCF = c => !c || c.num === CF.num;
const clientIdLine = c => `${c.type} ${c.num}${c.type === 'NIT' ? '-' + nitDV(c.num) : ''}`;
// Celular colombiano a formato internacional para wa.me (57 + 10 dígitos). '' si no es válido.
function waPhone(raw) {
  let p = String(raw || '').replace(/\D/g, '');
  if (p.length === 12 && p.startsWith('57')) p = p.slice(2);
  return /^3\d{9}$/.test(p) ? '57' + p : '';
}
const phoneOk = raw => !String(raw || '').trim() || !!waPhone(raw);

/* ================= modelo de la tirilla (una sola fuente para HTML, impresión y PDF) ================= */
function qrText(t, s) {
  return [`NumFac=${s.doc.full}`, `FecFac=${s.date}`, `HorFac=${s.time}:00-05:00`, `NitFac=${String(t.nit || '').replace(/\D/g, '')}`, `DocAdq=${s.client.num}`,
    `ValFac=${s.tax.base}.00`, `ValIva=${s.tax.iva}.00`, `ValTolFac=${s.total}.00`, `${DOCS[s.doc.type].code}=${s.doc.code}`, 'DEMO KUANTIS PYM - SIN VALIDEZ FISCAL'].join('\n');
}
function ticketBlocks(t, s) {
  const f = feOf(t), dt = DOCS[s.doc.type], c = s.client, B = [];
  const C = (text, o = {}) => B.push({ k: 'c', text, ...o });
  const KV = (l, r, o = {}) => B.push({ k: 'kv', l, r, ...o });
  const HR = () => B.push({ k: 'hr' });
  if (t.logo) B.push({ k: 'img', src: t.logo, size: 16 });
  C(t.name, { b: 1, size: 11 });
  if (f.razonSocial && f.razonSocial !== t.name) C(f.razonSocial);
  C(`NIT ${t.nit || 'sin registrar'} · ${REGIMES[f.regime] || ''}`);
  if (f.address || t.city) C([f.address, t.city].filter(Boolean).join(' · '));
  if (t.phone) C(`Tel. ${t.phone}`);
  HR();
  C(dt.title, { b: 1 }); C(dt.sub, { soft: 1 });
  C(`No. ${s.doc.full}`, { b: 1, size: 10 });
  HR();
  KV('Fecha', `${fmtDMY(s.date)} ${s.time}`);
  KV('Caja / terminal', f.terminal || 'Caja 1');
  KV('Atendió', s.by || '');
  KV('Venta interna', s.no);
  HR();
  KV('Cliente', c.name, { b: 1 });
  KV('Identificación', clientIdLine(c));
  if (!isCF(c)) KV('Régimen', REGIMES[c.regime] || '');
  if (c.email) KV('Correo', c.email);
  if (c.phone) KV('Celular', c.phone);
  HR();
  s.items.forEach(i => B.push({ k: 'item', name: i.name, detail: `${i.qty} x ${money(i.price)} · ${i.iva ? 'IVA ' + i.iva + '%' : 'Exc.'}`, amount: money(i.qty * i.price) }));
  HR();
  KV('Subtotal (sin IVA)', money(s.tax.base));
  s.tax.rows.forEach(r => KV(r.rate ? `IVA ${r.rate}% (base ${money(r.base)})` : `Exento / excluido`, r.rate ? money(r.iva) : money(r.base), { soft: 1 }));
  KV('TOTAL', money(s.total), { b: 1, size: 11 });
  HR();
  KV('Medio de pago', METHOD[s.method] || s.method);
  if (s.method === 'efectivo') { KV('Recibido', money(s.received ?? s.total)); KV('Cambio', money(s.change ?? 0)); }
  KV('Forma de pago', 'Contado');
  HR();
  C(`Resolución DIAN No. ${s.doc.res} del ${fmtDMY(s.doc.resDate)}`, { soft: 1 });
  C(`Autoriza ${s.doc.prefix}-${s.doc.from} a ${s.doc.prefix}-${s.doc.to} · vigencia hasta ${fmtDMY(s.doc.validTo)}`, { soft: 1 });
  C(`${dt.code}:`, { soft: 1, b: 1 });
  C(s.doc.code, { mono: 1 });
  B.push({ k: 'qr', text: qrText(t, s) });
  B.push({ k: 'badge', text: 'DEMO · SIN VALIDEZ FISCAL · INTEGRACIÓN DIAN PENDIENTE' });
  HR();
  C('¡Gracias por tu compra!', { b: 1 });
  C(`Software: Kuantis PyM · Proveedor tecnológico: ${f.provider}`, { soft: 1 });
  B.push({ k: 'sign', text: 'Creado por kuantisdev · kuantisdev.com' });
  return B;
}

/* ================= QR ================= */
function qrMatrix(text) {
  if (typeof qrcode !== 'function') return null; // la librería no cargó: la tirilla sale sin QR en vez de romperse
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  const q = qrcode(0, 'M');
  q.addData(text, 'Byte');
  q.make();
  const n = q.getModuleCount();
  return { n, dark: (r, c) => q.isDark(r, c) };
}
function qrSvg(text) {
  const m = qrMatrix(text);
  if (!m) return '';
  let p = '';
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) p += `M${c} ${r}h1v1h-1z`;
  return `<svg class="tk-qr" viewBox="-2 -2 ${m.n + 4} ${m.n + 4}" role="img" aria-label="Código QR del documento (demo)"><rect x="-2" y="-2" width="${m.n + 4}" height="${m.n + 4}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
}

/* ================= tirilla en HTML (vista previa e impresión) ================= */
function ticketHtml(t, s) {
  return `<div class="ticket">${ticketBlocks(t, s).map(b => {
    switch (b.k) {
      case 'img': return `<div class="tk-c"><img class="tk-logo" src="${esc(b.src)}" alt="Logo de ${esc(t.name)}"></div>`;
      case 'c': return `<div class="tk-c ${b.b ? 'tk-b' : ''} ${b.soft ? 'tk-soft' : ''} ${b.mono ? 'tk-mono' : ''} ${b.size >= 11 ? 'tk-xl' : b.size >= 10 ? 'tk-lg' : ''}">${esc(b.text)}</div>`;
      case 'kv': return `<div class="tk-kv ${b.b ? 'tk-b' : ''} ${b.soft ? 'tk-soft' : ''} ${b.size >= 11 ? 'tk-xl' : ''}"><span>${esc(b.l)}</span><span>${esc(b.r)}</span></div>`;
      case 'item': return `<div class="tk-it"><div>${esc(b.name)}</div><div class="tk-kv"><span class="tk-soft">${esc(b.detail)}</span><span>${esc(b.amount)}</span></div></div>`;
      case 'hr': return '<div class="tk-hr"></div>';
      case 'qr': return `<div class="tk-c">${qrSvg(b.text)}</div>`;
      case 'badge': return `<div class="tk-demo">${esc(b.text)}</div>`;
      case 'sign': return `<div class="tk-c tk-soft tk-sign"><img src="${KUANTIS_LOGO}" alt="" width="14" height="14">${esc(b.text)}</div>`;
      default: return '';
    }
  }).join('')}</div>`;
}

/* ================= impresión ================= */
async function printTicket(t, s) {
  let root = $('#print-root');
  if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
  root.innerHTML = ticketHtml(t, s);
  // Espera a que carguen los logos para que no salgan en blanco en la impresión.
  await Promise.all([...root.querySelectorAll('img')].map(i => i.decode?.().catch(() => {})));
  const done = () => { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  document.body.classList.add('printing');
  window.print();
}

/* ================= PDF (jsPDF, cargado solo cuando se necesita) ================= */
let jspdfLoad = null;
function loadScript(src) {
  return new Promise((ok, ko) => {
    const el = document.createElement('script');
    el.src = src; el.onload = ok; el.onerror = () => { el.remove(); ko(new Error('No se pudo cargar el generador de PDF. Revisa la conexión e intenta de nuevo.')); };
    document.head.appendChild(el);
  });
}
function getJsPDF() {
  if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  jspdfLoad ??= loadScript('vendor/jspdf.umd.min.js').then(() => window.jspdf.jsPDF).catch(e => { jspdfLoad = null; throw e; });
  return jspdfLoad;
}
const imgCache = {};
function imgData(src) {
  if (src.startsWith('data:')) return Promise.resolve(src);
  imgCache[src] ??= fetch(src).then(r => r.blob()).then(b => new Promise((ok, ko) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = ko; fr.readAsDataURL(b); })).catch(() => { delete imgCache[src]; return null; });
  return imgCache[src];
}

// Dibuja los bloques sobre un documento de 80 mm de ancho y devuelve la altura usada (mm).
function drawTicket(doc, blocks, imgs) {
  const W = 80, M = 5, CW = W - 2 * M, pt = 0.3528;
  let y = M;
  const font = (size = 8, bold = false) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); return size * pt * 1.28; };
  const center = (text, size, bold, color = 20) => { const lh = font(size, bold); doc.setTextColor(color); doc.splitTextToSize(String(text), CW).forEach(l => { y += lh; doc.text(l, W / 2, y - lh * 0.25, { align: 'center' }); }); };
  const kv = (l, r, size = 8, bold = false, color = 20) => {
    const lh = font(size, bold); doc.setTextColor(color);
    const rw = doc.getTextWidth(String(r));
    const ls = doc.splitTextToSize(String(l), Math.max(20, CW - rw - 3));
    ls.forEach((line, i) => { y += lh; doc.text(line, M, y - lh * 0.25); if (i === 0) doc.text(String(r), W - M, y - lh * 0.25, { align: 'right' }); });
  };
  for (const b of blocks) {
    if (b.k === 'img') { const src = imgs[b.src]; if (src) { const s = b.size; doc.addImage(src, 'PNG', (W - s) / 2, y, s, s); y += s + 1; } }
    else if (b.k === 'c') { if (b.mono) { doc.setFont('courier', 'normal'); doc.setFontSize(6.5); const lh = 6.5 * pt * 1.3; doc.setTextColor(60); doc.splitTextToSize(b.text, CW).forEach(l => { y += lh; doc.text(l, W / 2, y - lh * 0.25, { align: 'center' }); }); } else center(b.text, b.size || (b.soft ? 7 : 8), !!b.b, b.soft ? 90 : 20); }
    else if (b.k === 'kv') kv(b.l, b.r, b.size || (b.soft ? 7 : 8), !!b.b, b.soft ? 90 : 20);
    else if (b.k === 'item') { const lh = font(8, false); doc.setTextColor(20); doc.splitTextToSize(b.name, CW).forEach(l => { y += lh; doc.text(l, M, y - lh * 0.25); }); kv(b.detail, b.amount, 7, false, 90); y += 0.6; }
    else if (b.k === 'hr') { y += 1.6; doc.setDrawColor(150); doc.setLineWidth(0.2); doc.setLineDashPattern([0.8, 0.8], 0); doc.line(M, y, W - M, y); doc.setLineDashPattern([], 0); y += 1.2; }
    else if (b.k === 'qr') { const m = qrMatrix(b.text); if (m) { const s = 30, u = s / m.n, x0 = (W - s) / 2; y += 2; doc.setFillColor(0); for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) doc.rect(x0 + c * u, y + r * u, u, u, 'F'); y += s + 1; } }
    else if (b.k === 'badge') { y += 1.5; const lh = font(6.5, true); const ls = doc.splitTextToSize(b.text, CW - 4); const h = ls.length * lh + 2.4; doc.setDrawColor(180, 35, 24); doc.setLineWidth(0.35); doc.roundedRect(M, y, CW, h, 1.2, 1.2, 'S'); doc.setTextColor(180, 35, 24); ls.forEach((l, i) => doc.text(l, W / 2, y + 1.2 + (i + 1) * lh - lh * 0.25, { align: 'center' })); y += h + 1; }
    else if (b.k === 'sign') { const lh = font(7, false); y += 1; const tw = doc.getTextWidth(b.text), s = 3.4, x0 = (W - tw - s - 1.2) / 2; if (imgs[KUANTIS_LOGO]) doc.addImage(imgs[KUANTIS_LOGO], 'PNG', x0, y, s, s); doc.setTextColor(90); doc.text(b.text, x0 + s + 1.2, y + s * 0.78); doc.link(x0, y, tw + s + 1.2, s, { url: 'https://kuantisdev.com' }); y += lh + 0.6; }
  }
  return y + M;
}
async function ticketPdf(t, s) {
  const JsPDF = await getJsPDF();
  const blocks = ticketBlocks(t, s);
  const imgs = {};
  await Promise.all(blocks.filter(b => b.k === 'img').map(async b => { imgs[b.src] = await imgData(b.src); }).concat(imgData(KUANTIS_LOGO).then(v => { imgs[KUANTIS_LOGO] = v; })));
  // Dos pasadas: la primera mide el alto real para que el PDF tenga el largo exacto de la tirilla.
  const h = drawTicket(new JsPDF({ unit: 'mm', format: [80, 1200] }), blocks, imgs);
  const doc = new JsPDF({ unit: 'mm', format: [80, Math.max(100, h)], compress: true });
  doc.setProperties({ title: `${DOCS[s.doc.type].short} ${s.doc.full} · ${t.name}`, subject: 'Tirilla POS (demo, sin validez fiscal)', creator: 'Kuantis PyM · kuantisdev.com' });
  drawTicket(doc, blocks, imgs);
  return doc.output('blob');
}
const pdfName = (t, s) => `${s.doc.full}-${norm(t.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`;
function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ================= WhatsApp ================= */
function waText(t, s) {
  const L = [`*${t.name}*`, `${DOCS[s.doc.type].short} ${s.doc.full} · ${fmtDMY(s.date)} ${s.time}`, ''];
  s.items.forEach(i => L.push(`${i.qty} x ${i.name}: ${money(i.qty * i.price)}`));
  L.push('', `Total: *${money(s.total)}* (${METHOD[s.method]})`, `IVA incluido: ${money(s.tax.iva)}`, '', 'Te enviamos tu tirilla en PDF. ¡Gracias por tu compra!', '', '_Enviado con Kuantis PyM · kuantisdev.com_');
  return L.join('\n');
}
// Celular: comparte el PDF con el menú del sistema (el usuario elige WhatsApp).
// Computador o navegador sin esa función: descarga el PDF y abre WhatsApp con el resumen para adjuntarlo.
async function shareTicketWA(t, s, phoneRaw) {
  const phone = waPhone(phoneRaw);
  const text = waText(t, s);
  const blob = await ticketPdf(t, s);
  const file = new File([blob], pdfName(t, s), { type: 'application/pdf' });
  let via = 'link';
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `${DOCS[s.doc.type].short} ${s.doc.full}`, text }); via = 'share'; }
    catch (e) { if (e.name === 'AbortError') return null; }
  }
  if (via === 'link') {
    downloadBlob(blob, file.name);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
  return { via, phone };
}
