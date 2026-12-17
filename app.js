'use strict';
/* Kuantis PyM · mockup interactivo (demo sin backend)
   - Datos de ejemplo guardados en localStorage: no salen del navegador.
   - Rutas por hash: #/inicio, #/caja, ... y #/sa/... para el superadmin. */

const KEY = 'kpym_demo_v1';
const DBV = 3; // subir este número fuerza a recargar los datos de ejemplo en todos los navegadores
const GKEY = 'kpym_gemini';

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Math.round(n || 0).toLocaleString('es-CO');
const num = n => Math.round(n || 0).toLocaleString('es-CO');
const pct = n => (isFinite(n) ? (n * 100).toFixed(n !== 0 && Math.abs(n) < 0.1 ? 1 : 0) : '0') + '%';
const pad = n => String(n).padStart(2, '0');
const uid = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
const iso = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const TODAY = iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const dateObj = s => new Date(s + 'T12:00:00');
const fmtDate = s => dateObj(s).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
const fmtLong = s => dateObj(s).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
const dayShort = s => dateObj(s).toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '');
const dnum = s => Number(s.slice(8));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const nowTime = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sum = (a, f) => a.reduce((x, y) => x + (typeof f === 'function' ? f(y) : f ? y[f] : y), 0);
const getPath = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((x, k) => (x[k] ??= {}), o); t[last] = v; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const monthStart = () => TODAY.slice(0, 8) + '01';
const compact = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n));
const initials = n => String(n).split(/\s+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase() || String(n).slice(0, 2).toUpperCase();
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ================= iconos ================= */
const ICONS = {
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  arqueo: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  rot: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  msg: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
  ai: '<path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  settings: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/>',
  install: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
  minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ================= Kuantis (proveedor de la plataforma) ================= */
const KUANTIS = {
  name: 'Kuantis', tagline: 'Software con IA, hecho con criterio humano.',
  web: 'https://kuantisdev.com', email: 'kuantis.dev@gmail.com', phone: '+57 316 764 8439',
  wa: 'https://wa.me/573167648439', instagram: 'https://www.instagram.com/kuantisdev/', city: 'Bucaramanga, Santander · Colombia',
};
const waKuantis = text => `${KUANTIS.wa}?text=${encodeURIComponent(text)}`;
// Firma de autoría: logo de Kuantis + enlace a kuantisdev.com. Se muestra en el login, al pie de cada pantalla, en el menú y en la tirilla.
const kuantisLogo = (cls = '') => `<img class="k-logo ${cls}" src="${KUANTIS_LOGO}" alt="Kuantis" width="34" height="34">`;
const kuantisSign = (cls = '') => `<a class="k-sign ${cls}" href="${KUANTIS.web}" target="_blank" rel="noopener" title="Kuantis PyM es un producto de Kuantis · kuantisdev.com"><img src="${KUANTIS_LOGO}" alt="" width="18" height="18"><span>Creado por <b>kuantisdev</b></span></a>`;
const kuantisContact = () => `<div class="tags" style="margin-top:8px"><a class="btn sm" href="${waKuantis('Hola Kuantis, necesito soporte con Kuantis PyM.')}" target="_blank" rel="noopener">${ic('msg')} WhatsApp</a><a class="btn sm ghost" href="mailto:${KUANTIS.email}">${esc(KUANTIS.email)}</a><a class="btn sm ghost" href="${KUANTIS.web}" target="_blank" rel="noopener">kuantisdev.com</a></div>`;

/* ================= catálogo ================= */
const MODULES = [
  { id: 'caja', name: 'Caja', icon: 'cash', desc: 'Ventas del turno por medio de pago y egresos de caja menor.' },
  { id: 'arqueo', name: 'Arqueo de caja', short: 'Arqueo', icon: 'arqueo', desc: 'Conteo por denominación y cierre con diferencia.', deps: ['caja'] },
  { id: 'inventario', name: 'Inventario', icon: 'box', desc: 'Productos, existencias, mínimos, entradas y mermas.' },
  { id: 'kardex', name: 'Kardex', icon: 'list', desc: 'Movimientos por producto con costo promedio ponderado.', deps: ['inventario'] },
  { id: 'rotacion', name: 'Rotación', icon: 'rot', desc: 'Rotación, días de inventario y clasificación ABC.', deps: ['inventario'] },
  { id: 'agenda', name: 'Agenda de citas', short: 'Agenda', icon: 'cal', desc: 'Servicios, horarios libres y citas en 3 pasos.' },
  { id: 'whatsapp', name: 'Recordatorios WhatsApp', short: 'WhatsApp', icon: 'msg', desc: 'Recordatorios de citas para reducir inasistencias.', wa: true, deps: ['agenda'] },
  { id: 'chatbot', name: 'Chatbot IA', short: 'Chatbot', icon: 'ai', desc: 'Asistente con Gemini que responde a clientes por WhatsApp.', ia: true, wa: true },
  { id: 'resultados', name: 'Estado de resultados', short: 'Resultados', icon: 'chart', desc: 'Ingresos, costos, gastos y utilidad por periodo.' },
];
const MOD = Object.fromEntries(MODULES.map(m => [m.id, m]));
const PAGES = {
  inicio: { name: 'Inicio', icon: 'home', g: '' },
  caja: { name: 'Caja', icon: 'cash', g: 'Operación' },
  arqueo: { name: 'Arqueo de caja', short: 'Arqueo', icon: 'arqueo', g: 'Operación' },
  inventario: { name: 'Inventario', icon: 'box', g: 'Operación' },
  kardex: { name: 'Kardex', icon: 'list', g: 'Operación' },
  rotacion: { name: 'Rotación', icon: 'rot', g: 'Operación' },
  agenda: { name: 'Agenda de citas', short: 'Agenda', icon: 'cal', g: 'Clientes' },
  whatsapp: { name: 'Recordatorios WhatsApp', short: 'WhatsApp', icon: 'msg', g: 'Clientes' },
  chatbot: { name: 'Chatbot IA', short: 'Chatbot', icon: 'ai', g: 'Clientes' },
  resultados: { name: 'Estado de resultados', short: 'Resultados', icon: 'chart', g: 'Finanzas' },
  config: { name: 'Configuración', short: 'Ajustes', icon: 'settings', g: 'Negocio' },
};
const PAGES_SA = {
  'sa/inicio': { name: 'Resumen', icon: 'home', g: '' },
  'sa/negocios': { name: 'Negocios', icon: 'brief', g: 'Plataforma' },
  'sa/consumo': { name: 'Consumo de APIs', short: 'Consumo', icon: 'activity', g: 'Plataforma' },
  'sa/modulos': { name: 'Catálogo de módulos', short: 'Módulos', icon: 'grid', g: 'Plataforma' },
};
const PRIORITY = ['inicio', 'caja', 'agenda', 'inventario', 'chatbot', 'resultados', 'arqueo', 'kardex', 'rotacion', 'whatsapp', 'config'];
const CASHIER_PAGES = ['inicio', 'caja', 'arqueo', 'agenda', 'inventario', 'kardex'];
const ROLE = { superadmin: 'Superadmin Kuantis', owner: 'Dueño', cashier: 'Cajero' };
const METHOD = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };
const BILLS = [100000, 50000, 20000, 10000, 5000, 2000, 1000];
const COINS = [1000, 500, 200, 100, 50];
const EXP_CATS = ['Arriendo', 'Nómina', 'Servicios públicos', 'Software e internet', 'Publicidad', 'Insumos', 'Otros'];
const PLANS = { 'Básico': { ia: 20000, wa: 100 }, 'Pro': { ia: 100000, wa: 500 }, 'Empresa': { ia: 500000, wa: 3000 } };
const PRESETS = {
  'Panadería': ['caja', 'arqueo', 'inventario', 'kardex', 'rotacion', 'chatbot', 'resultados'],
  'Barbería / peluquería': ['caja', 'arqueo', 'inventario', 'agenda', 'whatsapp', 'chatbot', 'resultados'],
  'Spa / estética': ['caja', 'agenda', 'whatsapp', 'chatbot', 'resultados'],
  'Tienda / minimarket': ['caja', 'arqueo', 'inventario', 'kardex', 'rotacion', 'resultados'],
  'Consultorio': ['agenda', 'whatsapp', 'chatbot', 'resultados'],
};
const DEFAULT_SETTINGS = {
  open: '07:00', close: '19:00', slot: 30, cashBase: 150000, taxProv: 8, remindHours: 24,
  botName: 'Asistente', botTone: 'Cercano y breve', botInfo: '',
  template: 'Hola {cliente} 👋 Te recordamos tu cita de {servicio} el {fecha} a las {hora} en {negocio}. Responde SI para confirmar o NO para reprogramar.',
};

/* ================= datos de ejemplo ================= */
function seed() {
  const R = rng(20261215);
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const pickW = (a, w) => { let x = R() * w.reduce((s, v) => s + v, 0); for (let i = 0; i < a.length; i++) { x -= w[i]; if (x <= 0) return a[i]; } return a[a.length - 1]; };
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const toHM = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const CLIENTS = ['Andrés Rojas', 'Camila Pérez', 'Juan Esteban Gómez', 'Valentina Ruiz', 'Santiago Herrera', 'Laura Martínez', 'Felipe Castro', 'Daniela Torres', 'Mateo Vargas', 'Sofía Ramírez', 'Nicolás Moreno', 'Isabella Díaz', 'Sebastián López', 'Mariana Jiménez', 'Tomás Silva', 'Gabriela Ortiz'];
  const phone = () => `+57 3${ri(0, 2)}${ri(0, 9)} ${ri(100, 999)} ${ri(1000, 9999)}`;

  const defs = [
    {
      t: { id: 't1', name: 'Panadería La Espiga', slogan: 'Pan recién horneado desde las 6 a.m.', type: 'Panadería', city: 'Bogotá', nit: '901.234.567-1', phone: '+57 310 555 0101', color: '#b45309',
        modules: ['caja', 'arqueo', 'inventario', 'kardex', 'rotacion', 'chatbot', 'resultados'], limits: { ia: 100000, wa: 500 }, usage: { ia: 18450, wa: 96 },
        settings: { open: '06:00', close: '20:00', cashBase: 200000, botName: 'Espi', botInfo: 'Hacemos tortas por encargo con 2 días de anticipación. Domicilios en Chapinero y Teusaquillo.' } },
      products: [['Pan tajado integral', 'und', 7200, 3900, 6, 6], ['Croissant de mantequilla', 'und', 4500, 1900, 10, 14], ['Pan de bono', 'und', 2500, 1000, 15, 22], ['Galletas de avena x12', 'paquete', 9800, 4600, 5, 4], ['Torta de chocolate (porción)', 'porción', 7500, 3100, 8, 8], ['Café americano', 'und', 3500, 800, 20, 18], ['Jugo natural', 'und', 6000, 2200, 8, 9], ['Leche entera 1 L', 'und', 5200, 4100, 8, 5], ['Mogolla chicharrona', 'und', 1800, 700, 15, 16], ['Roscón de arequipe', 'und', 5500, 2300, 4, 0.5]],
      services: [], svcW: [], sales: [30, 44], appts: [0, 0], pay: [0.55, 0.15, 0.3], cashier: 'Luis Peña',
      exp: [['Arriendo del local', 'Arriendo', 1100000, 1], ['Nómina 1ª quincena', 'Nómina', 850000, 15], ['Nómina 2ª quincena', 'Nómina', 850000, 30], ['Energía, agua y gas', 'Servicios públicos', 380000, 10], ['Internet y software', 'Software e internet', 95000, 5], ['Pauta en redes', 'Publicidad', 150000, 20]],
    },
    {
      t: { id: 't2', name: 'Barbería Estilo Urbano', slogan: 'Tu estilo, nuestra pasión', type: 'Barbería / peluquería', city: 'Medellín', nit: '1.017.456.789-2', phone: '+57 304 555 0202', color: '#1d4ed8',
        modules: ['caja', 'arqueo', 'inventario', 'kardex', 'agenda', 'whatsapp', 'chatbot', 'resultados'], limits: { ia: 100000, wa: 500 }, usage: { ia: 41200, wa: 233 },
        settings: { open: '09:00', close: '20:00', cashBase: 100000, botName: 'Max', botInfo: 'Atendemos con cita y también por orden de llegada. Parqueadero para motos.' } },
      products: [['Cera mate', 'und', 28000, 14500, 3, 0.5], ['Shampoo anticaspa', 'und', 32000, 17000, 2, 0.3], ['Aceite para barba', 'und', 35000, 16000, 2, 0.35], ['Gel fijador', 'und', 15000, 7000, 3, 0.4]],
      services: [['Corte clásico', 30, 25000], ['Corte + barba', 60, 38000], ['Perfilado de barba', 30, 15000], ['Corte niño', 30, 18000]], svcW: [5, 4, 2, 1],
      sales: [0, 2], appts: [5, 10], pay: [0.45, 0.2, 0.35], cashier: 'Carlos Mejía',
      exp: [['Arriendo del local', 'Arriendo', 900000, 1], ['Pago barberos 1ª quincena', 'Nómina', 700000, 15], ['Pago barberos 2ª quincena', 'Nómina', 700000, 30], ['Energía y agua', 'Servicios públicos', 210000, 10], ['Internet y software', 'Software e internet', 80000, 5], ['Pauta en Instagram', 'Publicidad', 120000, 20]],
    },
    {
      t: { id: 't3', name: 'Spa Bella Piel', slogan: 'Tu momento de calma', type: 'Spa / estética', city: 'Cali', nit: '900.876.543-0', phone: '+57 315 555 0303', color: '#be185d',
        modules: ['caja', 'agenda', 'whatsapp', 'chatbot', 'resultados'], limits: { ia: 50000, wa: 300 }, usage: { ia: 46100, wa: 281 },
        settings: { open: '08:00', close: '18:00', cashBase: 80000, botName: 'Lía', botTone: 'Formal y detallado', botInfo: 'Recomendamos llegar 10 minutos antes. Parqueadero gratis para clientes.' } },
      products: [], services: [['Limpieza facial', 60, 90000], ['Masaje relajante', 60, 120000], ['Manicure semipermanente', 60, 55000], ['Diseño de cejas', 30, 25000]], svcW: [3, 3, 4, 2],
      sales: [0, 0], appts: [3, 6], pay: [0.3, 0.35, 0.35], cashier: 'Paola Ríos',
      exp: [['Arriendo del local', 'Arriendo', 1500000, 1], ['Nómina 1ª quincena', 'Nómina', 1100000, 15], ['Nómina 2ª quincena', 'Nómina', 1100000, 30], ['Energía y agua', 'Servicios públicos', 300000, 10], ['Agenda y software', 'Software e internet', 90000, 5], ['Insumos de cabina', 'Insumos', 650000, 3], ['Pauta en redes', 'Publicidad', 200000, 20]],
    },
  ];

  const db = {
    v: DBV, seededOn: TODAY, session: null, params: { copPer1kTokens: 2, copPerMsg: 40 },
    tenants: [], data: {}, platformDaily: [],
    users: [
      { email: 'admin@kuantis.demo', name: 'Equipo Kuantis', role: 'superadmin' },
      { email: 'dueno@laespiga.demo', name: 'Marta Rodríguez', role: 'owner', tenantId: 't1' },
      { email: 'caja@laespiga.demo', name: 'Luis Peña', role: 'cashier', tenantId: 't1' },
      { email: 'dueno@estilourbano.demo', name: 'Carlos Mejía', role: 'owner', tenantId: 't2' },
      { email: 'dueno@bellapiel.demo', name: 'Ana Lucía Gómez', role: 'owner', tenantId: 't3' },
    ],
    audit: [
      { ts: fmtDate(addDays(TODAY, -40)) + ' 10:12', who: 'Equipo Kuantis', text: 'Creó el negocio Spa Bella Piel (Básico)' },
      { ts: fmtDate(addDays(TODAY, -12)) + ' 16:40', who: 'Equipo Kuantis', text: 'Activó Kardex en Barbería Estilo Urbano' },
      { ts: fmtDate(addDays(TODAY, -3)) + ' 09:05', who: 'Equipo Kuantis', text: 'Cambió Panadería La Espiga al plan Pro' },
    ],
  };
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const start = addDays(TODAY, -60);
  // Datos del emisor para la tirilla y la futura facturación electrónica (ejemplo, no son reales).
  const FE_SEED = {
    t1: { razonSocial: 'Panadería La Espiga S.A.S.', address: 'Cra. 13 # 45-21, Chapinero', email: 'facturacion@laespiga.demo', ciiu: '1081 · Elaboración de productos de panadería' },
    t2: { razonSocial: 'Carlos Mejía Restrepo', address: 'Cl. 10 # 38-15, El Poblado', email: 'facturas@estilourbano.demo', ciiu: '9602 · Peluquería y otros tratamientos de belleza' },
    t3: { razonSocial: 'Spa Bella Piel S.A.S.', address: 'Av. 6N # 23-40, Granada', email: 'facturacion@bellapiel.demo', ciiu: '9602 · Peluquería y otros tratamientos de belleza' },
  };
  // Tarifa de IVA de ejemplo: alimentos básicos excluidos (0 %), el resto 19 %. Precios con IVA incluido.
  const IVA0 = ['Pan tajado integral', 'Pan de bono', 'Mogolla chicharrona', 'Leche entera 1 L'];

  for (const def of defs) {
    const t = { active: true, ...def.t, settings: { ...DEFAULT_SETTINGS, ...def.t.settings } };
    const d = { seq: 1000, products: [], movements: [], sales: [], expenses: [], cashOut: [], services: [], appts: [], cash: { open: false }, cashHistory: [], chat: [], log: [] };
    t.fe = { ...FE_SEED[t.id] };
    db.tenants.push(t); db.data[t.id] = d;
    const stock = {}, avg = {};
    def.products.forEach((p, i) => d.products.push({ id: `${t.id}p${i + 1}`, sku: `SKU-${101 + i}`, name: p[0], unit: p[1], price: p[2], cost: p[3], min: p[4], iva: IVA0.includes(p[0]) ? 0 : 19 }));
    def.services.forEach((s, i) => d.services.push({ id: `${t.id}s${i + 1}`, name: s[0], dur: s[1], price: s[2], iva: 19 }));
    // Clientes frecuentes identificados: algunas ventas salen a su nombre y otras como factura electrónica.
    const book = Array.from({ length: 5 }, () => { const n = pick(CLIENTS); return { type: 'CC', num: String(ri(10000000, 1099999999)), name: n, email: norm(n).replace(/[^a-z]+/g, '.') + '@correo.demo', phone: phone(), regime: '49' }; });
    book.push({ type: 'NIT', num: String(ri(900100000, 901999999)), name: 'Inversiones Andinas S.A.S.', email: 'compras@andinas.demo', phone: phone(), regime: '48' });
    const dem = def.products.map(p => p[5]);
    const dsum = dem.reduce((a, b) => a + b, 0) || 1;
    const unitsDay = Math.max(2, (def.sales[0] + def.sales[1]) / 2 * 2.6);
    const target = def.products.map(p => Math.ceil(p[5] / dsum * unitsDay * 9) + p[4] * 2);
    const addIn = (p, date, time, qty, cost, concept) => {
      const q0 = stock[p.id] || 0;
      avg[p.id] = (q0 * (avg[p.id] || 0) + qty * cost) / (q0 + qty);
      stock[p.id] = q0 + qty;
      d.movements.push({ id: uid('m'), pid: p.id, date, time, type: 'in', concept, qty, cost });
    };
    const mkSale = (date, time, items, ses) => {
      const s = { id: uid('v'), no: 'V-' + (++d.seq), date, time, items, total: sum(items, i => i.qty * i.price), method: pickW(['efectivo', 'tarjeta', 'transferencia'], def.pay), session: ses, by: def.cashier };
      const known = R() < 0.18;
      fiscalize(t, d, s, { client: known ? pick(book) : null, docType: known && R() < 0.5 ? 'fe' : 'pos', received: Math.ceil(s.total / 10000) * 10000 });
      items.filter(i => i.kind === 'p').forEach(i => { stock[i.id] -= i.qty; d.movements.push({ id: uid('m'), pid: i.id, date, time, type: 'out', concept: `Venta ${s.no}`, qty: i.qty }); });
      d.sales.push(s);
      return s;
    };
    d.products.forEach((p, i) => addIn(p, start, '06:00', target[i], p.cost, 'Saldo inicial'));
    const open = toMin(t.settings.open), close = toMin(t.settings.close);

    for (let k = -59; k <= 6; k++) {
      const day = addDays(TODAY, k), isToday = k === 0, future = k > 0;
      const limit = isToday ? Math.min(close, nowMin) : close;
      const ses = 'cs-' + day;
      const events = [];
      if (!future) {
        if (k > -59 && (k + 59) % 7 === 0) {
          d.products.forEach((p, i) => { const need = target[i] - stock[p.id]; if (need > target[i] * 0.25) addIn(p, day, toHM(open - 30), need, Math.round(p.cost * (0.95 + R() * 0.12) / 10) * 10, 'Compra a proveedor'); });
        }
        if (d.products.length && limit > open) {
          let n = ri(def.sales[0], def.sales[1]);
          if (isToday) n = Math.round(n * (limit - open) / (close - open));
          for (let j = 0; j < n; j++) events.push({ m: ri(open, limit - 1), kind: 'sale' });
        }
      }
      if (d.services.length) {
        const busy = [];
        const n = future ? ri(2, 6) : ri(def.appts[0], def.appts[1]);
        for (let j = 0; j < n; j++) {
          const sv = pickW(d.services, def.svcW);
          const opts = [];
          for (let x = open; x + sv.dur <= close; x += t.settings.slot) if (!busy.some(([a, b]) => x < b && x + sv.dur > a)) opts.push(x);
          if (!opts.length) break;
          const x = pick(opts);
          busy.push([x, x + sv.dur]);
          events.push({ m: x, kind: 'appt', sv, st: future || (isToday && x >= nowMin) ? 'sched' : 'done' });
        }
      }
      events.sort((a, b) => a.m - b.m);
      for (const ev of events) {
        const time = toHM(ev.m);
        if (ev.kind === 'appt') {
          const a = { id: uid('a'), date: day, time, sid: ev.sv.id, client: pick(CLIENTS), phone: phone(), status: ev.st, remind: true, reminded: ev.st === 'done' || isToday || (k === 1 && R() < 0.35) };
          d.appts.push(a);
          if (ev.st === 'done') {
            const items = [{ kind: 's', id: ev.sv.id, name: ev.sv.name, qty: 1, price: ev.sv.price, iva: ev.sv.iva, cost: 0 }];
            if (d.products.length && R() < 0.18) { const p = pick(d.products); if (stock[p.id] > 0) items.push({ kind: 'p', id: p.id, name: p.name, qty: 1, price: p.price, iva: p.iva, cost: Math.round(avg[p.id]) }); }
            a.saleId = mkSale(day, time, items, ses).id;
          }
          continue;
        }
        const items = [];
        const lines = ri(1, 3);
        for (let j = 0; j < lines; j++) {
          const p = pickW(d.products, dem);
          if (items.some(x => x.id === p.id)) continue;
          const q = Math.min(ri(1, 2), stock[p.id]);
          if (q > 0) items.push({ kind: 'p', id: p.id, name: p.name, qty: q, price: p.price, iva: p.iva, cost: Math.round(avg[p.id]) });
        }
        if (items.length) mkSale(day, time, items, ses);
      }
      if (!future && limit > open) {
        if (R() < 0.3) d.cashOut.push({ id: uid('e'), date: day, time: toHM(Math.min(limit - 1, open + 240)), session: ses, concept: pick(['Bolsas y empaques', 'Domicilio', 'Aseo', 'Transporte de mercancía']), amount: ri(8, 35) * 1000, category: 'Caja menor' });
        const S = d.sales.filter(s => s.session === ses);
        const by = { efectivo: 0, tarjeta: 0, transferencia: 0 };
        S.forEach(s => { by[s.method] += s.total; });
        const outT = sum(d.cashOut.filter(o => o.session === ses), 'amount');
        const expected = t.settings.cashBase + by.efectivo - outT;
        if (isToday) d.cash = { open: true, id: ses, date: day, time: t.settings.open, base: t.settings.cashBase, by: def.cashier };
        else if (k >= -20) {
          const diff = pick([0, 0, 0, 0, 0, 0, -2000, 1000, -500]);
          d.cashHistory.push({ id: ses, date: day, open: t.settings.open, close: t.settings.close, base: t.settings.cashBase, expected, counted: expected + diff, diff, total: sum(S, 'total'), byMethod: by, note: diff ? (diff > 0 ? 'Sobrante por devueltas' : 'Faltante en monedas') : '', by: def.cashier });
        }
      }
    }
    const b = dateObj(TODAY);
    [-2, -1, 0].forEach(o => {
      const m = new Date(b.getFullYear(), b.getMonth() + o, 1);
      const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      def.exp.forEach(([concept, category, amount, dd]) => {
        const date = iso(new Date(m.getFullYear(), m.getMonth(), Math.min(dd, last), 12));
        if (date <= TODAY && date >= start) d.expenses.push({ id: uid('g'), date, concept, category, amount });
      });
    });
    // Un producto con stock bajo para que la demo muestre la alerta.
    if (t.id === 't1') { const p = d.products[7]; p.min = Math.max(5, stock[p.id] + 3); }
    if (t.modules.includes('whatsapp')) {
      d.appts.filter(a => a.reminded && a.date >= addDays(TODAY, -2) && a.date <= addDays(TODAY, 1))
        .forEach(a => d.log.push({ date: addDays(a.date, -1), time: '18:00', kind: 'wa', amount: 1, module: 'whatsapp', detail: `Recordatorio a ${a.client}` }));
      d.log.sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
    }
  }
  const R2 = rng(7);
  db.platformDaily = Array.from({ length: 14 }, (_, i) => ({ date: addDays(TODAY, i - 13), ia: 2500 + Math.round(R2() * 5500), wa: 15 + Math.round(R2() * 35) }));
  return db;
}

function emptyData(withServices) {
  return { seq: 1000, products: [], movements: [], sales: [], expenses: [], cashOut: [], services: withServices ? [{ id: uid('s'), name: 'Servicio estándar', dur: 30, price: 30000, iva: 19 }] : [], appts: [], cash: { open: false }, cashHistory: [], chat: [], log: [] };
}

/* ================= estado ================= */
let DB;
const UI = { invQ: '', kardexPid: null, kDays: 30, rotDays: 30, agDay: TODAY, period: 'mes', typing: false };
let NAV = { pages: PAGES, ids: [], active: '' };
let M = null;
let installEvt = null;

function load() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch { DB = null; }
  if (!DB || DB.v !== DBV || !DB.seededOn || DB.seededOn < addDays(TODAY, -3)) { DB = seed(); save(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { console.warn('No se pudo guardar', e); }
}
const me = () => DB.session && DB.users.find(u => u.email === DB.session.email);
const isSA = () => me()?.role === 'superadmin';
const tenantId = () => (isSA() ? DB.session.view : me()?.tenantId);
const T = () => DB.tenants.find(t => t.id === tenantId());
const D = () => DB.data[tenantId()];
const has = m => !!T()?.modules.includes(m);
const gemini = () => { try { const g = JSON.parse(localStorage.getItem(GKEY)); return g && g.key ? g : null; } catch { return null; } };

function audit(text) {
  DB.audit.push({ ts: fmtDate(TODAY) + ' ' + nowTime(), who: me()?.name || 'Sistema', text });
  if (DB.audit.length > 80) DB.audit.shift();
}

function consume(t, kind, amount, module, detail, force) {
  if (!force && t.usage[kind] + amount > t.limits[kind]) return false;
  t.usage[kind] += amount;
  const pd = DB.platformDaily[DB.platformDaily.length - 1];
  if (pd && pd.date === TODAY) pd[kind] += amount;
  const L = DB.data[t.id].log;
  L.push({ date: TODAY, time: nowTime(), kind, amount, module, detail });
  if (L.length > 200) L.splice(0, L.length - 200);
  return true;
}

/* ================= cálculos ================= */
function kardex(d, pid) {
  let q = 0, avg = 0;
  const rows = [];
  for (const m of d.movements) {
    if (m.pid !== pid) continue;
    if (m.type === 'in') {
      const nq = q + m.qty;
      avg = nq > 0 ? (q * avg + m.qty * m.cost) / nq : m.cost;
      q = nq;
      rows.push({ ...m, inQ: m.qty, outQ: 0, unit: m.cost, bal: q, avg, val: q * avg });
    } else {
      q -= m.qty;
      rows.push({ ...m, inQ: 0, outQ: m.qty, unit: avg, bal: q, avg, val: q * avg });
    }
  }
  return { rows, qty: q, avg, value: q * avg };
}
const stockOf = (d, pid) => kardex(d, pid).qty;
const avgOf = (d, pid) => kardex(d, pid).avg;

function rotation(d, days) {
  const from = addDays(TODAY, -days + 1);
  const S = d.sales.filter(s => s.date >= from);
  const out = d.products.map(p => {
    let q = 0, avg = 0, startVal = null, cogs = 0, units = 0;
    for (const m of d.movements) {
      if (m.pid !== p.id) continue;
      if (m.date >= from && startVal === null) startVal = q * avg;
      if (m.type === 'in') { const nq = q + m.qty; avg = nq > 0 ? (q * avg + m.qty * m.cost) / nq : m.cost; q = nq; }
      else { if (m.date >= from && m.concept.startsWith('Venta')) { cogs += m.qty * avg; units += m.qty; } q -= m.qty; }
    }
    if (startVal === null) startVal = q * avg;
    const avgInv = (startVal + q * avg) / 2;
    const rot = avgInv > 0 ? cogs / avgInv : 0;
    const salesV = sum(S, s => sum(s.items.filter(i => i.id === p.id), i => i.qty * i.price));
    return { p, units, cogs, avgInv, rot, daysInv: rot > 0 ? days / rot : null, stock: q, salesV };
  });
  const tot = sum(out, 'salesV') || 1;
  let acc = 0;
  [...out].sort((a, b) => b.salesV - a.salesV).forEach(x => { const before = acc / tot; acc += x.salesV; x.abc = !x.salesV ? 'C' : before < 0.8 ? 'A' : before < 0.95 ? 'B' : 'C'; });
  return out;
}

function pnl(d, from, to, t) {
  const S = d.sales.filter(s => s.date >= from && s.date <= to);
  const ing = sum(S, 'total');
  const cogs = sum(S, s => sum(s.items, i => i.qty * (i.cost || 0)));
  const cats = {};
  d.expenses.filter(e => e.date >= from && e.date <= to).forEach(e => { cats[e.category] = (cats[e.category] || 0) + e.amount; });
  const co = d.cashOut.filter(e => e.date >= from && e.date <= to);
  if (co.length) cats['Caja menor'] = (cats['Caja menor'] || 0) + sum(co, 'amount');
  const gastos = sum(Object.values(cats));
  const gross = ing - cogs, op = gross - gastos;
  const tax = Math.max(0, op) * (Number(t.settings.taxProv) || 0) / 100;
  return { n: S.length, ing, cogs, gross, cats, gastos, op, tax, net: op - tax };
}

function periodRange(p) {
  const d = dateObj(TODAY), Y = d.getFullYear(), Mo = d.getMonth();
  const I = x => iso(new Date(x.getFullYear(), x.getMonth(), x.getDate(), 12));
  if (p === 'ant') return [I(new Date(Y, Mo - 1, 1)), I(new Date(Y, Mo, 0)), 'Mes anterior', I(new Date(Y, Mo - 2, 1)), I(new Date(Y, Mo - 1, 0))];
  if (p === '30d') return [addDays(TODAY, -29), TODAY, 'Últimos 30 días', addDays(TODAY, -59), addDays(TODAY, -30)];
  const prevEnd = new Date(Y, Mo - 1, Math.min(d.getDate(), new Date(Y, Mo, 0).getDate()));
  return [I(new Date(Y, Mo, 1)), TODAY, 'Mes en curso', I(new Date(Y, Mo - 1, 1)), I(prevEnd)];
}

function cashSummary(d) {
  const id = d.cash.id;
  const sales = d.sales.filter(s => s.session === id);
  const outs = d.cashOut.filter(o => o.session === id);
  const by = { efectivo: 0, tarjeta: 0, transferencia: 0 };
  sales.forEach(s => { by[s.method] += s.total; });
  const outT = sum(outs, 'amount');
  return { sales, outs, by, outT, total: sum(sales, 'total'), expected: d.cash.base + by.efectivo - outT };
}

function slots(t, d, day, dur, ignoreId) {
  const toMin = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
  const step = Number(t.settings.slot) || 30;
  const start = toMin(t.settings.open), end = toMin(t.settings.close);
  const busy = d.appts.filter(a => a.date === day && a.status !== 'cancel' && a.id !== ignoreId).map(a => {
    const sv = d.services.find(s => s.id === a.sid);
    const x = toMin(a.time);
    return [x, x + (sv?.dur || step)];
  });
  const nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const out = [];
  for (let x = start; x + dur <= end; x += step) {
    const free = !busy.some(([a, b]) => x < b && x + dur > a) && !(day === TODAY && x <= nowM);
    out.push({ time: pad(Math.floor(x / 60)) + ':' + pad(x % 60), free });
  }
  return out;
}

function toggleModule(list, id, on) {
  let L = [...list];
  const added = [], removed = [];
  const add = x => { if (!L.includes(x)) { L.push(x); if (x !== id) added.push(x); } (MOD[x].deps || []).forEach(add); };
  const rem = x => { L = L.filter(y => y !== x); if (x !== id) removed.push(x); MODULES.filter(m => (m.deps || []).includes(x) && L.includes(m.id)).forEach(m => rem(m.id)); };
  if (on) add(id); else rem(id);
  const msg = `${MOD[id].name} ${on ? 'activado' : 'desactivado'}`
    + (added.length ? ` · también se activó ${added.map(x => MOD[x].name).join(', ')}` : '')
    + (removed.length ? ` · también se desactivó ${removed.map(x => MOD[x].name).join(', ')}` : '');
  return { list: MODULES.map(m => m.id).filter(x => L.includes(x)), msg };
}

const pendingReminders = d => d.appts.filter(a => a.status === 'sched' && a.remind !== false && !a.reminded && a.date >= TODAY && a.date <= addDays(TODAY, 1))
  .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

function fillTemplate(t, a, tpl = t.settings.template) {
  const d = DB.data[t.id];
  const sv = d.services.find(s => s.id === a.sid);
  return String(tpl).replaceAll('{cliente}', String(a.client).split(' ')[0]).replaceAll('{servicio}', (sv?.name || 'tu servicio').toLowerCase())
    .replaceAll('{fecha}', fmtLong(a.date)).replaceAll('{hora}', a.time).replaceAll('{negocio}', t.name);
}
const sampleAppt = (t, d) => d.appts.find(a => a.status === 'sched' && a.date >= TODAY) || { client: 'Camila Pérez', sid: d.services[0]?.id, date: addDays(TODAY, 1), time: '10:00' };

/* ================= componentes ================= */
const ph = (title, sub, actions = '') => `<div class="ph"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="ph-act">${actions}</div>` : ''}</div>`;
const kpi = (l, v, s = '', cls = '') => `<div class="kpi ${cls}"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
const swBtn = (on, act, attrs = '', label = '') => `<button type="button" class="sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}" ${attrs}><span></span></button>`;
const tags = m => `<div class="tags">${m.ia ? '<span class="badge acc">IA</span>' : ''}${m.wa ? '<span class="badge acc">WhatsApp</span>' : ''}${!m.ia && !m.wa ? '<span class="badge">Sin consumo externo</span>' : ''}</div>`;
const stepper = (act, id, n, max) => `<div class="stepper"><button type="button" data-act="${act}" data-id="${id}" data-d="-1" ${n ? '' : 'disabled'} aria-label="Quitar uno">−</button><span>${n}</span><button type="button" data-act="${act}" data-id="${id}" data-d="1" ${n >= max ? 'disabled' : ''} aria-label="Agregar uno">+</button></div>`;
const empty = (icon, title, text, btn = '') => `<div class="empty">${ic(icon, 'xl')}<b>${title}</b><p>${text}</p>${btn}</div>`;

/* ---------- marca del negocio ---------- */
const BRAND_COLORS = ['#0f766e', '#b45309', '#1d4ed8', '#be185d', '#7c3aed', '#15803d', '#c2410c', '#334155'];
// live: usa var(--accent) para que el logo cambie de color al instante sin redibujar.
const logoHtml = (t, cls = '', live = false) => t.logo
  ? `<span class="logo img ${cls}"><img src="${esc(t.logo)}" alt="Logo de ${esc(t.name)}"></span>`
  : `<span class="logo ${cls}" style="background:${live ? 'var(--accent)' : esc(t.color)}">${esc(initials(t.name))}</span>`;
function contrastWhite(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}
function applyAccent(c) {
  const s = $('.shell');
  if (s) { s.style.setProperty('--accent', c); s.style.setProperty('--accent-soft', c + '1a'); }
}
function setBrandColor(c) {
  const t = T();
  c = String(c).toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(c)) return;
  const ci = $('[data-brandcolor]');
  if (contrastWhite(c) < 3) {
    applyAccent(t.color);
    if (ci) ci.value = t.color;
    return toast('Ese color es muy claro: el texto blanco no se leería. Elige uno más oscuro.', 'err');
  }
  t.color = c;
  if (isSA()) audit(`Cambió el color de marca de ${t.name}`);
  save();
  applyAccent(c);
  if (ci) ci.value = c;
  document.querySelectorAll('[data-act="brand-color"]').forEach(b => b.classList.toggle('on', b.dataset.v === c));
  toast('Color de marca actualizado');
}
function readLogo(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) return reject(new Error('Elige una imagen PNG, JPG, WEBP o SVG.'));
    if (file.size > 5e6) return reject(new Error('La imagen pesa más de 5 MB.'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const S = 192, c = document.createElement('canvas');
      c.width = c.height = S;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, S, S);
      const iw = img.naturalWidth || S, ih = img.naturalHeight || S;
      const k = Math.min(S / iw, S / ih) * 0.88; // se ajusta completo, sin recortar
      g.drawImage(img, (S - iw * k) / 2, (S - ih * k) / 2, iw * k, ih * k);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen.')); };
    img.src = url;
  });
}
function brandCard() {
  const t = T();
  return `<section class="card"><div class="card-h"><h2>Mi marca</h2><span class="badge acc">En vivo</span></div>
    <div class="brand-prev">${logoHtml(t, 'lg', true)}<div style="min-width:0"><b>${esc(t.name)}</b><small id="bp-slogan">${esc(t.slogan || 'Escribe tu eslogan')}</small></div><span class="btn sm primary" aria-hidden="true">Nueva venta</span></div>
    <div class="field"><span class="lbl">Logo</span><div class="tags" style="margin:0"><label class="btn sm" for="logofile">${ic('upload')} ${t.logo ? 'Cambiar logo' : 'Subir logo'}</label>${t.logo ? `<button type="button" class="btn sm ghost" data-act="logo-del">${ic('trash')} Quitar</button>` : ''}</div>
      <input type="file" id="logofile" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-logo hidden><small class="muted">PNG, JPG, WEBP o SVG de hasta 5 MB. Se ajusta a 192 × 192 px.</small></div>
    <div class="field"><span class="lbl">Color de marca</span><div class="swatches">${BRAND_COLORS.map(c => `<button type="button" class="swatch ${t.color === c ? 'on' : ''}" style="background:${c}" data-act="brand-color" data-v="${c}" aria-label="Color ${c}"></button>`).join('')}<input type="color" class="color-in" data-brandcolor value="${esc(t.color)}" aria-label="Elegir otro color" title="Otro color"></div><small class="muted">Se aplica a botones, menú, gráficas e indicadores.</small></div>
    <div class="field" style="margin-bottom:0"><label for="slg">Eslogan</label><input id="slg" data-cfg="slogan" maxlength="60" value="${esc(t.slogan || '')}" placeholder="Ej: Pan recién horneado desde las 6 a.m."></div>
  </section>`;
}

