import test from 'node:test';
import assert from 'node:assert/strict';
import {genealogy,peoples,ancestry,searchPeople,references,sources} from '../src/data.js';
test('genealogy has unique IDs and valid parent links',()=>{assert.equal(new Set(genealogy.map(n=>n.id)).size,genealogy.length);for(const n of genealogy){assert.ok(n.ref);if(n.parent){assert.ok(genealogy.some(g=>g.id===n.parent));assert.equal(ancestry(n.id)[0].id,'adam');}}});
test('Cush lineage is textual and Ham is parent',()=>{assert.equal(ancestry('cush').at(-2).id,'ham');assert.equal(ancestry('cush').at(-3).id,'noah');assert.equal(ancestry('esau').at(-2).id,'isaac');});
test('people and references resolve',()=>{for(const p of peoples){assert.ok(p.refs.length);if(p.ancestor)assert.ok(genealogy.find(g=>g.id===p.ancestor));for(const s of p.historySources)assert.ok(sources[s]);}assert.ok(references.length>0);assert.ok(searchPeople('Numbers 12:1').some(p=>p.id==='cushites'));assert.ok(searchPeople('Kush').some(p=>p.id==='cushites'));assert.ok(searchPeople('', 'Tribe').every(p=>p.category==='Tribe'));});
import {mapSvg} from '../src/atlas.js';
test('Numbers 26 entries and their nested branches resolve',()=>{
 const clans=searchPeople('','Clan'),tribes=searchPeople('','Tribe');
 assert.equal(clans.length,65);
 assert.equal(tribes.length,14);
 assert.equal(new Set(peoples.map(p=>p.id)).size,peoples.length);
 for(const c of clans){
   const t=tribes.find(t=>t.id===c.tribe);
   assert.ok(t.clans.includes(c.id));
   assert.ok(ancestry(c.id).some(n=>n.id===t.ancestor));
 }
 assert.equal(clans.filter(c=>c.name==='Hezronites').length,2);
 assert.equal(ancestry('manasseh-hepherites').at(-2).name,'Gileadites');
 assert.equal(ancestry('ephraim-eranites').at(-2).name,'Shuthelahites');
});
test('map includes country outlines and the selected group at each zoom',()=>{
 for(const p of peoples.filter(x=>x.location))for(const zoom of [1,2,4,8,16]){
  const svg=mapSvg(p,zoom);
  assert.match(svg,/<title>Egypt<\/title>/);
  assert.ok(svg.includes('pin active'));
  assert.doesNotMatch(svg,/NaN|undefined/);
 }
});
