/* Wiildhouse Logistics — data store, formatting and shared helpers */
'use strict';

var STORAGE_KEY = 'wiildhouse-demo-v1';
var data = loadData();
var ui = {
  deliveryStatus: 'all',
  deliveryQuery: '',
  contractStatus: 'all',
  contractQuery: '',
  trackingId: null,
  trackingQuery: '',
  trackingError: ''
};

/* ---------------- persistence ---------------- */
function loadData() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.contracts) && Array.isArray(parsed.deliveries)) {
        if (!Array.isArray(parsed.quotes)) parsed.quotes = [];
        return parsed;
      }
    }
  } catch (err) { /* corrupted storage — reseed below */ }
  var seeded = window.WH_SEED();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded)); } catch (err) {}
  return seeded;
}

function saveData() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (err) { console.warn('Could not save demo data', err); }
}

function resetDemoData() {
  data = window.WH_SEED();
  saveData();
  ui.deliveryStatus = 'all';
  ui.deliveryQuery = '';
  ui.contractStatus = 'all';
  ui.contractQuery = '';
  ui.trackingId = null;
  ui.trackingQuery = '';
  ui.trackingError = '';
}

/* ---------------- formatting ---------------- */
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function money(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  }).format(Number(value) || 0);
}
function parseAny(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    var p = value.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  var d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}
function fmtDay(value) {
  var d = parseAny(value);
  return d ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d) : '—';
}
function fmtDayShort(value) {
  var d = parseAny(value);
  return d ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d) : '—';
}
function fmtTime(value) {
  var d = parseAny(value);
  return d ? new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(d) : '—';
}
function fmtDateTime(value) {
  var d = parseAny(value);
  return d ? fmtDayShort(d) + ', ' + fmtTime(d) : '—';
}
function fmtWeekday(value) {
  var d = parseAny(value);
  return d ? new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d) : '';
}
function timeAgo(value) {
  var d = parseAny(value);
  if (!d) return '—';
  var diff = Date.now() - d.getTime();
  if (diff < 60000) return 'just now';
  var mins = Math.floor(diff / 60000);
  if (mins < 60) return mins + 'm ago';
  var hours = Math.floor(mins / 60);
  if (hours < 24) return hours + 'h ago';
  var days = Math.floor(hours / 24);
  if (days < 30) return days + 'd ago';
  return fmtDayShort(d);
}
function dateOnly(value) {
  var d = parseAny(value) || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fromDateOnly(value) {
  if (!value) return null;
  var p = value.split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}
function sameDay(a, b) {
  var x = parseAny(a), y = parseAny(b);
  return !!x && !!y && x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}
function isToday(value) { return sameDay(value, new Date()); }
function isTomorrow(value) { return sameDay(value, plusDays(new Date(), 1)); }
function plusDays(value, n) {
  var d = new Date(parseAny(value) || new Date());
  d.setDate(d.getDate() + n);
  return d;
}
function daysUntil(value) {
  var target = parseAny(value);
  if (!target) return null;
  var a = new Date(); a.setHours(0, 0, 0, 0);
  var b = new Date(target); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
}
function avatarTone(seed) {
  var tones = ['', 'purple', 'blue', 'amber'];
  var sum = 0;
  String(seed || '').split('').forEach(function (c) { sum += c.charCodeAt(0); });
  return tones[sum % tones.length];
}
var idCounter = 0;
function uid(prefix) {
  idCounter += 1;
  return prefix + '-' + Date.now().toString(36) + '-' + idCounter;
}
function nextTracking(date) {
  var d = parseAny(date) || new Date();
  var stamp = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0');
  var n;
  do {
    n = Math.floor(1000 + Math.random() * 9000);
  } while (data.deliveries.some(function (x) { return x.tracking === 'WH-' + stamp + '-' + n; }));
  return 'WH-' + stamp + '-' + n;
}

/* ---------------- labels ---------------- */
var DELIVERY_STATUS = {
  scheduled: { label: 'Scheduled' },
  picked_up: { label: 'Picked up' },
  in_transit: { label: 'In transit' },
  delivered: { label: 'Delivered' },
  exception: { label: 'Exception' }
};
var CONTRACT_STATUS = {
  draft: { label: 'Draft' },
  sent: { label: 'Awaiting signature' },
  signed: { label: 'Signed' },
  expired: { label: 'Expired' },
  declined: { label: 'Declined' }
};
var BILLING_LABEL = { monthly: 'Monthly retainer', per_delivery: 'Per delivery', one_time: 'One-time' };
var SERVICE_LABEL = { same_day: 'Same-Day', rush: 'Rush', scheduled: 'Scheduled', regional: 'Regional' };
var DRIVER_STATUS = { on_route: 'On route', available: 'Available', off_duty: 'Off duty' };

function deliveryBadge(status) {
  var label = (DELIVERY_STATUS[status] || {}).label || status;
  return '<span class="badge s-' + esc(status) + '">' + esc(label) + '</span>';
}
function contractBadge(status) {
  var label = (CONTRACT_STATUS[status] || {}).label || status;
  return '<span class="badge s-' + esc(status) + '">' + esc(label) + '</span>';
}
function serviceChip(service) {
  return '<span class="chip service">' + esc(SERVICE_LABEL[service] || service) + '</span>';
}
function contractValue(c) {
  if (!c) return '—';
  if (c.billing === 'monthly') return money(c.value) + '/mo';
  if (c.billing === 'per_delivery') return money(c.value) + ' / drop';
  return money(c.value) + ' one-time';
}

/* ---------------- selectors ---------------- */
function clientById(id) { return data.clients.find(function (c) { return c.id === id; }) || null; }
function driverById(id) { return data.drivers.find(function (d) { return d.id === id; }) || null; }
function contractById(id) { return data.contracts.find(function (c) { return c.id === id; }) || null; }
function deliveryById(id) { return data.deliveries.find(function (d) { return d.id === id; }) || null; }
function deliveriesSorted() {
  return data.deliveries.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
}
function deliveredWithin(days) {
  var cutoff = Date.now() - days * 86400000;
  return data.deliveries.filter(function (d) {
    return d.status === 'delivered' && d.deliveredAt && new Date(d.deliveredAt).getTime() >= cutoff;
  });
}
function revenueWithin(days) {
  return deliveredWithin(days).reduce(function (sum, d) { return sum + (Number(d.fee) || 0); }, 0);
}
function onTimeRate(days) {
  var done = deliveredWithin(days).filter(function (d) { return d.eta; });
  if (!done.length) return null;
  var onTime = done.filter(function (d) { return new Date(d.deliveredAt) <= new Date(d.eta); }).length;
  return Math.round((onTime / done.length) * 100);
}
function signedContracts() { return data.contracts.filter(function (c) { return c.status === 'signed'; }); }
function sentContracts() { return data.contracts.filter(function (c) { return c.status === 'sent'; }); }
function monthlyRecurring() {
  return signedContracts().filter(function (c) { return c.billing === 'monthly'; })
    .reduce(function (sum, c) { return sum + (Number(c.value) || 0); }, 0);
}
function renewalsSoon() {
  return signedContracts().filter(function (c) {
    var n = daysUntil(c.endDate);
    return n !== null && n >= 0 && n <= 30;
  }).sort(function (a, b) { return daysUntil(a.endDate) - daysUntil(b.endDate); });
}
function activeDeliveries() {
  return data.deliveries.filter(function (d) {
    return d.status === 'scheduled' || d.status === 'picked_up' || d.status === 'in_transit' || d.status === 'exception';
  });
}
function deliveriesForClient(clientId) {
  return data.deliveries.filter(function (d) { return d.clientId === clientId; });
}
function contractsForClient(clientId) {
  return data.contracts.filter(function (c) { return c.clientId === clientId; });
}
function driverCurrentDelivery(driverId) {
  return data.deliveries.find(function (d) {
    return d.driverId === driverId && (d.status === 'picked_up' || d.status === 'in_transit');
  }) || null;
}
function contractCounts() {
  return data.contracts.reduce(function (acc, c) { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {});
}
function deliveryCounts() {
  return data.deliveries.reduce(function (acc, d) { acc[d.status] = (acc[d.status] || 0) + 1; return acc; }, {});
}
function todayDeliveries() {
  return data.deliveries.filter(function (d) { return isToday(d.pickupAt); });
}
