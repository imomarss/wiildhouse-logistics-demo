/* Wiildhouse Logistics — router, actions and form handling */
'use strict';

var route = 'dashboard';
var VIEW_RENDERERS = {
  dashboard: viewDashboard,
  deliveries: viewDeliveries,
  contracts: viewContracts,
  clients: viewClients,
  tracking: viewTracking,
  settings: viewSettings
};

function getRoute() {
  var hash = (window.location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return VIEW_RENDERERS[hash] ? hash : 'dashboard';
}

function updateChrome() {
  var meta = PAGE_META[route] || PAGE_META.dashboard;
  document.getElementById('pageTitle').textContent = meta.title;
  document.getElementById('topEyebrow').textContent = data.company.name + ' · ' + data.company.city + ' · ' + meta.eyebrow;
  document.title = meta.title + ' — Wiildhouse Logistics';

  document.querySelectorAll('.nav-link').forEach(function (a) {
    var active = a.getAttribute('data-nav') === route;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  var onRoute = data.drivers.filter(function (d) { return d.status === 'on_route'; }).length;
  document.getElementById('fleetLine').textContent = onRoute + ' driver' + (onRoute === 1 ? '' : 's') + ' on route';
  document.getElementById('dispatchLine').textContent = data.company.city + ' · ' + data.company.hours;
  var phone = document.getElementById('dispatchPhone');
  phone.textContent = data.company.phone;
  phone.href = 'tel:' + String(data.company.phone).replace(/[^\d+]/g, '');
  document.getElementById('liveChipText').textContent = onRoute + ' on route';
}

function render() {
  route = getRoute();
  updateChrome();
  var view = document.getElementById('view');
  view.innerHTML = VIEW_RENDERERS[route]();
  document.getElementById('sidebar').classList.remove('open');
}

function goTo(hash) {
  if (window.location.hash === hash) render();
  else window.location.hash = hash;
}

/* ============================================================
   SAVE HANDLERS
   ============================================================ */
function nextContractCode() {
  var year = new Date().getFullYear();
  var max = 0;
  data.contracts.forEach(function (c) {
    var m = /WHC-\d{4}-(\d+)/.exec(c.code || '');
    if (m) max = Math.max(max, Number(m[1]));
  });
  var code;
  do {
    max += 1;
    code = 'WHC-' + year + '-' + String(max).padStart(3, '0');
  } while (data.contracts.some(function (c) { return c.code === code; }));
  return code;
}

function saveDelivery(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var clientId = fd.get('clientId');
  var pickup = String(fd.get('pickup') || '').trim();
  var dropoff = String(fd.get('dropoff') || '').trim();
  if (!clientId || !pickup || !dropoff) { toast('Client, pickup and drop-off are required.', 'warn'); return; }

  var pickupAt = fd.get('pickupAt') ? new Date(fd.get('pickupAt')) : new Date();
  if (isNaN(pickupAt.getTime())) pickupAt = new Date();
  var service = fd.get('service') || 'same_day';
  var buffers = { rush: 35, same_day: 60, scheduled: 90, regional: 150 };
  var eta = new Date(pickupAt.getTime() + (buffers[service] || 60) * 60000);
  var now = new Date();
  var tracking = nextTracking(pickupAt);
  var delivery = {
    id: uid('d'),
    tracking: tracking,
    clientId: clientId,
    contractId: fd.get('contractId') || null,
    package: String(fd.get('package') || 'Package').trim() || 'Package',
    pickup: pickup,
    dropoff: dropoff,
    service: service,
    driverId: fd.get('driverId') || null,
    status: 'scheduled',
    fee: Number(fd.get('fee')) || 0,
    createdAt: now.toISOString(),
    pickupAt: pickupAt.toISOString(),
    eta: eta.toISOString(),
    deliveredAt: null,
    notes: String(fd.get('notes') || '').trim(),
    events: [{ status: 'scheduled', at: now.toISOString(), label: 'Shipment created · pickup scheduled for ' + fmtDateTime(pickupAt) }]
  };
  data.deliveries.push(delivery);
  var driver = driverById(delivery.driverId);
  if (driver && driver.status === 'off_duty') driver.status = 'available';
  saveData();
  closeModal();
  render();
  toast('Delivery ' + tracking + ' created.');
}

function saveContract(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var id = form.getAttribute('data-id');
  var startDate = fd.get('startDate');
  var endDate = fd.get('endDate');
  if (startDate && endDate && fromDateOnly(endDate) < fromDateOnly(startDate)) {
    toast('End date must be on or after the start date.', 'warn');
    return;
  }
  var existing = id ? contractById(id) : null;
  if (existing) {
    existing.clientId = fd.get('clientId');
    existing.title = String(fd.get('title') || '').trim();
    existing.billing = fd.get('billing');
    existing.value = Number(fd.get('value')) || 0;
    existing.startDate = startDate;
    existing.endDate = endDate;
    existing.notes = String(fd.get('notes') || '').trim();
    saveData();
    render();
    openContractModal(existing.id);
    toast('Contract updated.');
    return;
  }
  var contract = {
    id: uid('ct'),
    code: nextContractCode(),
    clientId: fd.get('clientId'),
    title: String(fd.get('title') || '').trim(),
    billing: fd.get('billing'),
    value: Number(fd.get('value')) || 0,
    startDate: startDate,
    endDate: endDate,
    status: fd.get('status') || 'draft',
    signedBy: null,
    signedDate: null,
    createdAt: new Date().toISOString(),
    notes: String(fd.get('notes') || '').trim()
  };
  data.contracts.push(contract);
  saveData();
  render();
  openContractModal(contract.id);
  toast('Contract ' + contract.code + ' created.');
}

function saveSignature(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var name = String(fd.get('signedBy') || '').trim();
  if (!name || !fd.get('agree')) { toast('Type a name and accept the terms to sign.', 'warn'); return; }
  var c = contractById(form.getAttribute('data-id'));
  if (!c) return;
  c.status = 'signed';
  c.signedBy = name;
  c.signedDate = dateOnly(new Date());
  saveData();
  render();
  openContractModal(c.id);
  toast('Contract signed · ' + c.code);
}

function saveClient(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var id = form.getAttribute('data-id');
  var existing = id ? clientById(id) : null;
  var payload = {
    name: String(fd.get('name') || '').trim(),
    type: fd.get('type') || 'Business',
    contact: String(fd.get('contact') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    address: String(fd.get('address') || '').trim(),
    notes: String(fd.get('notes') || '').trim()
  };
  if (existing) {
    Object.keys(payload).forEach(function (k) { existing[k] = payload[k]; });
    saveData();
    render();
    openClientModal(existing.id);
    toast('Client updated.');
  } else {
    payload.id = uid('cl');
    data.clients.push(payload);
    saveData();
    render();
    openClientModal(payload.id);
    toast('Client added.');
  }
}

function saveCompany(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  ['name', 'city', 'phone', 'email', 'hours', 'tagline', 'bio'].forEach(function (k) {
    data.company[k] = String(fd.get(k) || '').trim();
  });
  saveData();
  render();
  toast('Company profile saved.');
}

function saveQuote(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var details = String(fd.get('details') || '').trim();
  var when = String(fd.get('when') || '').trim();
  if (when) details += (details ? ' · ' : '') + 'Timing: ' + when;
  var quote = {
    id: uid('q'),
    name: String(fd.get('name') || '').trim(),
    contact: String(fd.get('contact') || '').trim(),
    pickup: String(fd.get('pickup') || '').trim(),
    dropoff: String(fd.get('dropoff') || '').trim(),
    service: fd.get('service') || 'Same-Day',
    details: details || 'Quote request submitted from the tracking page.',
    createdAt: new Date().toISOString(),
    status: 'new'
  };
  data.quotes.push(quote);
  saveData();
  render();
  toast('Quote request sent — dispatch will follow up.');
}

function doTrack(form) {
  if (!form.reportValidity()) return;
  var fd = new FormData(form);
  var raw = String(fd.get('tracking') || '').trim();
  ui.trackingQuery = raw;
  if (!raw) {
    ui.trackingId = null;
    ui.trackingError = 'Enter a tracking number to look up a shipment.';
    render();
    return;
  }
  var norm = raw.toUpperCase().replace(/\s+/g, '');
  var found = data.deliveries.find(function (d) {
    var t = d.tracking.toUpperCase();
    return t === norm || t.replace(/-/g, '') === norm.replace(/-/g, '');
  });
  if (found) {
    ui.trackingId = found.id;
    ui.trackingError = '';
    render();
    scrollToResult();
  } else {
    ui.trackingId = null;
    ui.trackingError = 'No shipment found for “' + raw + '”. Try a live number below or call dispatch.';
    render();
  }
}

function scrollToResult() {
  setTimeout(function () {
    var el = document.querySelector('.track-result');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 60);
}

/* ============================================================
   STATUS ACTIONS
   ============================================================ */
function advanceDelivery(id) {
  var d = deliveryById(id);
  if (!d) return;
  var next = NEXT_STATUS[d.status];
  if (!next) return;
  var now = new Date();
  var fromException = d.status === 'exception';
  if (next === 'delivered') d.deliveredAt = now.toISOString();
  d.status = next;
  var labels = {
    picked_up: 'Picked up by driver',
    in_transit: fromException ? 'Back in transit · exception resolved' : 'In transit to destination',
    delivered: 'Delivered · signature captured'
  };
  d.events = d.events || [];
  d.events.push({ status: next, at: now.toISOString(), label: labels[next] || 'Status updated' });

  var dr = driverById(d.driverId);
  if (dr) {
    if (next === 'picked_up' || next === 'in_transit') dr.status = 'on_route';
    if (next === 'delivered' && !driverCurrentDelivery(dr.id)) dr.status = 'available';
  }
  saveData();
  render();
  openDeliveryModal(d.id);
  toast('Delivery ' + d.tracking + ' → ' + (DELIVERY_STATUS[next] || {}).label);
}

function markException(id) {
  var d = deliveryById(id);
  if (!d) return;
  d.status = 'exception';
  d.events = d.events || [];
  d.events.push({ status: 'exception', at: new Date().toISOString(), label: 'Delivery exception reported · dispatch notified' });
  var dr = driverById(d.driverId);
  if (dr && !driverCurrentDelivery(dr.id)) dr.status = 'available';
  saveData();
  render();
  openDeliveryModal(d.id);
  toast('Exception logged for ' + d.tracking + '.', 'warn');
}

function sendContract(id) {
  var c = contractById(id);
  if (!c) return;
  c.status = 'sent';
  saveData();
  render();
  openContractModal(c.id);
  toast('Contract sent for signature · ' + c.code);
}

function renewContract(id) {
  var c = contractById(id);
  if (!c) return;
  var base = fromDateOnly(c.endDate) || new Date();
  var today = new Date(); today.setHours(0, 0, 0, 0);
  if (base < today) base = today;
  base.setFullYear(base.getFullYear() + 1);
  c.endDate = dateOnly(base);
  if (c.status === 'expired') {
    c.status = 'signed';
    c.signedDate = dateOnly(new Date());
    var cl = clientById(c.clientId);
    c.signedBy = c.signedBy || (cl ? cl.contact : 'Renewal');
  }
  saveData();
  render();
  openContractModal(c.id);
  toast('Contract renewed through ' + fmtDay(c.endDate) + '.');
}

function copyTracking(tracking) {
  function ok() { toast('Tracking number copied.'); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(tracking).then(ok).catch(function () { fallbackCopy(tracking); });
  } else {
    fallbackCopy(tracking);
  }
}
function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('Tracking number copied.'); }
  catch (err) { toast('Could not copy tracking number.', 'warn'); }
  document.body.removeChild(ta);
}

/* ============================================================
   DATA TOOLS
   ============================================================ */
function exportData() {
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'wiildhouse-demo-' + dateOnly(new Date()) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  toast('Backup exported.');
}

function importFile(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var parsed = JSON.parse(String(reader.result));
      if (!parsed || parsed.version !== 1 || !parsed.company || !Array.isArray(parsed.contracts) || !Array.isArray(parsed.deliveries) || !Array.isArray(parsed.clients) || !Array.isArray(parsed.drivers)) {
        throw new Error('Invalid backup shape');
      }
      if (!Array.isArray(parsed.quotes)) parsed.quotes = [];
      data = parsed;
      ui.trackingId = null;
      ui.trackingError = '';
      saveData();
      render();
      toast('Backup imported.');
    } catch (err) {
      toast('That file is not a valid Wiildhouse backup.', 'warn');
    }
  };
  reader.onerror = function () { toast('Could not read that file.', 'warn'); };
  reader.readAsText(file);
}

/* ============================================================
   EVENT WIRING
   ============================================================ */
var FORM_HANDLERS = {
  delivery: saveDelivery,
  contract: saveContract,
  signature: saveSignature,
  client: saveClient,
  company: saveCompany,
  quote: saveQuote,
  track: doTrack
};

function handleAction(action, el) {
  var id = el.getAttribute('data-id');
  switch (action) {
    case 'toggle-sidebar':
      document.getElementById('sidebar').classList.toggle('open');
      break;
    case 'close-sidebar':
      document.getElementById('sidebar').classList.remove('open');
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'new-delivery':
      openDeliveryForm();
      break;
    case 'new-contract':
      openContractForm();
      break;
    case 'new-client':
      openClientForm();
      break;
    case 'new-delivery-for':
      openDeliveryForm(id);
      break;
    case 'new-contract-for':
      openContractForm();
      var clientSelect = document.querySelector('#contractForm [name="clientId"]');
      if (clientSelect && id) clientSelect.value = id;
      break;
    case 'view-delivery':
      openDeliveryModal(id);
      break;
    case 'view-contract':
      openContractModal(id);
      break;
    case 'view-client':
      openClientModal(id);
      break;
    case 'edit-contract':
      openContractForm(id);
      break;
    case 'edit-client':
      openClientForm(id);
      break;
    case 'send-contract':
      sendContract(id);
      break;
    case 'open-signature':
      openSignatureModal(id);
      break;
    case 'renew-contract':
      renewContract(id);
      break;
    case 'advance-delivery':
      advanceDelivery(id);
      break;
    case 'exception-delivery':
      markException(id);
      break;
    case 'copy-tracking':
      copyTracking(el.getAttribute('data-tracking'));
      break;
    case 'filter-deliveries':
      ui.deliveryStatus = el.getAttribute('data-status');
      render();
      break;
    case 'filter-contracts':
      ui.contractStatus = el.getAttribute('data-status');
      render();
      break;
    case 'track-sample':
      var t = el.getAttribute('data-tracking');
      var found = data.deliveries.find(function (d) { return d.tracking === t; });
      if (found) {
        ui.trackingId = found.id;
        ui.trackingQuery = t;
        ui.trackingError = '';
        render();
        scrollToResult();
      }
      break;
    case 'contact-quote':
      var q = (data.quotes || []).find(function (x) { return x.id === id; });
      if (q) {
        q.status = 'contacted';
        saveData();
        render();
        toast('Quote marked as contacted.');
      }
      break;
    case 'export-data':
      exportData();
      break;
    case 'import-data':
      var input = document.getElementById('importFile');
      if (input) input.click();
      break;
    case 'reset-data':
      openResetConfirm();
      break;
    case 'confirm-reset':
      resetDemoData();
      closeModal();
      render();
      toast('Demo data reset.');
      break;
    default:
      break;
  }
}

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-action]');
  if (!el) return;
  handleAction(el.getAttribute('data-action'), el);
});

