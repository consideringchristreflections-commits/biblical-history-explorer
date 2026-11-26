(() => {
 'use strict';
 const mapYears = {"740": "c. 740 BC", "735": "c. 735 BC", "732": "c. 732 BC", "722": "c. 722/721 BC", "711": "c. 711 BC", "701": "701 BC", "627": "c. 627 BC", "605": "605 BC", "597": "597 BC", "593": "c. 593 BC", "586": "587/586 BC", "573": "c. 573 BC", "571": "c. 571 BC", "539": "539 BC", "536": "c. 536 BC", "520": "520 BC"};
 const oldAtlasAnchors = new Set(["amos-title", "atlas-data", "atlas-data-title", "campaign-title", "daniel-title", "detail-area", "exile-title", "ezekiel1-title", "ezekiel10-reading", "ezekiel10-title", "ezekiel2-title", "ezekiel3-title", "ezekiel4-title", "ezekiel5-title", "ezekiel6-title", "ezekiel7-title", "ezekiel8-title", "ezekiel9-reading", "ezekiel9-title", "ezra-title", "fall-title", "habakkuk-title", "haggai-title", "hosea-title", "isaiah-reading", "isaiah-title", "jeremiah-title", "jeremiahabook-reading", "jeremiahabook-title", "joel-title", "jonah-title", "lamentations-reading", "lamentations-title", "malachi-title", "map-panel", "map-title", "micah-title", "nahum-title", "nehemiah-title", "obadiah-title", "prophet-context-title", "return-title", "timeline-title", "zechariah-title", "zephaniah-title"]);
 const hash = location.hash.slice(1);
 if (oldAtlasAnchors.has(hash)) {
  location.replace('atlas.html' + location.search + location.hash);
  return;
 }

 const scrollPane = document.getElementById('timelineScroll');
 document.getElementById('visible-track').addEventListener('change', event => {
  document.getElementById('view-timeline').dataset.track = event.currentTarget.value;
 });
 const requestedYear = Number(new URLSearchParams(location.search).get('year'));
 if (requestedYear >= 395 && requestedYear <= 750 && Number.isInteger(requestedYear)) {
  document.getElementById('jumpYear').value = String(requestedYear);
  p2Jump(requestedYear);
 }

 // Keep the research witness intact when adding links to the integrated atlas.
 const renderEvidence = renderDrawer;
 const readingLinks = [
  ['Isaiah', 'isaiah-reading'],
  ['Jeremiah', 'jeremiahabook-reading'],
  ['Lamentations', 'lamentations-reading'],
  ['Ezekiel', 'ezekiel1-title'],
  ['Haggai', 'haggai-title'],
  ['Zechariah', 'zechariah-title'],
  ['Ezra', 'ezra-title'],
  ['Nehemiah', 'nehemiah-title']
 ];
 renderDrawer = function () {
  renderEvidence();
  const record = state.selected;
  if (!record || state.tab !== 'evidence') return;
  const links = document.createElement('nav');
  links.className = 'private-atlas-links';
  links.setAttribute('aria-label', 'Maps and connected readings');

  const addLink = (href, label) => {
   const link = document.createElement('a');
   link.href = href;
   link.textContent = label;
   links.append(link);
  };
  if (Object.hasOwn(mapYears, record.sort_bc)) {
   addLink(`atlas.html?year=${record.sort_bc}#map-panel`, `Map setting · ${mapYears[record.sort_bc]}`);
  }
  const scripture = record.scripture || '';
   for (const [book, id] of readingLinks) {
   if (!new RegExp(`\\b${book}\\s+\\d`, 'i').test(scripture)) continue;
   addLink('atlas.html#' + id, 'Read ' + book + ' in the atlas');
  }
  if (links.childElementCount) document.getElementById('drawerContent').append(links);
 };

 let drag = null;
 let suppressClick = false;
 scrollPane.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  suppressClick = false;
  drag = { id: event.pointerId, y: event.clientY, top: scrollPane.scrollTop, active: false };
 });
 scrollPane.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const distance = event.clientY - drag.y;
  if (!drag.active && Math.abs(distance) < 5) return;
  if (!drag.active) {
   drag.active = true;
   scrollPane.setPointerCapture(event.pointerId);
   scrollPane.classList.add('is-dragging');
  }
  event.preventDefault();
  scrollPane.scrollTop = drag.top - distance;
 });
 const endDrag = event => {
  if (!drag || event.pointerId !== drag.id) return;
  suppressClick = drag.active;
  drag = null;
  scrollPane.classList.remove('is-dragging');
 };
 window.addEventListener('pointerup', endDrag);
 window.addEventListener('pointercancel', endDrag);
 scrollPane.addEventListener('lostpointercapture', endDrag);
 scrollPane.addEventListener('click', event => {
  if (!suppressClick || event.detail === 0) return;
  suppressClick = false;
  event.preventDefault();
  event.stopPropagation();
 }, true);

 let pinch = null;
 function touchGeometry(touches) {
  const [first, second] = touches;
  return {
   distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
   midpoint: (first.clientY + second.clientY) / 2 - scrollPane.getBoundingClientRect().top
  };
 }
 scrollPane.addEventListener('touchstart', event => {
  if (event.touches.length !== 2) return;
  const { distance, midpoint } = touchGeometry(event.touches);
  pinch = {
   distance, zoom: state.zoom,
   yearsFromStart: (scrollPane.scrollTop + midpoint - 72) / state.zoom
  };
 }, { passive: true });
 scrollPane.addEventListener('touchmove', event => {
  if (!pinch || event.touches.length !== 2 || pinch.distance === 0) return;
  event.preventDefault();
  const { distance, midpoint } = touchGeometry(event.touches);
  changeZoom(Math.round(pinch.zoom * distance / pinch.distance * 10) / 10);
  scrollPane.scrollTop = 72 + pinch.yearsFromStart * state.zoom - midpoint;
 }, { passive: false });
 scrollPane.addEventListener('touchend', () => { pinch = null; });
 scrollPane.addEventListener('touchcancel', () => { pinch = null; });
})();
