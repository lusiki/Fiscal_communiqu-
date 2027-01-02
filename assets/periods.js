// The original calendar table is also the offline fallback without JavaScript.
(() => {
  'use strict';
  const root = document.getElementById('first-media');
  if (!root || typeof data === 'undefined' || !data.months) return;

  const get = selector => root.querySelector(selector);
  const hr = document.documentElement.lang === 'hr';
  const tr = (en, croatian) => hr ? croatian : en;
  const locale = tr('en-GB', 'hr-HR');
  const count = new Intl.NumberFormat(locale, {useGrouping:true});
  const rate = new Intl.NumberFormat(locale, {minimumFractionDigits:2, maximumFractionDigits:2});
  const years = [2021, 2022, 2023, 2024, 2025, 2026];
  const annual = get('#annualPeriods'), matched = get('#matchedPeriods');
  const counts = get('#periodCounts'), table = get('#matchedTable table');

  // Pool published counts, never percentages. A missing or masked month
  // cannot be filled from the annual rate or from another source.
  function period(source, year) {
    const rows = Array.from({length:11}, (_, i) =>
      data.months[year + '-' + String(i + 1).padStart(2, '0')]?.[source]);
    if (rows.every(row => !row)) return '—';
    const safe = n => Number.isSafeInteger(n) && (n === 0 || n >= 10);
    if (rows.some(r => !r || !safe(r.n) || !safe(r.base) || r.base <= 0 ||
      !safe(r.base - r.n) || !Number.isInteger(r.active) || r.active < 1)) return '*';
    const sum = key => rows.reduce((total, row) => total + row[key], 0);
    const n = sum('n'), base = sum('base'), days = sum('active');
    const calendarDays = (Date.UTC(year, 11, 1) - Date.UTC(year, 0, 1)) / 86400000;
    return {n, base, days, calendarDays, share:rate.format(100 * n / base)};
  }

  function display(cell, value) {
    if (typeof value === 'string') {
      cell.textContent = value;
      cell.setAttribute('aria-label', value === '—' ? tr('No records', 'Nema zapisa') :
        tr('Withheld', 'Skriven podatak'));
      return;
    }
    const {n, base, days, calendarDays, share} = value;
    cell.textContent = share + (days < calendarDays ? '†' : '');
    const lines = document.createElement('span');
    lines.className = 'periodFigures';
    const daysLabel = days + '/' + calendarDays + tr(' days', ' dana');
    lines.append(count.format(n) + ' /', document.createElement('br'), count.format(base),
      document.createElement('br'), daysLabel);
    cell.append(lines);
    cell.setAttribute('aria-label', share + tr('%, ', ' %, ') + count.format(n) +
      tr(' of ', ' od ') + count.format(base) + ', ' + daysLabel + tr(' with records', ' sa zapisima'));
  }

  // Use the same source labels and warnings in both views. The annual
  // archive total has no released monthly equivalent and stays annual.
  const header = table.tHead.rows[0];
  for (const year of years) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = year + tr('', '.');
    if (year === 2021) {
      const note = document.createElement('small');
      note.textContent = tr('Earlier source', 'Raniji izvor');
      th.append(note);
    }
    header.append(th);
  }
  for (const original of root.querySelectorAll('#annualTable tr[data-source]')) {
    const row = table.tBodies[0].insertRow();
    row.append(original.cells[0].cloneNode(true));
    years.forEach(year => display(row.insertCell(), period(original.dataset.source, year)));
  }

  // Keep 2021 visible on a phone when the reader has selected a historical month.
  function positionYears() {
    const pane = get('#matchedView').hidden ? get('#annualTable') : get('#matchedTable');
    const month = document.getElementById('month')?.value;
    pane.scrollLeft = month?.startsWith('2021-') ? 0 : pane.scrollWidth;
  }
  function switchPeriod(full) {
    annual.setAttribute('aria-pressed', String(full));
    matched.setAttribute('aria-pressed', String(!full));
    get('#matchedView').hidden = full;
    get('#annualView').hidden = !full;
    if (root.open) positionYears();
  }
  for (const button of [matched, annual]) {
    button.addEventListener('click', () => {
      switchPeriod(button === annual);
      if (typeof updateAddress === 'function') updateAddress();
    });
  }
  counts.checked = new URLSearchParams(location.search).get('days') === '1';
  table.classList.toggle('showFigures', counts.checked);
  counts.addEventListener('change', () => {
    if (typeof updateAddress === 'function') updateAddress();
    table.classList.toggle('showFigures', counts.checked);
    positionYears();
  });
  root.addEventListener('toggle', () => { if (root.open) positionYears(); });
  document.getElementById('month')?.addEventListener('change', () => {
    if (root.open) positionYears();
  });
  get('.periodSwitch').hidden = false;
  switchPeriod(new URLSearchParams(location.search).get('period') === 'annual');
})();
