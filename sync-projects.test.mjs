import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,listPublic} from './sync-projects.mjs';

function repo(id,name,extra={}) {
  return {id, name, owner:{id:11765997,login:'DsLiner'}, private:false, visibility:'public',
    html_url:'https://github.com/DsLiner/'+name, fork:false, archived:false, disabled:false, ...extra};
}
const base=[repo(1513835323,'dsliner.github.io'),repo(1515311128,'DsLiner'),repo(35535220,'old-name-changed')];
const manual=[{folder:'ai-briefing'},{folder:'diskferry'}];
const project=repo(10,'My_Repo.v2',{created_at:'2011-01-01',description:'ignored metadata'});
const labels={10:{ko:'연구 노트를 정리합니다.',en:'Organize research notes.'}};

test('only new public original projects, regardless of creation date',()=>{
  const change=plan(manual,[...base,repo(20,'fork',{fork:true}),repo(30,'archive',{archived:true}),
    repo(40,'disabled',{disabled:true}),project]);
  assert.deepEqual(change.add.map(r=>r.id),[10]);
  const projects=change.build(labels);
  assert.deepEqual(projects.slice(0,2),manual);
  assert.deepEqual(projects[2].description,labels[10]);
  assert.deepEqual(projects[2].url,{ko:project.html_url,en:project.html_url});
  assert.deepEqual(plan(projects,[...base,project]).build(),projects);
  const curated=[...manual,{folder:'mine',url:{en:project.html_url+'/'}}];
  assert.deepEqual(plan(curated,[...base,project]).build(),curated);
});

test('retain descriptions across renames and withdraw only managed cards',()=>{
  const current=plan(manual,[...base,project]).build(labels);
  const change=plan(current,[...base,repo(10,'Renamed')]);
  assert.equal(change.add.length,0);
  assert.equal(change.rename.length,1);
  const after=change.build();
  assert.equal(after[2].url.ko,'https://github.com/DsLiner/Renamed');
  assert.deepEqual(after[2].description,labels[10]);
  assert.deepEqual(plan(after,base).build(),manual);
  assert.deepEqual(plan(after,[...base,repo(10,'Renamed',{archived:true})]).build(),manual);
  assert.throws(()=>plan([...manual,{...after[2],folder:'custom'}],base));
});

test('refuse incomplete, duplicate, non-public or wrong-owner input',()=>{
  for(const extra of [{private:true},{visibility:'internal'},{owner:{id:888,login:'DsLiner'}},
    {html_url:'https://example.org/'},{name:'../test'},{fork:undefined}]) {
    assert.throws(()=>plan(manual,[...base,{...project,...extra}]));
  }
  assert.throws(()=>plan(manual,[]));
  assert.throws(()=>plan(manual,[...base,project,project]));
  const change=plan(manual,[...base,project]);
  for(const en of ['<script>','Bad\nvalue','https://example.org','번역 누락','']) {
    assert.throws(()=>change.build({10:{en,ko:'소개'}}));
  }
  assert.throws(()=>change.build());
});

test('read every page, propagate failures without a partial result',async()=>{
  const first=Array.from({length:100},(_,index)=>repo(1000+index,'example-'+index));
  const all=await listPublic(async path=>path.endsWith('page=1') ? first : base);
  assert.equal(all.length,103);
  await assert.rejects(listPublic(async path=>{
    if(path.endsWith('page=1')) return first;
    throw Error('service unavailable');
  }),/service unavailable/);
});
