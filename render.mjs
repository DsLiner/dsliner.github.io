// Generate the localized portfolio, DiskCargo pages and READMEs. Run with node render.mjs.
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const file = path => new URL(path, import.meta.url);
const {projects, publications, intellectualProperty:{patents, software}, searchVerification = {}, analyticsMeasurementId} = JSON.parse(readFileSync(file('content.json'), 'utf8'));
if (analyticsMeasurementId && !/^G-[A-Z0-9]{6,16}$/.test(analyticsMeasurementId)) {
  throw new Error('Check the GA4 measurement ID');
}
const escapeHtml = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const language = value => /[가-힣]/.test(value) ? 'ko' : 'en';

function projectURL(project, lang) {
  const url = new URL(project.url[lang]);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Check project URL');
  return url.href;
}

const languages = ['en','ko'];
const locales = Object.fromEntries(languages.map(code => [code, JSON.parse(readFileSync(file(`locales/${code}.json`),'utf8'))]));
const home = 'https://dsliner.github.io/';
const pathFor = code => code === 'en' ? '' : code + '/';
const readme = code => code === 'en' ? 'README.md' : `README.${code}.md`;
const getName = code => code === 'ko' ? '김현근' : 'Hyun-geun Kim';
const thesis = publications.find(p => p.url?.endsWith('/200000746083'));
const briefing = projects.find(p => p.folder === 'ai-briefing');
const strings = (value, code) => typeof value === 'string' ? value :
  value.message ? locales[code][value.message] : value[code] ?? value.en;
const scene = readFileSync(file('diskcargo/scene.svg'), 'utf8').trim();
const version = path => createHash('sha256').update(readFileSync(file(path))).digest('hex').slice(0,12);
const styleVersion = version('assets/site.css');
const engineLink = code => 'https://github.com/DsLiner/DiskCargo-engine/blob/main/' + readme(code);
const menuVersion = version('assets/languages.css');
const scriptVersion = version('assets/languages.js');
const diskVersion = version('diskcargo/assets/home.css');

function validate(reference, value, key) {
  if (typeof reference === 'string') {
    const tags = str => str.match(/\{[a-z]+\}/g)?.sort().join(',') || '';
    if (typeof value !== 'string' || !value.trim() || tags(reference) !== tags(value)) {
      throw new Error('Missing text or invalid placeholders in ' + key);
    }
    return;
  }
  if (!value || Array.isArray(reference) !== Array.isArray(value) ||
      (Array.isArray(reference) && reference.length !== value.length)) throw new Error('Check ' + key);
  for (const [name, item] of Object.entries(reference)) validate(item, value[name], key + '.' + name);
}

function alternateLinks(code, section='') {
  const base = home + section;
  return [`<link rel="canonical" href="${base}${pathFor(code)}">`,
    `<link rel="alternate" hreflang="x-default" href="${base}">`,
    ...languages.map(c => `<link rel="alternate" hreflang="${c}" href="${base}${pathFor(c)}">`)
  ].join('\n');
}

function languageLink(code) {
  const other = code === 'ko' ? 'en' : 'ko';
  const href = code === 'ko' ? '../' : 'ko/';
  const label = escapeHtml(locales[other].language);
  return `<a class="language" href="${href}" rel="alternate" hreflang="${other}" lang="${other}" title="${escapeHtml(locales[code].switchLanguage)}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></svg>
        ${label}
      </a>`;
}

function projectLink(project, code) {
  if (project.url) return projectURL(project, project.url[code] ? code : 'en');
  return (code === 'en' ? '' : '../') + project.folder + '/' + pathFor(code);
}

const feedName = lang => lang === 'en' ? 'rss.xml' : 'rss.ko.xml';
const rssLabel = lang => getName(lang) + ' · ' + locales[lang].rssLabel;
const briefingFeed = lang => new URL(lang === 'en' ? '/rss.en.xml' : '/rss.xml', projectURL(briefing,lang)).href;
const topicIds = ['agents','rag','runtime','benchmark','rl','evolution'];
const sourceLink = p => p.doi ? 'https://doi.org/' + p.doi : p.pdf || p.url;
const citationId = p => 'publication-' + createHash('sha256').update(sourceLink(p)).digest('hex').slice(0,16);

