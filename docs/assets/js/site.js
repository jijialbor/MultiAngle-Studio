/* MultiAngle Studio website — renders every page from data/content.json.
 * Edit content through the Admin panel (admin/), not in this file. */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const filled = (s) => String(s ?? '').trim() !== '';
  const lines = (s) => String(s ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const paras = (s, cls) => {
    const t = String(s ?? '').trim();
    if (!t) return '';
    const a = cls ? ` class="${esc(cls)}"` : '';
    return t.split(/\r?\n\s*\r?\n/).map((b) => `<p${a}>${esc(b.trim()).replace(/\r?\n/g, '<br>')}</p>`).join('');
  };
  const tel = (n) => String(n ?? '').replace(/[^\d+]/g, '');
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u ?? '').trim()) ? String(u).trim() : '');
  // Uploaded/local images: only allow relative paths inside assets/.
  const asset = (p) => (/^assets\/[\w\-./]+$/.test(String(p ?? '')) && !String(p).includes('..') ? String(p) : '');
  const ytId = (link) => {
    const m = String(link ?? '').match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  };
  const fmtDate = (d) => {
    if (!filled(d)) return '';
    const dt = new Date(String(d) + 'T00:00:00');
    return isNaN(dt) ? String(d) : dt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const ICONS = {
    lyrics: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    bible: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22.5z"/><path d="M4 4.5v18"/><path d="M12 6v8M9 9h6"/>',
    slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    video: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
    theme: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21a3 3 0 0 1 0-6h1.5a2.5 2.5 0 0 0 0-5"/>',
    audience: '<rect x="2" y="3" width="20" height="13" rx="2"/><path d="M8 21h8M12 16v5"/><path d="M7 9h10M9 12h6"/>',
    stage: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M5 20l3-5M19 20l-3-5"/><path d="M7 8h6M7 11h10"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    service: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.5"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="4.5" cy="18" r="1.5"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    church: '<path d="M12 2v4M10 4h4M6 22V11l6-5 6 5v11"/><path d="M3 22h18M10 22v-5a2 2 0 0 1 4 0v5"/>',
    easy: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    windows: '<path d="M3 5.5 10.5 4.5v7H3zM12.5 4.2 21 3v8.5h-8.5zM3 12.5h7.5v7L3 18.5zM12.5 12.5H21V21l-8.5-1.2z"/>',
    tv: '<rect x="2.5" y="4.5" width="19" height="13" rx="2"/><path d="M8 21h8M12 17.5V21"/>',
    apple: '<path d="M16.5 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.9-.9-3.1-.8c-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.4-.9-2.4-3.7zM14.2 5.6c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/>',
    camera: '<path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
    ptz: '<rect x="6" y="3" width="12" height="9" rx="4"/><circle cx="12" cy="7.5" r="2.2"/><path d="M9 12l-1 5h8l-1-5M5 21h14"/>',
    tracking: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="M5 5h3M5 5v3M19 5h-3M19 5v3M5 19h3M5 19v-3M19 19h-3M19 19v-3"/>',
    replay: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v5h5"/><path d="m10 9 5 3-5 3z"/>',
    switcher: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h2M10 10h2M14 10h2M6 14h2M10 14h2M14 14h2"/><path d="M19 9v6"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
    broadcast: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
    call: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 5.5 5"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/>',
    panel: '<rect x="2" y="7" width="20" height="12" rx="2"/><circle cx="16" cy="13" r="3"/><path d="M5 11h4M5 14h4"/>',
    multiview: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  };
  const icon = (name, cls = 'icon') =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.star}</svg>`;

  const isMac = (r) => /\.(dmg|pkg)(?:[?#].*)?$/i.test(String(r.url || r.file || '').trim());
  const latestRelease = (c) => (c.download.releases || []).find((r) => filled(r.version) && !isMac(r)) || null;
  const latestMac = (c) => (c.download.releases || []).find((r) => filled(r.version) && isMac(r) && releaseLink(r)) || null;
  const releaseLink = (r) => safeUrl(r.url) || asset(r.file);

  const pageHero = (eyebrow, title, lead, warm) => `
    <section class="page-hero">
      <div class="hero-glow${warm ? ' warm' : ''}" aria-hidden="true"></div>
      <div class="container narrow reveal">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1 class="h1">${esc(title)}</h1>
        <p class="lead">${esc(lead)}</p>
      </div>
    </section>`;

  /* ---------- pages ---------- */
  const pages = {
    home(c) {
      const h = c.home;
      const rel = latestRelease(c);
      const feats = (c.features || []).filter((f) => f.published && filled(f.title));
      const hero = asset(c.images.hero);
      const mock = `
        <div class="mv-mock" role="img" aria-label="Illustration of the MultiAngle Studio live window with six cameras">
          <div class="mv-bar"><b>${esc(c.site.name)}</b><span>LIVE</span><span class="rec">REC</span></div>
          <div class="mv-body">
            <div class="mv-big pvw">PREVIEW · CAM 3</div>
            <div class="mv-big pgm">PROGRAM · CAM 1</div>
            <div class="mv-cams"><i class="on">CAM 1</i><i>CAM 2</i><i class="pv">CAM 3</i><i>CAM 4</i><i>PTZ 5</i><i>PTZ 6</i></div>
            <div class="mv-strip" aria-hidden="true"></div>
          </div>
        </div>`;
      const hIcons = ['multiview', 'easy', 'shield'];
      return `
      <section class="hero">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="container hero-grid">
          <div class="hero-copy reveal">
            <p class="eyebrow">${esc(h.eyebrow)}${rel ? ' · v' + esc(rel.version) : ''}</p>
            <h1 class="display">${esc(h.hero_title)}</h1>
            <p class="lead">${esc(h.hero_subtitle)}</p>
            ${paras(h.hero_description, 'hero-desc')}
            <div class="btn-row">
              <a class="btn btn-primary" href="download.html">${icon('download', 'icon icon-sm')}${esc(h.cta_download)}</a>
              <a class="btn btn-ghost" href="pricing.html">${icon('key', 'icon icon-sm')}${esc(h.cta_pricing)}</a>
            </div>
            <p class="hero-note">${esc(h.hero_note)}</p>
          </div>
          <div class="hero-visual reveal">
            <div class="monitor">
              <div class="monitor-screen">${hero ? `<img src="${esc(hero)}" alt="${esc(c.site.name)} running on a computer">` : mock}</div>
              <div class="monitor-stand" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="split reveal">
            <h2 class="h2">${esc(h.about_title)}</h2>
            <div class="prose">${paras(h.about_text)}</div>
          </div>
          <div class="cards cards-3">
            ${(h.highlights || []).map((x, i) => `
              <article class="card reveal">
                <div class="card-icon">${icon(hIcons[i % 3])}</div>
                <h3 class="h3">${esc(x.title)}</h3>
                <p class="muted">${esc(x.text)}</p>
              </article>`).join('')}
          </div>
        </div>
      </section>

      ${(c.audiences || []).length ? `
      <section class="section pt-0">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">Who it is for</p>
            <h2 class="h2">${esc(h.audiences_title)}</h2>
          </div>
          <div class="aud-grid">
            ${c.audiences.map((x) => `
              <article class="aud reveal">
                <div class="card-icon">${icon(x.icon)}</div>
                <h3 class="h3">${esc(x.title)}</h3>
                <p class="muted">${esc(x.text)}</p>
                ${lines(x.points).length ? `<ul class="check-list">${lines(x.points).map((p) => `<li>${icon('check', 'icon icon-sm')}${esc(p)}</li>`).join('')}</ul>` : ''}
              </article>`).join('')}
          </div>
        </div>
      </section>` : ''}

      ${feats.length ? `
      <section class="section section-alt" id="features">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">What can ${esc(c.site.name)} do?</p>
            <h2 class="h2">${esc(h.features_title)}</h2>
          </div>
          <div class="feature-grid">
            ${feats.map((f) => {
              const shot = asset(f.image);
              return `
              <article class="feature reveal${shot ? ' has-shot' : ''}">
                ${shot ? `<img class="feature-shot" src="${esc(shot)}" alt="${esc(f.title)} screenshot" loading="lazy">` : ''}
                <div class="feature-body">
                  <div class="card-icon">${icon(f.icon)}</div>
                  <h3 class="h3">${esc(f.title)}</h3>
                  <p class="muted">${esc(f.text)}</p>
                </div>
              </article>`;
            }).join('')}
          </div>
          <div class="center reveal">
            <a class="btn btn-ghost" href="tutorial.html">${esc(h.features_cta)}${icon('arrow', 'icon icon-sm')}</a>
          </div>
        </div>
      </section>` : ''}

      <section class="section">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">Our mission</p>
            <h2 class="h2">${esc(h.mission_title)}</h2>
          </div>
          <div class="mv-grid">
            <article class="mv reveal"><h3 class="label">Mission</h3><p>${esc(c.mission.mission)}</p></article>
            <article class="mv reveal"><h3 class="label">Vision</h3><p>${esc(c.mission.vision)}</p></article>
          </div>
          <div class="values">
            ${(c.mission.values || []).map((v) => `
              <div class="value reveal"><h3 class="h4">${esc(v.title)}</h3><p class="muted small">${esc(v.text)}</p></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="support reveal">
            <p class="eyebrow">Licensing</p>
            <h2 class="h2">${esc(c.support.title)}</h2>
            <div class="prose">${paras(c.support.text)}</div>
            <div class="btn-row"><a class="btn btn-primary" href="pricing.html">${icon('key', 'icon icon-sm')}${esc(c.support.cta)}</a></div>
            <p class="hero-note">${esc(c.support.note)}</p>
          </div>
        </div>
      </section>`;
    },

    tutorial(c) {
      const t = c.tutorials;
      const order = (t.categories || []).map((x) => x.name);
      const items = (t.items || [])
        .map((it) => ({ ...it, vid: ytId(it.youtube) }))
        .filter((it) => it.published && it.vid && filled(it.title));
      const cats = [...new Set(items.map((i) => i.category).filter(Boolean))]
        .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
      let body;
      if (items.length) {
        body = `
          ${cats.length > 1 ? `<div class="chips" role="group" aria-label="Filter tutorials by topic">
            <button class="chip is-active" type="button" data-filter="all">All</button>
            ${cats.map((x) => `<button class="chip" type="button" data-filter="${esc(x)}">${esc(x)}</button>`).join('')}
          </div>` : ''}
          <div class="video-grid">
            ${items.map((it) => `
              <article class="video-card reveal" data-category="${esc(it.category)}">
                <button class="video-thumb" type="button" data-video="${esc(it.vid)}" aria-label="Play: ${esc(it.title)}">
                  <img src="https://i.ytimg.com/vi/${esc(it.vid)}/hqdefault.jpg" alt="" loading="lazy">
                  <span class="play">${icon('play')}</span>
                </button>
                <div class="video-body">
                  ${filled(it.category) ? `<p class="tag">${esc(it.category)}</p>` : ''}
                  <h2 class="h4">${esc(it.title)}</h2>
                  <p class="muted small">${esc(it.description)}</p>
                </div>
              </article>`).join('')}
          </div>`;
      } else {
        body = `
          <div class="empty reveal">
            ${icon('play', 'icon empty-icon')}
            <h2 class="h3">Video tutorials are being prepared.</h2>
            <p class="muted">New guides will appear here as they are published. These are the topics planned for the library:</p>
            <ul class="topic-list">${order.filter(filled).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          </div>`;
      }
      return `${pageHero('Tutorial library', t.title, t.intro)}
        <section class="section pt-0"><div class="container">${body}</div></section>
        <div class="modal" id="video-modal" hidden>
          <div class="modal-backdrop" data-close></div>
          <div class="modal-box" role="dialog" aria-modal="true" aria-label="Tutorial video">
            <button class="modal-close" type="button" data-close aria-label="Close video">${icon('close')}</button>
            <div class="modal-frame"></div>
          </div>
        </div>`;
    },

    download(c) {
      const d = c.download;
      const latest = latestRelease(c);
      const mac = latestMac(c);
      const releases = (d.releases || []).filter((r) => filled(r.version));
      const req = lines(d.requirements);
      const steps = lines(d.install_steps);
      let main;
      if (latest) {
        const link = releaseLink(latest);
        main = `
          <p class="eyebrow">Latest version</p>
          <h2 class="version">v${esc(latest.version)}</h2>
          <dl class="meta">
            ${filled(latest.date) ? `<div><dt>Release date</dt><dd>${esc(fmtDate(latest.date))}</dd></div>` : ''}
            ${filled(latest.size) ? `<div><dt>File size</dt><dd>${esc(latest.size)}</dd></div>` : ''}
          </dl>
          <div class="download-actions">
            <a class="btn btn-primary btn-lg" href="pricing.html#contact">${icon('key', 'icon icon-sm')}${esc(d.request_cta || 'REQUEST A LICENCE')}</a>
            ${link ? `<a class="btn btn-ghost btn-lg" href="${esc(link)}" rel="noopener" download>${icon('download', 'icon icon-sm')}DOWNLOAD EXE</a>` : ''}
          </div>
          ${filled(link ? d.download_note : d.request_note) ? `<p class="small muted mt">${esc(link ? d.download_note : d.request_note)}</p>` : ''}
          ${filled(d.platform_note) ? `<p class="platform-note small muted">${icon('windows', 'icon icon-sm')}${esc(d.platform_note)}</p>` : ''}
          ${lines(latest.notes).length ? `<h3 class="h4 mt">What's new</h3>
            <ul class="check-list">${lines(latest.notes).map((n) => `<li>${icon('check', 'icon icon-sm')}${esc(n)}</li>`).join('')}</ul>` : ''}`;
      } else {
        main = `
          <p class="eyebrow">Coming soon</p>
          <h2 class="h3">The first public release is being prepared.</h2>
          <p class="muted">Please check back soon. When it is ready, the download button, version details and release notes will appear here.</p>`;
      }
      return `${pageHero('Download', d.title, d.description)}
      <section class="section pt-0"><div class="container">
        ${filled(d.notice) ? `<div class="notice reveal">${icon('shield')}<p>${esc(d.notice)}</p></div>` : ''}
        <div class="download-grid">
          <article class="download-card reveal">${main}</article>
          <div class="download-side">
            ${mac ? `<article class="card platform-card reveal">${icon('apple')}<div><h2 class="h4">macOS <em class="badge badge-soft">v${esc(mac.version)}</em></h2>
              ${filled(d.macos_note) ? `<p class="small muted">${esc(d.macos_note)}</p>` : ''}
              <a class="btn btn-primary" href="${esc(releaseLink(mac))}" rel="noopener" download>${icon('download', 'icon icon-sm')}DOWNLOAD FOR MAC</a>
              ${filled(mac.size) ? `<p class="small muted">File size: ${esc(mac.size)}</p>` : ''}
              ${lines(d.macos_steps).length ? `<ol class="steps small">${lines(d.macos_steps).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}</div></article>`
            : filled(d.macos_note) ? `<article class="card platform-card reveal">${icon('apple')}<div><h2 class="h4">macOS <em class="badge badge-soft">Coming soon</em></h2><p class="small muted">${esc(d.macos_note)}</p></div></article>` : ''}
            ${req.length ? `<article class="card reveal"><h2 class="h4">System requirements</h2><ul class="plain-list">${req.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></article>` : ''}
            ${steps.length ? `<article class="card reveal"><h2 class="h4">Installation instructions</h2><ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
              <p class="small muted mt">Need help? See the <a href="tutorial.html">tutorials</a>.</p></article>` : ''}
          </div>
        </div>
        ${releases.length ? `<div class="history reveal"><h2 class="h3">Version history</h2>
          ${releases.map((r, i) => {
            const rl = releaseLink(r);
            const newest = r === latest || r === mac;
            return `<details class="release"${i === 0 ? ' open' : ''}>
              <summary><span class="release-v">v${esc(r.version)}${isMac(r) ? ' for macOS' : ''}${newest ? ' <em class="badge">Latest</em>' : ''}</span>
              <span class="muted small">${esc(fmtDate(r.date))}${filled(r.size) ? ' · ' + esc(r.size) : ''}</span></summary>
              ${lines(r.notes).length ? `<ul class="plain-list">${lines(r.notes).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
              ${rl && !newest ? `<a class="small" href="${esc(rl)}" rel="noopener" download>Download v${esc(r.version)}</a>` : ''}
            </details>`;
          }).join('')}</div>` : ''}
      </div></section>`;
    },

    about(c) {
      const a = c.about, s = c.site;
      const jphon = safeUrl(s.jphon_url), fb = safeUrl(s.facebook_url);
      const probs = lines(a.problems);
      const block = (title, text) => (filled(text) ? `<div class="block reveal"><h2 class="h3">${title}</h2><div class="prose">${paras(text)}</div></div>` : '');
      return `${pageHero('About', a.title, a.intro)}
      <section class="section pt-0"><div class="container narrow">
        ${block('The story behind the project', a.story)}
        ${block('Why the software was developed', a.why)}
        ${probs.length ? `<div class="block reveal"><h2 class="h3">The problems it aims to solve</h2>
          <ul class="check-list">${probs.map((p) => `<li>${icon('check', 'icon icon-sm')}${esc(p)}</li>`).join('')}</ul></div>` : ''}
      </div></section>
      <section class="section section-alt"><div class="container">
        <div class="mv-grid">
          <article class="mv reveal"><h2 class="label">Mission</h2><p>${esc(c.mission.mission)}</p></article>
          <article class="mv reveal"><h2 class="label">Vision</h2><p>${esc(c.mission.vision)}</p></article>
        </div>
        <div class="cards cards-2 mt-lg">
          ${filled(a.philosophy) ? `<article class="card reveal"><div class="card-icon">${icon('easy')}</div><h2 class="h4">Development philosophy</h2>${paras(a.philosophy, 'muted')}</article>` : ''}
          ${filled(a.future) ? `<article class="card reveal"><div class="card-icon">${icon('star')}</div><h2 class="h4">Future goals</h2>${paras(a.future, 'muted')}</article>` : ''}
        </div>
      </div></section>
      <section class="section"><div class="container narrow">
        <div class="dev-card reveal">
          <div class="dev-head">
            ${asset(c.images.logo) ? `<img class="logo-img lg" src="${esc(asset(c.images.logo))}" alt="">` : ''}
            <div><p class="eyebrow">The developer</p><h2 class="h3">An independent project by ${esc(s.developer)}</h2></div>
          </div>
          <div class="prose">${paras(a.developer_text)}</div>
          <div class="btn-row">
            ${jphon ? `<a class="btn btn-ghost" href="${esc(jphon)}" target="_blank" rel="noopener">Visit the official ${esc(s.developer)} page${icon('arrow', 'icon icon-sm')}</a>` : ''}
            ${filled(s.contact_email) ? `<a class="btn btn-ghost" href="mailto:${esc(s.contact_email)}?subject=${encodeURIComponent(s.name + ' feedback')}">Report a bug or suggest a feature</a>` : ''}
            ${fb ? `<a class="btn btn-ghost" href="${esc(fb)}" target="_blank" rel="noopener">Message on Facebook</a>` : ''}
          </div>
        </div>
      </div></section>`;
    },

    pricing(c) {
      const p = c.pricing, s = c.site;
      const fb = safeUrl(s.facebook_url);
      const plans = (p.plans || []).filter((x) => x.published && filled(x.name));
      // every email button opens a new email with the message already written (see openMail)
      const mailLink = (cls, label, subject, body) =>
        `<a class="${cls}" href="mailto:${esc(s.contact_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}"
            data-mail-to="${esc(s.contact_email)}" data-mail-subject="${esc(subject)}" data-mail-body="${esc(body)}">${label}</a>`;
      const who = 'Name:\nChurch / team / organization:\nPhone (optional):\n';
      const planMail = (x) => {
        if (!filled(x.price)) {
          return [`${s.name} quote: ${x.name}`,
            `Hello ${s.developer},\n\nI would like a quote for ${s.name} (${x.name}).\n\n`
            + 'Monthly subscription or a few days for an event:\nDates / how long:\nFeatures needed (BASIC / PRO / PRO+):\n'
            + `How many PCs:\n\n${who}\nThank you!`];
        }
        if (/soon/i.test(x.badge || '')) {
          return [`${s.name} ${x.name} waitlist`,
            `Hello ${s.developer},\n\nPlease add me to the ${x.name} waitlist and tell me when it is available.\n\n`
            + `My licence now (none / trial / BASIC / PRO):\n\n${who}\nThank you!`];
        }
        return [`${s.name} licence: ${x.name}`,
          `Hello ${s.developer},\n\nI would like to get ${s.name} ${x.name}`
          + `${filled(x.price) ? ` (${x.price}${filled(x.period) ? ', ' + x.period : ''})` : ''}.\n\n${who}`
          + 'Email address for the licence:\nPC ID (shown in the activation window, or ABOUT > LICENCE in the app):\n\nThank you!'];
      };
      const planCta = (x) => {
        const cls = `btn ${x.featured ? 'btn-primary' : 'btn-ghost'}`;
        if (!filled(s.contact_email)) return `<a class="${cls}" href="#contact">${esc(x.cta || 'GET A QUOTE')}</a>`;
        const [subject, body] = planMail(x);
        return mailLink(cls, esc(x.cta || 'GET A QUOTE'), subject, body);
      };
      const cards = plans.map((x) => `
        <article class="plan reveal${x.featured ? ' featured' : ''}${filled(x.price) ? '' : ' quote'}">
          ${filled(x.badge) ? `<em class="badge">${esc(x.badge)}</em>` : x.featured ? '<em class="badge">Most popular</em>' : ''}
          <p class="plan-for">${esc(x.for)}</p>
          <h2 class="h3">${esc(x.name)}</h2>
          ${filled(x.price) ? `<p class="plan-price">${esc(x.price)}${filled(x.period) ? `<small>${esc(x.period)}</small>` : ''}</p>`
                           : `<p class="plan-price ask">${esc(p.no_price_text || 'Contact us for pricing')}</p>`}
          ${filled(x.text) ? `<p class="muted">${esc(x.text)}</p>` : ''}
          ${lines(x.includes).length ? `<ul class="check-list">${lines(x.includes).map((n) => `<li>${icon('check', 'icon icon-sm')}${esc(n)}</li>`).join('')}</ul>` : ''}
          ${planCta(x)}
        </article>`).join('');
      const faq = (p.faq || []).filter((q) => filled(q.q) && filled(q.a));
      const hasContact = filled(s.contact_email) || filled(s.phone) || fb;
      return `${pageHero('Pricing', p.title, p.subtitle, true)}
      <section class="section pt-0"><div class="container">
        ${filled(p.note) ? `<div class="notice reveal">${icon('info')}<p>${esc(p.note)}</p></div>` : ''}
        ${cards ? `<div class="plan-grid">${cards}</div>` : `
          <div class="empty reveal">${icon('key', 'icon empty-icon')}
            <h2 class="h3">Licence options will be posted here soon.</h2>
            <p class="muted">Contact us for a quote in the meantime.</p>
          </div>`}
        ${lines(p.every_licence).length ? `<div class="block reveal mt-lg"><h2 class="h3">Every licence includes</h2>
          <ul class="check-list">${lines(p.every_licence).map((n) => `<li>${icon('check', 'icon icon-sm')}${esc(n)}</li>`).join('')}</ul></div>` : ''}
      </div></section>
      ${faq.length ? `<section class="section section-alt"><div class="container narrow">
        <h2 class="h2 center reveal">Questions</h2>
        <div class="faq reveal">${faq.map((q) => `<details><summary>${esc(q.q)}</summary>${paras(q.a)}</details>`).join('')}</div>
      </div></section>` : ''}
      <section class="section" id="contact"><div class="container narrow">
        <div class="dev-card contact-card reveal">
          <p class="eyebrow">Get in touch</p>
          <h2 class="h2">${esc(p.contact_title)}</h2>
          <div class="prose">${paras(p.contact_text)}</div>
          ${hasContact ? `<div class="btn-row">
            ${filled(s.contact_email) ? mailLink('btn btn-primary', `${icon('mail', 'icon icon-sm')}EMAIL US`, `${s.name} enquiry`,
              `Hello ${s.developer},\n\nI have a question about ${s.name}:\n\n\n${who}\nThank you!`) : ''}
            ${filled(s.phone) ? `<a class="btn btn-ghost" href="tel:${esc(tel(s.phone))}">${icon('call', 'icon icon-sm')}CALL / TEXT ${esc(s.phone)}</a>` : ''}
            ${fb ? `<a class="btn btn-ghost" href="${esc(fb)}" target="_blank" rel="noopener">Message on Facebook</a>` : ''}
          </div>
          ${filled(s.contact_email) ? `<p class="muted small mt">${esc(s.contact_email)}${filled(s.phone) ? ' · ' + esc(s.phone) : ''}</p>` : ''}` : `<p class="muted small">Contact details will be posted here soon.</p>`}
        </div>
      </div></section>`;
    },
  };

  /* ---------- shared footer ---------- */
  function footer(c) {
    const s = c.site;
    const jphon = safeUrl(s.jphon_url), fb = safeUrl(s.facebook_url);
    const logo = asset(c.images.logo);
    return `<div class="container">
      <p class="footer-motto">${esc(s.motto)}</p>
      <div class="footer-grid">
        <div>
          <a class="brand" href="index.html">${logo ? `<img class="logo-img" src="${esc(logo)}" alt="">` : ''}<span class="brand-name">${esc(s.name)}</span></a>
          <p class="muted small">${esc(s.tagline)} By ${esc(s.developer)}.</p>
        </div>
        <div><h3 class="footer-h">Explore</h3><ul class="footer-links">
          <li><a href="index.html">Home</a></li><li><a href="tutorial.html">Tutorials</a></li>
          <li><a href="download.html">Download</a></li><li><a href="about.html">About</a></li><li><a href="pricing.html">Pricing</a></li>
        </ul></div>
        <div><h3 class="footer-h">Connect</h3><ul class="footer-links">
          ${jphon ? `<li><a href="${esc(jphon)}" target="_blank" rel="noopener">Official ${esc(s.developer)} page</a></li>` : ''}
          ${fb ? `<li><a href="${esc(fb)}" target="_blank" rel="noopener">Facebook</a></li>` : ''}
          ${filled(s.contact_email) ? `<li><a href="mailto:${esc(s.contact_email)}">${esc(s.contact_email)}</a></li>` : ''}
          ${filled(s.phone) ? `<li><a href="tel:${esc(tel(s.phone))}">${esc(s.phone)}</a></li>` : ''}
          <li><a href="pricing.html#contact">Licence enquiries</a></li>
        </ul></div>
      </div>
      <p class="footer-bottom small muted">© ${new Date().getFullYear()} ${esc(s.name)} · ${esc(s.developer)}. All rights reserved.</p>
    </div>`;
  }

  /* ---------- interactions ---------- */
  function wireNav() {
    const btn = document.querySelector('.nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
    const header = document.querySelector('.site-header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function wireReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  function wireInteractions() {
    document.addEventListener('click', (ev) => {
      const mailBtn = ev.target.closest('a[data-mail-subject]');
      if (mailBtn) { ev.preventDefault(); openMail(mailBtn); return; }
      if (ev.target.closest('[data-mail-close]')) { closeMail(); return; }
      const chip = ev.target.closest('.chip[data-filter]');
      if (chip) {
        document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-active', c === chip));
        const f = chip.dataset.filter;
        document.querySelectorAll('.video-card').forEach((card) => { card.hidden = f !== 'all' && card.dataset.category !== f; });
        return;
      }
      const vid = ev.target.closest('[data-video]');
      const modal = document.getElementById('video-modal');
      if (vid && modal) {
        const id = vid.dataset.video;
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
        modal.querySelector('.modal-frame').innerHTML =
          `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Tutorial video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        modal.querySelector('.modal-close').focus();
        return;
      }
      if (ev.target.closest('[data-close]') && modal) closeModal(modal);
    });
    document.addEventListener('keydown', (ev) => {
      const modal = document.getElementById('video-modal');
      if (ev.key === 'Escape' && modal && !modal.hidden) closeModal(modal);
      if (ev.key === 'Escape') closeMail();
    });
  }
  /* ---------- email: a new email with the message already written ---------- */
  function openMail(link) {
    const to = link.dataset.mailTo, subject = link.dataset.mailSubject, body = link.dataset.mailBody;
    const q = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    const gmail = `https://mail.google.com/mail/?${q({ view: 'cm', fs: '1', to, su: subject, body })}`;
    const outlook = `https://outlook.live.com/mail/0/deeplink/compose?${q({ to, subject, body })}`;
    let box = document.getElementById('mail-modal');
    if (!box) {
      box = document.createElement('div');
      box.className = 'modal';
      box.id = 'mail-modal';
      box.hidden = true;
      box.innerHTML = `
        <div class="modal-backdrop" data-mail-close></div>
        <div class="modal-box mail-box" role="dialog" aria-modal="true" aria-labelledby="mail-title">
          <button class="modal-close mail-x" type="button" data-mail-close aria-label="Close">${icon('close')}</button>
          <p class="eyebrow">New email</p>
          <h2 class="h3" id="mail-title">Send this email</h2>
          <p class="muted small mail-meta"></p>
          <textarea class="mail-body" rows="11" aria-label="Your message"></textarea>
          <p class="muted small">Fill in the lines, then choose where to send it from:</p>
          <div class="mail-actions">
            <a class="btn btn-primary" data-mail-go="gmail" target="_blank" rel="noopener">${icon('mail', 'icon icon-sm')}GMAIL</a>
            <a class="btn btn-ghost" data-mail-go="outlook" target="_blank" rel="noopener">OUTLOOK</a>
            <a class="btn btn-ghost" data-mail-go="app">EMAIL APP</a>
            <button class="btn btn-ghost" type="button" data-mail-copy>${icon('copy', 'icon icon-sm')}COPY</button>
          </div>
          <p class="muted small mail-copied" hidden></p>
        </div>`;
      document.body.appendChild(box);
    }
    const area = box.querySelector('.mail-body');
    area.value = body;
    box.querySelector('.mail-meta').textContent = `To: ${to}  ·  Subject: ${subject}`;
    box.querySelector('.mail-copied').hidden = true;
    const refresh = () => {  // what they typed in the box goes into the email
      const text = area.value;
      box.querySelector('[data-mail-go="gmail"]').href = gmail.replace(/body=[^&]*/, `body=${encodeURIComponent(text)}`);
      box.querySelector('[data-mail-go="outlook"]').href = outlook.replace(/body=[^&]*/, `body=${encodeURIComponent(text)}`);
      box.querySelector('[data-mail-go="app"]').href = `mailto:${to}?${q({ subject, body: text })}`;
    };
    area.oninput = refresh;
    refresh();
    box.querySelector('[data-mail-copy]').onclick = async () => {
      const all = `To: ${to}\nSubject: ${subject}\n\n${area.value}`;
      const note = box.querySelector('.mail-copied');
      try { await navigator.clipboard.writeText(all); note.textContent = 'Copied. Paste it into a new email to ' + to + '.'; }
      catch (e) { area.select(); note.textContent = 'Press Ctrl+C to copy, then paste it into a new email to ' + to + '.'; }
      note.hidden = false;
    };
    box.hidden = false;
    document.body.classList.add('modal-open');
    box.querySelector('[data-mail-go="gmail"]').focus();
  }
  function closeMail() {
    const box = document.getElementById('mail-modal');
    if (box && !box.hidden) {
      box.hidden = true;
      document.body.classList.remove('modal-open');
    }
  }

  function closeModal(modal) {
    modal.hidden = true;
    modal.querySelector('.modal-frame').innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  /* ---------- boot ---------- */
  async function boot() {
    wireNav();
    const main = document.getElementById('main');
    const page = document.body.dataset.page;
    let c;
    try {
      // Cache-buster so admin updates show up as soon as GitHub Pages has published them.
      const res = await fetch('data/content.json?v=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      c = await res.json();
    } catch (e) {
      main.innerHTML = '<div class="container section"><p>Sorry, this page could not be loaded. Please refresh and try again.</p></div>';
      return;
    }
    const render = pages[page] || pages.home;
    main.innerHTML = render(c);
    document.getElementById('site-footer').innerHTML = footer(c);
    // Header brand follows the logo set in Admin.
    const logo = asset(c.images.logo);
    document.querySelectorAll('.site-header .logo-img').forEach((img) => { if (logo) img.src = logo; });
    document.querySelectorAll('.site-header .brand-name').forEach((el) => { el.textContent = c.site.name; });
    if (page === 'home') document.title = `${c.site.name} — ${c.site.developer} | ${c.site.tagline}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && filled(c.site.meta_description)) meta.content = c.site.meta_description;
    wireReveal();
    wireInteractions();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
