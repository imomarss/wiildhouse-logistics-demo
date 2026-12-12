/* Wiildhouse Logistics — modals, detail views and forms */
'use strict';

var modalLastFocus = null;

function openModal(opts) {
  modalLastFocus = document.activeElement;
  var root = document.getElementById('modalRoot');
  var title = opts.titleHTML || esc(opts.title || '');
  root.innerHTML = '<div class="modal-backdrop">' +
    '<div class="modal ' + (opts.size || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || 'Dialog') + '">' +
    '<header class="modal-head"><div>' + (opts.eyebrow ? '<span class="eyebrow">' + esc(opts.eyebrow) + '</span>' : '') + '<h2>' + title + '</h2></div>' +
    '<button class="icon-btn" type="button" data-action="close-modal" aria-label="Close dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>' +
    '<div class="modal-body">' + (opts.body || '') + '</div>' +
    (opts.footer ? '<footer class="modal-foot">' + opts.footer + '</footer>' : '') +
    '</div></div>';
  document.body.classList.add('modal-open');
  if (typeof opts.onMount === 'function') opts.onMount();
  var focusTarget = root.querySelector('.modal-body input:not([type=hidden]), .modal-body select, .modal-body textarea') || root.querySelector('.modal-head .icon-btn');
  if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 40);
}

function closeModal() {
  var root = document.getElementById('modalRoot');
  if (!root) return;
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  if (modalLastFocus && typeof modalLastFocus.focus === 'function') modalLastFocus.focus();
  modalLastFocus = null;
}

function toast(message, type) {
  var root = document.getElementById('toasts');
  if (!root) return;
  var el = document.createElement('div');
  el.className = 'toast' + (type === 'warn' ? ' warn' : '');
  el.textContent = message;
  root.appendChild(el);
  setTimeout(function () {
    el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
  }, 3000);
}

/* ============================================================
   DELIVERY DETAIL
   ============================================================ */
var NEXT_STATUS = { scheduled: 'picked_up', picked_up: 'in_transit', in_transit: 'delivered', exception: 'in_transit' };
var ADVANCE_LABEL = { picked_up: 'Mark picked up', in_transit: 'Mark in transit', delivered: 'Mark delivered' };