/* ---------- animaciones ---------- */
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(root) {
  if (reduceMotion()) return;
  root.querySelectorAll('.kpi b, .pl.total b').forEach(el => {
    const final = el.textContent.trim();
    const m = final.match(/^(−?\$?)(-?)(\d{1,3}(?:\.\d{3})+|\d+)$/);
    if (!m) return;
    const target = Number(m[3].replace(/\./g, ''));
    if (target < 10) return;
    const pre = m[1] + m[2], t0 = performance.now(), dur = 850;
    const step = now => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = p < 1 ? pre + Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('es-CO') : final;
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = pre + '0';
    requestAnimationFrame(step);
  });
}
let lastView = null, lastEnter = 0;
function animateView() {
  const key = (DB.session?.email || '') + '|' + (DB.session ? tenantId() || '' : '') + '|' + location.hash;
  // Cambiar el hash y llamar render() dibuja dos veces la misma vista: la segunda conserva la animación.
  if (key === lastView && performance.now() - lastEnter > 400) return;
  if (key !== lastView) lastEnter = performance.now();
  lastView = key;
  const root = $('.shell') || $('.login');
  if (!root) return;
  root.classList.add('enter');
  countUp(root);
}

function meter(label, used, limit, unit, note) {
  const p = limit ? used / limit : 0;
  const cls = p >= 1 ? 'danger' : p >= 0.8 ? 'warn' : '';
  const msg = note && p < 0.8 ? note : p >= 1 ? 'Límite alcanzado: el módulo queda en pausa hasta ampliar el plan.' : p >= 0.8 ? `Quedan ${num(limit - used)} ${unit}. Se acerca al límite.` : `${pct(p)} usado este mes`;
  return `<div class="meter ${cls}"><div class="meter-top"><span>${label}</span><b>${num(used)} / ${num(limit)}</b></div><div class="meter-track"><div style="width:${Math.min(100, p * 100)}%"></div></div><small>${msg}</small></div>`;
}
function mini(used, limit) {
  const p = limit ? used / limit : 0;
  const cls = p >= 1 ? 'danger' : p >= 0.8 ? 'warn' : '';
  return `<div class="mini-w"><div class="mini ${cls}"><div style="width:${Math.min(100, p * 100)}%"></div></div><em>${pct(p)}</em></div>`;
}
function bars(items, f = money) {
  const max = Math.max(1, ...items.map(x => x.v));
  return `<div class="bars ${items.length > 8 ? 'dense' : ''}">${items.map((x, i) => `<div class="bar-col" title="${esc(x.l)}: ${f(x.v)}"><div class="bar-area"><div class="bar-v">${x.v ? compact(x.v) : ''}</div><div class="bar" style="height:${Math.max(2, x.v / max * 100)}%;--i:${i}"></div></div><div class="bar-l">${esc(x.l)}</div></div>`).join('')}</div>`;
}

function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = (kind === 'err' ? ic('alert') : ic('check')) + '<span>' + esc(msg) + '</span>';
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
}

