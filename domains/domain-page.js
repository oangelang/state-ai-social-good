(function () {
  const DOMAIN_LABELS = {
    climate:      'Climate & Environment',
    health:       'Health & Medicine',
    ocean:        'Ocean & Water',
    food:         'Food & Agriculture',
    equity:       'Economic Equity',
    education:    'Education & Access',
    humanitarian: 'Humanitarian Response',
    energy:       'Energy & Materials',
  };

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const scriptEl = document.currentScript;
  const base = (scriptEl && scriptEl.dataset.base) || '..';
  const params = new URLSearchParams(location.search);
  const pathParts = location.pathname.split('/').filter(Boolean);
  const lastSegment = pathParts[pathParts.length - 1];
  const inferredSlug = DOMAIN_LABELS[lastSegment] ? lastSegment : 'climate';
  const slug = (scriptEl && scriptEl.dataset.slug) || params.get('slug') || inferredSlug;

  async function init() {
    const [domains, allItems, allOrgs, allEvents] = await Promise.all([
      fetch(`${base}/data/domains.json`).then(r => r.json()),
      fetch(`${base}/data/domain_panel_items.json`).then(r => r.json()),
      fetch(`${base}/data/organizations.json`).then(r => r.json()),
      fetch(`${base}/data/events.json`).then(r => r.json()),
    ]);

    const domain = (domains || []).find(d => d.slug === slug && d.status === 'published');
    const items = (allItems || [])
      .filter(i => i.domain_slug === slug && i.status === 'published')
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const orgs = (allOrgs || [])
      .filter(o => o.status === 'published' && Array.isArray(o.domain_tags) && o.domain_tags.includes(slug));
    const events = (allEvents || [])
      .filter(e => e.status === 'published' && Array.isArray(e.domain_tags) && e.domain_tags.includes(slug))
      .sort((a, b) => (a.event_date || '9999-12-31').localeCompare(b.event_date || '9999-12-31'));

    const label = (domain && domain.name) || DOMAIN_LABELS[slug] || slug;
    const words = label.split(' ');
    const last = words.pop();
    const titleHTML = words.length ? `${words.join(' ')} <em>${last}</em>` : `<em>${last}</em>`;

    document.title = `${label} — The State of AI for Social Good`;
    document.getElementById('breadcrumbSlug').textContent = label;
    document.getElementById('pageTitle').innerHTML = titleHTML;

    if (domain) {
      const sdgs = (domain.sdgs || []).join(', ');
      document.getElementById('statsSection').innerHTML = sdgs
        ? `<div class="stat-row"><div class="stat-box"><div class="stat-label">SDGs</div><div class="stat-val" style="font-size:22px;">${esc(sdgs)}</div></div></div>`
        : '';
    }

    const tried   = items.filter(i => i.column_type === 'tried');
    const caution = items.filter(i => i.column_type === 'caution');
    const open    = items.filter(i => i.column_type === 'open');

    document.getElementById('panelGrid').innerHTML = `
      <div>
        <div class="col-label tried">What's been tried</div>
        ${tried.map(i => `<div class="panel-item">
          ${i.org_name ? `<div class="item-org">${esc(i.org_name)}</div>` : ''}
          ${esc(i.content)}
          ${i.source_url ? `<a class="item-src" href="${esc(i.source_url)}" target="_blank">${esc(i.source_url.replace(/^https?:\/\//,''))}</a>` : ''}
        </div>`).join('') || '<div class="empty">None yet</div>'}
      </div>
      <div>
        <div class="col-label caution">Honest cautions</div>
        ${caution.map(i => `<div class="panel-item warn">
          ${i.org_name ? `<div class="item-org">${esc(i.org_name)}</div>` : ''}
          ${esc(i.content)}
          ${i.source_url ? `<a class="item-src" href="${esc(i.source_url)}" target="_blank">${esc(i.source_url.replace(/^https?:\/\//,''))}</a>` : ''}
        </div>`).join('') || '<div class="empty">None yet</div>'}
      </div>
      <div>
        <div class="col-label open">Open questions</div>
        ${open.map(i => `<div class="panel-item q">
          ${i.org_name ? `<div class="item-org">${esc(i.org_name)}</div>` : ''}
          ${esc(i.content)}
          ${i.source_url ? `<a class="item-src" href="${esc(i.source_url)}" target="_blank">${esc(i.source_url.replace(/^https?:\/\//,''))}</a>` : ''}
        </div>`).join('') || '<div class="empty">None yet</div>'}
      </div>`;

    document.getElementById('orgCount').textContent = `${orgs.length} organizations`;
    document.getElementById('orgGrid').innerHTML = orgs.length
      ? orgs.map(o => `
          <div class="org-card">
            <span class="org-tier ${o.evidence_tier || 'research'}">${esc(o.evidence_tier || 'research')}</span>
            <div class="org-name">${esc(o.name)}</div>
            <div class="org-desc">${esc(o.ai_use_case || o.description || '')}</div>
            ${o.source_url ? `<a class="org-link" href="${esc(o.source_url)}" target="_blank">${esc(o.source_url.replace(/^https?:\/\//,''))} →</a>` : ''}
          </div>`).join('')
      : '<div class="empty" style="grid-column:1/-1">No organizations in this domain yet.</div>';

    const evSection = document.getElementById('eventsSection');
    if (events.length === 0) {
      evSection.innerHTML = '';
    } else {
      document.getElementById('eventsList').innerHTML = events.map(ev => {
        let day = '🔔', month = 'Ongoing';
        if (ev.event_date) {
          const d = new Date(ev.event_date + 'T00:00:00');
          const dayEnd = ev.event_date_end ? `–${new Date(ev.event_date_end + 'T00:00:00').getDate()}` : '';
          day = d.getDate() + dayEnd;
          month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        }
        const inner = `
          <div class="event-date-col"><div class="event-day">${day}</div><div class="event-month">${month}</div></div>
          <div><div class="event-name">${esc(ev.name)}</div><div class="event-meta">${esc(ev.description || '')}</div></div>
          <div class="event-loc${ev.nyc ? ' nyc' : ''}">${ev.nyc ? 'NYC ★' : esc(ev.location || '')}</div>`;
        return ev.url
          ? `<a class="event-row" href="${esc(ev.url)}" target="_blank">${inner}</a>`
          : `<div class="event-row">${inner}</div>`;
      }).join('');
    }
  }

  init();
})();
