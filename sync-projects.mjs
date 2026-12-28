// Reconcile public projects by repository ID. No tokens, clones or uploaded code.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

const owner = 'DsLiner';
const ownerId = 11765997;
const siteId = 1513835323;
const profileId = 1515311128;
// Already public on 2026-12-29 KST. Curated cards are maintained separately.
// Deliberately no created_at cutoff. A newly public project may be years old.
const existing = new Set([
  35535220, 56905072, 62573397, 75603266, 76215035, 77628624,
  100205212, 156882472, 419973594, 884651070, 885771880, 910814386,
  913680689, 972006630, 1068307582, 1075036923, 1077447013, 1153479407,
  1487226189, 1504564051, siteId, 1513842796, 1513911127, profileId
]);
const repoURL = name => 'https://github.com/' + owner + '/' + name;
const json = file => JSON.parse(readFileSync(file, 'utf8'));

async function github(path) {
  const response = await fetch('https://api.github.com' + path, {
    headers: {Accept:'application/vnd.github+json', 'User-Agent':'DsLiner-portfolio'},
    signal: AbortSignal.timeout(25000), redirect:'error'
  });
  if (!response.ok) throw new Error('Public repository scan failed (' + response.status + ')');
  return response.json();
}

export async function listPublic(get = github) {
  const all = [];
  for (let page = 1; ; page++) {
    const rows = await get('/users/' + owner + '/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=' + page);
    if (!Array.isArray(rows) || rows.length > 100) throw Error('Invalid repository page');
    all.push(...rows);
    if (rows.length < 100) return all;
  }
}

function publicIndex(rows) {
  const index = new Map();
  for (const r of rows) {
    if (r.private !== false || r.visibility !== 'public' || r.owner?.id !== ownerId || r.owner.login !== owner)
      throw Error('Expected only public repositories owned by DsLiner');
    if (!Number.isSafeInteger(r.id) || r.id < 1 || index.has(r.id) ||
        typeof r.name !== 'string' || !/^[a-zA-Z0-9_.-]{1,100}$/.test(r.name) || ['.', '..'].includes(r.name) ||
        r.html_url !== repoURL(r.name) || ![r.fork,r.archived,r.disabled].every(v=>typeof v === 'boolean'))
      throw Error('Incomplete or duplicate GitHub repository metadata');
    index.set(r.id,r);
  }
  if (index.get(siteId)?.name !== 'dsliner.github.io' || index.get(profileId)?.name !== owner)
    throw Error('Incomplete public list or changed destination');
  return index;
}

function summary(copy) {
  const result = {};
  for (const lang of ['en','ko']) {
    const v = copy?.[lang];
    if (typeof v !== 'string' || !v.trim() || v.length > 240 ||
        /[\x00-\x1f\x7f<>]|https?:\/\/|www\.|^\s*(?:[#>*+-]|\d+[.)])\s/i.test(v) ||
        (lang==='ko' ? !/[가-힣]/.test(v) : !/[a-z]/i.test(v) || /[가-힣]/.test(v)))
      throw Error('Supply a short plain-text ' + lang + ' summary');
    result[lang]=v.trim();
  }
  return result;
}

// Always retain manual projects. Only the fields owned by the sync may change.
export function plan(projects, rows) {
  const repos = publicIndex(rows);
  const manual = projects.filter(p=>!p.githubId);
  const managed = projects.filter(p=>p.githubId);
  const tracked = new Set(managed.map(p=>p.githubId));
  if (tracked.size !== managed.length) throw Error('Duplicate managed project');
  const manualLinks = new Set(manual.flatMap(p=>Object.values(p.url || {}))
    .map(link=>link.split(/[?#]/)[0].replace(/\/$/,'').toLowerCase()));
  const included = r => !existing.has(r.id) && !r.fork && !r.disabled && !r.archived &&
    !manualLinks.has(repoURL(r.name).toLowerCase());
  const add = [...repos.values()].filter(r => included(r) && !tracked.has(r.id))
    .map(r=>({id:r.id,name:r.name,url:r.html_url})).sort((a,b)=>b.id-a.id);
  const hide = [], rename = [];
  const kept = [];
  for (const p of managed) {
    if (p.folder !== 'gh-' + p.githubId || p.url?.en !== repoURL(p.name) || p.url?.ko !== p.url.en)
      throw Error('Review manual changes to managed project');
    const r = repos.get(p.githubId);
    if (!r || !included(r)) {
      hide.push(p.githubId);
      continue;
    }
    if (r.name !== p.name) rename.push({id:p.githubId,name:r.name});
    kept.push({...p,name:r.name,url:{en:r.html_url,ko:r.html_url}});
  }
  return {add, hide, rename, build(copy = {}) {
    const next = add.map(({id,name,url})=>({
      githubId:id, folder:'gh-'+id, name, url:{en:url,ko:url}, description:summary(copy[id])
    }));
    const result=[...manual,...next,...kept];
    if (new Set(result.map(p=>p.folder)).size !== result.length) throw Error('Project folder collision');
    return result;
  }};
}

async function run() {
  const {values:{apply,copy,source}} = parseArgs({options:{
    apply:{type:'boolean'}, copy:{type:'string'}, source:{type:'string'}
  }});
  const path = new URL('./content.json',import.meta.url);
  const content=json(path);
  const scan = async () => plan(content.projects, source ? json(source) : await listPublic());
  const change=await scan();
  const {add,rename,hide}=change;
  console.log(JSON.stringify({add,rename,hide},null,2));
  if (!apply || !(add.length || rename.length || hide.length)) return;
  if (hide.length) {
    // Never remove a project on a partial response. Require a second, live read.
    const again=plan(content.projects, await listPublic());
    if (JSON.stringify(change)!==JSON.stringify(again)) throw Error('Public list changed. Recheck before writing');
  }
  content.projects=change.build(copy ? json(copy) : {});
  writeFileSync(path,JSON.stringify(content,null,2)+'\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