/* ================= modales y wizards ================= */
function wizard(cfg) { M = { ...cfg, i: 0, s: cfg.state || {}, _drawn: false, _prev: 0 }; drawModal(); }
function closeModal() { M = null; drawModal(); }
function drawModal() {
  const root = $('#modal-root');
  if (!M) { root.innerHTML = ''; document.body.classList.remove('lock'); return; }
  const st = M.steps[M.i], n = M.steps.length;
  const anim = !M._drawn; M._drawn = true;
  const dir = M._lastI == null || M._lastI === M.i ? '' : M.i > M._lastI ? 'fwd' : 'bwd';
  M._lastI = M.i;
  const cur = (M.i + 1) / n * 100;
  const finish = M.finishLabel || 'Confirmar';
  root.innerHTML = `<div class="backdrop ${anim ? 'anim' : ''}" data-act="modal-close-bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(M.title)}">
    <div class="sheet-grab"></div>
    <div class="sheet-head"><div><div class="sheet-title">${esc(M.title)}</div>${n > 1 ? `<div class="sheet-sub">Paso ${M.i + 1} de ${n} · ${esc(st.label)}</div>` : M.sub ? `<div class="sheet-sub">${esc(M.sub)}</div>` : ''}</div><button class="icon-btn" data-act="modal-close" aria-label="Cerrar">${ic('x')}</button></div>
    ${n > 1 ? `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${M.i + 1}"><div style="width:${M._prev}%"></div></div>
      <div class="steps">${M.steps.map((x, j) => `<span class="${j < M.i ? 'done' : j === M.i ? 'on' : ''}"><i>${j < M.i ? ic('check') : j + 1}</i><em>${esc(x.label)}</em></span>`).join('')}</div>` : ''}
    <div class="sheet-body ${dir}" id="mbody">${st.view(M.s)}</div>
    ${M.noFoot ? '' : `<div class="sheet-err" id="merr" role="alert"></div>
    <div class="sheet-foot">${M.i > 0 ? `<button class="btn ghost" data-act="modal-back">${ic('back')} Atrás</button>` : `<button class="btn ghost" data-act="modal-close">Cancelar</button>`}<button class="btn ${M.danger && M.i === n - 1 ? 'danger' : 'primary'}" data-act="modal-next">${M.i < n - 1 ? 'Siguiente' : esc(finish)}</button></div>`}
  </div></div>`;
  document.body.classList.add('lock');
  const bar = root.querySelector('.progress>div');
  if (bar) requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = cur + '%'; }));
  M._prev = cur;
  const body = $('#mbody');
  st.live?.(body, M.s);
  const f = body.querySelector('[autofocus]');
  if (f && matchMedia('(pointer:fine)').matches) setTimeout(() => f.focus(), 60);
}
function redrawBody() { if (!M) return; const st = M.steps[M.i]; const b = $('#mbody'); b.innerHTML = st.view(M.s); st.live?.(b, M.s); }
function showErr(msg) { const e = $('#merr'); if (!e) return; e.textContent = msg; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
function modalNext() {
  if (!M) return;
  const st = M.steps[M.i];
  const err = st.valid?.(M.s);
  if (err) return showErr(err);
  if (M.i < M.steps.length - 1) { M.i++; drawModal(); return; }
  const m = M; M = null;
  const r = m.finish?.(m.s);
  if (typeof r === 'string') { M = m; drawModal(); showErr(r); return; }
  drawModal();
}
function confirmBox(title, html, ok, fn, danger) { wizard({ title, finishLabel: ok, danger, steps: [{ label: '', view: () => html }], finish: fn }); }

/* ================= login ================= */
function loginView() {
  const accs = DB.users.map(u => { const t = DB.tenants.find(x => x.id === u.tenantId); return `<button class="acc" data-act="fill-login" data-email="${esc(u.email)}">${t ? logoHtml(t, 'sm') : kuantisLogo('sm')}<div><b>${esc(t ? t.name : 'Kuantis · todos los negocios')}</b><small>${esc(u.email)}</small></div><span class="badge">${ROLE[u.role]}</span></button>`; }).join('');
  return `<div class="login"><div class="login-card">
    <div class="brand" style="padding:0">${kuantisLogo()}<div><b>Kuantis PyM</b><small>Gestión modular para negocios</small></div></div>
    <h1>Ingresa a tu negocio</h1>
    <p class="lead">Tu usuario define a qué negocio entras. Cada negocio ve solo sus datos.</p>
    <form data-form="login" novalidate>
      <div class="field"><label for="le">Correo</label><input id="le" name="email" type="email" autocomplete="username" placeholder="tu@negocio.com" required></div>
      <div class="field"><label for="lp">Contraseña</label><input id="lp" name="pass" type="password" autocomplete="current-password" placeholder="demo1234" required></div>
      <div class="err" id="lerr"></div>
      <button class="btn primary block" style="background:#15171a;border-color:#15171a">Ingresar</button>
    </form>
    <div class="demo"><div class="demo-l">Cuentas de demostración · contraseña demo1234</div>${accs}</div>
    <button class="link" data-act="reset-demo">Restablecer datos de la demo</button>
    <div class="login-sign">${kuantisSign()}</div>
    <p class="muted" style="font-size:12.5px;text-align:center;margin:8px 0 0">${esc(KUANTIS.tagline)}<br>${esc(KUANTIS.city)} · <a href="${waKuantis('Hola Kuantis, quiero conocer Kuantis PyM para mi negocio.')}" target="_blank" rel="noopener">WhatsApp</a> · <a href="${KUANTIS.instagram}" target="_blank" rel="noopener">Instagram</a></p>
  </div></div>`;
}
function doLogin(email, pass) {
  const u = DB.users.find(x => x.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!u || pass !== 'demo1234') return 'Correo o contraseña incorrectos.';
  if (u.tenantId && !DB.tenants.find(t => t.id === u.tenantId)?.active) return `Este negocio está suspendido. Contacta a Kuantis: ${KUANTIS.phone}.`;
  DB.session = { email: u.email, view: null };
  save();
  location.hash = u.role === 'superadmin' ? '#/sa/inicio' : '#/inicio';
  render();
  toast(`Hola, ${u.name.split(' ')[0]}`);
  return null;
}

/* ================= shell ================= */
function shell({ pages, ids, active, content, color, brand, sub, banner = '', logo }) {
  logo ??= cls => `<span class="logo ${cls}" style="background:var(--accent)">${esc(initials(brand))}</span>`;
  const u = me();
  const groups = [];
  ids.forEach(id => { const g = pages[id].g; let G = groups.find(x => x.g === g); if (!G) groups.push(G = { g, ids: [] }); G.ids.push(id); });
  const prio = pages === PAGES ? PRIORITY.filter(x => ids.includes(x)) : ids;
  const bottom = prio.length <= 5 ? prio : prio.slice(0, 4);
  const activeKey = pages[active] ? active : ids[0];
  const link = (id, bn) => `<a href="#/${id}" class="${bn ? 'bn' : ''} ${id === activeKey ? 'on' : ''}" ${id === activeKey ? 'aria-current="page"' : ''}>${ic(pages[id].icon)}<span>${bn ? pages[id].short || pages[id].name : pages[id].name}</span></a>`;
  return `<div class="shell" style="--accent:${color};--accent-soft:${color}1a">
    <aside class="side">
      <div class="brand">${logo('')}<div><b>${esc(brand)}</b><small>${esc(sub)}</small></div></div>
      <nav class="side-nav" aria-label="Menú principal">${groups.map(G => (G.g ? `<div class="side-g">${G.g}</div>` : '') + G.ids.map(id => link(id)).join('')).join('')}</nav>
      <div class="side-foot"><div class="me"><span class="av">${esc(initials(u.name))}</span><div style="min-width:0"><b>${esc(u.name)}</b><small>${ROLE[u.role]}</small></div></div><button class="icon-btn" data-act="install" title="Instalar app" aria-label="Instalar app">${ic('install')}</button><button class="icon-btn" data-act="logout" title="Cerrar sesión" aria-label="Cerrar sesión">${ic('logout')}</button></div>
    </aside>
    <div class="content">${banner}
      <header class="top"><div class="top-l">${logo('top-brand')}<div><b>${esc(pages[activeKey].name)}</b><small>${esc(brand)}</small></div></div><button class="me-btn" data-act="more" aria-label="Abrir menú">${esc(initials(u.name))}</button></header>
      <main class="main" id="main">${content}<footer class="app-foot">${kuantisSign()}</footer></main>
    </div>
    <nav class="bottom" aria-label="Navegación">${bottom.map(id => link(id, true)).join('')}${prio.length > 5 ? `<button class="bn ${bottom.includes(activeKey) ? '' : 'on'}" data-act="more">${ic('more')}<span>Más</span></button>` : ''}</nav>
  </div>`;
}

function tenantIds() {
  const t = T(), u = me();
  return Object.keys(PAGES).filter(id => {
    if (id === 'inicio') return true;
    if (id === 'config') return u.role !== 'cashier';
    return t.modules.includes(id) && (u.role !== 'cashier' || CASHIER_PAGES.includes(id));
  });
}

function render() {
  renderView();
  animateView();
}
function renderView() {
  const app = $('#app');
  const u = me();
  if (!u) { app.innerHTML = loginView(); return; }
  let route = location.hash.replace(/^#\/?/, '');
  if (isSA() && DB.session.view && route.startsWith('sa/')) { DB.session.view = null; save(); }
  if (isSA() && !DB.session.view) {
    if (!route.startsWith('sa/')) { route = 'sa/inicio'; history.replaceState(null, '', '#/sa/inicio'); }
    const [, page, id] = route.split('/');
    const key = 'sa/' + (page === 'negocio' ? 'negocios' : page);
    const content = page === 'negocio' ? PSA.negocio(id) : (PSA[page] || PSA.inicio)();
    const ids = Object.keys(PAGES_SA);
    NAV = { pages: PAGES_SA, ids, active: PAGES_SA[key] ? key : 'sa/inicio' };
    app.innerHTML = shell({ pages: PAGES_SA, ids, active: NAV.active, content, color: '#15171a', brand: 'Kuantis PyM', sub: 'Superadmin · kuantisdev.com', logo: cls => kuantisLogo(cls) });
    return;
  }
  const t = T();
  if (!t) { DB.session = null; save(); app.innerHTML = loginView(); return; }
  const ids = tenantIds();
  let page = route.split('/')[0];
  if (!ids.includes(page)) { page = 'inicio'; history.replaceState(null, '', '#/inicio'); }
  NAV = { pages: PAGES, ids, active: page };
  const banner = isSA() ? `<div class="sa-banner">${ic('eye')}<span>Modo supervisión: estás viendo <b>${esc(t.name)}</b> como superadmin. Las acciones quedan auditadas.</span><button class="btn sm light" data-act="sa-exit">Salir</button></div>` : '';
  app.innerHTML = shell({ pages: PAGES, ids, active: page, content: P[page](), color: t.color, brand: t.name, sub: t.slogan || t.type + ' · ' + t.city, banner, logo: cls => logoHtml(t, cls, true) });
  const cl = $('#chatlog');
  if (cl) cl.scrollTop = cl.scrollHeight;
}

/* ================= páginas del negocio ================= */
const P = {};

P.inicio = () => {
  const t = T(), d = D(), u = me();
  const today = d.sales.filter(s => s.date === TODAY);
  const month = d.sales.filter(s => s.date >= monthStart());
  const k = [kpi('Ventas de hoy', money(sum(today, 'total')), `${today.length} transacciones`)];
  if (u.role !== 'cashier') k.push(kpi('Ventas del mes', money(sum(month, 'total')), `${month.length} transacciones`));
  if (has('resultados') && u.role !== 'cashier') { const r = pnl(d, monthStart(), TODAY, t); k.push(kpi('Utilidad neta del mes', money(r.net), `Margen ${pct(r.ing ? r.net / r.ing : 0)}`, r.net < 0 ? 'neg' : 'pos')); }
  if (has('agenda')) { const a = d.appts.filter(x => x.date === TODAY && x.status !== 'cancel'); k.push(kpi('Citas de hoy', a.length, `${a.filter(x => x.status === 'done').length} atendidas`)); }
  if (has('caja') && k.length < 4) k.push(kpi('Caja', d.cash.open ? 'Abierta' : 'Cerrada', d.cash.open ? `Desde las ${d.cash.time}` : 'Ábrela para vender', d.cash.open ? 'pos' : ''));
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6)).map(day => ({ l: day === TODAY ? 'Hoy' : dayShort(day), v: sum(d.sales.filter(s => s.date === day), 'total') }));
  const al = [];
  if (has('caja') && !d.cash.open) al.push(['warn', 'La caja está cerrada', 'Ábrela para registrar ventas.', '#/caja']);
  if (has('inventario')) { const low = d.products.filter(p => stockOf(d, p.id) <= p.min); if (low.length) al.push(['warn', `${low.length} producto${low.length > 1 ? 's' : ''} con stock bajo`, low.slice(0, 3).map(p => p.name).join(', ') + (low.length > 3 ? '…' : ''), '#/inventario']); }
  if (has('whatsapp')) { const pr = pendingReminders(d); if (pr.length) al.push(['warn', `${pr.length} cita${pr.length > 1 ? 's' : ''} sin recordatorio`, 'Envíalos desde Recordatorios WhatsApp.', '#/whatsapp']); }
  if (has('chatbot') || has('whatsapp')) {
    const pi = t.usage.ia / t.limits.ia, pw = t.usage.wa / t.limits.wa;
    if (has('chatbot') && pi >= 0.8) al.push([pi >= 1 ? 'danger' : 'warn', `IA al ${pct(pi)} del límite mensual`, 'Pide a Kuantis ampliar el plan si lo necesitas.', '#/config']);
    if (pw >= 0.8) al.push([pw >= 1 ? 'danger' : 'warn', `WhatsApp al ${pct(pw)} del límite mensual`, `Quedan ${num(Math.max(0, t.limits.wa - t.usage.wa))} mensajes.`, '#/config']);
  }
  const alerts = al.length ? `<div class="alerts">${al.map(([c, b, s, h]) => `<a class="alert ${c}" href="${u.role === 'cashier' && h === '#/config' ? '#/inicio' : h}">${ic('alert')}<div><b>${esc(b)}</b><small>${esc(s)}</small></div></a>`).join('')}</div>` : `<div class="alert ok">${ic('check')}<div><b>Todo en orden</b><small>No hay alertas pendientes.</small></div></div>`;
  const q = [];
  if (has('caja')) q.push(['sale-new', 'cash', 'Nueva venta']);
  if (has('agenda')) q.push(['appt-new', 'cal', 'Nueva cita']);
  if (has('inventario') && u.role !== 'cashier') q.push(['inv-move', 'box', 'Movimiento de inventario']);
  if (has('arqueo')) q.push(['go-arqueo', 'arqueo', 'Arqueo de caja']);
  if (has('chatbot') && u.role !== 'cashier') q.push(['go-chat', 'ai', 'Probar chatbot']);
  if (has('resultados') && u.role !== 'cashier') q.push(['exp-new', 'chart', 'Registrar gasto']);
  return `<section class="hero">${logoHtml(t, 'lg')}<div style="min-width:0"><small>${cap(fmtLong(TODAY))}</small><h1>Hola, ${esc(u.name.split(' ')[0])}</h1><p>${esc(t.name)}${t.slogan ? ` · <em>${esc(t.slogan)}</em>` : ''}</p></div></section>`
    + `<div class="quick">${q.slice(0, 4).map(([a, i, l]) => `<button class="qa" data-act="${a}">${ic(i)}${l}</button>`).join('')}</div>`
    + `<div class="kpis">${k.slice(0, 4).join('')}</div>`
    + `<div class="grid2"><section class="card" style="margin:0"><div class="card-h"><h2>Ventas de los últimos 7 días</h2><span class="badge">${money(sum(days, 'v'))}</span></div>${bars(days)}</section><section class="card" style="margin:0"><div class="card-h"><h2>Atención</h2></div>${alerts}</section></div>`
    + `<section class="card"><div class="card-h"><h2>Módulos activos</h2><span class="badge">${t.modules.length} de ${MODULES.length}</span></div><div class="mods">${t.modules.map(m => `<span class="badge acc">${MOD[m].name}</span>`).join('')}</div></section>`;
};

P.caja = () => {
  const d = D();
  const last = d.cashHistory[d.cashHistory.length - 1];
  if (!d.cash.open) {
    return ph('Caja', 'Ventas del turno, medios de pago y egresos.')
      + `<section class="card">${empty('cash', 'La caja está cerrada', last ? `Último cierre: ${fmtDate(last.date)} a las ${last.close} · contado ${money(last.counted)}` : 'Abre la caja para empezar a vender.', `<button class="btn primary" data-act="cash-open">${ic('cash')} Abrir caja</button>`)}</section>`;
  }
  const cs = cashSummary(d);
  const rows = [
    ...cs.sales.map(s => ({ t: s.time, k: Number(s.no.slice(2)), id: s.doc ? s.id : null, title: s.items.map(i => `${i.qty}× ${i.name}`).join(', '), sub: `${s.doc ? s.doc.full : s.no} · ${METHOD[s.method]}${s.client && !isCF(s.client) ? ' · ' + s.client.name : ''}`, v: s.total })),
    ...cs.outs.map(o => ({ t: o.time, k: 0, title: o.concept, sub: 'Egreso de caja menor', v: -o.amount })),
  ].sort((a, b) => b.t.localeCompare(a.t) || b.k - a.k);
  return ph('Caja', `Abierta desde las ${d.cash.time}${d.cash.date !== TODAY ? ' del ' + fmtDate(d.cash.date) : ''} · base ${money(d.cash.base)}`,
    `<button class="btn" data-act="cash-out">${ic('minus')} Egreso</button>${has('arqueo') ? `<button class="btn" data-act="arqueo">${ic('arqueo')} Arqueo y cierre</button>` : `<button class="btn" data-act="cash-close">Cerrar caja</button>`}<button class="btn primary" data-act="sale-new">${ic('plus')} Nueva venta</button>`)
    + `<div class="kpis">${kpi('Efectivo esperado', money(cs.expected), 'Base + efectivo − egresos', 'pos')}${kpi('Ventas del turno', money(cs.total), `${cs.sales.length} ventas`)}${kpi('Tarjeta', money(cs.by.tarjeta))}${kpi('Transferencias', money(cs.by.transferencia), 'Nequi · Daviplata · Bancolombia')}</div>`
    + `<section class="card"><div class="card-h"><h2>Movimientos del turno</h2><span class="badge">${rows.length}</span></div>${cs.sales.length ? '<p class="muted card-hint">Toca una venta para ver, imprimir o reenviar su tirilla.</p>' : ''}${rows.length ? `<div class="list">${rows.slice(0, 60).map(r => { const inner = `<div class="row-main"><b>${esc(r.title)}</b><small>${r.t} · ${esc(r.sub)}</small></div><span class="amt ${r.v < 0 ? 'neg' : ''}">${r.v < 0 ? '−' + money(-r.v) : money(r.v)}</span>`; return r.id ? `<button class="row tap" data-act="rcpt-open" data-id="${r.id}" title="Ver tirilla">${inner}${ic('receipt', 'row-ic')}</button>` : `<div class="row">${inner}</div>`; }).join('')}</div>` : empty('cash', 'Aún no hay ventas en este turno', 'Registra la primera venta en 3 pasos.', `<button class="btn primary" data-act="sale-new">Nueva venta</button>`)}</section>`;
};

P.arqueo = () => {
  const d = D();
  const cs = d.cash.open ? cashSummary(d) : null;
  const hist = [...d.cashHistory].reverse().slice(0, 14);
  return ph('Arqueo de caja', 'Cuenta el efectivo por denominación y cierra con la diferencia calculada.', cs ? `<button class="btn primary" data-act="arqueo">${ic('arqueo')} Iniciar arqueo</button>` : '')
    + (cs ? `<div class="kpis">${kpi('Efectivo esperado', money(cs.expected), 'Base + efectivo − egresos', 'pos')}${kpi('Base', money(d.cash.base))}${kpi('Ventas en efectivo', money(cs.by.efectivo))}${kpi('Egresos', money(cs.outT))}</div>`
      : `<section class="card">${empty('arqueo', 'No hay caja abierta', 'El arqueo se hace al cerrar una caja abierta.', has('caja') ? `<a class="btn" href="#/caja">Ir a caja</a>` : '')}</section>`)
    + `<section class="card"><div class="card-h"><h2>Historial de cierres</h2></div>${hist.length ? `<div class="list">${hist.map(h => `<div class="row"><div class="row-main"><b>${cap(fmtDate(h.date))} · ${h.open}–${h.close}</b><small>Ventas ${money(h.total)} · esperado ${money(h.expected)} · contado ${money(h.counted)}${h.note ? ' · ' + esc(h.note) : ''}</small></div><span class="badge ${h.diff === 0 ? 'ok' : h.diff > 0 ? 'warn' : 'danger'}">${h.diff === 0 ? 'Cuadrada' : (h.diff > 0 ? '+' : '−') + money(Math.abs(h.diff))}</span></div>`).join('')}</div>` : '<div class="empty sm">Aún no hay cierres.</div>'}</section>`;
};

function invList() {
  const d = D(), q = norm(UI.invQ);
  const items = d.products.filter(p => !q || norm(p.name + ' ' + p.sku).includes(q));
  if (!items.length) return `<div class="empty sm">${d.products.length ? `Sin productos para “${esc(UI.invQ)}”.` : 'Aún no hay productos.'}</div>`;
  return items.map(p => {
    const k = kardex(d, p.id);
    const st = k.qty <= 0 ? ['danger', 'Agotado'] : k.qty <= p.min ? ['warn', 'Bajo'] : ['ok', 'OK'];
    const m = p.price ? (p.price - k.avg) / p.price : 0;
    return `<button class="row tap" data-act="open-kardex" data-id="${p.id}"><div class="row-main"><b>${esc(p.name)}</b><small>${p.sku} · ${money(p.price)} · ${p.iva ? 'IVA ' + p.iva + '%' : 'sin IVA'} · costo ${money(k.avg)} · margen ${pct(m)}</small></div><div class="row-side"><b>${num(k.qty)} <small>${esc(p.unit)}</small></b><span class="badge ${st[0]}">${st[1]} · mín ${p.min}</span></div></button>`;
  }).join('');
}
P.inventario = () => {
  const d = D();
  const st = d.products.map(p => ({ p, k: kardex(d, p.id) }));
  const low = st.filter(x => x.k.qty <= x.p.min);
  const canEdit = me().role !== 'cashier';
  return ph('Inventario', 'Existencias, mínimos y costos. Cada movimiento alimenta el kardex.', canEdit ? `<button class="btn" data-act="prod-new">${ic('plus')} Producto</button><button class="btn primary" data-act="inv-move">${ic('box')} Movimiento</button>` : '')
    + `<div class="kpis">${kpi('Productos', d.products.length)}${kpi('Valor del inventario', money(sum(st, x => x.k.value)), 'A costo promedio')}${kpi('Unidades en stock', num(sum(st, x => Math.max(0, x.k.qty))))}${kpi('Stock bajo', low.length, low.length ? 'Requieren compra' : 'Todo en orden', low.length ? 'neg' : 'pos')}</div>`
    + `<div class="search">${ic('search')}<input data-ui="invQ" placeholder="Buscar por nombre o SKU" value="${esc(UI.invQ)}" autocomplete="off" aria-label="Buscar producto"></div>`
    + `<section class="card flush"><div class="list" id="invlist">${invList()}</div></section>`;
};