function openDeliveryModal(id) {
  var d = deliveryById(id);
  if (!d) return;
  var cl = clientById(d.clientId);
  var dr = driverById(d.driverId);
  var ct = d.contractId ? contractById(d.contractId) : null;
  var events = (d.events || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
  var timeline = events.map(function (ev, i) {
    var last = i === events.length - 1;
    var cls = last ? (ev.status === 'exception' ? 'exception' : ev.status === 'delivered' ? 'done' : 'current') : 'done';
    return '<li class="' + cls + '"><span class="t-dot"></span><div class="t-copy"><b>' + esc(ev.label) + '</b><span>' + esc(fmtDateTime(ev.at)) + '</span></div></li>';
  }).join('');

  var canAdvance = d.status !== 'delivered';
  var next = NEXT_STATUS[d.status];
  var primary = canAdvance && next
    ? '<button class="btn primary" type="button" data-action="advance-delivery" data-id="' + esc(d.id) + '">' + (ADVANCE_LABEL[next] || 'Advance status') + '</button>'
    : '';
  var exceptionBtn = ['scheduled', 'picked_up', 'in_transit'].indexOf(d.status) !== -1
    ? '<button class="btn ghost" type="button" data-action="exception-delivery" data-id="' + esc(d.id) + '">Report exception</button>'
    : '';

  var body = '<div class="row" style="justify-content:space-between;flex-wrap:wrap">' + deliveryBadge(d.status) +
    '<span class="muted" style="font-size:11.5px">Created ' + esc(fmtDateTime(d.createdAt)) + '</span></div>' +
    '<div class="detail-route"><div class="dr-point"><span>Pickup</span><b>' + esc(d.pickup) + '</b></div><span class="dr-arrow">→</span><div class="dr-point"><span>Drop-off</span><b>' + esc(d.dropoff) + '</b></div></div>' +
    '<dl class="detail-grid">' +
    '<div class="detail-item"><dt>Client</dt><dd>' + (cl ? '<button class="link-btn" type="button" data-action="view-client" data-id="' + esc(cl.id) + '">' + esc(cl.name) + '</button>' : '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Contract</dt><dd>' + (ct ? esc(ct.code) + ' · ' + esc(contractValue(ct)) : 'Ad hoc / no contract') + '</dd></div>' +
    '<div class="detail-item"><dt>Service</dt><dd>' + esc(SERVICE_LABEL[d.service] || d.service) + '</dd></div>' +
    '<div class="detail-item"><dt>Driver</dt><dd>' + (dr ? esc(dr.name) + ' · ' + esc(dr.vehicle) : 'Unassigned') + '</dd></div>' +
    '<div class="detail-item"><dt>Package</dt><dd>' + esc(d.package || '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Delivery fee</dt><dd>' + esc(money(d.fee)) + '</dd></div>' +
    '<div class="detail-item"><dt>Pickup time</dt><dd>' + esc(fmtDateTime(d.pickupAt)) + '</dd></div>' +
    '<div class="detail-item"><dt>' + (d.status === 'delivered' ? 'Delivered' : 'Promised ETA') + '</dt><dd>' + esc(d.status === 'delivered' ? fmtDateTime(d.deliveredAt) : fmtDateTime(d.eta)) + '</dd></div>' +
    '</dl>' +
    (d.notes ? '<div class="detail-note">' + esc(d.notes) + '</div>' : '') +
    '<div><div class="modal-section-title">Timeline</div><ol class="timeline" style="margin-top:8px">' + timeline + '</ol></div>';

  var footer = '<button class="btn ghost" type="button" data-action="copy-tracking" data-tracking="' + esc(d.tracking) + '">Copy tracking #</button>' +
    '<span class="spacer"></span>' + exceptionBtn + primary +
    '<button class="btn ghost" type="button" data-action="close-modal">Close</button>';

  openModal({
    eyebrow: 'Shipment · ' + (DELIVERY_STATUS[d.status] || {}).label,
    titleHTML: '<span class="mono" style="font-size:20px">' + esc(d.tracking) + '</span>',
    body: body,
    footer: footer,
    size: 'lg'
  });
}

/* ============================================================
   NEW DELIVERY
   ============================================================ */
function toLocalInput(value) {
  var d = value ? new Date(value) : new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') +
    'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function syncContractOptions(form, overwrite) {
  if (!form) return;
  var clientId = form.querySelector('[name="clientId"]').value;
  var sel = form.querySelector('[data-contract-select]');
  var client = clientById(clientId);
  if (sel) {
    var contracts = data.contracts.filter(function (c) {
      return c.clientId === clientId && (c.status === 'signed' || c.status === 'sent');
    });
    sel.innerHTML = '<option value="">No contract</option>' + contracts.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.code + ' · ' + c.title) + '</option>';
    }).join('');
    var preferred = contracts.find(function (c) { return c.status === 'signed'; }) || contracts[0];
    if (preferred) sel.value = preferred.id;
  }
  var fee = form.querySelector('[name="fee"]');
  if (fee && (overwrite || !fee.value)) {
    var chosen = sel && sel.value ? contractById(sel.value) : null;
    var per = chosen && chosen.billing === 'per_delivery'
      ? chosen
      : data.contracts.find(function (c) { return c.clientId === clientId && c.status === 'signed' && c.billing === 'per_delivery'; });
    if (per) fee.value = per.value;
  }
  var pickup = form.querySelector('[name="pickup"]');
  if (pickup && overwrite) pickup.value = client ? client.address : '';
}

