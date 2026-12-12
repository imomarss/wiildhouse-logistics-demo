/* Wiildhouse Logistics — page views */
'use strict';

var PAGE_META = {
  dashboard: { title: 'Dashboard', eyebrow: 'Operations overview' },
  deliveries: { title: 'Deliveries', eyebrow: 'Packages, routes and status' },
  contracts: { title: 'Contracts', eyebrow: 'Signed agreements and renewals' },
  clients: { title: 'Clients', eyebrow: 'Businesses and neighbors we serve' },
  tracking: { title: 'Tracking & quotes', eyebrow: 'Customer tools' },
  settings: { title: 'Settings', eyebrow: 'Company profile and demo data' }
};

var ICONS = {
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
  route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 6H13a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4H9a3 3 0 0 0-3 3v.8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>',
  cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/></svg>',
  gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="18" r="1.4"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 5 5L14.5 12l4 1.5V17a2 2 0 0 1-2.2 2A15 15 0 0 1 3 6.2 2 2 0 0 1 5 4z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>'
};
function icon(name) { return ICONS[name] || ''; }

function statCard(opts) {
  return '<article class="stat ' + opts.tone + '">' +
    '<div class="stat-top"><span class="stat-label">' + esc(opts.label) + '</span><span class="stat-icon">' + icon(opts.icon) + '</span></div>' +
    '<div class="stat-value">' + opts.value + '</div>' +
    '<div class="stat-sub"><span class="dot"></span><span>' + esc(opts.sub) + '</span></div>' +
    '</article>';
}
function miniStat(label, value, sub) {
  return '<div class="mini-stat"><span class="label">' + esc(label) + '</span><b>' + value + '</b><small>' + esc(sub) + '</small></div>';
}
function etaCell(d) {
  if (d.status === 'delivered' && d.deliveredAt) {
    return '<b>' + esc(fmtTime(d.deliveredAt)) + '</b><span class="sub">Delivered ' + esc(fmtDayShort(d.deliveredAt)) + '</span>';
  }
  var when = isToday(d.eta) ? 'Today' : isTomorrow(d.eta) ? 'Tomorrow' : fmtDayShort(d.eta);
  if (d.status === 'exception') {
    return '<b class="red">' + esc(fmtTime(d.eta)) + '</b><span class="sub">Missed · ' + esc(when) + '</span>';
  }
  return '<b>' + esc(fmtTime(d.eta)) + '</b><span class="sub">' + esc(when) + '</span>';
}