P.kardex = () => {
  const d = D();
  if (!d.products.length) return ph('Kardex', 'Método: costo promedio ponderado.') + `<section class="card">${empty('list', 'No hay productos', 'Crea productos en Inventario.')}</section>`;
  if (!d.products.some(p => p.id === UI.kardexPid)) UI.kardexPid = d.products[0].id;
  const p = d.products.find(x => x.id === UI.kardexPid), k = kardex(d, p.id);
  const from = addDays(TODAY, -UI.kDays + 1);
  const before = k.rows.filter(r => r.date < from);
  const prev = before[before.length - 1];
  let rows = k.rows.filter(r => r.date >= from);
  const total = rows.length, cut = rows.length > 150;
  if (cut) rows = rows.slice(-150);
  return ph('Kardex', 'Método de valoración: costo promedio ponderado.', `<button class="btn" data-act="kardex-csv">${ic('download')} Exportar CSV</button>`)
    + `<div class="fgrid"><div class="field"><label for="kp">Producto</label><select id="kp" data-ui-sel="kardexPid">${d.products.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)} · ${x.sku}</option>`).join('')}</select></div>
      <div class="field"><span class="lbl">Periodo</span><div class="seg">${[7, 30, 60].map(v => `<button class="${UI.kDays === v ? 'on' : ''}" data-act="k-days" data-v="${v}">${v} días</button>`).join('')}</div></div></div>`
    + `<div class="kpis">${kpi('Existencia', `${num(k.qty)} ${esc(p.unit)}`)}${kpi('Costo promedio', money(k.avg))}${kpi('Valor en inventario', money(k.value))}${kpi('Movimientos', total, `últimos ${UI.kDays} días`)}</div>`
    + `<section class="card"><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Concepto</th><th class="n">Entrada</th><th class="n">Salida</th><th class="n">Saldo</th><th class="n">Costo unit.</th><th class="n">Costo prom.</th><th class="n">Valor saldo</th></tr></thead><tbody>
      ${prev ? `<tr class="hl"><td>${fmtDate(from)}</td><td>Saldo anterior</td><td></td><td></td><td class="n">${num(prev.bal)}</td><td></td><td class="n">${money(prev.avg)}</td><td class="n">${money(prev.val)}</td></tr>` : ''}
      ${rows.map(r => `<tr><td>${fmtDate(r.date)} ${r.time}</td><td>${esc(r.concept)}</td><td class="n in">${r.inQ ? '+' + num(r.inQ) : ''}</td><td class="n out">${r.outQ ? '−' + num(r.outQ) : ''}</td><td class="n">${num(r.bal)}</td><td class="n">${money(r.unit)}</td><td class="n">${money(r.avg)}</td><td class="n">${money(r.val)}</td></tr>`).join('')}
      <tr class="hl"><td colspan="4">Saldo final</td><td class="n">${num(k.qty)}</td><td></td><td class="n">${money(k.avg)}</td><td class="n">${money(k.value)}</td></tr>
    </tbody></table></div>${cut ? '<p class="muted" style="font-size:12px;margin:10px 0 0">Se muestran los últimos 150 movimientos del periodo. Exporta el CSV para verlos todos.</p>' : ''}</section>`;
};

P.rotacion = () => {
  const d = D(), days = UI.rotDays;
  const R = rotation(d, days).sort((a, b) => b.rot - a.rot);
  if (!R.length) return ph('Rotación de inventario', '') + `<section class="card">${empty('rot', 'No hay productos', 'Crea productos en Inventario.')}</section>`;
  const maxR = Math.max(0.01, ...R.map(x => x.rot));
  const totC = sum(R, 'cogs'), totI = sum(R, 'avgInv'), g = totI ? totC / totI : 0;
  const status = x => { const m = x.rot * 30 / days; return x.units === 0 ? ['danger', 'Sin movimiento'] : m >= 3 ? ['ok', 'Alta'] : m >= 1 ? ['acc', 'Media'] : ['warn', 'Baja']; };
  const still = R.filter(x => x.units === 0 || x.rot * 30 / days < 1);
  return ph('Rotación de inventario', 'Qué se vende rápido y cuánto capital está quieto.', `<div class="seg">${[30, 60].map(v => `<button class="${days === v ? 'on' : ''}" data-act="rot-days" data-v="${v}">${v} días</button>`).join('')}</div>`)
    + `<div class="kpis">${kpi('Rotación general', g.toFixed(1) + ' veces', `en ${days} días`)}${kpi('Días de inventario', g ? Math.round(days / g) + ' días' : '—', 'promedio')}${kpi('Costo de ventas', money(totC), `${days} días`)}${kpi('Baja o sin movimiento', still.length, still.length ? 'Revisar compras' : 'Todo rota bien', still.length ? 'neg' : 'pos')}</div>`
    + `<div class="rot">${R.map(x => { const st = status(x); return `<div class="rot-c"><div class="rot-h"><div style="display:flex;gap:10px;align-items:center;min-width:0"><span class="abc ${x.abc}" title="Clase ${x.abc}">${x.abc}</span><b>${esc(x.p.name)}</b></div><span class="badge ${st[0]}">${st[1]}</span></div><div class="mini" style="margin-top:12px"><div style="width:${x.rot / maxR * 100}%"></div></div><div class="rot-n"><div><b>${x.rot.toFixed(1)}×</b>rotación</div><div><b>${x.daysInv ? Math.round(x.daysInv) : '—'}</b>días inv.</div><div><b>${num(x.units)}</b>vendidas</div><div><b>${num(x.stock)}</b>en stock</div></div></div>`; }).join('')}</div>`
    + `<section class="card note-card" style="margin-top:14px"><h3>Cómo se calcula</h3><p>Rotación = costo de ventas del periodo ÷ inventario promedio a costo. Días de inventario = días del periodo ÷ rotación. Clase ABC por ventas: A ≈ 80 % de los ingresos, B el siguiente 15 %, C el resto.</p></section>`;
};

P.agenda = () => {
  const t = T(), d = D();
  const days = Array.from({ length: 8 }, (_, i) => addDays(TODAY, i - 1));
  if (!days.includes(UI.agDay)) UI.agDay = TODAY;
  const list = d.appts.filter(a => a.date === UI.agDay).sort((a, b) => a.time.localeCompare(b.time));
  const wa = has('whatsapp');
  const row = a => {
    const sv = d.services.find(s => s.id === a.sid) || { name: 'Servicio', dur: 30, price: 0 };
    const st = { sched: ['acc', 'Programada'], done: ['ok', 'Atendida'], cancel: ['', 'Cancelada'] }[a.status];
    return `<div class="appt ${a.status}"><div class="appt-t"><b>${a.time}</b><small>${sv.dur} min</small></div><div class="appt-m"><b>${esc(a.client)}</b><small>${esc(sv.name)} · ${money(sv.price)}</small><small>${esc(a.phone)}</small>
      <div class="appt-a"><span class="badge ${st[0]}">${st[1]}</span>${wa && a.status === 'sched' ? (a.reminded ? `<span class="badge ok">${ic('check')} Recordada</span>` : '<span class="badge warn">Sin recordatorio</span>') : ''}</div>
      ${a.status === 'sched' ? `<div class="appt-a"><button class="btn sm primary" data-act="appt-pay" data-id="${a.id}">Cobrar</button>${wa && !a.reminded ? `<button class="btn sm" data-act="appt-remind" data-id="${a.id}">${ic('send')} Recordar</button>` : ''}<button class="btn sm ghost" data-act="appt-cancel" data-id="${a.id}">Cancelar</button></div>` : ''}</div></div>`;
  };
  return ph('Agenda de citas', `${t.settings.open}–${t.settings.close} · intervalos de ${t.settings.slot} min`, `<button class="btn primary" data-act="appt-new">${ic('plus')} Nueva cita</button>`)
    + `<div class="days" style="margin-bottom:14px">${days.map(x => { const n = d.appts.filter(a => a.date === x && a.status !== 'cancel').length; return `<button class="day ${x === UI.agDay ? 'on' : ''}" data-act="ag-day" data-v="${x}"><small>${x === TODAY ? 'Hoy' : dayShort(x)}</small><b>${dnum(x)}</b><em>${n ? n + (n > 1 ? ' citas' : ' cita') : '—'}</em></button>`; }).join('')}</div>`
    + `<section class="card"><div class="card-h"><h2>${cap(fmtLong(UI.agDay))}</h2><span class="badge">${list.filter(a => a.status !== 'cancel').length} citas</span></div>${list.length ? list.map(row).join('') : empty('cal', 'Sin citas este día', 'Agenda una en 3 pasos.', `<button class="btn primary" data-act="appt-new">Nueva cita</button>`)}</section>`;
};

P.whatsapp = () => {
  const t = T(), d = D();
  const pend = pendingReminders(d);
  const sent = d.log.filter(l => l.kind === 'wa' && l.module === 'whatsapp').slice(-12).reverse();
  return ph('Recordatorios WhatsApp', 'Reduce las inasistencias recordando cada cita.', pend.length ? `<button class="btn primary" data-act="wa-bulk">${ic('send')} Enviar ${pend.length} pendiente${pend.length > 1 ? 's' : ''}</button>` : '')
    + `<div class="grid2"><div>
      <section class="card"><div class="card-h"><h2>Pendientes de hoy y mañana</h2><span class="badge ${pend.length ? 'warn' : 'ok'}">${pend.length}</span></div>${pend.length ? `<div class="list">${pend.map(a => { const sv = d.services.find(s => s.id === a.sid); return `<div class="row"><div class="row-main"><b>${esc(a.client)}</b><small>${a.date === TODAY ? 'Hoy' : 'Mañana'} ${a.time} · ${esc(sv?.name || '')} · ${esc(a.phone)}</small></div><button class="btn sm" data-act="appt-remind" data-id="${a.id}">${ic('send')} Enviar</button></div>`; }).join('')}</div>` : `<div class="empty sm">${ic('check')} Todas las citas próximas tienen recordatorio.</div>`}</section>
      <section class="card"><div class="card-h"><h2>Enviados recientemente</h2></div>${sent.length ? `<div class="list">${sent.map(l => `<div class="row"><div class="row-main"><b>${esc(l.detail)}</b><small>${fmtDate(l.date)} · ${l.time}</small></div><span class="badge ok">${ic('check')} Entregado</span></div>`).join('')}</div>` : '<div class="empty sm">Aún no hay envíos.</div>'}</section>
    </div><div>
      ${meter('Mensajes WhatsApp del mes', t.usage.wa, t.limits.wa, 'mensajes')}
      <section class="card"><div class="card-h"><h2>Vista previa</h2><a class="btn sm ghost" href="#/config">Editar plantilla</a></div><div class="wa-bg"><div class="bubble">${esc(fillTemplate(t, sampleAppt(t, d)))}</div></div><p class="muted" style="font-size:13px;margin:10px 0 0">Envío automático ${t.settings.remindHours} h antes de cada cita. En la demo los envías manualmente.</p></section>
      <section class="card note-card"><div class="card-h"><h2>Canal</h2><span class="badge warn">Simulado</span></div><p>En producción se usa la API de WhatsApp Business (Cloud API de Meta) con una plantilla aprobada de categoría utilidad. Ver docs/06.</p></section>
    </div></div>`;
};

const greet = t => `¡Hola! Soy ${t.settings.botName}, el asistente virtual de ${t.name}. Puedo ayudarte con horarios, precios${t.modules.includes('agenda') ? ', citas' : ''} y disponibilidad. ¿En qué te ayudo?`;
P.chatbot = () => {
  const t = T(), d = D(), g = gemini();
  if (!d.chat.length) d.chat.push({ from: 'bot', text: greet(t), ts: nowTime() });
  const sugs = ['¿Qué horario tienen?', '¿Qué precios manejan?', t.modules.includes('agenda') ? 'Quiero agendar una cita para mañana' : (d.products[1] ? `¿Tienen ${d.products[1].name.toLowerCase()}?` : '¿Hacen domicilios?'), '¿Aceptan Nequi?', '¿Hacen domicilios?'];
  return ph('Chatbot IA', `${esc(t.settings.botName)} responde a tus clientes por WhatsApp. Escribe como si fueras un cliente.`, `<button class="btn" data-act="chat-clear">${ic('reset')} Reiniciar chat</button>`)
    + `<div class="grid-chat"><section class="phone">
        <div class="phone-h"><span class="avatar-bot">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : ic('ai')}</span><div><b>${esc(t.settings.botName)} · ${esc(t.name)}</b><small>${UI.typing ? 'escribiendo…' : 'en línea · ' + (g ? 'Gemini ' + esc(g.model) : 'Gemini (simulado)')}</small></div></div>
        <div class="chatlog" id="chatlog">${d.chat.map(m => `<div class="msg ${m.from}">${esc(m.text)}${m.from !== 'sys' ? `<small>${m.ts}${m.tokens ? ` · ${num(m.tokens)} tokens` : ''}</small>` : ''}</div>`).join('')}${UI.typing ? '<div class="msg bot typing"><div><i></i><i></i><i></i></div></div>' : ''}</div>
        <div class="sugs">${[...new Set(sugs)].map(x => `<button class="chip" data-act="chat-sug" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
        <form class="chat-in" data-form="chat"><input name="msg" placeholder="Escribe un mensaje" autocomplete="off" aria-label="Mensaje" ${UI.typing ? 'disabled' : ''}><button class="btn primary icon round" aria-label="Enviar" ${UI.typing ? 'disabled' : ''}>${ic('send')}</button></form>
      </section>
      <aside class="stack">
        ${meter('IA · tokens de Gemini', t.usage.ia, t.limits.ia, 'tokens')}
        ${meter('WhatsApp · mensajes', t.usage.wa, t.limits.wa, 'mensajes')}
        <section class="card"><div class="card-h"><h2>Motor de IA</h2><span class="badge ${g ? 'ok' : 'warn'}">${g ? 'Gemini real' : 'Simulado'}</span></div><p class="muted" style="font-size:13.5px">${g ? `Modelo <b>${esc(g.model)}</b>. La API key está guardada solo en este navegador.` : 'Respuestas con reglas locales a partir de los datos del negocio. Conecta tu API key gratuita de Gemini para ver respuestas reales.'}</p>${g ? `<button class="btn sm" data-act="gem-off">Desconectar</button>` : `<button class="btn sm primary" data-act="gem-connect">${ic('ai')} Conectar Gemini</button>`}</section>
        <section class="card note-card"><h3>Cómo funciona en producción</h3><ol><li>El cliente escribe al WhatsApp del negocio.</li><li>Kuantis valida el cupo de IA y de mensajes.</li><li>Gemini responde con los datos reales del negocio.</li><li>Se registra el consumo y se envía la respuesta.</li></ol></section>
      </aside></div>`;
};

P.resultados = () => {
  const t = T(), d = D();
  const [from, to, label, pf, pt] = periodRange(UI.period);
  const r = pnl(d, from, to, t), prev = pnl(d, pf, pt, t);
  const earliest = d.sales[0]?.date || TODAY;
  const cmp = pf >= earliest;
  const delta = (c, p) => { if (!cmp || !p) return ''; const x = (c - p) / Math.abs(p); return `<span class="delta ${x >= 0 ? 'up' : 'down'}">${x >= 0 ? '▲' : '▼'} ${pct(Math.abs(x))} vs. periodo anterior</span>`; };
  const line = (l, v, cls = '', sub = '') => `<div class="pl ${cls}"><span>${l}${sub ? `<small>${sub}</small>` : ''}</span><b>${v < 0 ? '−' + money(-v) : money(v)}</b></div>`;
  const ing = r.ing || 1;
  const comp = [['Costo de ventas', r.cogs, '#94a3b8'], ['Gastos', r.gastos, '#cbd5e1'], ['Impuestos', r.tax, '#e2e8f0'], ['Utilidad neta', Math.max(0, r.net), 'var(--accent)']];
  const exps = [...d.expenses.filter(e => e.date >= from && e.date <= to)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  return ph('Estado de resultados', `${label}: ${fmtDate(from)} – ${fmtDate(to)} · informe gerencial`, `<div class="seg">${[['mes', 'Este mes'], ['ant', 'Mes anterior'], ['30d', '30 días']].map(([v, l]) => `<button class="${UI.period === v ? 'on' : ''}" data-act="period" data-v="${v}">${l}</button>`).join('')}</div><button class="btn primary" data-act="exp-new">${ic('plus')} Gasto</button>`)
    + `<div class="kpis">${kpi('Ingresos', money(r.ing), delta(r.ing, prev.ing) || `${r.n} ventas`)}${kpi('Utilidad bruta', money(r.gross), `Margen ${pct(r.ing ? r.gross / r.ing : 0)}`)}${kpi('Gastos', money(r.gastos), `${Object.keys(r.cats).length} categorías`)}${kpi('Utilidad neta', money(r.net), delta(r.net, prev.net) || `Margen ${pct(r.ing ? r.net / r.ing : 0)}`, r.net < 0 ? 'neg' : 'pos')}</div>`
    + `<div class="grid2"><section class="card" style="margin:0"><div class="card-h"><h2>Estado de resultados</h2><span class="badge">${label}</span></div>
        ${line('Ingresos por ventas', r.ing, 'head', `${r.n} ventas`)}
        ${line('(−) Costo de ventas', -r.cogs, '', 'A costo promedio del kardex')}
        ${line('Utilidad bruta', r.gross, 'sub', `Margen bruto ${pct(r.ing ? r.gross / r.ing : 0)}`)}
        ${Object.entries(r.cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => line(`(−) ${esc(c)}`, -v, 'minor')).join('')}
        ${line('Utilidad operacional', r.op, 'sub')}
        ${line(`(−) Provisión de impuestos (${t.settings.taxProv}%)`, -r.tax, 'minor')}
        <div class="pl total ${r.net < 0 ? 'neg' : ''}"><span>Utilidad neta<small>Margen neto ${pct(r.ing ? r.net / r.ing : 0)}</small></span><b>${r.net < 0 ? '−' + money(-r.net) : money(r.net)}</b></div>
      </section><div>
      <section class="card"><div class="card-h"><h2>¿A dónde va cada peso?</h2></div><div class="comp">${comp.map(([, v, c]) => `<div style="width:${Math.max(0, v / ing * 100)}%;background:${c}"></div>`).join('')}</div><div class="legend">${comp.map(([l, v, c]) => `<span><i style="background:${c}"></i>${l} ${pct(v / ing)}</span>`).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>Gastos del periodo</h2><button class="btn sm ghost" data-act="exp-new">${ic('plus')} Agregar</button></div>${exps.length ? `<div class="list">${exps.map(e => `<div class="row"><div class="row-main"><b>${esc(e.concept)}</b><small>${fmtDate(e.date)} · ${esc(e.category)}</small></div><span class="amt">${money(e.amount)}</span></div>`).join('')}</div>` : '<div class="empty sm">Sin gastos registrados.</div>'}</section>
      </div></div>`;
};

P.config = () => {
  const t = T(), d = D(), s = t.settings, sa = isSA();
  const inp = (label, path, type = 'text', attrs = '') => `<div class="field"><label>${label}</label><input type="${type}" data-cfg="${path}" value="${esc(getPath(t, path) ?? '')}" ${attrs}></div>`;
  let h = ph('Configuración', 'Parámetros de tu negocio. Los cambios se guardan al salir de cada campo.');
  h += `<div class="grid2 even"><div>`;
  h += brandCard();
  h += `<section class="card"><div class="card-h"><h2>Datos del negocio</h2></div><div class="fgrid">${inp('Nombre comercial', 'name')}${inp('NIT', 'nit')}${inp('Ciudad', 'city')}${inp('WhatsApp del negocio', 'phone', 'tel')}</div></section>`;
  h += `<section class="card"><div class="card-h"><h2>Operación</h2></div><div class="fgrid">${inp('Hora de apertura', 'settings.open', 'time')}${inp('Hora de cierre', 'settings.close', 'time')}${has('caja') ? inp('Base de caja sugerida', 'settings.cashBase', 'number', 'inputmode="numeric" min="0" step="1000"') : ''}${has('resultados') ? inp('Provisión de impuestos (%)', 'settings.taxProv', 'number', 'min="0" max="50" step="0.5"') : ''}</div></section>`;
  if (has('caja')) h += feCard();
  if (has('agenda')) h += `<section class="card"><div class="card-h"><h2>Servicios y agenda</h2><button class="btn sm" data-act="svc-new">${ic('plus')} Servicio</button></div>
      <div class="field"><label>Intervalo de agenda</label><select data-cfg="settings.slot" data-num="1">${[15, 30, 60].map(v => `<option value="${v}" ${Number(s.slot) === v ? 'selected' : ''}>${v} minutos</option>`).join('')}</select></div>
      <div class="list">${d.services.map(x => `<div class="row"><div class="row-main"><b>${esc(x.name)}</b><small>${x.dur} min · ${money(x.price)}</small></div><button class="icon-btn" data-act="svc-del" data-id="${x.id}" aria-label="Eliminar ${esc(x.name)}">${ic('trash')}</button></div>`).join('') || '<div class="empty sm">Sin servicios.</div>'}</div></section>`;
  if (has('whatsapp')) h += `<section class="card"><div class="card-h"><h2>Recordatorios por WhatsApp</h2></div><div class="fgrid">${inp('Enviar recordatorio (horas antes)', 'settings.remindHours', 'number', 'min="1" max="72"')}</div>
      <div class="field"><label>Plantilla del mensaje</label><textarea rows="3" data-cfg="settings.template">${esc(s.template)}</textarea><small class="muted">Variables: {cliente} {servicio} {fecha} {hora} {negocio}</small></div>
      <div class="wa-bg"><div class="bubble" id="tplprev">${esc(fillTemplate(t, sampleAppt(t, d)))}</div></div></section>`;
  if (has('chatbot')) h += `<section class="card"><div class="card-h"><h2>Chatbot IA</h2></div><div class="fgrid">${inp('Nombre del asistente', 'settings.botName')}<div class="field"><label>Tono</label><select data-cfg="settings.botTone">${['Cercano y breve', 'Formal y detallado', 'Divertido y con emojis'].map(v => `<option ${s.botTone === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
      <div class="field"><label>Información que el bot debe conocer</label><textarea rows="3" data-cfg="settings.botInfo" placeholder="Domicilios, políticas, parqueadero…">${esc(s.botInfo)}</textarea></div></section>`;
  h += `</div><div>`;
  h += `<section class="card"><div class="card-h"><h2>Consumo del mes</h2></div>${t.modules.includes('chatbot') ? meter('IA · tokens de Gemini', t.usage.ia, t.limits.ia, 'tokens') : ''}${t.modules.some(m => MOD[m].wa) ? meter('WhatsApp · mensajes', t.usage.wa, t.limits.wa, 'mensajes') : ''}${!t.modules.some(m => MOD[m].ia || MOD[m].wa) ? '<p class="muted" style="font-size:13.5px">Tus módulos actuales no consumen IA ni WhatsApp.</p>' : '<p class="muted" style="font-size:12.5px;margin:0">Los límites los define Kuantis según tu plan.</p>'}</section>`;
  h += `<section class="card"><div class="card-h"><h2>Módulos</h2><span class="badge">${t.modules.length} de ${MODULES.length} activos</span></div><div class="list">${MODULES.map(m => { const on = t.modules.includes(m.id); return `<div class="mod-row"><div class="mod-ic">${ic(m.icon)}</div><div class="row-main"><b>${m.name}</b><small>${m.desc}</small>${m.ia || m.wa ? tags(m) : ''}</div>${sa ? swBtn(on, 'sa-mod', `data-id="${m.id}" data-t="${t.id}"`, m.name) : on ? '<span class="badge ok">Activo</span>' : `<button class="btn sm" data-act="mod-request" data-id="${m.id}">Solicitar</button>`}</div>`; }).join('')}</div></section>`;
  h += `<section class="card note-card"><div class="card-h"><h2>Soporte Kuantis</h2></div><p>¿Necesitas un módulo nuevo, ampliar tu plan o ayuda? Escríbenos. ${esc(KUANTIS.city)}.</p>${kuantisContact()}</section>`;
  h += `<section class="card"><div class="card-h"><h2>Usuarios</h2></div><div class="list">${DB.users.filter(u => u.tenantId === t.id).map(u => `<div class="row"><span class="av">${esc(initials(u.name))}</span><div class="row-main"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div><span class="badge">${ROLE[u.role]}</span></div>`).join('')}</div></section>`;
  h += `</div></div>`;
  return h;
};

// Datos fiscales del emisor y resoluciones DIAN. Los campos quedan listos para la integración con el proveedor tecnológico.
function feCard() {
  const t = T(), d = D(), f = feOf(t);
  const inp = (label, key, type = 'text', attrs = '') => `<div class="field"><label>${label}</label><input type="${type}" data-cfg="fe.${key}" ${type === 'number' ? 'data-num="1"' : ''} value="${esc(f[key] ?? '')}" ${attrs}></div>`;
  const used = k => Math.max(0, (d.docSeq?.[k] || 0) - (Number(f[k + 'From']) || 1) + 1);
  const range = k => { const tot = Math.max(1, Number(f[k + 'To']) - Number(f[k + 'From']) + 1), u = used(k), days = Math.round((dateObj(f[k + 'ValidTo']) - dateObj(TODAY)) / 864e5);
    return meter(`${DOCS[k].short} · ${esc(f[k + 'Prefix'])}`, u, tot, 'números', `${pct(u / tot)} del rango autorizado · siguiente ${esc(f[k + 'Prefix'])}-${Math.max(Number(f[k + 'From']) - 1, d.docSeq?.[k] || 0) + 1}`) + (days < 0 ? '<p class="note t-danger">La resolución está vencida: solicita una nueva en la DIAN antes de seguir facturando.</p>' : days <= 30 ? `<p class="note">La resolución vence en ${days} días.</p>` : ''); };
  const checks = [['Datos del emisor completos', !!(t.nit && f.razonSocial && f.address && f.email)], ['Resolución de numeración registrada', !!(f.posRes && f.feRes)], ['Habilitación como facturador electrónico ante la DIAN', false], ['Proveedor tecnológico y certificado de firma digital', false], ['Set de pruebas aprobado por la DIAN', false]];
  return `<section class="card"><div class="card-h"><h2>Facturación electrónica</h2><span class="badge warn">Integración pendiente</span></div>
    <p class="muted" style="font-size:13.5px">Hoy cada venta genera su tirilla con estos datos y la marca <b>“DEMO · sin validez fiscal”</b>. Cuando se conecte el proveedor tecnológico, los documentos se transmitirán a la DIAN sin cambiar la forma de vender.</p>
    <h3 class="fe-h">Emisor</h3><div class="fgrid">${inp('Razón social', 'razonSocial')}<div class="field"><label>Responsabilidad frente al IVA</label><select data-cfg="fe.regime">${Object.entries(REGIMES).map(([k, v]) => `<option value="${k}" ${f.regime === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>${inp('Dirección', 'address')}${inp('Correo de facturación', 'email', 'email')}${inp('Actividad económica (CIIU)', 'ciiu')}${inp('Caja o terminal POS', 'terminal')}</div>
    <h3 class="fe-h">Resolución · documento equivalente POS</h3><div class="fgrid">${inp('Número de resolución', 'posRes', 'text', 'inputmode="numeric"')}${inp('Fecha de la resolución', 'posResDate', 'date')}${inp('Prefijo', 'posPrefix', 'text', 'maxlength="4"')}${inp('Vigente hasta', 'posValidTo', 'date')}${inp('Desde el número', 'posFrom', 'number', 'min="1"')}${inp('Hasta el número', 'posTo', 'number', 'min="1"')}</div>
    <h3 class="fe-h">Resolución · factura electrónica de venta</h3><div class="fgrid">${inp('Número de resolución', 'feRes', 'text', 'inputmode="numeric"')}${inp('Fecha de la resolución', 'feResDate', 'date')}${inp('Prefijo', 'fePrefix', 'text', 'maxlength="4"')}${inp('Vigente hasta', 'feValidTo', 'date')}${inp('Desde el número', 'feFrom', 'number', 'min="1"')}${inp('Hasta el número', 'feTo', 'number', 'min="1"')}</div>
    <h3 class="fe-h">Uso de la numeración</h3>${range('pos')}${range('fe')}
    <h3 class="fe-h">Para activar la facturación electrónica</h3><div class="list fe-checks">${checks.map(([l, ok]) => `<div class="row"><span class="badge ${ok ? 'ok' : ''}">${ok ? 'Listo' : 'Pendiente'}</span><div class="row-main"><b>${l}</b></div></div>`).join('')}</div>
    ${inp('Proveedor tecnológico', 'provider')}
  </section>`;
}

/* ================= páginas del superadmin ================= */
const PSA = {};
const salesMonth = t => sum(DB.data[t.id].sales.filter(s => s.date >= monthStart()), 'total');

PSA.inicio = () => {
  const ts = DB.tenants, p = DB.params;
  const ia = sum(ts, t => t.usage.ia), wa = sum(ts, t => t.usage.wa);
  const warn = ts.filter(t => (t.modules.includes('chatbot') && t.usage.ia / t.limits.ia >= 0.8) || (t.modules.some(m => MOD[m].wa) && t.usage.wa / t.limits.wa >= 0.8));
  return ph('Resumen de la plataforma', `${ts.length} negocios · ${cap(dateObj(TODAY).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }))}`, `<button class="btn primary" data-act="sa-new">${ic('plus')} Nuevo negocio</button>`)
    + `<div class="kpis">${kpi('Negocios activos', `${ts.filter(t => t.active).length} de ${ts.length}`)}${kpi('Ventas procesadas (mes)', money(sum(ts, salesMonth)))}${kpi('Tokens de IA (mes)', num(ia), money(ia / 1000 * p.copPer1kTokens) + ' estimado')}${kpi('Mensajes WhatsApp (mes)', num(wa), money(wa * p.copPerMsg) + ' estimado')}</div>`
    + (warn.length ? `<div class="alerts" style="margin-bottom:14px">${warn.map(t => `<a class="alert warn" href="#/sa/negocio/${t.id}">${ic('alert')}<div><b>${esc(t.name)} está cerca de su límite</b><small>IA ${pct(t.usage.ia / t.limits.ia)} · WhatsApp ${pct(t.usage.wa / t.limits.wa)} — revisa su plan</small></div></a>`).join('')}</div>` : '')
    + `<div class="grid2"><section class="card" style="margin:0"><div class="card-h"><h2>Negocios</h2><a class="btn sm ghost" href="#/sa/negocios">Ver todos</a></div><div class="list">${ts.map(t => `<a class="row tap" href="#/sa/negocio/${t.id}">${logoHtml(t, 'sm')}<div class="row-main"><b>${esc(t.name)}</b><small>${esc(t.type)} · ${t.modules.length} módulos · ${money(salesMonth(t))} este mes</small><div class="usage2"><div><small>IA</small>${mini(t.usage.ia, t.limits.ia)}</div><div><small>WhatsApp</small>${mini(t.usage.wa, t.limits.wa)}</div></div></div>${t.active ? '' : '<span class="badge danger">Suspendido</span>'}</a>`).join('')}</div></section>
      <section class="card" style="margin:0"><div class="card-h"><h2>Actividad reciente</h2></div><div class="list">${DB.audit.slice(-8).reverse().map(a => `<div class="row"><div class="row-main"><b>${esc(a.text)}</b><small>${esc(a.who)} · ${esc(a.ts)}</small></div></div>`).join('') || '<div class="empty sm">Sin actividad.</div>'}</div></section></div>`
    + `<div class="grid2 even"><section class="card" style="margin:0"><div class="card-h"><h2>Tokens de IA · 14 días</h2></div>${bars(DB.platformDaily.map(x => ({ l: String(dnum(x.date)), v: x.ia })), num)}</section><section class="card" style="margin:0"><div class="card-h"><h2>Mensajes WhatsApp · 14 días</h2></div>${bars(DB.platformDaily.map(x => ({ l: String(dnum(x.date)), v: x.wa })), num)}</section></div>`;
};

PSA.negocios = () => ph('Negocios', 'Cada negocio tiene sus datos, usuarios y módulos separados.', `<button class="btn primary" data-act="sa-new">${ic('plus')} Nuevo negocio</button>`)
  + `<div class="biz-grid">${DB.tenants.map(t => {
    const owner = DB.users.find(u => u.tenantId === t.id && u.role === 'owner');
    return `<div class="biz"><div class="biz-h">${logoHtml(t)}<div style="min-width:0"><b>${esc(t.name)}</b><small>${esc(t.type)} · ${esc(t.city)}</small></div><span class="badge ${t.active ? 'ok' : 'danger'}" style="margin-left:auto">${t.active ? 'Activo' : 'Suspendido'}</span></div>
      <div class="mods">${t.modules.map(m => `<span class="badge">${MOD[m].short || MOD[m].name}</span>`).join('')}</div>
      <div class="usage2"><div><small>IA · ${num(t.usage.ia)} / ${num(t.limits.ia)}</small>${mini(t.usage.ia, t.limits.ia)}</div><div><small>WhatsApp · ${num(t.usage.wa)} / ${num(t.limits.wa)}</small>${mini(t.usage.wa, t.limits.wa)}</div></div>
      <small class="muted">Dueño: ${esc(owner?.name || '—')} · ${esc(owner?.email || '')}</small>
      <div class="biz-a"><a class="btn sm" href="#/sa/negocio/${t.id}">${ic('settings')} Configurar</a><button class="btn sm" data-act="sa-view" data-id="${t.id}">${ic('eye')} Ver datos</button></div></div>`;
  }).join('')}</div>`;

PSA.negocio = id => {
  const t = DB.tenants.find(x => x.id === id);
  if (!t) return ph('Negocio no encontrado', '') + `<a class="btn" href="#/sa/negocios">Volver</a>`;
  const owner = DB.users.find(u => u.tenantId === id && u.role === 'owner');
  return `<a class="back" href="#/sa/negocios">${ic('back')} Negocios</a>`
    + ph(esc(t.name), `${esc(t.type)} · ${esc(t.city)} · NIT ${esc(t.nit || '—')}`, `<button class="btn primary" data-act="sa-view" data-id="${id}">${ic('eye')} Ver datos del negocio</button>`)
    + `<div class="kpis">${kpi('Estado', t.active ? 'Activo' : 'Suspendido', '', t.active ? 'pos' : 'neg')}${kpi('Ventas del mes', money(salesMonth(t)))}${kpi('Módulos', `${t.modules.length} de ${MODULES.length}`)}${kpi('Dueño', esc(owner?.name || '—'), esc(owner?.email || ''))}</div>`
    + `<div class="grid2"><section class="card" style="margin:0"><div class="card-h"><h2>Módulos del negocio</h2><span class="badge">Cambios al instante</span></div><div class="list">${MODULES.map(m => `<div class="mod-row"><div class="mod-ic" style="${t.modules.includes(m.id) ? '' : 'opacity:.45'}">${ic(m.icon)}</div><div class="row-main"><b>${m.name}</b><small>${m.desc}${m.deps ? ' Requiere: ' + m.deps.map(x => MOD[x].name).join(', ') + '.' : ''}</small>${m.ia || m.wa ? tags(m) : ''}</div>${swBtn(t.modules.includes(m.id), 'sa-mod', `data-id="${m.id}" data-t="${id}"`, m.name)}</div>`).join('')}</div></section>
      <div><section class="card"><div class="card-h"><h2>Límites mensuales</h2></div>
        <div class="field"><span class="lbl">Plan</span><div class="chips">${Object.entries(PLANS).map(([n, p]) => `<button class="chip ${t.limits.ia === p.ia && t.limits.wa === p.wa ? 'on' : ''}" data-act="sa-plan" data-id="${id}" data-v="${n}">${n}</button>`).join('')}</div></div>
        <div class="fgrid"><div class="field"><label>Tokens de IA / mes</label><input type="number" inputmode="numeric" min="0" step="1000" data-sa="limits.ia" data-t="${id}" value="${t.limits.ia}"></div><div class="field"><label>Mensajes WhatsApp / mes</label><input type="number" inputmode="numeric" min="0" step="10" data-sa="limits.wa" data-t="${id}" value="${t.limits.wa}"></div></div>
        ${meter('IA usada', t.usage.ia, t.limits.ia, 'tokens')}${meter('WhatsApp usado', t.usage.wa, t.limits.wa, 'mensajes')}
        <button class="btn sm" data-act="sa-reset" data-id="${id}">${ic('reset')} Reiniciar consumo del mes</button></section>
      <section class="card"><div class="card-h"><h2>Estado</h2></div><div class="mod-row" style="border:0;padding:0"><div class="row-main"><b>Negocio activo</b><small>Si lo suspendes, sus usuarios no podrán ingresar. Los datos se conservan.</small></div>${swBtn(t.active, 'sa-active', `data-id="${id}"`, 'Negocio activo')}</div></section></div></div>`;
};

PSA.consumo = () => {
  const p = DB.params, ts = DB.tenants;
  const rows = ts.map(t => ({ t, iaC: t.usage.ia / 1000 * p.copPer1kTokens, waC: t.usage.wa * p.copPerMsg }));
  return ph('Consumo de APIs', 'Uso de IA (Gemini) y de mensajes de WhatsApp por negocio en el mes en curso.')
    + `<div class="kpis">${kpi('Tokens de IA', num(sum(ts, t => t.usage.ia)))}${kpi('Costo estimado IA', money(sum(rows, 'iaC')))}${kpi('Mensajes WhatsApp', num(sum(ts, t => t.usage.wa)))}${kpi('Costo estimado WhatsApp', money(sum(rows, 'waC')))}</div>`
    + `<section class="card"><div class="card-h"><h2>Consumo por negocio</h2></div><div class="table-wrap"><table><thead><tr><th>Negocio</th><th class="n">IA usados</th><th class="n">Límite</th><th style="width:140px">Uso</th><th class="n">Costo IA</th><th class="n">WhatsApp</th><th class="n">Límite</th><th style="width:140px">Uso</th><th class="n">Costo WA</th></tr></thead><tbody>
      ${rows.map(({ t, iaC, waC }) => `<tr><td><a href="#/sa/negocio/${t.id}"><b>${esc(t.name)}</b></a></td><td class="n">${num(t.usage.ia)}</td><td class="n">${num(t.limits.ia)}</td><td>${mini(t.usage.ia, t.limits.ia)}</td><td class="n">${money(iaC)}</td><td class="n">${num(t.usage.wa)}</td><td class="n">${num(t.limits.wa)}</td><td>${mini(t.usage.wa, t.limits.wa)}</td><td class="n">${money(waC)}</td></tr>`).join('')}
      <tr class="hl"><td>Total</td><td class="n">${num(sum(ts, t => t.usage.ia))}</td><td></td><td></td><td class="n">${money(sum(rows, 'iaC'))}</td><td class="n">${num(sum(ts, t => t.usage.wa))}</td><td></td><td></td><td class="n">${money(sum(rows, 'waC'))}</td></tr></tbody></table></div></section>`
    + `<div class="grid2"><section class="card" style="margin:0"><div class="card-h"><h2>Tokens de IA · 14 días</h2></div>${bars(DB.platformDaily.map(x => ({ l: String(dnum(x.date)), v: x.ia })), num)}</section>
      <section class="card" style="margin:0"><div class="card-h"><h2>Parámetros de costo</h2></div><div class="field"><label>COP por 1.000 tokens de IA</label><input type="number" min="0" step="0.1" data-sap="copPer1kTokens" value="${p.copPer1kTokens}"></div><div class="field"><label>COP por mensaje de WhatsApp</label><input type="number" min="0" step="1" data-sap="copPerMsg" value="${p.copPerMsg}"></div><p class="note" style="margin:0">Valores de ejemplo. Con el nivel gratuito de Gemini el costo real de la demo es $0; estos parámetros sirven para fijar el precio de los planes. Verifica las tarifas vigentes de Google y Meta.</p></section></div>`;
};

PSA.modulos = () => ph('Catálogo de módulos', 'Cada módulo se activa por negocio. Los que consumen IA o WhatsApp se controlan con límites mensuales.')
  + `<div class="biz-grid">${MODULES.map(m => { const n = DB.tenants.filter(t => t.modules.includes(m.id)).length; return `<div class="biz"><div class="biz-h"><div class="mod-ic">${ic(m.icon)}</div><div><b>${m.name}</b><small>En ${n} de ${DB.tenants.length} negocios</small></div></div><p class="muted" style="margin:0;font-size:13.5px">${m.desc}</p>${tags(m)}${m.deps ? `<small class="muted">Requiere: ${m.deps.map(x => MOD[x].name).join(', ')}</small>` : ''}</div>`; }).join('')}</div>`
  + `<section class="card note-card" style="margin-top:14px"><h3>Kuantis</h3><p>${esc(KUANTIS.tagline)} Software a medida e IA para empresas en Colombia. Cada entrega incluye código en el repositorio del cliente, documentación, capacitación y soporte.</p>${kuantisContact()}</section>`
  + `<section class="card note-card" style="margin-top:14px"><h3>Agregar un módulo nuevo</h3><p>Cada módulo declara un manifiesto con su id, dependencias, permisos y si consume IA o WhatsApp. El menú de cada negocio se construye solo con los módulos activos. Ver docs/03-modulos.md.</p></section>`;

/* ================= wizards ================= */
function cashOpenWizard(then) {
  const t = T(), d = D();
  wizard({
    title: 'Abrir caja', finishLabel: 'Abrir caja', state: { base: Number(t.settings.cashBase) || 0 },
    steps: [{ label: '', view: s => `<p class="muted">Registra el efectivo con el que inicias el turno.</p><div class="field"><label for="cb">Base en efectivo</label><input id="cb" type="number" inputmode="numeric" min="0" step="1000" data-f="base" value="${s.base}" autofocus></div><div class="chips">${[50000, 100000, 150000, 200000].map(v => `<button type="button" class="chip ${s.base === v ? 'on' : ''}" data-act="m:set" data-k="base" data-num="1" data-v="${v}">${money(v)}</button>`).join('')}</div>`,
      valid: s => s.base < 0 ? 'La base no puede ser negativa.' : null }],
    finish: s => { d.cash = { open: true, id: uid('cs'), date: TODAY, time: nowTime(), base: s.base, by: me().name }; save(); render(); toast('Caja abierta con base de ' + money(s.base)); then?.(); },
  });
}

function saleWizard() {
  const t = T(), d = D();
  if (!d.products.length && !d.services.length) return toast('Primero crea productos o servicios.', 'err');
  const C = [
    ...d.products.map(p => ({ kind: 'p', id: p.id, name: p.name, price: p.price, iva: p.iva ?? 19, stock: stockOf(d, p.id), meta: `${p.sku} · ${p.unit}` })),
    ...d.services.map(s => ({ kind: 's', id: s.id, name: s.name, price: s.price, iva: s.iva ?? 19, stock: 99, meta: `Servicio · ${s.dur} min` })),
  ];
  const lines = s => C.filter(c => s.cart[c.id] > 0).map(c => ({ ...c, qty: s.cart[c.id] }));
  const total = s => sum(lines(s), l => l.qty * l.price);
  // Clientes identificados en ventas anteriores, para elegirlos con un toque.
  const recent = [];
  [...d.sales].reverse().forEach(x => { if (x.client && !isCF(x.client) && !recent.some(r => r.num === x.client.num) && recent.length < 4) recent.push(x.client); });
  const listHtml = s => {
    const q = norm(s.q || '');
    const items = C.filter(c => !q || norm(c.name).includes(q));
    if (!items.length) return `<div class="empty sm">Sin resultados para “${esc(s.q)}”.</div>`;
    return items.map(c => { const n = s.cart[c.id] || 0, out = c.kind === 'p' && c.stock <= 0; return `<div class="pick ${n ? 'sel' : ''}"><div class="pick-main"><b>${esc(c.name)}</b><small>${esc(c.meta)}${c.kind === 'p' ? ' · ' + (out ? '<span class="t-danger">Agotado</span>' : `stock ${num(c.stock)}`) : ''}</small></div><div class="pick-price">${money(c.price)}</div>${out ? '' : stepper('m:qty', c.id, n, c.stock)}</div>`; }).join('');
  };
  const barHtml = s => { const l = lines(s); return l.length ? `<span>${sum(l, 'qty')} ítem${sum(l, 'qty') > 1 ? 's' : ''}</span><b>${money(total(s))}</b>` : `<span class="muted">Carrito vacío</span><b>${money(0)}</b>`; };
  const quick = tot => [...new Set([tot, Math.ceil(tot / 10000) * 10000, Math.ceil(tot / 50000) * 50000, 100000].filter(v => v >= tot))].slice(0, 4);
  const client = s => (s.cmode === 'id' ? { type: s.c.type, num: String(s.c.num).replace(s.c.type === 'PAS' ? /\s/g : /\D/g, ''), name: String(s.c.name).trim(), email: String(s.c.email).trim(), phone: String(s.c.phone).trim(), regime: s.c.regime } : { ...CF, phone: String(s.cfPhone).trim() });
  const docType = s => (s.cmode === 'id' && s.fe ? 'fe' : 'pos');
  const taxRows = s => { const tx = taxesOf(lines(s)); return `<div><dt>Subtotal sin IVA</dt><dd>${money(tx.base)}</dd></div>${tx.rows.map(r => `<div><dt>${r.rate ? `IVA ${r.rate}%` : 'Exento / excluido'}</dt><dd>${r.rate ? money(r.iva) : money(r.base)}</dd></div>`).join('')}<div class="strong"><dt>Total</dt><dd>${money(tx.total)}</dd></div>`; };
  const clientHtml = s => {
    if (s.cmode !== 'id') return `<p class="note">Se emite un <b>tiquete POS</b> a nombre de <b>Consumidor final</b> (CC 222222222222), como lo permite la DIAN cuando el cliente no pide factura.</p>
      <div class="field"><label for="cfp">Celular para enviarle la tirilla <span class="muted">(opcional)</span></label><input id="cfp" type="tel" inputmode="tel" data-f="cfPhone" value="${esc(s.cfPhone)}" placeholder="300 123 4567" autocomplete="off"></div>`;
    const c = s.c;
    return `${recent.length ? `<div class="field"><span class="lbl">Clientes recientes</span><div class="chips">${recent.map((r, i) => `<button type="button" class="chip ${c.num === r.num ? 'on' : ''}" data-act="m:client" data-i="${i}">${esc(r.name.split(' ').slice(0, 2).join(' '))}</button>`).join('')}</div></div>` : ''}
      <div class="fgrid"><div class="field"><label for="ct">Tipo de documento</label><select id="ct" data-f="c.type">${Object.entries(ID_TYPES).map(([k, v]) => `<option value="${k}" ${c.type === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
      <div class="field"><label for="cn">Número <span class="muted" id="cdv">${c.type === 'NIT' && c.num ? 'DV ' + nitDV(c.num) : ''}</span></label><input id="cn" data-f="c.num" inputmode="${c.type === 'PAS' ? 'text' : 'numeric'}" value="${esc(c.num)}" autocomplete="off"></div></div>
      <div class="field"><label for="cnm">${c.type === 'NIT' ? 'Razón social' : 'Nombre completo'}</label><input id="cnm" data-f="c.name" value="${esc(c.name)}" autocomplete="off"></div>
      <div class="fgrid"><div class="field"><label for="cem">Correo ${s.fe ? '' : '<span class="muted">(opcional)</span>'}</label><input id="cem" type="email" data-f="c.email" value="${esc(c.email)}" placeholder="cliente@correo.com" autocomplete="off"></div>
      <div class="field"><label for="cph">Celular <span class="muted">(opcional)</span></label><input id="cph" type="tel" inputmode="tel" data-f="c.phone" value="${esc(c.phone)}" placeholder="300 123 4567" autocomplete="off"></div></div>
      <div class="field"><label for="crg">Responsabilidad frente al IVA</label><select id="crg" data-f="c.regime">${Object.entries(REGIMES).map(([k, v]) => `<option value="${k}" ${c.regime === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="mod-row" style="padding:10px 0 0"><div class="mod-ic">${ic('list')}</div><div class="row-main"><b>El cliente pide factura electrónica</b><small>${s.fe ? 'Se numera con la resolución de factura y se envía al correo del cliente.' : 'Si no, se emite tiquete POS a su nombre.'}</small></div>${swBtn(!!s.fe, 'm:fe', '', 'Factura electrónica')}</div>`;
  };
  wizard({
    title: 'Nueva venta', finishLabel: 'Registrar venta',
    state: { cart: {}, q: '', method: 'efectivo', received: 0, cmode: 'cf', cfPhone: '', fe: false, c: { type: 'CC', num: '', name: '', email: '', phone: '', regime: '49' } },
    steps: [
      { label: 'Productos', view: s => `<div class="search">${ic('search')}<input data-f="q" placeholder="Buscar producto o servicio" value="${esc(s.q)}" autocomplete="off" aria-label="Buscar"></div><div id="plist" class="pick-list">${listHtml(s)}</div><div class="cart-bar" id="cartbar">${barHtml(s)}</div>`,
        live: (r, s) => { const pl = r.querySelector('#plist'); if (pl) pl.innerHTML = listHtml(s); },
        valid: s => lines(s).length ? null : 'Agrega al menos un producto o servicio.' },
      { label: 'Cliente', view: s => `<div class="field"><div class="seg">${[['cf', 'Consumidor final'], ['id', 'Cliente identificado']].map(([k, v]) => `<button type="button" class="${s.cmode === k ? 'on' : ''}" data-act="m:set" data-k="cmode" data-v="${k}">${v}</button>`).join('')}</div></div>${clientHtml(s)}`,
        live: (r, s) => {
          if (s._type && s._type !== s.c.type) { s._type = s.c.type; return redrawBody(); } // cambia etiquetas y teclado según el tipo
          s._type = s.c.type;
          const dv = r.querySelector('#cdv'); if (dv) dv.textContent = s.c.type === 'NIT' && s.c.num ? 'DV ' + nitDV(s.c.num) : '';
        },
        valid: s => {
          if (s.cmode !== 'id') return phoneOk(s.cfPhone) ? null : 'El celular debe tener 10 dígitos y empezar por 3.';
          const c = client(s);
          if (!(c.type === 'PAS' ? /^[A-Za-z0-9]{5,15}$/ : /^\d{5,15}$/).test(c.num)) return 'Escribe un número de documento válido (solo números, de 5 a 15 dígitos).';
          if (c.num === CF.num) return 'Ese número es el de consumidor final: elige “Consumidor final”.';
          if (c.name.length < 3) return c.type === 'NIT' ? 'Escribe la razón social.' : 'Escribe el nombre del cliente.';
          if (s.fe && !c.email) return 'La factura electrónica se envía al correo del cliente: escríbelo.';
          if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) return 'Revisa el correo del cliente.';
          if (!phoneOk(c.phone)) return 'El celular debe tener 10 dígitos y empezar por 3.';
          return null;
        } },
      { label: 'Pago', view: s => { const tot = total(s); return `<div class="big-total"><span>Total a pagar</span><b>${money(tot)}</b></div>
          <div class="field"><span class="lbl">Medio de pago</span><div class="seg">${Object.entries(METHOD).map(([k, v]) => `<button type="button" class="${s.method === k ? 'on' : ''}" data-act="m:set" data-k="method" data-v="${k}">${v}</button>`).join('')}</div></div>
          ${s.method === 'efectivo' ? `<div class="field"><label for="recv">Efectivo recibido</label><input id="recv" type="number" inputmode="numeric" min="0" step="100" data-f="received" value="${s.received || ''}" placeholder="${tot}" autofocus></div><div class="chips">${quick(tot).map(v => `<button type="button" class="chip ${s.received === v ? 'on' : ''}" data-act="m:set" data-k="received" data-num="1" data-v="${v}">${v === tot ? 'Exacto' : money(v)}</button>`).join('')}</div><div class="change" id="change"></div>`
            : `<p class="note">${s.method === 'tarjeta' ? 'Cobra en el datáfono y confirma cuando la transacción esté aprobada.' : 'Verifica la transferencia en Nequi, Daviplata o Bancolombia antes de confirmar.'}</p>`}`; },
        live: (r, s) => { const c = r.querySelector('#change'); if (!c) return; const tot = total(s), rec = s.received || tot; c.innerHTML = rec >= tot ? `Cambio a devolver: <b>${money(rec - tot)}</b>` : `<span class="t-danger">Faltan ${money(tot - rec)}</span>`; },
        valid: s => s.method === 'efectivo' && s.received && s.received < total(s) ? 'El efectivo recibido es menor al total.' : null },
      { label: 'Confirmar', view: s => { const tot = total(s), rec = s.received || tot, c = client(s), dt = docType(s), f = feOf(t);
        return `<div class="big-total"><span>${METHOD[s.method]} · ${DOCS[dt].short}</span><b>${money(tot)}</b></div>
          <dl class="dl"><div><dt>Cliente</dt><dd>${esc(c.name)}<br><small class="muted">${esc(clientIdLine(c))}</small></dd></div><div><dt>Documento</dt><dd>${DOCS[dt].short} · ${esc(f[dt + 'Prefix'])}-${(Math.max(Number(f[dt + 'From']) - 1, d.docSeq?.[dt] || 0)) + 1}</dd></div></dl>
          <dl class="dl">${lines(s).map(l => `<div><dt>${l.qty} × ${esc(l.name)} <small class="muted">· ${l.iva ? 'IVA ' + l.iva + '%' : 'Exc.'}</small></dt><dd>${money(l.qty * l.price)}</dd></div>`).join('')}</dl>
          <dl class="dl">${taxRows(s)}${s.method === 'efectivo' ? `<div><dt>Recibido</dt><dd>${money(rec)}</dd></div><div class="strong"><dt>Cambio</dt><dd>${money(rec - tot)}</dd></div>` : ''}</dl>
          <p class="muted" style="font-size:13px">Al confirmar se descuenta el inventario, la venta entra a la caja del turno y se genera la tirilla para imprimir o enviar por WhatsApp.</p>`; } },
    ],
    onAct: (a, el, s) => {
      if (a === 'fe') { s.fe = !s.fe; return; }
      if (a === 'client') { const r = recent[Number(el.dataset.i)]; s.c = { type: r.type, num: r.num, name: r.name, email: r.email || '', phone: r.phone || '', regime: r.regime || '49' }; return; }
      if (a !== 'qty') return;
      const c = C.find(x => x.id === el.dataset.id);
      s.cart[c.id] = clamp((s.cart[c.id] || 0) + Number(el.dataset.d), 0, c.stock);
      const r = $('#mbody');
      r.querySelector('#plist').innerHTML = listHtml(s);
      r.querySelector('#cartbar').innerHTML = barHtml(s);
      return false;
    },
    finish: s => {
      const sale = createSale(d, lines(s).map(l => ({ kind: l.kind, id: l.id, name: l.name, qty: l.qty, price: l.price, iva: l.iva })), s.method, { client: client(s), docType: docType(s), received: s.received });
      toast(`Venta ${sale.no} registrada${sale.change ? ' · cambio ' + money(sale.change) : ''}`);
      receiptModal(sale.id, { fresh: true });
    },
  });
}

function createSale(d, items, method, extra = {}) {
  const time = nowTime();
  const sale = { id: uid('v'), no: 'V-' + (++d.seq), date: TODAY, time, items: items.map(i => ({ ...i, cost: i.kind === 'p' ? Math.round(avgOf(d, i.id)) : 0 })), method, session: d.cash.open ? d.cash.id : null, by: me().name };
  sale.total = sum(sale.items, i => i.qty * i.price);
  fiscalize(T(), d, sale, extra);
  d.sales.push(sale);
  sale.items.filter(i => i.kind === 'p').forEach(i => d.movements.push({ id: uid('m'), pid: i.id, date: TODAY, time, type: 'out', concept: `Venta ${sale.no}`, qty: i.qty }));
  save(); render();
  return sale;
}

/* ---------- comprobante de la venta: tirilla, impresión, PDF y WhatsApp ---------- */
function receiptModal(id, { fresh = false } = {}) {
  const t = T(), s = byId(D().sales, id);
  if (!s) return toast('No se encontró la venta.', 'err');
  if (!s.doc) return toast('Esta venta no tiene tirilla (se registró antes de activar la facturación).', 'err');
  getJsPDF().catch(() => {}); // precarga el generador de PDF mientras el usuario revisa la tirilla
  const sent = s.sent?.length ? s.sent[s.sent.length - 1] : null;
  wizard({ title: fresh ? 'Venta registrada' : `${DOCS[s.doc.type].short} ${s.doc.full}`, sub: `${s.no} · ${fmtDate(s.date)} ${s.time} · ${money(s.total)}`, noFoot: true, state: { phone: s.client?.phone || '' },
    steps: [{ label: '', view: st => `${fresh ? `<div class="rc-ok">${ic('check')}<div><b>${money(s.total)} · ${METHOD[s.method]}</b><small>${DOCS[s.doc.type].short} ${esc(s.doc.full)}${s.change ? ' · cambio ' + money(s.change) : ''}</small></div></div>` : ''}
      <div class="rc-actions"><button type="button" class="btn" data-act="rcpt-print" data-id="${s.id}">${ic('print')} Imprimir tirilla</button><button type="button" class="btn" data-act="rcpt-pdf" data-id="${s.id}">${ic('download')} Descargar PDF</button></div>
      <div class="field rc-wa"><label for="rcph">Enviar la tirilla en PDF por WhatsApp</label><div class="rc-wa-row"><input id="rcph" type="tel" inputmode="tel" data-f="phone" value="${esc(st.phone)}" placeholder="Celular del cliente · 300 123 4567" autocomplete="off"><button type="button" class="btn wa" data-act="rcpt-wa" data-id="${s.id}">${ic('msg')} Enviar</button></div>
        <small class="muted">${sent ? `Enviada por WhatsApp a las ${sent.time}${sent.phone ? ' al +' + esc(sent.phone) : ''}. ` : ''}En el celular se abre el menú Compartir para elegir WhatsApp; en el computador se descarga el PDF y se abre el chat para adjuntarlo.</small></div>
      <div class="ticket-wrap">${ticketHtml(t, s)}</div>
      <div class="rc-foot"><button type="button" class="btn ghost" data-act="modal-close">Cerrar</button>${has('caja') && D().cash.open ? `<button type="button" class="btn primary" data-act="sale-again">${ic('plus')} Nueva venta</button>` : ''}</div>` }] });
}
const saleOf = el => byId(D().sales, el.dataset.id);
async function withBusy(el, fn) {
  if (el.disabled) return;
  const html = el.innerHTML;
  el.disabled = true; el.classList.add('busy');
  try { await fn(); } catch (e) { console.error(e); toast(e.message || 'No se pudo completar la acción.', 'err'); }
  finally { if (el.isConnected) { el.disabled = false; el.classList.remove('busy'); el.innerHTML = html; } }
}

function arqueoWizard() {
  const d = D();
  if (!d.cash.open) return toast('No hay caja abierta.', 'err');
  const cs = cashSummary(d);
  const tot = o => sum(Object.entries(o), ([k, v]) => Number(k) * (Number(v) || 0));
  const counted = s => tot(s.bills) + tot(s.coins);
  const rows = (s, g, list) => list.map(den => `<div class="den"><div class="den-l">${money(den)}</div><div class="stepper"><button type="button" data-act="m:den" data-k="${g}.${den}" data-d="-1" ${s[g][den] ? '' : 'disabled'} aria-label="Quitar">−</button><input type="number" inputmode="numeric" min="0" data-f="${g}.${den}" value="${s[g][den] || ''}" placeholder="0" aria-label="Cantidad de ${money(den)}"><button type="button" data-act="m:den" data-k="${g}.${den}" data-d="1" aria-label="Agregar">+</button></div><div class="den-s" id="s-${g}-${den}">${money(den * (s[g][den] || 0))}</div></div>`).join('');
  const live = g => (r, s) => {
    (g === 'bills' ? BILLS : COINS).forEach(den => { const e = r.querySelector(`#s-${g}-${den}`); if (e) e.textContent = money(den * (Number(s[g][den]) || 0)); });
    const a = r.querySelector('#acount'); if (a) a.innerHTML = `Contado: <b>${money(counted(s))}</b> · esperado: <b>${money(cs.expected)}</b>`;
  };
  wizard({
    title: 'Arqueo y cierre de caja', finishLabel: 'Cerrar caja',
    state: { bills: Object.fromEntries(BILLS.map(b => [b, 0])), coins: Object.fromEntries(COINS.map(c => [c, 0])), note: '' },
    steps: [
      { label: 'Billetes', view: s => `<p class="muted" style="font-size:13.5px">Cuenta los billetes de la caja. Puedes escribir la cantidad o usar + y −.</p>${rows(s, 'bills', BILLS)}<div class="acount" id="acount"></div>`, live: live('bills') },
      { label: 'Monedas', view: s => `${rows(s, 'coins', COINS)}<div class="acount" id="acount"></div>`, live: live('coins'), valid: s => counted(s) === 0 && cs.expected > 0 ? 'Registra el conteo del efectivo.' : null },
      { label: 'Resultado', view: s => {
        const c = counted(s), diff = c - cs.expected;
        const st = diff === 0 ? ['ok', 'Caja cuadrada'] : diff > 0 ? ['warn', 'Sobrante'] : ['danger', 'Faltante'];
        return `<div class="result ${st[0]}"><span>${st[1]}</span><b>${diff === 0 ? money(0) : (diff > 0 ? '+' : '−') + money(Math.abs(diff))}</b></div>
          <dl class="dl"><div><dt>Base de apertura</dt><dd>${money(d.cash.base)}</dd></div><div><dt>Ventas en efectivo</dt><dd>${money(cs.by.efectivo)}</dd></div><div><dt>Egresos de caja</dt><dd>−${money(cs.outT)}</dd></div><div class="strong"><dt>Efectivo esperado</dt><dd>${money(cs.expected)}</dd></div><div class="strong"><dt>Efectivo contado</dt><dd>${money(c)}</dd></div></dl>
          <p class="note">Verifica también: tarjeta ${money(cs.by.tarjeta)} en el datáfono y transferencias ${money(cs.by.transferencia)} en las apps.</p>
          <div class="field"><label for="anote">Observación ${diff ? '(obligatoria)' : '(opcional)'}</label><textarea id="anote" rows="2" data-f="note" placeholder="Ej: faltan $2.000 de una devuelta">${esc(s.note)}</textarea></div>`; },
        valid: s => counted(s) !== cs.expected && !String(s.note).trim() ? 'Hay diferencia: escribe una observación antes de cerrar.' : null },
    ],
    onAct: (a, el, s) => { if (a !== 'den') return; setPath(s, el.dataset.k, Math.max(0, (Number(getPath(s, el.dataset.k)) || 0) + Number(el.dataset.d))); },
    finish: s => {
      const c = counted(s), diff = c - cs.expected;
      d.cashHistory.push({ id: d.cash.id, date: d.cash.date, open: d.cash.time, close: nowTime(), base: d.cash.base, expected: cs.expected, counted: c, diff, total: cs.total, byMethod: cs.by, note: String(s.note).trim(), by: me().name, detail: { bills: s.bills, coins: s.coins } });
      d.cash = { open: false };
      save(); location.hash = '#/arqueo'; render();
      toast(diff === 0 ? 'Caja cerrada y cuadrada' : `Caja cerrada · ${diff > 0 ? 'sobrante' : 'faltante'} de ${money(Math.abs(diff))}`);
    },
  });
}

function invMoveWizard(pid = '') {
  const d = D();
  if (!d.products.length) return toast('Primero crea un producto.', 'err');
  const cur = id => kardex(d, id);
  wizard({
    title: 'Movimiento de inventario', finishLabel: 'Registrar movimiento',
    state: { type: 'in', pid, qty: 0, cost: pid ? Math.round(cur(pid).avg) : 0, note: '' },
    steps: [
      { label: 'Producto', view: s => `<div class="field"><span class="lbl">Tipo de movimiento</span><div class="seg"><button type="button" class="${s.type === 'in' ? 'on' : ''}" data-act="m:set" data-k="type" data-v="in">Entrada (compra)</button><button type="button" class="${s.type === 'out' ? 'on' : ''}" data-act="m:set" data-k="type" data-v="out">Salida (merma)</button></div></div>
          <div class="field"><span class="lbl">Producto</span><div class="opts">${d.products.map(p => { const k = cur(p.id); return `<button type="button" class="opt ${s.pid === p.id ? 'on' : ''}" data-act="m:pid" data-v="${p.id}"><div><b>${esc(p.name)}</b><small>Stock ${num(k.qty)} ${esc(p.unit)} · costo prom. ${money(k.avg)}</small></div>${k.qty <= p.min ? '<span class="badge warn r">Bajo</span>' : ''}</button>`; }).join('')}</div></div>`,
        valid: s => s.pid ? null : 'Elige un producto.' },
      { label: 'Cantidad', view: s => { const p = d.products.find(x => x.id === s.pid), k = cur(s.pid); return `<div class="big-total"><span>${esc(p.name)} · existencia actual</span><b>${num(k.qty)} ${esc(p.unit)}</b></div>
          <div class="fgrid"><div class="field"><label for="mq">Cantidad</label><input id="mq" type="number" inputmode="numeric" min="1" data-f="qty" value="${s.qty || ''}" autofocus></div>${s.type === 'in' ? `<div class="field"><label for="mc">Costo unitario</label><input id="mc" type="number" inputmode="numeric" min="0" step="10" data-f="cost" value="${s.cost || ''}"></div>` : ''}</div>
          <div class="field"><label for="mn">${s.type === 'in' ? 'Proveedor o factura (opcional)' : 'Motivo de la salida'}</label><input id="mn" data-f="note" value="${esc(s.note)}" placeholder="${s.type === 'in' ? 'Ej: Molinos del Sur · FV-2231' : 'Ej: producto vencido'}"></div><div class="change" id="mprev"></div>`; },
        live: (r, s) => { const e = r.querySelector('#mprev'); if (!e) return; const k = cur(s.pid), q = Number(s.qty) || 0; if (s.type === 'in') { const nq = k.qty + q; const na = nq ? (k.qty * k.avg + q * (Number(s.cost) || 0)) / nq : 0; e.innerHTML = `Nuevo stock: <b>${num(nq)}</b> · nuevo costo promedio: <b>${money(na)}</b>`; } else e.innerHTML = `Nuevo stock: <b>${num(k.qty - q)}</b> · costo de la merma: <b>${money(q * k.avg)}</b>`; },
        valid: s => !(s.qty > 0) ? 'Escribe una cantidad mayor a 0.' : s.type === 'out' && s.qty > cur(s.pid).qty ? 'No hay suficiente existencia para esa salida.' : s.type === 'in' && !(s.cost > 0) ? 'Escribe el costo unitario.' : s.type === 'out' && !String(s.note).trim() ? 'Indica el motivo de la salida.' : null },
      { label: 'Confirmar', view: s => { const p = d.products.find(x => x.id === s.pid), k = cur(s.pid); const nq = s.type === 'in' ? k.qty + s.qty : k.qty - s.qty; return `<div class="big-total"><span>${s.type === 'in' ? 'Entrada por compra' : 'Salida por merma'}</span><b>${s.type === 'in' ? '+' : '−'}${num(s.qty)} ${esc(p.unit)}</b></div><dl class="dl"><div><dt>Producto</dt><dd>${esc(p.name)}</dd></div>${s.type === 'in' ? `<div><dt>Costo unitario</dt><dd>${money(s.cost)}</dd></div><div><dt>Total de la compra</dt><dd>${money(s.cost * s.qty)}</dd></div>` : `<div><dt>Costo de la merma</dt><dd>${money(s.qty * k.avg)}</dd></div>`}<div><dt>${s.type === 'in' ? 'Proveedor' : 'Motivo'}</dt><dd>${esc(s.note || '—')}</dd></div><div class="strong"><dt>Stock después</dt><dd>${num(nq)} ${esc(p.unit)}</dd></div></dl>`; } },
    ],
    onAct: (a, el, s) => { if (a === 'pid') { s.pid = el.dataset.v; s.cost = Math.round(cur(s.pid).avg); M.i = 1; drawModal(); return false; } },
    finish: s => {
      const p = d.products.find(x => x.id === s.pid);
      const m = { id: uid('m'), pid: s.pid, date: TODAY, time: nowTime(), type: s.type, concept: s.type === 'in' ? 'Compra' + (s.note ? ' · ' + String(s.note).trim() : '') : 'Merma · ' + String(s.note).trim(), qty: s.qty };
      if (s.type === 'in') m.cost = s.cost;
      d.movements.push(m);
      save(); render();
      toast(`${s.type === 'in' ? 'Entrada' : 'Salida'} registrada: ${num(s.qty)} ${p.unit} de ${p.name}`);
    },
  });
}

function apptWizard() {
  const t = T(), d = D();
  if (!d.services.length) return toast('Crea al menos un servicio en Configuración.', 'err');
  const wa = has('whatsapp');
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i));
  wizard({
    title: 'Nueva cita', finishLabel: 'Agendar cita',
    state: { sid: '', day: UI.agDay >= TODAY ? UI.agDay : TODAY, time: '', client: '', phone: '+57 ', remind: wa },
    steps: [
      { label: 'Servicio', view: s => `<div class="opts">${d.services.map(x => `<button type="button" class="opt ${s.sid === x.id ? 'on' : ''}" data-act="m:sid" data-v="${x.id}"><div><b>${esc(x.name)}</b><small>${x.dur} minutos</small></div><span class="r">${money(x.price)}</span></button>`).join('')}</div>`, valid: s => s.sid ? null : 'Elige un servicio.' },
      { label: 'Día y hora', view: s => { const sv = d.services.find(x => x.id === s.sid); const sl = slots(t, d, s.day, sv.dur); const free = sl.filter(x => x.free).length;
          return `<div class="field"><span class="lbl">Día</span><div class="days">${days.map(x => `<button type="button" class="day ${x === s.day ? 'on' : ''}" data-act="m:day" data-v="${x}"><small>${x === TODAY ? 'Hoy' : dayShort(x)}</small><b>${dnum(x)}</b></button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Hora · ${esc(sv.name)} (${sv.dur} min) · ${free} libres</span>${free ? `<div class="slots">${sl.map(x => `<button type="button" class="slot ${x.time === s.time ? 'on' : ''}" ${x.free ? '' : 'disabled'} data-act="m:time" data-v="${x.time}">${x.time}</button>`).join('')}</div>` : '<div class="empty sm">No quedan horarios libres este día.</div>'}</div>`; },
        valid: s => s.time ? null : 'Elige una hora disponible.' },
      { label: 'Cliente', view: s => { const sv = d.services.find(x => x.id === s.sid); return `<div class="field"><label for="cn">Nombre del cliente</label><input id="cn" data-f="client" value="${esc(s.client)}" autocomplete="off" placeholder="Ej: Camila Pérez" autofocus></div>
          <div class="field"><label for="cp">Celular (WhatsApp)</label><input id="cp" type="tel" inputmode="tel" data-f="phone" value="${esc(s.phone)}"></div>
          ${wa ? `<div class="sw-row" style="margin-bottom:14px">${swBtn(s.remind, 'm:set', `data-k="remind" data-v="${!s.remind}"`, 'Recordatorio por WhatsApp')}<div><b>Recordatorio por WhatsApp</b><small>Se envía ${t.settings.remindHours} h antes · consume 1 mensaje</small></div></div>` : ''}
          <div class="note">${esc(sv.name)} · ${cap(fmtLong(s.day))} a las ${s.time} · ${money(sv.price)}</div>`; },
        valid: s => String(s.client).trim().length < 3 ? 'Escribe el nombre del cliente.' : String(s.phone).replace(/\D/g, '').length < 10 ? 'Escribe un celular válido de 10 dígitos.' : null },
    ],
    onAct: (a, el, s) => {
      if (a === 'sid') { s.sid = el.dataset.v; s.time = ''; M.i = 1; drawModal(); return false; }
      if (a === 'day') { s.day = el.dataset.v; s.time = ''; }
      if (a === 'time') { s.time = el.dataset.v; M.i = 2; drawModal(); return false; }
    },
    finish: s => {
      d.appts.push({ id: uid('a'), date: s.day, time: s.time, sid: s.sid, client: String(s.client).trim(), phone: String(s.phone).trim(), status: 'sched', remind: !!s.remind, reminded: false });
      UI.agDay = s.day;
      save(); render();
      toast(`Cita agendada: ${s.day === TODAY ? 'hoy' : dayShort(s.day) + ' ' + dnum(s.day)} a las ${s.time}`);
    },
  });
}

function newTenantWizard() {
  const COLORS = ['#0f766e', '#b45309', '#1d4ed8', '#be185d', '#7c3aed', '#334155'];
  const type0 = 'Barbería / peluquería';
  wizard({
    title: 'Nuevo negocio', finishLabel: 'Crear negocio',
    state: { name: '', type: type0, city: '', color: COLORS[0], modules: [...PRESETS[type0]], owner: '', email: '', plan: 'Básico' },
    steps: [
      { label: 'Negocio', view: s => `<div class="field"><label for="nn">Nombre del negocio</label><input id="nn" data-f="name" value="${esc(s.name)}" placeholder="Ej: Tienda Don Pepe" autofocus></div>
          <div class="field"><span class="lbl">Tipo de negocio</span><div class="chips">${Object.keys(PRESETS).map(k => `<button type="button" class="chip ${s.type === k ? 'on' : ''}" data-act="m:type" data-v="${k}">${k}</button>`).join('')}</div><small class="muted">El tipo precarga los módulos recomendados.</small></div>
          <div class="field"><label for="nc">Ciudad</label><input id="nc" data-f="city" value="${esc(s.city)}" placeholder="Ej: Bucaramanga"></div>
          <div class="field"><span class="lbl">Color de marca</span><div class="swatches">${COLORS.map(c => `<button type="button" class="swatch ${s.color === c ? 'on' : ''}" style="background:${c}" data-act="m:set" data-k="color" data-v="${c}" aria-label="Color ${c}"></button>`).join('')}</div></div>`,
        valid: s => String(s.name).trim().length < 3 ? 'Escribe el nombre del negocio.' : !String(s.city).trim() ? 'Escribe la ciudad.' : null },
      { label: 'Módulos', view: s => `<p class="muted" style="font-size:13.5px">Activa solo lo que el negocio necesita. Las dependencias se agregan solas.</p><div class="list">${MODULES.map(m => `<div class="mod-row"><div class="mod-ic">${ic(m.icon)}</div><div class="row-main"><b>${m.name}</b><small>${m.desc}</small>${m.ia || m.wa ? tags(m) : ''}</div>${swBtn(s.modules.includes(m.id), 'm:mod', `data-id="${m.id}"`, m.name)}</div>`).join('')}</div>`,
        valid: s => s.modules.length ? null : 'Activa al menos un módulo.' },
      { label: 'Dueño y plan', view: s => `<div class="fgrid"><div class="field"><label for="no">Nombre del dueño</label><input id="no" data-f="owner" value="${esc(s.owner)}" autofocus></div><div class="field"><label for="ne">Correo de acceso</label><input id="ne" type="email" data-f="email" value="${esc(s.email)}" placeholder="dueno@negocio.com"></div></div>
          <div class="field"><span class="lbl">Plan de consumo</span><div class="opts">${Object.entries(PLANS).map(([n, p]) => `<button type="button" class="opt ${s.plan === n ? 'on' : ''}" data-act="m:set" data-k="plan" data-v="${n}"><div><b>${n}</b><small>${num(p.ia)} tokens de IA · ${num(p.wa)} mensajes de WhatsApp al mes</small></div></button>`).join('')}</div></div>
          <p class="note">Se crea el acceso del dueño con la contraseña de la demo: <b>demo1234</b>.</p>`,
        valid: s => String(s.owner).trim().length < 3 ? 'Escribe el nombre del dueño.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s.email).trim()) ? 'Escribe un correo válido.' : DB.users.some(u => u.email.toLowerCase() === String(s.email).trim().toLowerCase()) ? 'Ese correo ya tiene acceso a otro negocio.' : null },
    ],
    onAct: (a, el, s) => {
      if (a === 'type') { s.type = el.dataset.v; s.modules = [...PRESETS[s.type]]; }
      if (a === 'mod') { const id = el.dataset.id; const r = toggleModule(s.modules, id, !s.modules.includes(id)); s.modules = r.list; }
    },
    finish: s => {
      const id = 't' + Date.now().toString(36);
      const email = String(s.email).trim().toLowerCase();
      DB.tenants.push({ id, name: String(s.name).trim(), type: s.type, city: String(s.city).trim(), nit: '', phone: '', color: s.color, active: true, modules: s.modules, limits: { ...PLANS[s.plan] }, usage: { ia: 0, wa: 0 }, settings: { ...DEFAULT_SETTINGS } });
      DB.data[id] = emptyData(s.modules.includes('agenda'));
      DB.users.push({ email, name: String(s.owner).trim(), role: 'owner', tenantId: id });
      audit(`Creó el negocio ${String(s.name).trim()} (${s.plan})`);
      save(); location.hash = '#/sa/negocio/' + id; render();
      toast(`Negocio creado · acceso: ${email}`);
    },
  });
}

/* ================= chatbot ================= */
function botReply(t, d, text) {
  const q = norm(text), s = t.settings, ag = t.modules.includes('agenda');
  const list = arr => arr.slice(0, 5).map(x => `• ${x.name}: ${money(x.price)}`).join('\n');
  if (/^(hola|buen|hey|saludos|que mas)/.test(q)) return greet(t);
  if (ag && /cita|agend|turno|reserv/.test(q)) {
    const sv = d.services.find(x => q.includes(norm(x.name).split(' ')[0])) || d.services[0];
    const day = /hoy/.test(q) ? TODAY : addDays(TODAY, 1);
    const free = slots(t, d, day, sv.dur).filter(x => x.free).slice(0, 3).map(x => x.time);
    return free.length ? `¡Claro! Para ${day === TODAY ? 'hoy' : 'mañana'} tengo libre a las ${free.join(', ')} para ${sv.name.toLowerCase()} (${money(sv.price)}). ¿Cuál te sirve? Dime tu nombre y te la reservo.` : `Para ${day === TODAY ? 'hoy' : 'mañana'} ya no me quedan cupos. ¿Te sirve otro día?`;
  }
  if (/horario|abren|abiertos|cierran|atienden|a que hora/.test(q)) return `Atendemos todos los días de ${s.open} a ${s.close}. ${ag ? '¿Quieres que te agende una cita?' : '¡Te esperamos!'}`;
  if (/precio|cuanto|vale|cuesta|valor|carta|menu|servicios|productos|lista/.test(q)) { const items = d.services.length ? d.services : d.products; return items.length ? `Estos son algunos de nuestros ${d.services.length ? 'servicios' : 'productos'}:\n${list(items)}\n¿Te ayudo con algo más?` : 'Pronto tendremos nuestra lista de precios. ¿Te comunico con una persona?'; }
  const prod = d.products.find(p => norm(p.name).split(' ').some(w => w.length > 3 && q.includes(w)));
  if (prod) { const st = stockOf(d, prod.id); return st > 0 ? `Sí, tenemos ${prod.name.toLowerCase()} a ${money(prod.price)}. Quedan ${num(st)} disponibles.` : `Hoy se nos agotó ${prod.name.toLowerCase()}. Vuelve a estar disponible mañana temprano.`; }
  if (/pago|nequi|tarjeta|daviplata|efectivo|transfer/.test(q)) return 'Recibimos efectivo, tarjeta y transferencias por Nequi, Daviplata o Bancolombia.';
  if (/domicil|envio|direccion|donde|ubica|queda/.test(q)) return `Estamos en ${t.city}. ${s.botInfo || 'Escríbenos y coordinamos.'}`;
  if (/gracias|listo|perfecto|^ok/.test(q)) return '¡Con gusto! Aquí estoy si necesitas algo más.';
  return `${s.botInfo ? s.botInfo + ' ' : ''}Si prefieres, te comunico con una persona del equipo de ${t.name}.`;
}

function businessContext(t, d) {
  const s = t.settings;
  const svc = d.services.map(x => `${x.name} (${x.dur} min): ${money(x.price)}`).join('; ');
  const prods = d.products.slice(0, 15).map(p => `${p.name}: ${money(p.price)}, disponibles ${num(stockOf(d, p.id))}`).join('; ');
  const free = d.services.length ? slots(t, d, addDays(TODAY, 1), d.services[0].dur).filter(x => x.free).slice(0, 8).map(x => x.time).join(', ') : '';
  return `Eres ${s.botName}, asistente virtual de ${t.name} (${t.type}) en ${t.city}, Colombia. Tono: ${s.botTone}. Responde en español de Colombia, en máximo 3 frases, sin inventar datos: usa solo la información de abajo. Si no sabes algo, ofrece comunicar al cliente con una persona del negocio.
Horario: todos los días de ${s.open} a ${s.close}.
Medios de pago: efectivo, tarjeta, Nequi, Daviplata y Bancolombia.
Información adicional: ${s.botInfo || 'ninguna'}.
${svc ? 'Servicios: ' + svc + '.' : ''}
${prods ? 'Productos: ' + prods + '.' : ''}
${free ? `Horarios libres para mañana (${fmtLong(addDays(TODAY, 1))}): ${free}.` : ''}`;
}

async function geminiReply(t, d, g) {
  const hist = d.chat.filter(m => m.from !== 'sys').slice(-10);
  while (hist.length && hist[0].from !== 'user') hist.shift();
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(g.model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': g.key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: businessContext(t, d) }] }, contents: hist.map(m => ({ role: m.from === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })), generationConfig: { temperature: 0.6, maxOutputTokens: 1024 } }),
  });
  if (!res.ok) throw new Error(`código ${res.status}`);
  const j = await res.json();
  const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
  return { text, tokens: j.usageMetadata?.totalTokenCount || Math.ceil(text.length / 4) };
}

const focusChat = () => { if (matchMedia('(pointer:fine)').matches) setTimeout(() => $('[data-form=chat] input')?.focus(), 0); };
async function sendChat(text) {
  const t = T(), d = D();
  text = String(text || '').trim();
  if (!text || UI.typing) return;
  d.chat.push({ from: 'user', text, ts: nowTime() });
  if (t.usage.ia >= t.limits.ia || t.usage.wa >= t.limits.wa) {
    d.chat.push({ from: 'sys', text: t.usage.ia >= t.limits.ia ? 'Se alcanzó el límite mensual de IA. El chatbot queda en pausa hasta que Kuantis amplíe el plan.' : 'Se alcanzó el límite mensual de mensajes de WhatsApp. El chatbot no puede responder.', ts: nowTime() });
    save(); render(); focusChat(); return;
  }
  UI.typing = true; save(); render();
  const wait = new Promise(r => setTimeout(r, 650 + Math.random() * 500));
  const g = gemini();
  let reply = '', tokens = 0, note = '', real = false;
  if (g) {
    try { const r = await geminiReply(t, d, g); if (r.text) { reply = r.text; tokens = r.tokens; real = true; } }
    catch (e) { note = `No se pudo usar Gemini (${e.message}). Respondo en modo simulado.`; }
  }
  if (!reply) { reply = botReply(t, d, text); tokens = Math.ceil((text.length + reply.length) / 4) + 380; }
  await wait;
  UI.typing = false;
  if (note) d.chat.push({ from: 'sys', text: note, ts: nowTime() });
  consume(t, 'ia', tokens, 'chatbot', 'Respuesta del chatbot', true);
  consume(t, 'wa', 1, 'chatbot', 'Respuesta del chatbot', true);
  d.chat.push({ from: 'bot', text: reply, ts: nowTime(), tokens, real });
  if (d.chat.length > 40) d.chat.splice(0, d.chat.length - 40);
  save();
  if (location.hash === '#/chatbot' && T() === t) { render(); focusChat(); }
}

async function testGemini() {
  const g = gemini();
  if (!g) return;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(g.model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': g.key }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Responde solo: OK' }] }] }) });
    if (!res.ok) throw new Error('código ' + res.status);
    toast('Gemini conectado');
  } catch (e) { toast(`Gemini respondió con error (${e.message}). Revisa la key y el modelo.`, 'err'); }
}

/* ================= acciones ================= */
const byId = (arr, id) => arr.find(x => x.id === id);
const A = {
  'modal-close': closeModal,
  'modal-close-bg': closeModal,
  'modal-back': () => { if (M && M.i > 0) { M.i--; drawModal(); } },
  'modal-next': modalNext,
  nav: el => { closeModal(); location.hash = el.dataset.href; },
  more: () => {
    const { pages, ids, active } = NAV;
    const u = me();
    wizard({ title: 'Menú', sub: `${u.name} · ${ROLE[u.role]}`, noFoot: true, steps: [{ label: '', view: () => `<div class="tiles">${ids.map(id => `<button class="tile ${id === active ? 'on' : ''}" data-act="nav" data-href="#/${id}">${ic(pages[id].icon)}<span>${pages[id].short || pages[id].name}</span></button>`).join('')}</div><div class="sep"></div><div class="list">
      ${isSA() && DB.session.view ? `<button class="row tap" data-act="sa-exit">${ic('back')}<div class="row-main"><b>Salir del modo supervisión</b><small>Volver al panel de superadmin</small></div></button>` : ''}
      <button class="row tap" data-act="install">${ic('install')}<div class="row-main"><b>Instalar como app</b><small>Acceso directo en tu teléfono (PWA)</small></div></button>
      <button class="row tap" data-act="reset-demo">${ic('reset')}<div class="row-main"><b>Restablecer datos de la demo</b><small>Vuelve a los datos de ejemplo</small></div></button>
      <button class="row tap" data-act="logout">${ic('logout')}<div class="row-main"><b>Cerrar sesión</b><small>${esc(u.email)}</small></div></button></div><div class="menu-sign">${kuantisSign()}</div>` }] });
  },
  logout: () => { closeModal(); DB.session = null; UI.typing = false; save(); history.replaceState(null, '', location.pathname + location.search); render(); },
  'reset-demo': () => { closeModal(); confirmBox('Restablecer la demo', '<p>Se borran los cambios hechos en este navegador y se cargan de nuevo los datos de ejemplo.</p>', 'Restablecer', () => { localStorage.removeItem(KEY); DB = seed(); save(); history.replaceState(null, '', location.pathname + location.search); render(); toast('Datos de la demo restablecidos'); }, true); },
  install: async () => {
    closeModal();
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    confirmBox('Instalar como app', ios ? '<p>En Safari toca <b>Compartir</b> y luego <b>Agregar a pantalla de inicio</b>.</p>' : '<p>En Chrome o Edge abre el menú <b>⋮</b> y elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</p><p class="note">La instalación necesita abrir la demo desde un servidor (http o https), no como archivo local.</p>', 'Entendido', () => {});
  },
  'fill-login': el => { const err = doLogin(el.dataset.email, 'demo1234'); if (err) toast(err, 'err'); },
  'go-arqueo': () => { location.hash = '#/arqueo'; },
  'go-chat': () => { location.hash = '#/chatbot'; },
  'cash-open': () => cashOpenWizard(),
  'sale-new': () => { if (has('caja') && !D().cash.open) return confirmBox('La caja está cerrada', '<p>Para registrar ventas primero abre la caja del turno.</p>', 'Abrir caja', () => cashOpenWizard(() => saleWizard())); saleWizard(); },
  'cash-out': () => {
    const d = D(), cs = cashSummary(d);
    wizard({ title: 'Egreso de caja', finishLabel: 'Registrar egreso', state: { concept: '', amount: 0 }, steps: [{ label: '', view: s => `<p class="muted" style="font-size:13.5px">Efectivo disponible: <b>${money(cs.expected)}</b></p><div class="field"><label for="oc">Concepto</label><input id="oc" data-f="concept" value="${esc(s.concept)}" placeholder="Ej: Bolsas y empaques" autofocus></div><div class="chips" style="margin:-4px 0 14px">${['Bolsas y empaques', 'Domicilio', 'Aseo', 'Transporte'].map(v => `<button type="button" class="chip" data-act="m:set" data-k="concept" data-v="${v}">${v}</button>`).join('')}</div><div class="field"><label for="oa">Valor</label><input id="oa" type="number" inputmode="numeric" min="0" step="500" data-f="amount" value="${s.amount || ''}"></div>`,
      valid: s => !String(s.concept).trim() ? 'Escribe el concepto.' : !(s.amount > 0) ? 'Escribe el valor.' : s.amount > cs.expected ? 'No hay suficiente efectivo en caja.' : null }],
      finish: s => { d.cashOut.push({ id: uid('e'), date: TODAY, time: nowTime(), session: d.cash.id, concept: String(s.concept).trim(), amount: s.amount, category: 'Caja menor' }); save(); render(); toast('Egreso registrado'); } });
  },
  arqueo: () => arqueoWizard(),
  'sale-again': () => { closeModal(); A['sale-new'](); },
  'rcpt-open': el => receiptModal(el.dataset.id),
  'rcpt-print': el => { const s = saleOf(el); if (s) withBusy(el, () => printTicket(T(), s)); },
  'rcpt-pdf': el => { const s = saleOf(el); if (s) withBusy(el, async () => { downloadBlob(await ticketPdf(T(), s), pdfName(T(), s)); toast('PDF de la tirilla descargado'); }); },
  'rcpt-wa': el => {
    const s = saleOf(el), phone = M?.s.phone || '';
    if (!s) return;
    if (!phoneOk(phone)) return toast('El celular debe tener 10 dígitos y empezar por 3, o déjalo vacío para elegir el contacto en WhatsApp.', 'err');
    withBusy(el, async () => {
      const r = await shareTicketWA(T(), s, phone);
      if (!r) return; // el usuario cerró el menú Compartir
      if (phone.trim()) s.client.phone ||= phone.trim();
      (s.sent ??= []).push({ date: TODAY, time: nowTime(), phone: r.phone, via: r.via });
      save();
      toast(r.via === 'share' ? 'Tirilla compartida' : 'PDF descargado: adjúntalo en el chat de WhatsApp que se abrió');
      receiptModal(s.id);
    });
  },
  'cash-close': () => {
    const d = D(), cs = cashSummary(d);
    confirmBox('Cerrar caja', `<dl class="dl"><div><dt>Ventas del turno</dt><dd>${money(cs.total)}</dd></div><div class="strong"><dt>Efectivo esperado</dt><dd>${money(cs.expected)}</dd></div></dl><p class="note">Activa el módulo Arqueo para contar por denominación.</p>`, 'Cerrar caja', () => { d.cashHistory.push({ id: d.cash.id, date: d.cash.date, open: d.cash.time, close: nowTime(), base: d.cash.base, expected: cs.expected, counted: cs.expected, diff: 0, total: cs.total, byMethod: cs.by, note: 'Cierre sin arqueo', by: me().name }); d.cash = { open: false }; save(); render(); toast('Caja cerrada'); });
  },
  'inv-move': () => invMoveWizard(),
  'open-kardex': el => { if (has('kardex')) { UI.kardexPid = el.dataset.id; location.hash = '#/kardex'; } else if (me().role !== 'cashier') invMoveWizard(el.dataset.id); },
  'prod-new': () => {
    const d = D();
    wizard({ title: 'Nuevo producto', finishLabel: 'Crear producto', state: { name: '', unit: 'und', price: 0, cost: 0, stock: 0, min: 5, iva: 19 }, steps: [{ label: '', view: s => `<div class="field"><label for="pn">Nombre</label><input id="pn" data-f="name" value="${esc(s.name)}" placeholder="Ej: Pan francés" autofocus></div>
      <div class="fgrid"><div class="field"><label for="pu">Unidad</label><select id="pu" data-f="unit">${['und', 'kg', 'lb', 'porción', 'paquete', 'litro'].map(u => `<option ${s.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div><div class="field"><label for="pm">Stock mínimo</label><input id="pm" type="number" inputmode="numeric" min="0" data-f="min" value="${s.min}"></div>
      <div class="field"><label for="pp">Precio de venta</label><input id="pp" type="number" inputmode="numeric" min="0" step="100" data-f="price" value="${s.price || ''}"></div><div class="field"><label for="pc">Costo unitario</label><input id="pc" type="number" inputmode="numeric" min="0" step="10" data-f="cost" value="${s.cost || ''}"></div>
      <div class="field"><label for="ps">Stock inicial</label><input id="ps" type="number" inputmode="numeric" min="0" data-f="stock" value="${s.stock || ''}"></div></div>
      <div class="field"><span class="lbl">Tarifa de IVA <span class="muted">(el precio de venta ya lo incluye)</span></span><div class="seg">${IVA_RATES.map(r => `<button type="button" class="${s.iva === r ? 'on' : ''}" data-act="m:set" data-k="iva" data-num="1" data-v="${r}">${r ? r + ' %' : 'Exento / excluido'}</button>`).join('')}</div></div><div class="change" id="pmargin"></div>`,
      live: (r, s) => { const e = r.querySelector('#pmargin'); if (e) e.innerHTML = s.price > 0 ? `Margen: <b>${pct((s.price - (s.cost || 0)) / s.price)}</b> · utilidad por unidad <b>${money(s.price - (s.cost || 0))}</b>` : 'Escribe el precio para ver el margen.'; },
      valid: s => String(s.name).trim().length < 2 ? 'Escribe el nombre del producto.' : !(s.price > 0) ? 'Escribe el precio de venta.' : !(s.cost > 0) ? 'Escribe el costo unitario.' : s.cost >= s.price ? 'El costo es igual o mayor al precio: revisa los valores.' : null }],
      finish: s => { const id = uid('p'); d.products.push({ id, sku: 'SKU-' + (101 + d.products.length), name: String(s.name).trim(), unit: s.unit, price: s.price, cost: s.cost, min: s.min || 0, iva: s.iva }); if (s.stock > 0) d.movements.push({ id: uid('m'), pid: id, date: TODAY, time: nowTime(), type: 'in', concept: 'Saldo inicial', qty: s.stock, cost: s.cost }); save(); render(); toast('Producto creado'); } });
  },
  'kardex-csv': () => {
    const d = D(), p = byId(d.products, UI.kardexPid) || d.products[0];
    if (!p) return;
    const k = kardex(d, p.id);
    const rows = [['Fecha', 'Hora', 'Concepto', 'Entrada', 'Salida', 'Saldo', 'Costo unitario', 'Costo promedio', 'Valor saldo'], ...k.rows.map(r => [r.date, r.time, r.concept, r.inQ || '', r.outQ || '', r.bal, Math.round(r.unit), Math.round(r.avg), Math.round(r.val)])];
    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `kardex-${p.sku}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Kardex exportado');
  },
  'k-days': el => { UI.kDays = Number(el.dataset.v); render(); },
  'rot-days': el => { UI.rotDays = Number(el.dataset.v); render(); },
  period: el => { UI.period = el.dataset.v; render(); },
  'ag-day': el => { UI.agDay = el.dataset.v; render(); },
  'appt-new': () => apptWizard(),
  'appt-pay': el => {
    const d = D(), a = byId(d.appts, el.dataset.id);
    if (!a) return;
    const sv = byId(d.services, a.sid) || { id: a.sid, name: 'Servicio', price: 0 };
    if (has('caja') && !d.cash.open) return confirmBox('La caja está cerrada', '<p>Abre la caja para registrar el cobro de la cita.</p>', 'Abrir caja', () => cashOpenWizard());
    wizard({ title: 'Cobrar cita', sub: `${a.client} · ${sv.name}`, finishLabel: 'Cobrar ' + money(sv.price), state: { method: 'efectivo' }, steps: [{ label: '', view: s => `<div class="big-total"><span>${esc(sv.name)}</span><b>${money(sv.price)}</b></div><div class="field"><span class="lbl">Medio de pago</span><div class="seg">${Object.entries(METHOD).map(([k, v]) => `<button type="button" class="${s.method === k ? 'on' : ''}" data-act="m:set" data-k="method" data-v="${k}">${v}</button>`).join('')}</div></div>` }],
      finish: s => { const sale = createSale(d, [{ kind: 's', id: sv.id, name: sv.name, qty: 1, price: sv.price, iva: sv.iva ?? 19 }], s.method, { client: { name: `Consumidor final (${a.client})`, phone: a.phone } }); a.status = 'done'; a.saleId = sale.id; save(); render(); toast(`Cita cobrada · ${sale.no}`); receiptModal(sale.id, { fresh: true }); } });
  },
  'appt-cancel': el => { const d = D(), a = byId(d.appts, el.dataset.id); if (!a) return; confirmBox('Cancelar cita', `<p>¿Cancelar la cita de <b>${esc(a.client)}</b> el ${fmtLong(a.date)} a las ${a.time}? El horario queda libre.</p>`, 'Cancelar cita', () => { a.status = 'cancel'; save(); render(); toast('Cita cancelada'); }, true); },
  'appt-remind': el => {
    const t = T(), d = D(), a = byId(d.appts, el.dataset.id);
    if (!a) return;
    wizard({ title: 'Enviar recordatorio', sub: `${a.client} · ${a.phone}`, finishLabel: 'Enviar por WhatsApp', steps: [{ label: '', view: () => `<div class="wa-bg"><div class="bubble">${esc(fillTemplate(t, a))}</div></div><p class="note" style="margin-top:12px">Consume 1 mensaje · quedan ${num(Math.max(0, t.limits.wa - t.usage.wa))} este mes.</p>` }],
      finish: () => { if (!consume(t, 'wa', 1, 'whatsapp', `Recordatorio a ${a.client}`)) return 'Se alcanzó el límite mensual de WhatsApp. Pide a Kuantis ampliar el plan.'; a.reminded = true; save(); render(); toast('Recordatorio enviado a ' + a.client.split(' ')[0]); } });
  },
  'wa-bulk': () => {
    const t = T(), d = D(), pend = pendingReminders(d), left = Math.max(0, t.limits.wa - t.usage.wa);
    confirmBox('Enviar recordatorios', `<p>Se enviarán <b>${pend.length}</b> mensajes de WhatsApp.</p><p class="note">Te quedan ${num(left)} mensajes este mes${left < pend.length ? `: solo alcanzan para ${left}` : ''}.</p>`, 'Enviar ahora', () => {
      let n = 0;
      for (const a of pend) { if (!consume(t, 'wa', 1, 'whatsapp', `Recordatorio a ${a.client}`)) break; a.reminded = true; n++; }
      save(); render();
      toast(n === pend.length ? `${n} recordatorios enviados` : `${n} enviados · límite alcanzado`, n < pend.length ? 'err' : '');
    });
  },
  'chat-sug': el => sendChat(el.dataset.v),
  'chat-clear': () => { D().chat = []; UI.typing = false; save(); render(); },
  'gem-connect': () => wizard({ title: 'Conectar Gemini', sub: 'Opcional · solo para la demo', finishLabel: 'Guardar y probar', state: { key: '', model: gemini()?.model || 'gemini-2.5-flash' }, steps: [{ label: '', view: s => `<p class="muted" style="font-size:13.5px">Pega la API key que creaste en Google AI Studio (ver docs/08). Se guarda <b>solo en este navegador</b>.</p><div class="field"><label for="gk">API key de Gemini</label><input id="gk" type="password" data-f="key" autocomplete="off" placeholder="AIza…" autofocus></div><div class="field"><label for="gm">Modelo</label><input id="gm" data-f="model" value="${esc(s.model)}" autocomplete="off"><small class="muted">Copia el nombre exacto del modelo Flash que muestra AI Studio.</small></div><p class="note">En producción la key va en el servidor, nunca en el navegador. Usa solo datos ficticios con el nivel gratuito.</p>`,
    valid: s => String(s.key).trim().length < 20 ? 'La API key parece incompleta.' : !String(s.model).trim() ? 'Escribe el nombre del modelo.' : null }],
    finish: s => { localStorage.setItem(GKEY, JSON.stringify({ key: String(s.key).trim(), model: String(s.model).trim() })); render(); toast('Probando conexión con Gemini…'); testGemini(); } }),
  'gem-off': () => { localStorage.removeItem(GKEY); render(); toast('Gemini desconectado: el chatbot vuelve al modo simulado'); },
  'exp-new': () => {
    const d = D();
    wizard({ title: 'Registrar gasto', finishLabel: 'Registrar gasto', state: { concept: '', category: 'Servicios públicos', amount: 0, date: TODAY }, steps: [{ label: '', view: s => `<div class="field"><label for="xc">Concepto</label><input id="xc" data-f="concept" value="${esc(s.concept)}" placeholder="Ej: Factura de energía" autofocus></div><div class="field"><span class="lbl">Categoría</span><div class="chips">${EXP_CATS.map(c => `<button type="button" class="chip ${s.category === c ? 'on' : ''}" data-act="m:set" data-k="category" data-v="${c}">${c}</button>`).join('')}</div></div><div class="fgrid"><div class="field"><label for="xa">Valor</label><input id="xa" type="number" inputmode="numeric" min="0" step="1000" data-f="amount" value="${s.amount || ''}"></div><div class="field"><label for="xd">Fecha</label><input id="xd" type="date" max="${TODAY}" data-f="date" value="${s.date}"></div></div>`,
      valid: s => !String(s.concept).trim() ? 'Escribe el concepto.' : !(s.amount > 0) ? 'Escribe el valor.' : !s.date || s.date > TODAY ? 'Elige una fecha válida.' : null }],
      finish: s => { d.expenses.push({ id: uid('g'), date: s.date, concept: String(s.concept).trim(), category: s.category, amount: s.amount }); save(); render(); toast('Gasto registrado'); } });
  },
  'svc-new': () => {
    const d = D();
    wizard({ title: 'Nuevo servicio', finishLabel: 'Crear servicio', state: { name: '', dur: 30, price: 0 }, steps: [{ label: '', view: s => `<div class="field"><label for="sn">Nombre</label><input id="sn" data-f="name" value="${esc(s.name)}" placeholder="Ej: Corte y lavado" autofocus></div><div class="field"><span class="lbl">Duración</span><div class="seg">${[30, 45, 60, 90].map(v => `<button type="button" class="${s.dur === v ? 'on' : ''}" data-act="m:set" data-k="dur" data-num="1" data-v="${v}">${v} min</button>`).join('')}</div></div><div class="field"><label for="sp">Precio</label><input id="sp" type="number" inputmode="numeric" min="0" step="1000" data-f="price" value="${s.price || ''}"></div>`,
      valid: s => String(s.name).trim().length < 3 ? 'Escribe el nombre del servicio.' : !(s.price > 0) ? 'Escribe el precio.' : null }],
      finish: s => { d.services.push({ id: uid('s'), name: String(s.name).trim(), dur: s.dur, price: s.price, iva: 19 }); save(); render(); toast('Servicio creado'); } });
  },
  'svc-del': el => { const d = D(), sv = byId(d.services, el.dataset.id); if (!sv) return; confirmBox('Eliminar servicio', `<p>¿Eliminar <b>${esc(sv.name)}</b>? Las citas ya agendadas se conservan.</p>`, 'Eliminar', () => { d.services = d.services.filter(x => x.id !== sv.id); save(); render(); toast('Servicio eliminado'); }, true); },
  'brand-color': el => setBrandColor(el.dataset.v),
  'logo-del': () => { const t = T(); t.logo = null; if (isSA()) audit(`Quitó el logo de ${t.name}`); save(); render(); toast('Logo quitado: se usan las iniciales'); },
  'mod-request': el => { const m = MOD[el.dataset.id]; audit(`${T().name} solicitó el módulo ${m.name}`); save(); toast(`Solicitud de ${m.name} enviada a Kuantis`); },
  'sa-new': () => newTenantWizard(),
  'sa-mod': el => { const t = byId(DB.tenants, el.dataset.t), id = el.dataset.id, on = !t.modules.includes(id); const r = toggleModule(t.modules, id, on); t.modules = r.list; audit(`${on ? 'Activó' : 'Desactivó'} ${MOD[id].name} en ${t.name}`); save(); render(); toast(r.msg); },
  'sa-plan': el => { const t = byId(DB.tenants, el.dataset.id), p = PLANS[el.dataset.v]; t.limits = { ...p }; audit(`Cambió ${t.name} al plan ${el.dataset.v}`); save(); render(); toast(`Plan ${el.dataset.v} aplicado a ${t.name}`); },
  'sa-reset': el => { const t = byId(DB.tenants, el.dataset.id); confirmBox('Reiniciar consumo', `<p>El consumo del mes de <b>${esc(t.name)}</b> vuelve a cero. Úsalo al iniciar un nuevo ciclo de facturación.</p>`, 'Reiniciar', () => { t.usage = { ia: 0, wa: 0 }; audit(`Reinició el consumo de ${t.name}`); save(); render(); toast('Consumo reiniciado'); }); },
  'sa-active': el => {
    const t = byId(DB.tenants, el.dataset.id);
    const go = () => { t.active = !t.active; audit(`${t.active ? 'Reactivó' : 'Suspendió'} ${t.name}`); save(); render(); toast(t.active ? 'Negocio reactivado' : 'Negocio suspendido'); };
    if (t.active) confirmBox('Suspender negocio', `<p>Los usuarios de <b>${esc(t.name)}</b> no podrán ingresar hasta que lo reactives. Sus datos se conservan.</p>`, 'Suspender', go, true); else go();
  },
  'sa-view': el => { const t = byId(DB.tenants, el.dataset.id); DB.session.view = t.id; audit(`Ingresó a ver ${t.name}`); save(); closeModal(); location.hash = '#/inicio'; render(); },
  'sa-exit': () => { const id = DB.session.view; DB.session.view = null; save(); closeModal(); location.hash = '#/sa/negocio/' + id; render(); },
};

function val(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'number' || el.dataset.num) return el.value === '' ? 0 : Number(el.value);
  return el.value;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'modal-close-bg' && e.target !== el) return;
  if (a.startsWith('m:')) {
    if (!M) return;
    e.preventDefault();
    const name = a.slice(2);
    const r = M.onAct ? M.onAct(name, el, M.s) : undefined;
    if (r === undefined && name === 'set') {
      const v = el.dataset.v;
      setPath(M.s, el.dataset.k, el.dataset.num ? Number(v) : v === 'true' ? true : v === 'false' ? false : v);
    }
    if (r !== false) redrawBody();
    const err = $('#merr'); if (err) err.textContent = '';
    return;
  }
  const fn = A[a];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (M && el.dataset.f) {
    setPath(M.s, el.dataset.f, val(el));
    M.steps[M.i].live?.($('#mbody'), M.s);
    const err = $('#merr'); if (err) err.textContent = '';
    return;
  }
  if (el.dataset.ui) { UI[el.dataset.ui] = el.value; if (el.dataset.ui === 'invQ') { const l = $('#invlist'); if (l) l.innerHTML = invList(); } return; }
  if (el.dataset.brandcolor !== undefined) { if (contrastWhite(el.value) >= 3) applyAccent(el.value); return; }
  if (el.dataset.cfg === 'slogan') { const p = $('#bp-slogan'); if (p) p.textContent = el.value.trim() || 'Escribe tu eslogan'; }
  if (el.dataset.cfg === 'settings.template') { const p = $('#tplprev'); if (p) p.textContent = fillTemplate(T(), sampleAppt(T(), D()), el.value); }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.brandcolor !== undefined) return setBrandColor(el.value);
  if (el.dataset.logo !== undefined) {
    const t = T(), file = el.files?.[0];
    el.value = '';
    readLogo(file).then(url => {
      t.logo = url;
      if (isSA()) audit(`Cambió el logo de ${t.name}`);
      save(); render(); toast('Logo actualizado');
    }).catch(err => toast(err.message, 'err'));
    return;
  }
  if (el.dataset.cfg) {
    const t = T();
    let v = val(el);
    if (typeof v === 'string') v = v.trim();
    if (el.dataset.cfg === 'name' && !v) { el.value = t.name; return toast('El nombre no puede quedar vacío.', 'err'); }
    if (el.dataset.cfg.startsWith('fe.')) {
      const k = el.dataset.cfg.slice(3), f = feOf(t);
      const back = msg => { el.value = f[k] ?? ''; toast(msg, 'err'); };
      if (/Prefix$/.test(k) && !/^[A-Z0-9]{1,4}$/i.test(v)) return back('El prefijo debe tener de 1 a 4 letras o números.');
      if (/From$|To$/.test(k) && el.type === 'number' && !(v >= 1)) return back('El rango debe empezar en 1 o más.');
      const kind = k.replace(/(From|To)$/, ''), fr = /From$/.test(k) ? v : Number(f[kind + 'From']), to = /To$/.test(k) && el.type === 'number' ? v : Number(f[kind + 'To']);
      if (/From$|To$/.test(k) && el.type === 'number' && fr > to) return back('El número inicial no puede ser mayor que el final.');
      if (/Prefix$/.test(k)) v = v.toUpperCase();
    }
    setPath(t, el.dataset.cfg, v);
    if (isSA()) audit(`Editó la configuración de ${t.name}`);
    save();
    toast('Cambios guardados');
    if (['name', 'city', 'settings.slot'].includes(el.dataset.cfg) || el.dataset.cfg.startsWith('fe.')) render();
    return;
  }
  if (el.dataset.sa) {
    const t = byId(DB.tenants, el.dataset.t);
    setPath(t, el.dataset.sa, Math.max(0, val(el)));
    audit(`Cambió el límite de ${el.dataset.sa === 'limits.ia' ? 'IA' : 'WhatsApp'} de ${t.name} a ${num(getPath(t, el.dataset.sa))}`);
    save(); render(); toast('Límite actualizado');
    return;
  }
  if (el.dataset.sap) { DB.params[el.dataset.sap] = Math.max(0, val(el)); save(); render(); toast('Parámetro actualizado'); return; }
  if (el.dataset.uiSel) { UI[el.dataset.uiSel] = el.value; render(); }
});

document.addEventListener('submit', e => {
  const f = e.target;
  if (!f.dataset.form) return;
  e.preventDefault();
  if (f.dataset.form === 'login') { const err = doLogin(f.email.value, f.pass.value); if (err) $('#lerr').textContent = err; }
  if (f.dataset.form === 'chat') { const v = f.msg.value; f.msg.value = ''; sendChat(v); }
});

document.addEventListener('keydown', e => {
  if (!M) return;
  if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
  else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !M.noFoot) { e.preventDefault(); modalNext(); }
});

window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

load();
render();