function discoveryMeta(lang) {
  const t = locales[lang];
  const title = escapeHtml(t.profileTitle);
  const description = escapeHtml(t.description);
  const social = `assets/profile-${lang}.png`;
  const image = `${home}${social}?v=${version(social)}`;
  const url = home + pathFor(lang);
  const profile = {
    '@context':'https://schema.org','@type':'ProfilePage','@id':url + '#profile', url,
    inLanguage:lang, name:t.profileTitle, description:t.description,
    mainEntity:{
      '@type':'Person', '@id':home + '#person',
      name:getName(lang), alternateName:[getName(lang === 'ko' ? 'en' : 'ko'),'DsLiner'],
      url:home, description:t.bio,
      alumniOf:{'@type':'CollegeOrUniversity', name:t.university},
      knowsAbout:['AI agents','Reinforcement learning','Evolutionary learning','Modeling and simulation'],
      sameAs:['https://github.com/DsLiner','https://orcid.org/0000-0002-9688-3199',
              'https://scholar.google.com/citations?user=rq7bsrAAAAAJ']
    }
  };
  const verification = Object.entries(searchVerification).map(([name,value]) => {
    if (!['google-site-verification','naver-site-verification','msvalidate.01'].includes(name)
        || typeof value !== 'string' || !/^[A-Za-z0-9_.=-]+$/.test(value)) {
      throw Error('Check the public verification tokens in content.json');
    }
    return `<meta name="${name}" content="${value}">`;
  });
  return [
    ...verification,
    `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(rssLabel(lang))}" href="${home}${feedName(lang)}">`,
    `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(t.topicsFeed)}" href="${briefingFeed(lang)}">`,
    '<meta name="robots" content="max-image-preview:large">',
    '<meta property="og:type" content="profile">',
    '<meta property="og:site_name" content="DsLiner">',
    `<meta property="og:locale" content="${lang === 'ko' ? 'ko_KR' : 'en_US'}">`,
    `<meta property="og:locale:alternate" content="${lang === 'ko' ? 'en_US' : 'ko_KR'}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(t.profileCard)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(t.profileCard)}">`,
    '<script type="application/ld+json">' + JSON.stringify(profile).replaceAll('<','\\u003c') + '</script>'
  ].join('\n');
}

function guideLinks(lang) {
  const t = locales[lang];
  const topics = topicIds.map(id => {
    const url = new URL('/topics/' + id, projectURL(briefing,lang));
    url.searchParams.set('lang',lang);
    return `        <li><a href="${escapeHtml(url.href)}">${escapeHtml(t.topics[id])}</a></li>`;
  });
  return `    <aside class="reading-paths" aria-labelledby="guide-title">
      <div class="section-head">
        <h3 id="guide-title">${escapeHtml(t.topicsHeading)}</h3>
        <a href="${briefingFeed(lang)}" type="application/rss+xml">${escapeHtml(t.topicsFeed)}<span aria-hidden="true"> ↗</span></a>
      </div>
      <ul>
${topics.join('\n')}
      </ul>
    </aside>`;
}

