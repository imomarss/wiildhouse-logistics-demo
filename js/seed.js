/* Wiildhouse Logistics — demo seed data */
(function () {
  'use strict';

  var pad = function (n) { return String(n).padStart(2, '0'); };
  var dateOnly = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var yymm = function (d) { return String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1); };
  var addDays = function (base, n) { var d = new Date(base); d.setDate(d.getDate() + n); return d; };
  var addMonths = function (base, n) { var d = new Date(base); d.setMonth(d.getMonth() + n); return d; };
  var plusMin = function (d, mins) { return new Date(d.getTime() + mins * 60000); };
  var at = function (daysAgo, h, m) { var d = addDays(new Date(), daysAgo); d.setHours(h, m, 0, 0); return d; };

  window.WH_SEED = function () {
    var now = new Date();
    var year = now.getFullYear();

    var company = {
      name: 'Wiildhouse Logistics LLC',
      city: 'Glen Burnie, MD',
      tagline: 'Family Driven. Business Deliveries.',
      phone: '(410) 555-0117',
      email: 'dispatch@wiildhouse.example',
      hours: 'Mon–Sat · 7:00 AM – 8:00 PM',
      bio: 'Maryland-based, family-owned and operated courier service. We handle reliable local and regional deliveries, last-mile runs and business logistics for companies and individuals across Anne Arundel County and the Baltimore–Annapolis corridor. Every route gets a real person on the phone and a customized quote.'
    };

    var clients = [
      { id: 'cl1', name: 'Chesapeake Medical Supply', type: 'Business', contact: 'Dana Reeves', phone: '(410) 555-0142', email: 'dana@chesmed.example', address: '7480 Baltimore Annapolis Blvd, Glen Burnie, MD 21060', notes: 'Cold-chain and same-day medical runs. Dock access behind the building.' },
      { id: 'cl2', name: 'Harborview Property Group', type: 'Business', contact: 'Eli Tran', phone: '(410) 555-0188', email: 'eli@harborviewpg.example', address: '200 Hammonds Ferry Rd, Linthicum, MD 21090', notes: 'Lease packets and tenant notices around Arundel.' },
      { id: 'cl3', name: 'Green Valley Pharmacy', type: 'Business', contact: 'Priya Shah', phone: '(410) 555-0131', email: 'priya@greenvalleyrx.example', address: '7901 Ritchie Hwy, Glen Burnie, MD 21061', notes: 'Prescription deliveries. Insulated totes required.' },
      { id: 'cl4', name: 'Marley Station Retail Co.', type: 'Business', contact: 'Kim Alvarez', phone: '(410) 555-0176', email: 'kim@marleystation.example', address: '7900 Ritchie Hwy, Glen Burnie, MD 21061', notes: 'Mall store 214. Same-day customer orders.' },
      { id: 'cl5', name: 'BWI Business Center', type: 'Business', contact: 'Jordan Miles', phone: '(410) 555-0125', email: 'jordan@bwibc.example', address: '1801 S Crain Hwy, Glen Burnie, MD 21061', notes: 'Office campus mail and document runs.' },
      { id: 'cl6', name: 'Annapolis Legal Partners', type: 'Business', contact: 'Renee Foster', phone: '(410) 555-0197', email: 'renee@annapolislegal.example', address: '1 State Cir, Annapolis, MD 21401', notes: 'Court filings and time-sensitive document delivery.' },
      { id: 'cl7', name: 'Severna Park Dental', type: 'Business', contact: 'Dr. Owen Blake', phone: '(410) 555-0164', email: 'office@spdental.example', address: '484 Ritchie Hwy, Severna Park, MD 21146', notes: 'Lab specimen runs to Millersville and Annapolis.' },
      { id: 'cl8', name: 'Waypoint Brewing', type: 'Business', contact: 'Sam Ortiz', phone: '(410) 555-0158', email: 'sam@waypointbrewing.example', address: '1500 Jabez St, Baltimore, MD 21226', notes: 'Regional keg drops to bars and retail partners.' }
    ];

    var drivers = [
      { id: 'dr1', name: 'Marcus Wiildhouse', initials: 'MW', role: 'Owner · Route lead', vehicle: 'Ford Transit 250', phone: '(410) 555-0117', status: 'on_route' },
      { id: 'dr2', name: 'Tasha Wiildhouse', initials: 'TW', role: 'Co-owner · Dispatch', vehicle: 'Ram ProMaster City', phone: '(410) 555-0118', status: 'on_route' },
      { id: 'dr3', name: 'Andre Cole', initials: 'AC', role: 'Courier', vehicle: 'Chevy Express', phone: '(410) 555-0129', status: 'available' },
      { id: 'dr4', name: 'Nina Park', initials: 'NP', role: 'Courier · Part-time', vehicle: 'Honda CR-V', phone: '(410) 555-0134', status: 'off_duty' }
    ];

    var contracts = [
      {
        id: 'ct1', code: 'WHC-' + year + '-014', clientId: 'cl1', title: 'Medical courier retainer',
        billing: 'monthly', value: 1850, startDate: dateOnly(addMonths(now, -2)), endDate: dateOnly(addMonths(now, 10)),
        status: 'signed', signedBy: 'Dana Reeves', signedDate: dateOnly(addDays(now, -95)),
        createdAt: addDays(now, -96).toISOString(),
        notes: 'Six days a week, same-day medical pickups and hospital drops. Two-hour response window.'
      },
      {
        id: 'ct2', code: 'WHC-' + year + '-019', clientId: 'cl2', title: 'Resident document runs',
        billing: 'per_delivery', value: 28, startDate: dateOnly(addDays(now, 5)), endDate: dateOnly(addMonths(now, 6)),
        status: 'sent', signedBy: null, signedDate: null,
        createdAt: addDays(now, -4).toISOString(),
        notes: 'Lease packets and tenant notices. Billed per completed run, weekly invoice.'
      },
      {
        id: 'ct3', code: 'WHC-' + year + '-021', clientId: 'cl3', title: 'Pharmacy last-mile',
        billing: 'monthly', value: 1200, startDate: dateOnly(addMonths(now, -1)), endDate: dateOnly(addMonths(now, 11)),
        status: 'signed', signedBy: 'Priya Shah', signedDate: dateOnly(addDays(now, -12)),
        createdAt: addDays(now, -14).toISOString(),
        notes: 'Prescription deliveries within a 10-mile radius. Insulated totes and signature capture.'
      },
      {
        id: 'ct4', code: 'WHC-' + year + '-016', clientId: 'cl4', title: 'Mall-to-door same-day',
        billing: 'per_delivery', value: 22, startDate: dateOnly(addMonths(now, -3)), endDate: dateOnly(addMonths(now, 6)),
        status: 'signed', signedBy: 'Kim Alvarez', signedDate: dateOnly(addDays(now, -88)),
        createdAt: addDays(now, -90).toISOString(),
        notes: 'Same-day customer orders from store 214. Text notification on pickup and drop.'
      },
      {
        id: 'ct5', code: 'WHC-' + year + '-011', clientId: 'cl5', title: 'Office campus courier',
        billing: 'monthly', value: 950, startDate: dateOnly(addMonths(now, -5)), endDate: dateOnly(addDays(now, 18)),
        status: 'signed', signedBy: 'Jordan Miles', signedDate: dateOnly(addDays(now, -150)),
        createdAt: addDays(now, -152).toISOString(),
        notes: 'Weekday mail and document runs between the campus and Annapolis. Renewal conversation scheduled.'
      },
      {
        id: 'ct6', code: 'WHC-' + year + '-023', clientId: 'cl6', title: 'Court filing courier',
        billing: 'per_delivery', value: 45, startDate: dateOnly(addMonths(now, 1)), endDate: dateOnly(addMonths(now, 13)),
        status: 'sent', signedBy: null, signedDate: null,
        createdAt: addDays(now, -2).toISOString(),
        notes: 'Time-critical court filings with proof of delivery. Per-run pricing.'
      },
      {
        id: 'ct7', code: 'WHC-' + year + '-009', clientId: 'cl7', title: 'Lab specimen runs',
        billing: 'monthly', value: 640, startDate: dateOnly(addMonths(now, -16)), endDate: dateOnly(addDays(now, -45)),
        status: 'expired', signedBy: 'Dr. Owen Blake', signedDate: dateOnly(addMonths(now, -16)),
        createdAt: addDays(now, -480).toISOString(),
        notes: 'Lab specimen transport to Millersville and Annapolis. Term ended — renewal pending.'
      },
      {
        id: 'ct8', code: 'WHC-' + year + '-024', clientId: 'cl8', title: 'Regional draft drops',
        billing: 'per_delivery', value: 65, startDate: dateOnly(addMonths(now, 1)), endDate: dateOnly(addMonths(now, 13)),
        status: 'draft', signedBy: null, signedDate: null,
        createdAt: addDays(now, -1).toISOString(),
        notes: 'Regional keg and product drops to bars and retail partners. Draft pricing to review.'
      }
    ];

    var routes = {
      cl1: { pickup: 'Chesapeake Medical Supply — Glen Burnie', drops: ['BWMC Hospital — Glen Burnie', 'Patient residence — Pasadena', 'Medical plaza — Hanover'], pkg: 'Medical supplies · 2 totes', service: 'same_day', fee: 38 },
      cl2: { pickup: 'Harborview Leasing Office — Linthicum', drops: ['Tenant — Arundel Gardens', 'Title office — Glen Burnie', 'Harborview property — Severn'], pkg: 'Lease documents · envelope', service: 'scheduled', fee: 28 },
      cl3: { pickup: 'Green Valley Pharmacy — Glen Burnie', drops: ['Patient — 412 Oak Manor Dr, Pasadena', 'Patient — Glen Burnie', 'Assisted living — Severna Park'], pkg: 'Prescription order · insulated tote', service: 'same_day', fee: 24 },
      cl4: { pickup: 'Marley Station Mall — Store 214', drops: ['Customer — Southbridge Ct, Glen Burnie', 'Customer — Brooklyn Park', 'Customer — Pasadena'], pkg: 'Retail order · 1 box', service: 'same_day', fee: 22 },
      cl5: { pickup: 'BWI Business Center — Suite 400', drops: ['Chesapeake Legal — Annapolis', 'Tenant — Hanover', 'Vendor — Linthicum'], pkg: 'Office documents · envelope', service: 'scheduled', fee: 32 },
      cl6: { pickup: 'Annapolis Legal Partners — State Circle', drops: ['Anne Arundel Circuit Court — Annapolis', 'Client — Glen Burnie', 'Land records — Annapolis'], pkg: 'Court filings · envelope', service: 'rush', fee: 45 },
      cl7: { pickup: 'Severna Park Dental — Ritchie Hwy', drops: ['Quest Lab — Millersville', 'Lab — Annapolis', 'Patient — Arnold'], pkg: 'Lab specimens · biohazard tote', service: 'rush', fee: 30 },
      cl8: { pickup: 'Waypoint Brewing — Baltimore', drops: ['The Point Pub — Pasadena', 'Harbor Grill — Annapolis', 'Retail partner — Glen Burnie'], pkg: 'Kegs · 2 × 1/6 bbl', service: 'regional', fee: 65 }
    };

    var signedMap = {};
    contracts.forEach(function (c) { if (c.status === 'signed') signedMap[c.clientId] = c.id; });

    var deliveries = [];
    var seq = 3800;
    function trackingFor(d) { seq += 1; return 'WH-' + yymm(d) + '-' + seq; }

    function timeline(created, status, deliveredAt, exceptionAt) {
      var ev = [{ status: 'scheduled', at: created.toISOString(), label: 'Shipment created · pickup scheduled' }];
      if (status !== 'scheduled') ev.push({ status: 'picked_up', at: plusMin(created, 30).toISOString(), label: 'Picked up by driver' });
      if (status === 'in_transit' || status === 'delivered' || status === 'exception') ev.push({ status: 'in_transit', at: plusMin(created, 45).toISOString(), label: 'In transit to destination' });
      if (status === 'delivered' && deliveredAt) ev.push({ status: 'delivered', at: deliveredAt.toISOString(), label: 'Delivered · signature captured' });
      if (status === 'exception' && exceptionAt) ev.push({ status: 'exception', at: exceptionAt.toISOString(), label: 'Recipient closed · delivery exception' });
      return ev;
    }

    function addDelivery(o) {
      deliveries.push({
        id: o.id, tracking: o.tracking, clientId: o.clientId, contractId: o.contractId || null,
        package: o.pkg, pickup: o.pickup, dropoff: o.dropoff, service: o.service,
        driverId: o.driverId, status: o.status, fee: o.fee,
        createdAt: o.created.toISOString(), pickupAt: o.pickupAt.toISOString(),
        eta: o.eta.toISOString(), deliveredAt: o.deliveredAt ? o.deliveredAt.toISOString() : null,
        notes: o.notes || '', events: o.events
      });
    }

    /* ---------- 30 days of delivered history ---------- */
    for (var back = 30; back >= 1; back--) {
      var day = addDays(now, -back);
      var dow = day.getDay();
      if (dow === 0) continue;
      var count = dow === 6 ? 1 : (back % 4 === 0 ? 3 : 2);
      for (var i = 0; i < count; i++) {
        var client = clients[(back * 3 + i * 5) % clients.length];
        var route = routes[client.id];
        var driver = drivers[(back + i) % 3];
        var pickup = new Date(day); pickup.setHours(8 + i * 2 + (back % 3), 10 + (back * 7) % 40, 0, 0);
        var travel = route.service === 'rush' ? 35 : route.service === 'regional' ? 95 : route.service === 'scheduled' ? 75 : 55;
        var eta = plusMin(pickup, travel + 15);
        var late = (back + i) % 13 === 0;
        var deliveredAt = plusMin(eta, late ? 24 + (back % 20) : -6 + i * 3);
        var created = plusMin(pickup, -30);
        var tracking = trackingFor(day);
        addDelivery({
          id: 'dh-' + back + '-' + i, tracking: tracking, clientId: client.id, contractId: signedMap[client.id],
          pkg: route.pkg, pickup: route.pickup, dropoff: route.drops[(back + i) % route.drops.length],
          service: route.service, driverId: driver.id, status: 'delivered', fee: route.fee,
          created: created, pickupAt: pickup, eta: eta, deliveredAt: deliveredAt,
          events: timeline(created, 'delivered', deliveredAt)
        });
      }
    }

    /* ---------- live board ---------- */
    function live(o) {
      var ev = [];
      function push(status, atDate, label) { ev.push({ status: status, at: atDate.toISOString(), label: label }); }
      push('scheduled', o.created, 'Shipment created · pickup scheduled');
      if (o.status !== 'scheduled') push('picked_up', o.pickupAt, 'Picked up by driver');
      if (o.status === 'in_transit' || o.status === 'delivered' || o.status === 'exception') push('in_transit', plusMin(o.pickupAt, 12), 'In transit to destination');
      if (o.status === 'delivered') push('delivered', o.deliveredAt, 'Delivered · signature captured');
      if (o.status === 'exception') push('exception', o.exceptionAt, 'Recipient closed · delivery exception');
      addDelivery({
        id: o.id, tracking: o.tracking, clientId: o.clientId, contractId: o.contractId,
        pkg: o.pkg, pickup: o.pickup, dropoff: o.dropoff, service: o.service,
        driverId: o.driverId, status: o.status, fee: o.fee,
        created: o.created, pickupAt: o.pickupAt, eta: o.eta,
        deliveredAt: o.deliveredAt || null,
        events: ev, notes: o.notes || ''
      });
    }

    var t = function (n) { return 'WH-' + yymm(now) + '-' + n; };

    live({ id: 'dl1', tracking: t(4102), clientId: 'cl1', contractId: 'ct1', pkg: 'Medical supplies · 2 totes', pickup: routes.cl1.pickup, dropoff: routes.cl1.drops[0], service: 'same_day', driverId: 'dr1', status: 'in_transit', fee: 38, created: at(0, 8, 40), pickupAt: at(0, 9, 10), eta: at(0, 14, 40) });
    live({ id: 'dl2', tracking: t(4098), clientId: 'cl3', contractId: 'ct3', pkg: routes.cl3.pkg, pickup: routes.cl3.pickup, dropoff: routes.cl3.drops[0], service: 'same_day', driverId: 'dr2', status: 'picked_up', fee: 24, created: at(0, 10, 45), pickupAt: at(0, 11, 15), eta: at(0, 15, 15) });
    live({ id: 'dl3', tracking: t(4095), clientId: 'cl4', contractId: 'ct4', pkg: routes.cl4.pkg, pickup: routes.cl4.pickup, dropoff: routes.cl4.drops[0], service: 'same_day', driverId: 'dr3', status: 'scheduled', fee: 22, created: at(0, 11, 30), pickupAt: at(0, 12, 20), eta: at(0, 16, 0) });
    live({ id: 'dl4', tracking: t(4090), clientId: 'cl5', contractId: 'ct5', pkg: routes.cl5.pkg, pickup: routes.cl5.pickup, dropoff: routes.cl5.drops[0], service: 'scheduled', driverId: 'dr1', status: 'delivered', fee: 32, created: at(0, 9, 5), pickupAt: at(0, 9, 35), eta: at(0, 11, 0), deliveredAt: at(0, 11, 5), notes: 'Signed for by R. Foster at the front desk.' });
    live({ id: 'dl5', tracking: t(4087), clientId: 'cl2', contractId: null, pkg: routes.cl2.pkg, pickup: routes.cl2.pickup, dropoff: routes.cl2.drops[0], service: 'same_day', driverId: 'dr2', status: 'delivered', fee: 28, created: at(0, 8, 50), pickupAt: at(0, 9, 25), eta: at(0, 10, 15), deliveredAt: at(0, 10, 22) });
    live({ id: 'dl6', tracking: t(4105), clientId: 'cl6', contractId: null, pkg: routes.cl6.pkg, pickup: routes.cl6.pickup, dropoff: routes.cl6.drops[0], service: 'rush', driverId: 'dr3', status: 'scheduled', fee: 45, created: at(0, 11, 50), pickupAt: at(0, 12, 40), eta: at(0, 13, 30), notes: 'Filing deadline 3:00 PM — call dispatch on arrival.' });
    live({ id: 'dl7', tracking: t(4107), clientId: 'cl8', contractId: null, pkg: routes.cl8.pkg, pickup: routes.cl8.pickup, dropoff: routes.cl8.drops[0], service: 'regional', driverId: 'dr1', status: 'scheduled', fee: 65, created: at(0, 12, 5), pickupAt: at(0, 14, 0), eta: at(0, 16, 30) });
    live({ id: 'dl8', tracking: t(4082), clientId: 'cl7', contractId: null, pkg: routes.cl7.pkg, pickup: routes.cl7.pickup, dropoff: routes.cl7.drops[0], service: 'same_day', driverId: 'dr2', status: 'exception', fee: 30, created: at(0, 7, 45), pickupAt: at(0, 8, 15), eta: at(0, 9, 30), exceptionAt: at(0, 9, 35), notes: 'Lab closed early — specimen run needs to be rescheduled.' });

    live({ id: 'dl9', tracking: t(4110), clientId: 'cl1', contractId: 'ct1', pkg: routes.cl1.pkg, pickup: routes.cl1.pickup, dropoff: routes.cl1.drops[2], service: 'same_day', driverId: 'dr1', status: 'scheduled', fee: 38, created: at(0, 14, 30), pickupAt: at(1, 9, 0), eta: at(1, 10, 15) });
    live({ id: 'dl10', tracking: t(4112), clientId: 'cl4', contractId: 'ct4', pkg: routes.cl4.pkg, pickup: routes.cl4.pickup, dropoff: routes.cl4.drops[2], service: 'same_day', driverId: 'dr3', status: 'scheduled', fee: 22, created: at(0, 15, 10), pickupAt: at(1, 11, 30), eta: at(1, 12, 45) });

    var quotes = [
      { id: 'q1', name: 'Renee Alvarez', contact: '(410) 555-0193', pickup: 'Pasadena, MD', dropoff: 'Baltimore, MD', service: 'Scheduled', details: 'Weekly lab runs starting in January. Need a quote for 2 pickups per week.', createdAt: addDays(now, -1).toISOString(), status: 'new' },
      { id: 'q2', name: 'Curtis Lane', contact: 'curtis@laneandco.example', pickup: 'Glen Burnie, MD', dropoff: 'Annapolis, MD', service: 'Rush', details: 'Daily bank deposit runs for a small retail shop. What would a monthly retainer look like?', createdAt: addDays(now, -4).toISOString(), status: 'contacted' }
    ];

    return {
      version: 1,
      createdAt: now.toISOString(),
      company: company,
      clients: clients,
      drivers: drivers,
      contracts: contracts,
      deliveries: deliveries,
      quotes: quotes
    };
  };
})();