function openDeliveryForm(prefillClientId) {
  var nextHour = new Date();
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);

  var clientOpts = data.clients.map(function (c) {
    return '<option value="' + esc(c.id) + '"' + (c.id === prefillClientId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
  }).join('');
  var driverOpts = data.drivers.map(function (d) {
    return '<option value="' + esc(d.id) + '">' + esc(d.name) + ' · ' + esc(DRIVER_STATUS[d.status] || d.status) + '</option>';
  }).join('');
  var serviceOpts = ['same_day', 'rush', 'scheduled', 'regional'].map(function (s) {
    return '<option value="' + s + '">' + esc(SERVICE_LABEL[s]) + '</option>';
  }).join('');

  var body = '<form id="deliveryForm" data-form="delivery"><div class="form-grid">' +
    '<label class="field span-2"><span>Client</span><select name="clientId" required data-client-select>' + clientOpts + '</select></label>' +
    '<label class="field"><span>Contract (optional)</span><select name="contractId" data-contract-select><option value="">No contract</option></select></label>' +
    '<label class="field"><span>Driver</span><select name="driverId">' + driverOpts + '</select></label>' +
    '<label class="field span-2"><span>Package / contents</span><input name="package" placeholder="e.g. Medical supplies · 2 totes" /></label>' +
    '<label class="field span-2"><span>Pickup location</span><input name="pickup" required placeholder="Business or address" /></label>' +
    '<label class="field span-2"><span>Drop-off location</span><input name="dropoff" required placeholder="Destination and recipient" /></label>' +
    '<label class="field"><span>Service</span><select name="service">' + serviceOpts + '</select></label>' +
    '<label class="field"><span>Fee (USD)</span><input name="fee" type="number" min="0" step="1" placeholder="0" /></label>' +
    '<label class="field"><span>Pickup time</span><input name="pickupAt" type="datetime-local" value="' + toLocalInput(nextHour) + '" /></label>' +
    '<label class="field"><span>Notes</span><input name="notes" placeholder="Deadline, gate code, contact…" /></label>' +
    '</div></form>';

  openModal({
    eyebrow: 'Dispatch',
    title: 'New delivery',
    body: body,
    footer: '<button class="btn ghost" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit" form="deliveryForm">Create delivery</button>',
    onMount: function () {
      syncContractOptions(document.getElementById('deliveryForm'), true);
    }
  });
}

/* ============================================================
   CONTRACT DETAIL
   ============================================================ */