// The bibliography records publication years, not exact dates. Keep the
// original identifiers stable and omit optional dates instead of inventing them.
function renderFeed(lang) {
  const t = locales[lang];
  const url = home + pathFor(lang);
  const items = [...publications].sort((a,b) => b.year-a.year).map(p => {
    const target = url + '#' + citationId(p);
    const title = lang === 'en' && p.translation ? p.translation : strings(p.title, lang);
    const description = [p.year,strings(p.venue,lang),strings(p.authors,lang)].join(' · ');
    return `    <item>
      <title>${escapeHtml(title)}</title>
      <link>${target}</link>
      <guid isPermaLink="true">${target}</guid>
      <category>${escapeHtml(t[p.type])}</category>
      <description>${escapeHtml(description)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(rssLabel(lang))}</title>
    <link>${url}</link>
    <atom:link href="${home}${feedName(lang)}" rel="self" type="application/rss+xml"/>
    <language>${lang}</language>
    <description>${escapeHtml(t.readme.research)}</description>
${items.join('\n')}
  </channel>
</rss>
`;
}

// Only list self-canonical public pages emitted by this generator and the two
// standalone DiskCargo documents. Legacy redirects stay out of the sitemap.
function publicUrls() {
  const pages = ['', ...projects.filter(p => !p.url).map(p => p.folder + '/')];
  const locations = pages.flatMap(folder => languages.map(lang => folder + pathFor(lang)));
  locations.push('diskcargo/privacy.html', 'diskcargo/terms.html');
  return [...new Set(locations)].map(location => {
    const html = readFileSync(file(location + (!location || location.endsWith('/') ? 'index.html' : '')), 'utf8');
    if (!html.includes(`<link rel="canonical" href="${home}${location}">`) || /<meta[^>]*noindex/i.test(html)) {
      throw Error('Check the canonical URL and indexing of ' + location);
    }
    return home + location;
  });
}

function renderSitemap(locations) {
  const urls = locations.map(url => '  <url><loc>' + escapeHtml(url) + '</loc></url>');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

// Use only credits from the named work. The source review happens before data entry.
const isKim = name => typeof name === 'string' && /^(김현근|Hyun-?geun Kim|Kim Hyun-?geun)$/i.test(name);
function checkCredits(names, id) {
  if (!Array.isArray(names) || names.some(name => typeof name !== 'string' || !name.trim()) ||
      names.filter(isKim).length !== 1) throw Error('Check named credit for ' + id);
}
for (const p of patents) checkCredits(p.inventors, p.application);
for (const s of software) {
  checkCredits(s.contributors, s.number);
  const source = new URL(s.creditUrl);
  if (source.protocol !== 'https:' || source.username || source.password) throw Error('Check public credits for ' + s.number);
  if (s.creditType === 'coauthor' && (source.origin !== 'https://www.cros.or.kr' ||
      source.searchParams.get('regId') !== s.number || s.contributors.length < 2)) {
    throw Error('Check co-author registration for ' + s.number);
  }
}

function ipLabels(lang) {
  const t = locales[lang].ip;
  const {counts, nav, title, patentsOnly} = t;
  const coauthors = software.every(s => s.creditType === 'coauthor');
  const count = (type, n) => counts[type][n === 1 ? 0 : 1].replace('{n}', String(n));
  const types = patents.map(p => p.grant ? 'grant' : p.decision ? 'decision' : 'publication');
  return {
    nav:software.length ? nav : patentsOnly,
    work:coauthors ? t.work : t.contributions,
    softwareNote:coauthors ? t.softwareNote : t.contributionsNote,
    title:software.length ? title : patentsOnly,
    patents:['grant','decision','publication'].filter(type => types.includes(type))
      .map(type => count(type, types.filter(t => t === type).length)).join(' · '),
    software:count('software', software.length)
  };
}

function checkIP() {
  const ids = new Set();
  function unique(id, pattern) {
    if (!pattern.test(id) || ids.has(id)) throw Error('Missing, invalid or duplicate IP identifier ' + id);
    ids.add(id);
  }
  function date(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || new Date(s).toISOString().slice(0,10) !== s) throw Error('Invalid date ' + s);
  }
  const both = {en:'', ko:''};
  for (const p of patents) {
    unique(p.application, /^10-\d{4}-\d{7}$/);
    date(p.filed);
    if (p.grant || p.registered) {
      unique(p.grant, /^10-\d{7}$/);
      date(p.registered);
    }
    if (!p.grant || p.publication || p.published) {
      unique(p.publication, /^10-\d{4}-\d{7}$/);
      date(p.published);
    }
    if (p.decision) date(p.decision);
    const events = [p.filed, p.published, p.decision, p.registered].filter(Boolean);
    if (events.some((d, i) => i && events[i-1] > d)) throw Error('Check event order for ' + p.application);
    for (const id of p.family || []) unique(id, /^[A-Z]{2}\d+[A-Z]\d$/);
    validate({title:both, summary:both, applicant:both}, p, p.application);
  }
  for (const s of software) {
    unique(s.number, /^C-\d{4}-\d{6}$/);
    date(s.registered);
    if (s.nameChange) {
      date(s.nameChange.date);
      if (s.nameChange.date < s.registered) throw Error('Check company name change for ' + s.number);
      validate(both, s.nameChange.name, s.number);
    }
    validate({title:both, summary:both}, s, s.number);
    if (s.creditType !== 'coauthor') validate({owner:both, role:both}, s, s.number);
  }
}

function renderIP(lang) {
  const t = locales[lang].ip;
  const labels = ipLabels(lang);
  const local = value => escapeHtml(value[lang]);
  const link = (id, label) => `<a href="https://patents.google.com/patent/${id}/${lang}">${label}<span aria-hidden="true"> ↗</span></a>`;
  const stamp = (what, when, id) => `<div class="ip-stamp"><span>${what}</span><time datetime="${when}">${when}</time>${id ? `<bdi>${id}</bdi>` : ''}</div>`;
  const patentItems = patents.map(p => {
    const status = p.grant ? t.grant : p.decision ? t.decision : t.publication;
    const id = p.grant ? 'KR' + p.grant.replace('-', '') + 'B1' : 'KR' + p.publication.slice(3).replace('-', '') + 'A';
    const family = (p.family || []).map(doc => link(doc, doc));
    const inventors = p.inventors.map(name => isKim(name) ? `<strong>${escapeHtml(name)}</strong>` : escapeHtml(name));
    return `        <li id="patent-${p.application}">
          ${stamp(status, p.registered || p.decision || p.published, p.grant)}
          <div>
            <h4>${link(id, local(p.title))}</h4>
            <p>${local(p.summary)}</p>
            <p class="ip-meta">${t.inventors} · <span lang="ko">${inventors.join(', ')}</span><br>${t.applicant} · ${local(p.applicant)}<br>${t.filed} ${p.filed} · ${p.application}${p.published ? `<br>${t.published} ${p.published} · ${p.publication}` : ''}</p>${family.length ? `
            <p class="ip-meta">${t.family} · ${family.join(' · ')}</p>` : ''}
          </div>
        </li>`;
  });
  const programs = software.map(s => {
    const authors = s.contributors.map(name => isKim(name) ? `<strong>${escapeHtml(name)}</strong>` : escapeHtml(name));
    const credited = s.creditType === 'coauthor';
    const registry = 'https://www.cros.or.kr/psnsys/cmmn/infoPage.do?regId=' + s.number +
      '&w2xPath=%2Fui%2Ftwc%2Fcmmn%2FconvenientDtl.xml';
    return `        <li id="software-${s.number}">
          ${stamp(t.registered, s.registered, s.number)}
          <div>
            <h4><a href="${escapeHtml(credited ? s.creditUrl : registry)}">${local(s.title)}<span aria-hidden="true"> ↗</span></a></h4>
            <p>${local(s.summary)}</p>
            ${credited ? `<p class="ip-meta">${t.coauthors} · <span lang="ko">${authors.join(', ')}</span></p>` :
              `<p><strong>${t.role}</strong> · ${local(s.role)} · <a href="${escapeHtml(s.creditUrl)}">${t.creditSource}</a></p>
            <p class="ip-meta">${t.owner} · ${local(s.owner)}${s.nameChange ? `<br>${t.nameChange} · ${s.nameChange.date} · ${local(s.nameChange.name)}` : ''}</p>`}
          </div>
        </li>`;
  });
  return `  <section id="ip" aria-labelledby="ip-title">
    <div class="section-head"><h2 id="ip-title">${labels.title}</h2></div>
    <div class="ip-links">
      <a href="#patents">${labels.patents}</a>${programs.length ? `
      <a href="#copyrights">${labels.software}</a>` : ''}
    </div>
    <section id="patents" aria-labelledby="patent-title">
      <h3 id="patent-title">${t.patents}</h3>
      <p>${t.patentNote}</p>
      <ul>
${patentItems.join('\n')}
      </ul>
    </section>${programs.length ? `
    <section id="copyrights" aria-labelledby="copyright-title">
      <h3 id="copyright-title">${t.software}</h3>
      <p>${labels.softwareNote} <a class="registry" href="https://www.cros.or.kr/">${t.register}<span aria-hidden="true"> ↗</span></a></p>
      <ul>
${programs.join('\n')}
      </ul>
    </section>` : ''}
  </section>`;
}

checkIP();

function render(lang) {
  const ko = lang === 'ko';
  const root = lang === 'en' ? '' : '../';
  const t = locales[lang];
  const text = value => {
    const s = strings(value,lang);
    if (!s) throw new Error(`Missing ${lang} text for ${JSON.stringify(value)}`);
    return escapeHtml(s);
  };
  const kinds = {journal:t.journal,conference:t.conference,poster:t.poster,thesis:t.thesis};
  const groups = lang === 'en'
    ? {all:'All',journal:'Journals',conference:'Conferences',poster:'Posters',thesis:'Theses'}
    : {all:t.all,...kinds};
  const cards = projects.map(p => {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(p.folder)) throw new Error(`Invalid folder ${p.folder}`);
    const path = root + p.folder + '/';
    const href = projectLink(p, lang);
    if (p.githubId) {
      if (href !== 'https://github.com/DsLiner/' + p.name) throw Error('Check GitHub project link');
      return `      <li><a class="card repository" href="${escapeHtml(href)}">
        <div class="about">
          <span class="repo-label">GitHub <span aria-hidden="true">↗</span></span>
          <h3>${text(p.name)}</h3>
          <p>${text(p.description)}</p>
        </div>
      </a></li>`;
    }
    return `      <li><a class="card ${p.folder}" href="${escapeHtml(href)}">
        <img class="art" src="${path}assets/card-${lang}.webp" width="1120" height="904" alt="">
        <div class="about">
          <h3>${text(p.name)}</h3>
          <p>${text(p.description)}</p>${p.status ? `\n          <p class="state">${text(p.status)}</p>` : ''}
        </div>
      </a></li>`;
  });
  const buttons = Object.entries(groups).map(([type, name]) => {
    const n = publications.filter(p => type === 'all' || p.type === type).length;
    return n ? `      <button type="button" data-type="${type}" aria-pressed="${type === 'all'}">${escapeHtml(name)} <span>${n}</span></button>` : '';
  }).filter(Boolean);
  const years = [...new Set(publications.map(p => p.year))].sort((a,b) => b-a);
  const seen = new Set();
  function citation(p) {
    if (!(Object.hasOwn(kinds, p.type) && p.type !== 'all' && Number.isInteger(p.year))) {
      throw new Error(`Check publication type and year for ${text(p.title)}`);
    }
    const links = [];
    if (p.doi) links.push(['DOI', 'https://doi.org/' + p.doi]);
    if (p.pdf) links.push(['PDF', p.pdf]);
    if (p.url) links.push([text(p.source?.en === 'Program' ? t.program : p.source), p.url]);
    if (!links.length || seen.has(links[0][1])) throw new Error(`Missing or duplicate link for ${text(p.title)}`);
    seen.add(links[0][1]);
    const sources = links.map(([label, url]) => {
      if (new URL(url).protocol !== 'https:') throw new Error(`Check URL ${url}`);
      return `<a href="${escapeHtml(url)}" aria-label="${label} · ${text(p.title)}">${label}<span aria-hidden="true"> ↗</span></a>`;
    });
    const authors = text(p.authors).split(', ').map((name, i) => {
      const self = /^(김현근|hyun-?geun kim)$/i.test(name);
      return (self ? `<strong>${name}</strong>` : name) + (i < p.equal ? '*' : '');
    }).join(', ');
    const note = p.equal ? ` <span class="credit">(* ${text(t.credit)})</span>` : '';
    const title = text(p.title);
    const translation = (!ko && p.translation) ? `\n            <p><i>${text(t.translation)} · <span lang="en" dir="ltr">${text(p.translation)}</span></i></p>` : '';
    return `        <li class="entry" data-type="${p.type}" id="${citationId(p)}">
          <div>
            <h4 lang="${language(title)}" dir="auto"><a href="${escapeHtml(links[0][1])}">${title}</a></h4>${translation}
            <p><span lang="${language(authors)}" dir="ltr">${authors}</span>${note}</p>
            <p><span class="kind">${text(kinds[p.type])}</span> · <bdi lang="${language(text(p.venue))}">${text(p.venue)}</bdi></p>
          </div>
          <div class="sources">${sources.join(' ')}</div>
        </li>`;
  }
  const sections = years.map(year => `    <section class="year" aria-labelledby="y${year}">
      <h3 id="y${year}">${year}</h3>
      <ul>
${publications.filter(p => p.year === year).map(citation).join('\n')}
      </ul>
    </section>`);
  const name = getName(lang);
  const projectLabel = text(t.projects);
  const pubLabel = text(t.publications);
  const ipNav = text(ipLabels(lang).nav);
  const title = text(t.profileTitle);
  const a = t.analytics;
  const analytics = analyticsMeasurementId ? `
  <aside id="analytics-choice" aria-labelledby="analytics-heading" hidden>
    <div>
      <h2 id="analytics-heading" tabindex="-1">${text(a.heading)}</h2>
      <p>${text(a.explanation)} <a href="https://policies.google.com/privacy?hl=${lang}" target="_blank" rel="noopener noreferrer">${text(a.privacy)} ↗</a></p>
      <p role="status" hidden>${text(a.unavailable)}</p>
    </div>
    <div class="analytics-actions">
      <button type="button" id="analytics-no" data-withdraw="${text(a.withdraw)}">${text(a.decline)}</button>
      <button type="button" id="analytics-yes" data-keep="${text(a.keep)}">${text(a.accept)}</button>
    </div>
  </aside>` : '';
  return `<!DOCTYPE html>
<!-- Generated by render.mjs from content.json and locales/. -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${text(t.description)}">
${alternateLinks(lang)}
${discoveryMeta(lang)}
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/PretendardVariable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/pretendard.css">
<link rel="stylesheet" href="${root}assets/site.css?v=${styleVersion}">
<link rel="stylesheet" href="${root}assets/languages.css?v=${menuVersion}">
<script defer src="${root}assets/languages.js?v=${scriptVersion}"></script>
<script defer src="${root}assets/publications.js"></script>${analyticsMeasurementId ? `
<script defer src="${root}assets/analytics.js?v=${version('assets/analytics.js')}" data-measurement-id="${analyticsMeasurementId}"></script>` : ''}
</head>
<body>
<div class="page">
  <header id="top">
    <div>
      <div class="identity">
        <div class="byline" dir="ltr">
          <h1>${name}</h1>
          <a class="degree" href="${thesis.url}" title="${text(t.degree)}" aria-label="Ph.D. · ${text(t.degree)}">Ph.D.<span aria-hidden="true">↗</span></a>
        </div>
        <a href="https://github.com/DsLiner" dir="ltr">@DsLiner</a>
      </div>
      <p class="lead">${text(t.intro)}</p>
    </div>
    <nav aria-label="${text(t.nav)}">
      <a href="#projects">${projectLabel}</a>
      <a href="#publications">${pubLabel}</a>
      <a href="#ip" aria-label="${ipNav}"><span class="ip-long">${ipNav}</span><span class="ip-short" aria-hidden="true">IP</span></a>
      ${languageLink(lang)}
    </nav>
  </header>${analytics}
  <main>
  <section id="projects" aria-labelledby="project-title">
    <div class="section-head"><h2 id="project-title">${projectLabel}</h2></div>
    <ul class="projects">
${cards.join('\n')}
    </ul>
${guideLinks(lang)}
  </section>
  <section id="publications" aria-labelledby="pub-title">
    <div class="section-head">
      <h2 id="pub-title">${pubLabel}</h2>
      <div class="sources">
        <a href="${root}${feedName(lang)}" type="application/rss+xml">${text(t.rssLabel)}</a>
        <a href="https://orcid.org/0000-0002-9688-3199">ORCID<span aria-hidden="true"> ↗</span></a>
        <a href="https://scholar.google.com/citations?user=rq7bsrAAAAAJ&amp;hl=${lang}">Google Scholar<span aria-hidden="true"> ↗</span></a>
      </div>
    </div>
    <div class="filters" role="group" aria-label="${text(t.filter)}" hidden>
${buttons.join('\n')}
    </div>
${sections.join('\n')}
  </section>
${renderIP(lang)}
  </main>
  <footer>
    <a href="https://github.com/DsLiner" dir="ltr">GitHub · @DsLiner<span aria-hidden="true"> ↗</span></a>
    ${analyticsMeasurementId ? `<button type="button" id="analytics-settings" aria-controls="analytics-choice" aria-expanded="false" data-enabled="${text(a.enabled)}" data-disabled="${text(a.disabled)}" hidden>${text(a.settings)}</button>
    ` : ''}<a href="#top">${text(t.back)} ↑</a>
  </footer>
</div>
</body>
</html>
`;
}

const contact = 'rgdkdlel4@gmail.com';
const mail = ([subject, ...lines]) => escapeHtml('mailto:' + contact + '?subject=' + encodeURIComponent(subject) +
  '&body=' + encodeURIComponent(lines.join('\r\n')));

function renderDisk(lang) {
  const root = lang === 'en' ? '' : '../';
  const shared = root + '../';
  const t = locales[lang];
  const d = t.disk;
  const text = escapeHtml;
  const title = 'DiskCargo · ' + text(d.title);
  const legal = lang === 'ko' ? '#ko' : '';
  const paragraphs = lines => lines.map(s => `<p>${text(s)}</p>`).join('\n        ');
  const parts = [['files',d.manage,d.files,d.filesAlt], ['nas',d.nas,d.shares,d.nasAlt]];
  const part = ([name, heading, lines, alt], lazy) => `    <section class="part" id="${name}">
      <div>
        <h2>${text(heading)}</h2>
        ${paragraphs(lines)}
      </div>
      <figure>
        <img src="${root}assets/${name}-${lang}.webp" width="900" height="1476" alt="${text(alt)}"${lazy ? ' loading="lazy"' : ''}>
      </figure>
    </section>`;
  const actions = [
    `<p><a class="button" href="${mail(d.test.application)}">${text(d.test.apply)}</a></p>
          <p class="hint">${text(d.test.address)} <span class="address" dir="ltr">${contact.replace('@', '@<wbr>')}</span></p>`,
    `<p><a class="button quiet" href="https://play.google.com/apps/testing/app.diskcargo">${text(d.test.join)}</a></p>
          <p class="hint">${text(d.test.trouble)}</p>`,
    `<p><a class="button quiet" href="${mail(d.test.report)}">${text(d.test.feedback)}</a></p>
          <p class="hint">${text(d.test.stay)}</p>`];
  const facts = [[d.drive,d.plug], [d.safety,d.safeguards], [d.requirements,d.needs]];
  const app = {
    '@context':'https://schema.org', '@type':'MobileApplication',
    name:'DiskCargo', operatingSystem:'Android 8.0+', applicationCategory:'UtilitiesApplication',
    url:home + 'diskcargo/' + pathFor(lang), inLanguage:lang, description:d.description,
    author:{'@type':'Person', name:getName(lang), url:home + pathFor(lang)},
    image:home + 'diskcargo/assets/preview-' + lang + '.png'
  };
  const illustration = scene.replace('{{image}}', root + 'assets/phone-' + lang + '.webp')
    .replace('{{label}}', () => text(t.diskText));
  return `<!DOCTYPE html>
<!-- Generated by render.mjs from locales/ and diskcargo/scene.svg. -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${text(d.description)}">
${alternateLinks(lang,'diskcargo/')}
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${text(d.description)}">
<meta property="og:image" content="${home}diskcargo/assets/preview-${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:url" content="${home}diskcargo/${pathFor(lang)}">
<meta name="theme-color" content="#3f60f0">
<script type="application/ld+json">${JSON.stringify(app).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="${root}assets/base.css">
<link rel="stylesheet" href="${root}assets/home.css?v=${diskVersion}">
<link rel="preload" href="${shared}assets/PretendardVariable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${shared}assets/pretendard.css">
<link rel="stylesheet" href="${shared}assets/languages.css?v=${menuVersion}">
</head>
<body>
<div class="sky">
  <div class="wrap">
    <header class="top">
      <span class="brand" dir="ltr"><img src="${root}assets/logo.svg" alt="">DiskCargo</span>
      ${languageLink(lang)}
    </header>
    <div class="hero">
      <div class="say">
        <h1>${text(d.headline)}</h1>
        <p class="lead">${text(d.lead)}</p>
        <p class="status">${text(t.diskStatus)}</p>
        <p><a class="button" href="#test">${text(d.test.call)}</a></p>
      </div>
      <div class="scene">
${illustration}
      </div>
    </div>
  </div>
</div>
<main class="sea">
  <div class="wrap">
    <section class="test" id="test">
      <h2>${text(d.test.heading)}</h2>
      <div class="about">
        ${paragraphs(d.test.about).replace('{needs}', `<a href="#needs">${text(d.requirements)}</a>`)}
      </div>
      <ol role="list">
${d.test.steps.map(([heading, line], i) => `        <li${i === 2 ? ' id="feedback"' : ''}>
          <h3>${text(heading)}</h3>
          <p>${text(line)}</p>
          ${actions[i]}
        </li>`).join('\n')}
      </ol>
      <p class="hint">${text(d.test.privacy)}</p>
    </section>
${part(parts[0])}
    <section class="fold" id="fold">
      <h2>${text(d.fold).replace(/\S+-\S+/g, '<span>$&</span>')}</h2>
      <div class="phones">
${[['open',1500,1664], ['closed',822,1920]].map(([name, width, height], i) => `        <figure class="${name}">
          <div><img src="${root}assets/fold-${name}-${lang}.webp" width="${width}" height="${height}" alt="${text(d.foldAlts[i])}" loading="lazy"></div>
          <figcaption>${text(d.foldNames[i])}</figcaption>
        </figure>`).join('\n')}
      </div>
      <div class="points">
${d.folds.map(([heading, line]) => `        <div>
          <h3>${text(heading)}</h3>
          <p>${text(line)}</p>
        </div>`).join('\n')}
      </div>
    </section>
${part(parts[1], true)}
    <section class="dex">
      <div>
        <h2>${text(d.desktop)}</h2>
        ${paragraphs(d.steps)}
      </div>
      <figure>
        <img src="${root}assets/dex-${lang}.webp" width="1024" height="720" alt="${text(d.alt)}" loading="lazy">
        <figcaption>${text(d.caption)}</figcaption>
      </figure>
    </section>
    <div class="facts">
${facts.map(([heading, lines]) => `      <section${lines === d.needs ? ' id="needs"' : ''}>
        <h2>${text(heading)}</h2>
        ${paragraphs(lines)}
      </section>`).join('\n')}
    </div>
    <p class="price">${text(d.price)}</p>
  </div>
</main>
<footer>
  <div class="wrap">
    <nav>
      <a href="${root}privacy.html${legal}">${text(d.privacy)}</a>
      <a href="${root}terms.html${legal}">${text(d.terms)}</a>
      <a href="${engineLink(lang)}">${text(d.engine)}</a>
      <a href="mailto:${contact}" dir="ltr">${contact}</a>
      <a href="${shared}${pathFor(lang)}#projects">${text(d.other)}</a>
    </nav>
    <p>${text(d.trademarks)}</p>
  </div>
</footer>
</body>
</html>
`;
}

function renderReadme(lang) {
  const t = locales[lang];
  const r = t.readme;
  const labels = ipLabels(lang);
  const site = home + pathFor(lang);
  const switcher = languages.map(code => code === lang ? `**${t.language}**` :
    `[${locales[code].language}](${readme(code)})`).join(' · ');
  const entries = projects.map(p => {
    const href = new URL(projectLink(p,lang), site).href;
    if (p.githubId) {
      const label = value => escapeHtml(strings(value,lang)).replace(/[\\[\]*`_~]/g, '\\$&');
      return `### [${label(p.name)}](${href}) · GitHub\n\n${label(p.description)}`;
    }
    const status = p.status ? ` · ${strings(p.status,lang)}` : '';
    let extra = '';
    if (p.folder === 'diskcargo') extra = `\n\n[${t.disk.engine}](${engineLink(lang)})`;
    if (p === briefing) extra = `\n\n${t.briefingLanguage} · [English](${projectURL(p,'en')}) · [한국어](${projectURL(p,'ko')})`;
    return `### [${strings(p.name,lang)}](${href})${status}\n\n${strings(p.description,lang)}${extra}`;
  });
  const update = r.update.replace('{content}', '[`content.json`](content.json)')
    .replace('{locale}', '[`locales/' + lang + '.json`](locales/' + lang + '.json)')
    .replace('{build}', '`node render.mjs`');
  const legal = lang === 'ko' ? '#ko' : '';
  return `# ${getName(lang)} · [Ph.D.](${thesis.url})

${switcher}

**${t.intro}**

${t.bio}

[${r.home}](${site}) · [${t.projects}](${site}#projects) · [${t.publications}](${site}#publications) · [${labels.nav}](${site}#ip) · [@DsLiner](https://github.com/DsLiner)

## ${t.projects}

${entries.join('\n\n')}

## [${t.publications} (${publications.length})](${site}#publications)

${r.research}

[Ph.D. · ${t.university} (${thesis.year})](${thesis.url}) · [ORCID](https://orcid.org/0000-0002-9688-3199) · [Google Scholar](https://scholar.google.com/citations?user=rq7bsrAAAAAJ&hl=${lang})

## [${labels.title}](${site}#ip)

- **${t.ip.heading}** · [${labels.patents}](${site}#patents)${software.length ? `
- **${labels.work}** · [${labels.software}](${site}#copyrights)` : ''}

## ${r.guide}

${update}

${r.publish.replace('{main}', '`main`')}

${r.legal}

**${r.instructions}** · [English](docs/editing.md) · [한국어](docs/editing.ko.md)

[${t.disk.privacy}](${home}diskcargo/privacy.html${legal}) · [${t.disk.terms}](${home}diskcargo/terms.html${legal})
`;
}

if (!thesis || !briefing) throw new Error('Check the doctoral dissertation and AI Research Briefing records');
for (const code of languages) validate(locales.en, locales[code], code);
for (const code of languages) {
  const path = pathFor(code);
  mkdirSync(file('./' + path), {recursive:true});
  mkdirSync(file('diskcargo/' + path), {recursive:true});
  writeFileSync(file(path + 'index.html'), render(code));
  writeFileSync(file('diskcargo/' + path + 'index.html'), renderDisk(code));
  writeFileSync(file(readme(code)), renderReadme(code));
  writeFileSync(file(feedName(code)), renderFeed(code));
}
const canonicalUrls = publicUrls();
const sitemapXml = renderSitemap(canonicalUrls);
writeFileSync(file('sitemap.xml'), sitemapXml);
// Keep the bytes identical when testing sitemap retrieval under a second path.
writeFileSync(file('sitemap-pages.xml'), sitemapXml);
writeFileSync(file('sitemap.txt'), canonicalUrls.join('\n') + '\n');
// Advertise only the sitemaps regenerated with the current canonical URLs.
writeFileSync(file('robots.txt'), `User-agent: *
Allow: /
Sitemap: ${home}sitemap.xml
Sitemap: ${home}sitemap-pages.xml
`);

// Keep previously published URLs usable without maintaining more translations.
function redirectToEnglish(section) {
  const target = home + section;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<link rel="canonical" href="${target}">
<title>${section ? 'DiskCargo' : 'DsLiner'} · English</title>
<noscript><meta http-equiv="refresh" content="0;url=../"></noscript>
<script>location.replace('../' + location.search + location.hash);</script>
</head>
<body><a href="../">Continue in English</a></body>
</html>
`;
}

const formerPaths = ['ja','zh-CN','zh-TW','es','pt','fr','de','it','ru','tr','id','vi','th','hi','ar'];
for (const section of ['', 'diskcargo/']) {
  const redirect = redirectToEnglish(section);
  for (const path of formerPaths) {
    const dir = file(section + path + '/');
    mkdirSync(dir, {recursive:true});
    writeFileSync(new URL('index.html', dir), redirect);
  }
}

// Bookmarks and Play Console links predate the app rename. Serve the policy
// text directly on both paths, including the anchors used by Korean readers.
mkdirSync(file('diskferry/'), {recursive:true});
for (const name of ['privacy.html', 'terms.html']) {
  const html = readFileSync(file('diskcargo/' + name), 'utf8');
  writeFileSync(file('diskferry/' + name), html
    .replaceAll('href="assets/', 'href="../diskcargo/assets/')
    .replaceAll('src="assets/', 'src="../diskcargo/assets/')
    .replace('href="./"', 'href="../diskcargo/"'));
}
for (const suffix of ['', 'ko', ...formerPaths]) {
  const lang = suffix === 'ko' ? 'ko' : 'en';
  const target = home + 'diskcargo/' + pathFor(lang);
  const dir = file('diskferry/' + (suffix ? suffix + '/' : ''));
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html', dir), `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DiskCargo</title>
<link rel="canonical" href="${target}">
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<script>location.replace('${target}' + location.search + location.hash);</script>
</head>
<body><a href="${target}">${lang === 'ko' ? 'DiskCargo 소개로 이동' : 'Continue to DiskCargo'}</a></body>
</html>
`);
}

// Preserve the old briefing URLs, including links with a paper ID.
for (const [suffix, lang] of [['', 'en'], ['ko/', 'ko'], ['preview/', 'ko']]) {
  const url = projectURL(briefing, lang);
  const target = escapeHtml(url);
  const title = escapeHtml(strings(briefing.name,lang));
  const dir = file('ai-briefing/' + suffix);
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html', dir), `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<link rel="canonical" href="${target}">
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<script>
  const url = new URL(document.querySelector('link[rel="canonical"]').href);
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang');
  if (lang === 'en' || lang === 'ko') url.searchParams.set('lang', lang);
  const id = params.get('paper');
  if (/^(?:[0-9]{4}\\.[0-9]{4,5}(?:v[0-9]+)?|vllm:[a-z0-9-]+)$/.test(id)) {
    url.pathname = '/paper/' + encodeURIComponent(id);
  } else if (['trending', 'saved'].includes(params.get('scope'))) {
    url.searchParams.set('scope', params.get('scope'));
    if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(params.get('date'))) url.searchParams.set('date', params.get('date'));
  }
  url.hash = location.hash;
  location.replace(url.href);
</script>
</head>
<body><a href="${target}">${title}</a></body>
</html>
`);
}
