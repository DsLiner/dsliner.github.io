// Only the two profile pages may enable analytics. No Google code runs on first visit.
(() => {
  'use strict';
  const id = document.currentScript?.dataset.measurementId;
  if (location.origin !== 'https://dsliner.github.io' || !['/', '/ko/'].includes(location.pathname)
      || window.top !== window || !/^G-[A-Z0-9]{6,16}$/.test(id)) return;
  const panel = document.getElementById('analytics-choice');
  const settings = document.getElementById('analytics-settings');
  const yes = document.getElementById('analytics-yes');
  const no = document.getElementById('analytics-no');
  if (!panel || !settings || !yes || !no) return;
  const status = panel.querySelector('[role=status]');
  const labels = {yes: yes.textContent, no: no.textContent, settings: settings.textContent};
  const key = 'profile-analytics-v1-' + id;
  const cookiePrefix = 'hgprofile';
  const lifetime = 180 * 86400;
  let frame;

  function preference() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.expires > Date.now() && typeof saved.allowed === 'boolean') return saved.allowed;
    } catch { /* Unavailable or malformed storage is not consent. */ }
    return null;
  }

  function stop() {
    if (frame) {
      try { frame.contentWindow['ga-disable-' + id] = true; } catch { /* Detached frame. */ }
      frame.remove();
      frame = null;
    }
    try {
      for (const pair of document.cookie.split(';')) {
        const name = pair.split('=')[0].trim();
        if (name.startsWith(cookiePrefix + '_')) {
          document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        }
      }
    } catch { /* Cookies may be disabled. */ }
  }

  function start() {
    if (frame) return;
    // Give the tag a clean document, without the profile URL's query, form or
    // navigation events. Removing it also stops the tag immediately on withdrawal.
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = labels.settings;
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/assets/analytics-frame.html';
    frame.addEventListener('load', () => {
      if (!frame || preference() !== true) return;
      try {
        const target = frame.contentWindow;
        if (target.location.href !== frame.src) return;
        const page = {
          page_location: location.origin + location.pathname,
          page_title: document.title,
          page_referrer: ''
        };
        if (document.referrer) {
          const from = new URL(document.referrer);
          if (['http:', 'https:'].includes(from.protocol)) page.page_referrer = from.origin;
        }
        target.dataLayer = new target.Array();
        target.gtag = function () { target.dataLayer.push(arguments); };
        target.gtag('consent', 'default', {
          analytics_storage: 'granted', ad_storage: 'denied',
          ad_user_data: 'denied', ad_personalization: 'denied'
        });
        target.gtag('set', 'ads_data_redaction', true);
        target.gtag('js', new target.Date());
        target.gtag('config', id, {
          ...page, send_page_view: false, allow_google_signals: false,
          allow_ad_personalization_signals: false, cookie_domain: 'none',
          cookie_prefix: cookiePrefix, cookie_path: '/', cookie_flags: 'SameSite=Lax;Secure',
          cookie_expires: lifetime, cookie_update: false
        });
        target.gtag('event', 'page_view', {...page, send_to: id});
        const tag = target.document.createElement('script');
        tag.async = true;
        tag.referrerPolicy = 'no-referrer';
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        target.document.head.append(tag);
      } catch { stop(); }
    }, {once: true});
    document.body.append(frame);
  }

  function show(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function sync() {
    const allowed = preference();
    if (allowed) start(); else stop();
    settings.textContent = allowed === null ? labels.settings :
      (allowed ? settings.dataset.enabled : settings.dataset.disabled);
    yes.textContent = allowed ? yes.dataset.keep : labels.yes;
    no.textContent = allowed ? no.dataset.withdraw : labels.no;
    status.hidden = true;
    show(allowed === null);
  }

  function save(allowed) {
    try {
      localStorage.setItem(key, JSON.stringify({allowed, expires: Date.now() + lifetime * 1000}));
    } catch {
      try { localStorage.removeItem(key); } catch { /* No writable storage. */ }
      stop();
      settings.textContent = settings.dataset.disabled;
      status.hidden = false;
      return;
    }
    const atFooter = panel.nextElementSibling === settings.parentElement;
    sync();
    // Return focus to a nearby control without scrolling the reader to the footer.
    (atFooter ? settings : document.querySelector('#projects a'))?.focus({preventScroll: true});
  }

  no.addEventListener('click', () => save(false));
  yes.addEventListener('click', () => save(true));
  settings.addEventListener('click', () => {
    if (!panel.hidden && panel.nextElementSibling === settings.parentElement) return show(false);
    settings.parentElement.before(panel);
    show(true);
    panel.querySelector('h2').focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  settings.hidden = false;
  sync();
})();