function openContractModal(id) {
  var c = contractById(id);
  if (!c) return;
  var cl = clientById(c.clientId);
  var linked = data.deliveries.filter(function (d) { return d.contractId === c.id; }).length;
  var actions = '';
  if (c.status === 'draft') actions += '<button class="btn primary" type="button" data-action="send-contract" data-id="' + esc(c.id) + '">Send for signature</button>';
  if (c.status === 'sent') actions += '<button class="btn primary" type="button" data-action="open-signature" data-id="' + esc(c.id) + '">Sign contract</button>';
  if (c.status === 'signed' || c.status === 'expired') actions += '<button class="btn purple" type="button" data-action="renew-contract" data-id="' + esc(c.id) + '">Renew +12 months</button>';

  var body = '<div class="row" style="justify-content:space-between;flex-wrap:wrap">' + contractBadge(c.status) +
    '<span class="muted" style="font-size:11.5px">Created ' + esc(fmtDateTime(c.createdAt)) + '</span></div>' +
    '<div><h3 style="font-size:17px">' + esc(c.title) + '</h3><p class="muted" style="font-size:12px;margin-top:2px">' + (cl ? esc(cl.name) + ' · ' + esc(cl.city || cl.address) : 'No client') + '</p></div>' +
    '<dl class="detail-grid">' +
    '<div class="detail-item"><dt>Contract #</dt><dd class="mono">' + esc(c.code) + '</dd></div>' +
    '<div class="detail-item"><dt>Billing</dt><dd>' + esc(contractValue(c)) + ' · ' + esc(BILLING_LABEL[c.billing] || '') + '</dd></div>' +
    '<div class="detail-item"><dt>Term start</dt><dd>' + esc(fmtDay(c.startDate)) + '</dd></div>' +
    '<div class="detail-item"><dt>Term end</dt><dd>' + esc(fmtDay(c.endDate)) + ' · ' + esc(termNote(c)) + '</dd></div>' +
    '<div class="detail-item"><dt>Signed by</dt><dd>' + (c.signedBy ? esc(c.signedBy) : '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Signed date</dt><dd>' + (c.signedDate ? esc(fmtDay(c.signedDate)) : '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Deliveries linked</dt><dd>' + linked + '</dd></div>' +
    '<div class="detail-item"><dt>Client contact</dt><dd>' + (cl ? esc(cl.contact) + ' · ' + esc(cl.phone) : '—') + '</dd></div>' +
    '</dl>' +
    (c.notes ? '<div class="detail-note">' + esc(c.notes) + '</div>' : '') +
    (c.status === 'sent' ? '<div class="detail-note" style="border-color:rgba(33,212,238,.25)">✍ Awaiting signature from ' + esc(cl ? cl.contact : 'the client') + '. Open the signature demo to complete it.</div>' : '');

  var footer = '<button class="btn ghost" type="button" data-action="edit-contract" data-id="' + esc(c.id) + '">Edit</button>' +
    '<span class="spacer"></span><button class="btn ghost" type="button" data-action="close-modal">Close</button>' + actions;

  openModal({
    eyebrow: 'Contract',
    titleHTML: '<span class="mono" style="font-size:18px">' + esc(c.code) + '</span>',
    body: body,
    footer: footer,
    size: 'lg'
  });
}

function openContractForm(id) {
  var c = id ? contractById(id) : null;
  var today = dateOnly(new Date());
  var plusYear = new Date();
  plusYear.setFullYear(plusYear.getFullYear() + 1);
  var clientOpts = data.clients.map(function (cl) {
    return '<option value="' + esc(cl.id) + '"' + (c && c.clientId === cl.id ? ' selected' : '') + '>' + esc(cl.name) + '</option>';
  }).join('');
  var billingOpts = ['monthly', 'per_delivery', 'one_time'].map(function (b) {
    return '<option value="' + b + '"' + (c && c.billing === b ? ' selected' : '') + '>' + esc(BILLING_LABEL[b]) + '</option>';
  }).join('');
  var statusOpts = '<option value="draft">Save as draft</option><option value="sent">Send for signature</option>';

  var body = '<form id="contractForm" data-form="contract" data-id="' + esc(c ? c.id : '') + '"><div class="form-grid">' +
    '<label class="field"><span>Client</span><select name="clientId" required>' + clientOpts + '</select></label>' +
    '<label class="field"><span>Billing type</span><select name="billing">' + billingOpts + '</select></label>' +
    '<label class="field span-2"><span>Contract title / service</span><input name="title" required value="' + esc(c ? c.title : '') + '" placeholder="e.g. Medical courier retainer" /></label>' +
    '<label class="field"><span>Rate / value (USD)</span><input name="value" type="number" min="0" step="1" required value="' + esc(c ? c.value : '') + '" /></label>' +
    '<label class="field"><span>Start date</span><input name="startDate" type="date" value="' + esc(c ? c.startDate : today) + '" required /></label>' +
    '<label class="field"><span>End date</span><input name="endDate" type="date" value="' + esc(c ? c.endDate : dateOnly(plusYear)) + '" required /></label>' +
    (!c ? '<label class="field span-2"><span>Initial status</span><select name="status">' + statusOpts + '</select></label>' : '') +
    '<label class="field span-2"><span>Terms / notes</span><textarea name="notes" placeholder="Response window, billing cadence, special handling…">' + esc(c ? c.notes : '') + '</textarea></label>' +
    '</div></form>';

  openModal({
    eyebrow: c ? 'Contract · ' + c.code : 'New agreement',
    title: c ? 'Edit contract' : 'New contract',
    body: body,
    footer: '<button class="btn ghost" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit" form="contractForm">' + (c ? 'Save changes' : 'Create contract') + '</button>',
    size: 'lg'
  });
}

function openSignatureModal(id) {
  var c = contractById(id);
  if (!c) return;
  var cl = clientById(c.clientId);
  var body = '<form id="signatureForm" data-form="signature" data-id="' + esc(c.id) + '">' +
    '<div class="sig-summary"><b>' + esc(c.code) + ' · ' + esc(c.title) + '</b><p>' + esc(cl ? cl.name : '') + ' · ' + esc(contractValue(c)) + ' · ' + esc(fmtDay(c.startDate)) + ' → ' + esc(fmtDay(c.endDate)) + '</p></div>' +
    '<label class="field" style="margin-top:14px"><span>Type full legal name to sign</span><input name="signedBy" required value="' + esc(cl ? cl.contact : '') + '" placeholder="Full name" /></label>' +
    '<label class="check" style="margin-top:14px"><input type="checkbox" name="agree" required /><span>I agree to the terms of this agreement and confirm the scope, term and pricing above.</span></label>' +
    '<p class="form-note" style="margin-top:8px">Demo e-signature · typed name and today’s date are recorded on the contract.</p>' +
    '<div class="sig-line" style="margin-top:18px"><span>Signature</span><span>' + esc(fmtDay(new Date())) + '</span></div></form>';

  openModal({
    eyebrow: 'E-signature demo',
    title: 'Sign contract',
    body: body,
    footer: '<button class="btn ghost" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit" form="signatureForm">Sign contract</button>'
  });
}

/* ============================================================
   CLIENT FORM / DETAIL
   ============================================================ */
function openClientForm(id) {
  var c = id ? clientById(id) : null;
  var body = '<form id="clientForm" data-form="client" data-id="' + esc(c ? c.id : '') + '"><div class="form-grid">' +
    '<label class="field span-2"><span>Client name</span><input name="name" required value="' + esc(c ? c.name : '') + '" placeholder="Business or individual" /></label>' +
    '<label class="field"><span>Type</span><select name="type"><option' + (c && c.type === 'Business' ? ' selected' : '') + '>Business</option><option' + (c && c.type === 'Individual' ? ' selected' : '') + '>Individual</option></select></label>' +
    '<label class="field"><span>Contact name</span><input name="contact" value="' + esc(c ? c.contact : '') + '" placeholder="Main contact" /></label>' +
    '<label class="field"><span>Phone</span><input name="phone" value="' + esc(c ? c.phone : '') + '" placeholder="(410) 555-0000" /></label>' +
    '<label class="field"><span>Email</span><input name="email" type="email" value="' + esc(c ? c.email : '') + '" placeholder="name@company.com" /></label>' +
    '<label class="field span-2"><span>Address</span><input name="address" value="' + esc(c ? c.address : '') + '" placeholder="Street, city, state ZIP" /></label>' +
    '<label class="field span-2"><span>Notes</span><textarea name="notes" placeholder="Access, handling, billing notes…">' + esc(c ? c.notes : '') + '</textarea></label>' +
    '</div></form>';
  openModal({
    eyebrow: c ? 'Client profile' : 'New client',
    title: c ? 'Edit client' : 'Add client',
    body: body,
    footer: '<button class="btn ghost" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit" form="clientForm">' + (c ? 'Save client' : 'Add client') + '</button>',
    size: 'lg'
  });
}

function openClientModal(id) {
  var c = clientById(id);
  if (!c) return;
  var contracts = contractsForClient(c.id);
  var deliveries = deliveriesForClient(c.id).slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  var signed = contracts.filter(function (x) { return x.status === 'signed'; }).length;
  var active = deliveries.filter(function (d) { return d.status !== 'delivered'; }).length;

  var contractRows = contracts.length ? contracts.map(function (ct) {
    return '<div class="mini-row" data-action="view-contract" data-id="' + esc(ct.id) + '"><span class="mini-row-check">📄</span><div class="grow"><b>' + esc(ct.code) + ' · ' + esc(ct.title) + '</b><span>' + esc(contractValue(ct)) + ' · ' + esc(CONTRACT_STATUS[ct.status].label) + '</span></div>' + contractBadge(ct.status) + '</div>';
  }).join('') : '<div class="empty" style="padding:20px"><span>No contracts yet.</span></div>';

  var deliveryRows = deliveries.length ? deliveries.slice(0, 5).map(function (d) {
    return '<div class="mini-row" data-action="view-delivery" data-id="' + esc(d.id) + '"><span class="mini-row-check">📦</span><div class="grow"><b>' + esc(d.tracking) + '</b><span>' + esc(d.dropoff) + ' · ' + esc(fmtDayShort(d.pickupAt)) + '</span></div>' + deliveryBadge(d.status) + '</div>';
  }).join('') : '<div class="empty" style="padding:20px"><span>No deliveries yet.</span></div>';

  var body = '<div class="client-modal-head"><span class="avatar" style="width:52px;height:52px;border-radius:14px;font-size:17px">' + esc(initials(c.name)) + '</span>' +
    '<div><h3>' + esc(c.name) + '</h3><span class="chip type">' + esc(c.type) + '</span></div></div>' +
    '<dl class="detail-grid" style="margin-top:4px">' +
    '<div class="detail-item"><dt>Contact</dt><dd>' + esc(c.contact || '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Phone</dt><dd>' + esc(c.phone || '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Email</dt><dd>' + esc(c.email || '—') + '</dd></div>' +
    '<div class="detail-item"><dt>Address</dt><dd>' + esc(c.address || '—') + '</dd></div>' +
    '</dl>' +
    '<div class="client-stats four" style="border-top:0;padding:0"><div><b>' + signed + '</b><span>signed contracts</span></div><div><b>' + deliveries.length + '</b><span>deliveries</span></div><div><b>' + active + '</b><span>active now</span></div><div><b>' + esc(money(clientRevenue(c.id))) + '</b><span>30d spend</span></div></div>' +
    (c.notes ? '<div class="detail-note">' + esc(c.notes) + '</div>' : '') +
    '<div><div class="modal-section-title">Contracts</div><div class="mini-list" style="margin-top:6px">' + contractRows + '</div></div>' +
    '<div><div class="modal-section-title">Recent deliveries</div><div class="mini-list" style="margin-top:6px">' + deliveryRows + '</div></div>';

  openModal({
    eyebrow: 'Client',
    title: c.name,
    body: body,
    footer: '<button class="btn ghost" type="button" data-action="edit-client" data-id="' + esc(c.id) + '">Edit</button>' +
      '<span class="spacer"></span><button class="btn ghost" type="button" data-action="new-contract-for" data-id="' + esc(c.id) + '">New contract</button>' +
      '<button class="btn primary" type="button" data-action="new-delivery-for" data-id="' + esc(c.id) + '">New delivery</button>',
    size: 'lg'
  });
}

/* ============================================================
   RESET CONFIRM
   ============================================================ */
function openResetConfirm() {
  openModal({
    eyebrow: 'Demo data',
    title: 'Reset everything?',
    body: '<p class="dim" style="font-size:13px">This clears the local demo data and regenerates the sample contracts, deliveries, clients and quote requests. Anything you entered will be lost unless you exported a backup.</p>' +
      '<div class="detail-note" style="border-color:rgba(255,107,129,.3);color:#ffc2ca">Reset cannot be undone.</div>',
    footer: '<button class="btn ghost" type="button" data-action="close-modal">Cancel</button><button class="btn danger" type="button" data-action="confirm-reset">Reset demo data</button>'
  });
}