function heroHTML() {
  var c = data.company;
  return '<section class="hero">' +
    '<div class="hero-banner"><img src="assets/banner.png" alt="Wiildhouse Logistics banner" />' +
    '<span class="hero-badge">📍 ' + esc(c.city) + '</span></div>' +
    '<div class="hero-body">' +
    '<img class="hero-logo" src="assets/pfp.jpg" alt="Wiildhouse Logistics logo" />' +
    '<div class="hero-copy"><h2>' + esc(c.name) + '</h2>' +
    '<p class="hero-tag">' + esc(c.tagline) + '</p>' +
    '<div class="hero-chips"><span>Maryland-based · Family-owned</span><span>Local &amp; regional</span><span>Courier &amp; last-mile</span></div></div>' +
    '<div class="hero-actions"><a class="btn ghost" href="#/tracking">Track a package</a>' +
    '<button class="btn primary" type="button" data-action="new-delivery">New delivery</button></div>' +
    '</div></section>';
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function viewDashboard() {
  var signed = signedContracts();
  var sent = sentContracts();
  var pickedUp = data.deliveries.filter(function (d) { return d.status === 'picked_up'; });
  var inTransit = data.deliveries.filter(function (d) { return d.status === 'in_transit'; });
  var transit = pickedUp.concat(inTransit);
  var today = todayDeliveries();
  var todayDone = today.filter(function (d) { return d.status === 'delivered'; });
  var todaySched = today.filter(function (d) { return d.status === 'scheduled'; });
  var done30 = deliveredWithin(30);
  var rev30 = revenueWithin(30);
  var rate = onTimeRate(30);
  var recent = deliveriesSorted().slice(0, 6);
  var renewals = renewalsSoon();
  var exceptions = data.deliveries.filter(function (d) { return d.status === 'exception'; });

  var stats = '<div class="stats-grid">' +
    statCard({ tone: 'green', icon: 'doc', label: 'Signed contracts', value: signed.length, sub: sent.length + ' awaiting signature' }) +
    statCard({ tone: 'cyan', icon: 'truck', label: 'In transit', value: transit.length, sub: pickedUp.length + ' picked up · ' + inTransit.length + ' on the road' }) +
    statCard({ tone: 'purple', icon: 'route', label: 'Deliveries today', value: today.length, sub: todayDone.length + ' delivered · ' + todaySched.length + ' scheduled' }) +
    statCard({ tone: 'blue', icon: 'check', label: 'Delivered · 30 days', value: done30.length, sub: money(done30.length ? rev30 / done30.length : 0) + ' avg per drop' }) +
    statCard({ tone: 'amber', icon: 'cash', label: 'Revenue · 30 days', value: money(rev30), sub: 'Delivery fees collected' }) +
    statCard({ tone: rate !== null && rate < 90 ? 'red' : 'green', icon: 'gauge', label: 'On-time rate', value: rate === null ? '—' : rate + '%', sub: 'Against promised ETA' }) +
    '</div>';

  var attention = [];
  sent.slice(0, 2).forEach(function (c) {
    var cl = clientById(c.clientId);
    attention.push('<li><span class="attention-ico purple">✍</span><div class="attention-copy"><b>' + esc(cl ? cl.name : 'Contract') + '</b><span>' + esc(c.title) + ' · awaiting signature</span></div><button class="btn tiny" type="button" data-action="view-contract" data-id="' + esc(c.id) + '">Review</button></li>');
  });
  renewals.slice(0, 1).forEach(function (c) {
    var n = daysUntil(c.endDate);
    attention.push('<li><span class="attention-ico amber">⏳</span><div class="attention-copy"><b>' + esc((clientById(c.clientId) || {}).name || 'Contract') + '</b><span>Renewal due ' + (n === 0 ? 'today' : 'in ' + n + ' days') + ' · ' + esc(c.code) + '</span></div><button class="btn tiny" type="button" data-action="view-contract" data-id="' + esc(c.id) + '">Renew</button></li>');
  });
  exceptions.slice(0, 2).forEach(function (d) {
    attention.push('<li><span class="attention-ico red">⚠</span><div class="attention-copy"><b>' + esc(d.tracking) + '</b><span>' + esc(d.dropoff) + '</span></div><button class="btn tiny" type="button" data-action="view-delivery" data-id="' + esc(d.id) + '">Fix</button></li>');
  });

  var attentionCard = '<section class="card">' +
    '<div class="card-head"><div><h2>Needs attention</h2><p>Signatures, renewals and exceptions</p></div><a class="section-link" href="#/contracts">Contracts →</a></div>' +
    (attention.length ? '<ul class="attention-list">' + attention.join('') + '</ul>' :
      '<div class="all-clear"><span class="big">✅</span><div><b>All clear.</b><br />No signatures or exceptions waiting.</div></div>') +
    '</section>';

  var fleet = data.drivers.map(function (dr) {
    var current = driverCurrentDelivery(dr.id);
    var cls = dr.status === 'on_route' ? 'on' : dr.status === 'available' ? 'avail' : 'off';
    return '<li class="fleet-item"><span class="avatar sm ' + avatarTone(dr.id) + '">' + esc(dr.initials) + '</span>' +
      '<div class="fleet-copy"><b>' + esc(dr.name) + '</b><span>' + esc(dr.vehicle) + '</span></div>' +
      '<span class="fleet-status ' + cls + '"><i></i>' + esc(DRIVER_STATUS[dr.status] || dr.status) + '</span></li>' +
      (current ? '<li class="fleet-current">→ <b>' + esc(current.tracking) + '</b> · ' + esc(current.dropoff) + '</li>' : '');
  }).join('');

  var fleetCard = '<section class="card"><div class="card-head"><div><h2>Fleet status</h2><p>' + transit.length + ' active runs · Glen Burnie base</p></div><span class="chip">' + data.drivers.length + ' drivers</span></div><ul class="fleet-list">' + fleet + '</ul></section>';

  var rowHTML = recent.map(function (d) {
    var cl = clientById(d.clientId);
    return '<tr class="row-click" data-action="view-delivery" data-id="' + esc(d.id) + '">' +
      '<td><span class="mono">' + esc(d.tracking) + '</span><span class="sub">' + esc(timeAgo(d.createdAt)) + '</span></td>' +
      '<td><span class="cell-main">' + esc(cl ? cl.name : '—') + '</span><span class="sub truncate" title="' + esc(d.pickup + ' → ' + d.dropoff) + '">' + esc(d.dropoff) + '</span></td>' +
      '<td>' + serviceChip(d.service) + '</td>' +
      '<td>' + etaCell(d) + '</td>' +
      '<td>' + deliveryBadge(d.status) + '</td></tr>';
  }).join('');

  var recentCard = '<section class="card table-card"><div class="card-head"><div><h2>Recent deliveries</h2><p>Newest packages on the board</p></div><a class="section-link" href="#/deliveries">View all →</a></div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Shipment</th><th>Client / drop-off</th><th>Service</th><th>ETA</th><th>Status</th></tr></thead><tbody>' + rowHTML + '</tbody></table></div>' +
    '<div class="table-foot"><span>' + activeDeliveries().length + ' active packages · ' + today.length + ' on today’s board</span><span class="dim">Tap a row for details</span></div></section>';

  var chart = last7Days();
  var max = Math.max.apply(null, chart.map(function (d) { return d.count; }).concat([1]));
  var total = chart.reduce(function (s, d) { return s + d.count; }, 0);
  var bars = chart.map(function (d, i) {
    var h = Math.max(4, Math.round((d.count / max) * 100));
    return '<div class="chart-col" title="' + esc(fmtDay(d.date)) + ': ' + d.count + ' delivered"><span class="chart-count">' + d.count + '</span>' +
      '<div class="chart-bar-wrap"><div class="chart-bar' + (i === chart.length - 1 ? ' today' : '') + '" style="height:' + h + '%"></div></div>' +
      '<span class="chart-label"><b>' + esc(d.label) + '</b>' + d.num + '</span></div>';
  }).join('');

  var chartCard = '<section class="card"><div class="chart-head"><div><h2>Deliveries · last 7 days</h2><p>Completed drops by day</p></div>' +
    '<div class="chart-total"><b>' + total + '</b><span>drops this week</span></div></div>' +
    '<div class="chart-plot">' + bars + '</div>' +
    '<div class="chart-foot"><span><b>' + (total / 7).toFixed(1) + '</b> avg / day</span><span><b>' + money(done30.length ? rev30 / done30.length : 0) + '</b> avg per delivery</span><span><b>' + rate + '%</b> on time</span></div></section>';

  var leads = (data.quotes || []).slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  var newLeads = leads.filter(function (q) { return q.status === 'new'; });
  var leadRows = leads.slice(0, 4).map(function (q) {
    return '<li class="quote-item"><span class="avatar sm purple">' + esc(initials(q.name)) + '</span>' +
      '<div class="lead-copy"><b>' + esc(q.name) + '</b><p>' + esc(q.details) + '</p>' +
      '<div class="meta"><span>' + esc(q.pickup) + ' → ' + esc(q.dropoff) + '</span><span>' + esc(q.service) + '</span><span>' + esc(timeAgo(q.createdAt)) + '</span></div></div>' +
      (q.status === 'new'
        ? '<button class="btn tiny" type="button" data-action="contact-quote" data-id="' + esc(q.id) + '">Mark contacted</button>'
        : '<span class="quote-status contacted">Contacted</span>') +
      '</li>';
  }).join('');

  var quotesCard = '<section class="card"><div class="card-head"><div><h2>Quote requests</h2><p>' + newLeads.length + ' new lead' + (newLeads.length === 1 ? '' : 's') + ' from the tracking page</p></div><a class="section-link" href="#/tracking">Open quote form →</a></div>' +
    (leads.length ? '<ul class="quote-list">' + leadRows + '</ul>' : '<div class="empty"><span class="empty-icon">💬</span><b>No quote requests yet</b><span>Share the customer tracking page to start collecting quote leads.</span></div>') +
    '<div class="quote-foot"><span>Customized quotes · DM or web form</span><span class="dim">' + leads.length + ' total</span></div></section>';

  return heroHTML() + stats +
    '<div class="dash-grid"><div class="dash-col">' + recentCard + chartCard + '</div><div class="dash-col">' + attentionCard + fleetCard + quotesCard + '</div></div>' +
    '<p class="footer-note">Demo workspace · <b>' + esc(data.company.name) + '</b> · data stays in this browser</p>';
}

function last7Days() {
  var out = [];
  for (var i = 6; i >= 0; i--) {
    var d = plusDays(new Date(), -i);
    d.setHours(0, 0, 0, 0);
    var count = data.deliveries.filter(function (x) {
      return x.status === 'delivered' && x.deliveredAt && sameDay(x.deliveredAt, d);
    }).length;
    out.push({ date: d, count: count, label: fmtWeekday(d), num: d.getDate() });
  }
  return out;
}

/* ============================================================
   DELIVERIES
   ============================================================ */
function filteredDeliveries() {
  var q = ui.deliveryQuery.trim().toLowerCase();
  return deliveriesSorted().filter(function (d) {
    if (ui.deliveryStatus !== 'all' && d.status !== ui.deliveryStatus) return false;
    if (!q) return true;
    var cl = clientById(d.clientId);
    var dr = driverById(d.driverId);
    var hay = [d.tracking, d.pickup, d.dropoff, d.package, d.notes, cl && cl.name, dr && dr.name].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  });
}

function deliveryRowsHTML() {
  var rows = filteredDeliveries();
  if (!rows.length) {
    return '<div class="empty"><span class="empty-icon">📦</span><b>No deliveries match</b><span>Try a different filter or search term, or create a new delivery.</span></div>';
  }
  var body = rows.map(function (d) {
    var cl = clientById(d.clientId);
    var dr = driverById(d.driverId);
    return '<tr class="row-click" data-action="view-delivery" data-id="' + esc(d.id) + '">' +
      '<td><span class="mono">' + esc(d.tracking) + '</span><span class="sub">' + esc(timeAgo(d.createdAt)) + '</span></td>' +
      '<td><span class="cell-main">' + esc(cl ? cl.name : '—') + '</span><span class="sub truncate" title="' + esc(d.pickup + ' → ' + d.dropoff) + '">' + esc(d.package) + '</span></td>' +
      '<td><span class="sub truncate" title="' + esc(d.pickup) + '">' + esc(d.pickup) + '</span><span class="sub truncate" title="' + esc(d.dropoff) + '">→ ' + esc(d.dropoff) + '</span></td>' +
      '<td>' + serviceChip(d.service) + '</td>' +
      '<td><span class="cell-driver"><span class="avatar xs ' + avatarTone(d.driverId) + '">' + esc(dr ? dr.initials : '—') + '</span>' + esc(dr ? dr.name.split(' ')[0] : 'Unassigned') + '</span></td>' +
      '<td>' + etaCell(d) + '</td>' +
      '<td class="money">' + esc(money(d.fee)) + '</td>' +
      '<td>' + deliveryBadge(d.status) + '</td></tr>';
  }).join('');
  return '<table class="table wide"><thead><tr><th>Shipment</th><th>Client / package</th><th>Route</th><th>Service</th><th>Driver</th><th>ETA</th><th>Fee</th><th>Status</th></tr></thead><tbody>' + body + '</tbody></table>';
}

function refreshDeliveryTable() {
  var wrap = document.getElementById('deliveryTableWrap');
  if (wrap) wrap.innerHTML = deliveryRowsHTML();
  var count = document.getElementById('deliveryCount');
  if (count) count.textContent = filteredDeliveries().length + ' of ' + data.deliveries.length + ' packages';
  var clear = document.getElementById('deliverySearchClear');
  if (clear) clear.style.display = ui.deliveryQuery ? 'inline-flex' : 'none';
}

function viewDeliveries() {
  var counts = deliveryCounts();
  var tabs = [['all', 'All', data.deliveries.length], ['scheduled', 'Scheduled', counts.scheduled || 0], ['picked_up', 'Picked up', counts.picked_up || 0], ['in_transit', 'In transit', counts.in_transit || 0], ['delivered', 'Delivered', counts.delivered || 0], ['exception', 'Exception', counts.exception || 0]];
  var tabHTML = tabs.map(function (t) {
    return '<button class="filter-tab' + (ui.deliveryStatus === t[0] ? ' active' : '') + '" type="button" data-action="filter-deliveries" data-status="' + t[0] + '">' + t[1] + ' <span class="n">' + t[2] + '</span></button>';
  }).join('');

  return '<div class="page-toolbar"><div class="filter-tabs">' + tabHTML + '</div>' +
    '<div class="toolbar-actions"><label class="search">' + icon('search') + '<input type="search" data-search="deliveries" value="' + esc(ui.deliveryQuery) + '" placeholder="Search tracking, client, route…" aria-label="Search deliveries" /></label>' +
    '<button class="btn primary" type="button" data-action="new-delivery">+ New delivery</button></div></div>' +
    '<section class="card table-card"><div class="card-head"><div><h2>Delivery board</h2><p id="deliveryCount">' + filteredDeliveries().length + ' of ' + data.deliveries.length + ' packages</p></div>' +
    '<div class="head-right"><span class="chip">' + (counts.in_transit || 0) + ' in transit</span></div></div>' +
    '<div class="table-wrap" id="deliveryTableWrap">' + deliveryRowsHTML() + '</div>' +
    '<div class="table-foot"><span>Tap a row to update status or view the timeline</span><span class="dim">Local demo data</span></div></section>';
}

/* ============================================================
   CONTRACTS
   ============================================================ */
function filteredContracts() {
  var q = ui.contractQuery.trim().toLowerCase();
  return data.contracts.slice().sort(function (a, b) {
    var order = { sent: 0, signed: 1, draft: 2, expired: 3, declined: 4 };
    var diff = (order[a.status] == null ? 9 : order[a.status]) - (order[b.status] == null ? 9 : order[b.status]);
    return diff !== 0 ? diff : new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  }).filter(function (c) {
    if (ui.contractStatus !== 'all' && c.status !== ui.contractStatus) return false;
    if (!q) return true;
    var cl = clientById(c.clientId);
    return [c.code, c.title, c.notes, cl && cl.name].join(' ').toLowerCase().indexOf(q) !== -1;
  });
}

function termNote(c) {
  var n = daysUntil(c.endDate);
  if (c.status === 'expired' || (n !== null && n < 0)) return 'Ended ' + fmtDay(c.endDate);
  if (c.status === 'sent') return 'Awaiting signature';
  if (c.status === 'draft') return 'Draft term';
  var startIn = daysUntil(c.startDate);
  if (c.status === 'signed' && startIn !== null && startIn > 0) return 'Starts ' + fmtDayShort(c.startDate);
  if (n === null) return '';
  if (n === 0) return 'Ends today';
  if (n <= 45) return 'Renews in ' + n + ' days';
  return 'Active term';
}

function contractRowsHTML() {
  var rows = filteredContracts();
  if (!rows.length) {
    return '<div class="empty"><span class="empty-icon">📄</span><b>No contracts match</b><span>Adjust the filter or create a new agreement.</span></div>';
  }
  var body = rows.map(function (c) {
    var cl = clientById(c.clientId);
    return '<tr class="row-click" data-action="view-contract" data-id="' + esc(c.id) + '">' +
      '<td><span class="mono">' + esc(c.code) + '</span><span class="sub">' + esc(c.title) + '</span></td>' +
      '<td><span class="cell-main">' + esc(cl ? cl.name : '—') + '</span><span class="sub">' + esc(cl ? cl.contact : '') + '</span></td>' +
      '<td><b>' + esc(contractValue(c)) + '</b><span class="sub">' + esc(BILLING_LABEL[c.billing] || '') + '</span></td>' +
      '<td><span class="nowrap">' + esc(fmtDay(c.startDate)) + '</span><span class="sub">→ ' + esc(fmtDay(c.endDate)) + ' · ' + esc(termNote(c)) + '</span></td>' +
      '<td>' + contractBadge(c.status) + '<span class="sub">' + (c.signedDate ? 'Signed ' + esc(fmtDay(c.signedDate)) : 'Not signed') + '</span></td></tr>';
  }).join('');
  return '<table class="table wide"><thead><tr><th>Contract</th><th>Client</th><th>Billing</th><th>Term</th><th>Status</th></tr></thead><tbody>' + body + '</tbody></table>';
}

function refreshContractTable() {
  var wrap = document.getElementById('contractTableWrap');
  if (wrap) wrap.innerHTML = contractRowsHTML();
  var count = document.getElementById('contractCount');
  if (count) count.textContent = filteredContracts().length + ' of ' + data.contracts.length + ' agreements';
}

function viewContracts() {
  var counts = contractCounts();
  var tabs = [['all', 'All', data.contracts.length], ['sent', 'Awaiting signature', counts.sent || 0], ['signed', 'Signed', counts.signed || 0], ['draft', 'Draft', counts.draft || 0], ['expired', 'Expired', counts.expired || 0]];
  var tabHTML = tabs.map(function (t) {
    return '<button class="filter-tab' + (ui.contractStatus === t[0] ? ' active' : '') + '" type="button" data-action="filter-contracts" data-status="' + t[0] + '">' + t[1] + ' <span class="n">' + t[2] + '</span></button>';
  }).join('');
  var mrr = monthlyRecurring();
  var sent = sentContracts().length;

  return '<div class="mini-stats">' +
    miniStat('Signed contracts', signedContracts().length, 'Active agreements on file') +
    miniStat('Monthly recurring', money(mrr), 'Signed retainers') +
    miniStat('Awaiting signature', sent, 'Sent to clients') +
    miniStat('Renewals · 30 days', renewalsSoon().length, 'Terms ending soon') +
    '</div>' +
    '<div class="page-toolbar"><div class="filter-tabs">' + tabHTML + '</div>' +
    '<div class="toolbar-actions"><label class="search">' + icon('search') + '<input type="search" data-search="contracts" value="' + esc(ui.contractQuery) + '" placeholder="Search contracts, clients…" aria-label="Search contracts" /></label>' +
    '<button class="btn primary" type="button" data-action="new-contract">+ New contract</button></div></div>' +
    '<section class="card table-card"><div class="card-head"><div><h2>Contract register</h2><p id="contractCount">' + filteredContracts().length + ' of ' + data.contracts.length + ' agreements</p></div>' +
    '<div class="head-right"><span class="chip">' + money(mrr) + ' MRR</span></div></div>' +
    '<div class="table-wrap" id="contractTableWrap">' + contractRowsHTML() + '</div>' +
    '<div class="table-foot"><span>Open a contract to send, sign or renew it</span><span class="dim">Demo e-signature included</span></div></section>';
}

/* ============================================================
   CLIENTS
   ============================================================ */
function clientRevenue(id) {
  return deliveriesForClient(id).filter(function (d) {
    return d.status === 'delivered' && d.deliveredAt && new Date(d.deliveredAt).getTime() >= Date.now() - 30 * 86400000;
  }).reduce(function (s, d) { return s + (Number(d.fee) || 0); }, 0);
}

function viewClients() {
  var cards = data.clients.map(function (c) {
    var ct = contractsForClient(c.id);
    var signed = ct.filter(function (x) { return x.status === 'signed'; }).length;
    var dl = deliveriesForClient(c.id).length;
    return '<article class="client-card" tabindex="0" role="button" data-action="view-client" data-id="' + esc(c.id) + '">' +
      '<div class="client-head"><span class="avatar ' + avatarTone(c.id) + '">' + esc(initials(c.name)) + '</span>' +
      '<div class="client-title"><h3>' + esc(c.name) + '</h3><span class="chip type">' + esc(c.type) + '</span></div><span class="client-arrow">→</span></div>' +
      '<div class="client-meta"><span>' + icon('user') + esc(c.contact) + '</span><span>' + icon('phone') + esc(c.phone) + '</span><span>' + icon('pin') + esc(c.address) + '</span></div>' +
      '<div class="client-stats"><div><b>' + signed + '</b><span>signed</span></div><div><b>' + dl + '</b><span>deliveries</span></div><div><b>' + esc(money(clientRevenue(c.id))) + '</b><span>30d spend</span></div></div>' +
      '</article>';
  }).join('');

  return '<div class="page-toolbar"><div class="row"><span class="chip">' + data.clients.length + ' clients</span><span class="chip">' + signedContracts().length + ' signed agreements</span></div>' +
    '<div class="toolbar-actions"><button class="btn primary" type="button" data-action="new-client">+ Add client</button></div></div>' +
    '<div class="clients-grid">' + cards + '</div>';
}

/* ============================================================
   TRACKING & QUOTES
   ============================================================ */
function routePercent(status) {
  return { scheduled: 8, picked_up: 36, in_transit: 68, delivered: 100, exception: 58 }[status] || 8;
}

function trackingResultHTML(d) {
  var cl = clientById(d.clientId);
  var dr = driverById(d.driverId);
  var pct = routePercent(d.status);
  var events = (d.events || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
  var timeline = events.map(function (ev, i) {
    var last = i === events.length - 1;
    var cls = last ? (ev.status === 'exception' ? 'exception' : ev.status === 'delivered' ? 'done' : 'current') : 'done';
    return '<li class="' + cls + '"><span class="t-dot"></span><div class="t-copy"><b>' + esc(ev.label) + '</b><span>' + esc(fmtDateTime(ev.at)) + '</span></div></li>';
  }).join('');
  var message = d.status === 'delivered'
    ? 'Delivered ' + fmtDateTime(d.deliveredAt) + '. Thanks for riding with Wiildhouse.'
    : d.status === 'exception'
      ? 'We hit a snag on this one. Dispatch is already on it — call ' + data.company.phone + ' if you need us.'
      : 'Estimated arrival ' + fmtDateTime(d.eta) + '. We will text at pickup and drop-off.';

  return '<section class="card track-result">' +
    '<div class="track-result-head"><div><span class="eyebrow">Tracking number</span><h2 class="mono">' + esc(d.tracking) + '</h2><p class="muted" style="font-size:12px;margin-top:4px">' + esc(message) + '</p></div>' + deliveryBadge(d.status) + '</div>' +
    '<div class="track-meta"><span class="chip">' + icon('pin') + esc(d.package) + '</span><span class="chip">' + esc(SERVICE_LABEL[d.service] || d.service) + '</span>' +
    (dr ? '<span class="chip">' + icon('truck') + esc(dr.name.split(' ')[0]) + ' · ' + esc(dr.vehicle) + '</span>' : '') +
    (cl ? '<span class="chip">For ' + esc(cl.name) + '</span>' : '') + '</div>' +
    '<div class="route-track"><div class="route-point"><span>Pickup</span><b>' + esc(d.pickup) + '</b><span class="muted" style="font-size:10px;letter-spacing:0;text-transform:none">' + esc(fmtDateTime(d.pickupAt)) + '</span></div>' +
    '<div class="route-line"><i style="width:' + pct + '%"></i><span class="route-truck' + (d.status === 'delivered' ? ' done' : '') + '" style="left:' + pct + '%">🚚</span></div>' +
    '<div class="route-point right"><span>Drop-off</span><b>' + esc(d.dropoff) + '</b><span class="muted" style="font-size:10px;letter-spacing:0;text-transform:none">' + (d.status === 'delivered' ? 'Delivered ' + esc(fmtTime(d.deliveredAt)) : 'ETA ' + esc(fmtTime(d.eta))) + '</span></div></div>' +
    '<div class="modal-section-title" style="margin-top:4px">Shipment timeline</div><ol class="timeline">' + timeline + '</ol>' +
    '</section>';
}

function viewTracking() {
  var samples = activeDeliveries().filter(function (d) { return d.status !== 'exception'; }).slice(0, 4);
  var sampleHTML = samples.map(function (d) {
    return '<button class="sample" type="button" data-action="track-sample" data-tracking="' + esc(d.tracking) + '">' + esc(d.tracking) + '</button>';
  }).join('');
  var result = ui.trackingId ? deliveryById(ui.trackingId) : null;
  var resultHTML = result ? trackingResultHTML(result) : '';
  var errorHTML = ui.trackingError ? '<p class="tracking-error">' + esc(ui.trackingError) + '</p>' : '';

  var services = ['Same-Day', 'Rush', 'Scheduled', 'Regional', 'Not sure yet'];
  var serviceOpts = services.map(function (s) { return '<option>' + s + '</option>'; }).join('');

  return '<section class="card tracking-hero"><span class="eyebrow" style="color:var(--purple)">Live shipment lookup</span>' +
    '<h2>Where’s my package?</h2>' +
    '<p>Enter a Wiildhouse tracking number to see the route, driver and delivery timeline. Try one of the live numbers below.</p>' +
    '<form class="track-form" data-form="track"><input name="tracking" autocomplete="off" spellcheck="false" placeholder="WH-2612-4102" value="' + esc(ui.trackingQuery) + '" aria-label="Tracking number" />' +
    '<button class="btn primary" type="submit">Track package</button></form>' + errorHTML +
    (sampleHTML ? '<div class="sample-tracks"><span>Try a live number:</span>' + sampleHTML + '</div>' : '') + '</section>' +
    resultHTML +
    '<div class="quote-grid"><section class="card quote-copy"><span class="eyebrow" style="color:var(--green)">Customized quotes</span>' +
    '<h2>Need a delivery partner?</h2>' +
    '<p>' + esc(data.company.bio) + '</p>' +
    '<ul class="bio-list"><li><span class="b-ico">📍</span>Maryland-based, family-owned &amp; operated</li><li><span class="b-ico">🚚</span>Local &amp; regional courier runs</li><li><span class="b-ico">📦</span>Business deliveries and last-mile</li><li><span class="b-ico">🤝</span>Serving businesses &amp; individuals</li></ul>' +
    '<div class="contact-line"><a href="tel:+14105550117">' + icon('phone') + esc(data.company.phone) + '</a><a href="mailto:' + esc(data.company.email) + '">' + icon('mail') + esc(data.company.email) + '</a><a href="#/tracking">' + icon('pin') + esc(data.company.city) + '</a></div>' +
    '<p class="quote-tagline">' + esc(data.company.tagline) + '</p></section>' +
    '<section class="card quote-form-card"><h3>Request a quote</h3><p class="muted" style="font-size:12px">Tell us the route and we will get back with pricing.</p>' +
    '<form data-form="quote"><div class="form-grid">' +
    '<label class="field"><span>Name</span><input name="name" required placeholder="Your name" /></label>' +
    '<label class="field"><span>Phone or email</span><input name="contact" required placeholder="(410) 555-0000" /></label>' +
    '<label class="field"><span>Pickup area</span><input name="pickup" required placeholder="Glen Burnie, MD" /></label>' +
    '<label class="field"><span>Drop-off area</span><input name="dropoff" required placeholder="Annapolis, MD" /></label>' +
    '<label class="field"><span>Service</span><select name="service">' + serviceOpts + '</select></label>' +
    '<label class="field"><span>Timing</span><input name="when" placeholder="Today, weekly, next week…" /></label>' +
    '<label class="field span-2"><span>Details</span><textarea name="details" placeholder="What are we moving? Volume, timing, recurring runs…"></textarea></label>' +
    '</div><button class="btn primary" type="submit" style="margin-top:14px;width:100%">Send quote request</button>' +
    '<p class="fine">Demo form — the request lands in the dashboard quote inbox.</p></form></section></div>';
}

/* ============================================================
   SETTINGS
   ============================================================ */
function viewSettings() {
  var c = data.company;
  return '<div class="settings-grid">' +
    '<section class="card settings-card"><div class="row" style="justify-content:space-between"><div><h2>Company profile</h2><p class="card-sub">Used across the app, tracking page and quotes.</p></div><span class="demo-badge">Demo</span></div>' +
    '<form data-form="company"><div class="form-grid">' +
    '<label class="field span-2"><span>Company name</span><input name="name" value="' + esc(c.name) + '" required /></label>' +
    '<label class="field"><span>City / base</span><input name="city" value="' + esc(c.city) + '" required /></label>' +
    '<label class="field"><span>Phone</span><input name="phone" value="' + esc(c.phone) + '" /></label>' +
    '<label class="field"><span>Email</span><input name="email" type="email" value="' + esc(c.email) + '" /></label>' +
    '<label class="field"><span>Hours</span><input name="hours" value="' + esc(c.hours) + '" /></label>' +
    '<label class="field span-2"><span>Tagline</span><input name="tagline" value="' + esc(c.tagline) + '" /></label>' +
    '<label class="field span-2"><span>About / bio</span><textarea name="bio">' + esc(c.bio) + '</textarea></label>' +
    '</div><div class="form-actions"><button class="btn primary" type="submit">Save profile</button></div></form></section>' +
    '<aside class="card brand-preview"><img class="bp-banner" src="assets/banner.png" alt="Company banner" />' +
    '<div class="bp-body"><img class="bp-logo" src="assets/pfp.jpg" alt="Company logo" /><div class="bp-copy"><b>' + esc(c.name) + '</b><span>' + esc(c.city) + ' · ' + esc(c.tagline) + '</span></div></div>' +
    '<p class="bp-note">Brand assets live in <b>assets/pfp.jpg</b> and <b>assets/banner.png</b>. Swap those files to update the demo branding.</p></aside></div>' +
    '<section class="card data-card"><div class="row" style="justify-content:space-between"><div><h2 style="font-size:16px">Demo data</h2><p class="muted" style="font-size:12px;margin-top:2px">Contracts, deliveries, clients and quotes are saved in this browser with localStorage.</p></div><span class="chip">' + data.deliveries.length + ' deliveries · ' + data.contracts.length + ' contracts</span></div>' +
    '<div class="data-actions"><button class="btn ghost" type="button" data-action="export-data">Export JSON backup</button>' +
    '<button class="btn ghost" type="button" data-action="import-data">Import backup</button>' +
    '<button class="btn danger" type="button" data-action="reset-data">Reset demo data</button>' +
    '<input type="file" id="importFile" accept=".json,application/json" style="display:none" /></div>' +
    '<div class="data-note"><span>ℹ️</span><span><b>Test build.</b> This is a local demo for Wiildhouse Logistics LLC. Export a backup before resetting if you want to keep test records. No accounts, no server, nothing leaves this browser.</span></div></section>' +
    '<p class="footer-note">WIILDHOUSE LOGISTICS LLC · Family Driven. Business Deliveries. · Demo build</p>';
}