document.addEventListener('submit', function (e) {
  var form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  var handler = FORM_HANDLERS[form.getAttribute('data-form')];
  if (!handler) return;
  try { handler(form); }
  catch (err) { console.error(err); toast('Something went wrong in the demo.', 'warn'); }
});

document.addEventListener('input', function (e) {
  var kind = e.target.getAttribute && e.target.getAttribute('data-search');
  if (!kind) return;
  if (kind === 'deliveries') {
    ui.deliveryQuery = e.target.value;
    refreshDeliveryTable();
  } else if (kind === 'contracts') {
    ui.contractQuery = e.target.value;
    refreshContractTable();
  }
});

document.addEventListener('change', function (e) {
  if (e.target.matches && e.target.matches('[data-client-select]')) {
    syncContractOptions(e.target.closest('form'), true);
  }
  if (e.target.matches && e.target.matches('[data-contract-select]')) {
    var form = e.target.closest('form');
    var contract = contractById(e.target.value);
    var fee = form ? form.querySelector('[name="fee"]') : null;
    if (contract && contract.billing === 'per_delivery' && fee) fee.value = contract.value;
  }
  if (e.target.id === 'importFile') {
    importFile(e.target.files && e.target.files[0]);
    e.target.value = '';
  }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (document.getElementById('modalRoot').children.length) closeModal();
    else document.getElementById('sidebar').classList.remove('open');
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.client-card')) {
    e.preventDefault();
    e.target.click();
  }
});

window.addEventListener('hashchange', render);

document.getElementById('modalRoot').addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-backdrop')) closeModal();
});

/* ---------------- boot ---------------- */
(function boot() {
  if (!window.location.hash) {
    try { history.replaceState(null, '', '#/dashboard'); }
    catch (err) { window.location.hash = '#/dashboard'; }
  }
  render();
})();
