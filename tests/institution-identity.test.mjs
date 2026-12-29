import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {institutionIdentity} from '../src/data/institutionIdentity.ts';
import {editorialName} from '../src/data/courseEditions.ts';
const root=new URL('../src/data/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('catalog.json',root),'utf8'));
const details=Object.assign({},...readdirSync(new URL('details/',root)).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(readFileSync(new URL('details/'+p,root),'utf8')).institutions||{}));

test('all 71 institutional records retain source identity with curated annex',()=>{
 const counts=new Map();
 for(const institution of catalog.institutions){
  const detail=details[institution.url];
  const identity=institutionIdentity(institution,detail,catalog.locations);
  assert.equal(identity.name,editorialName(detail.name));
  assert.ok(identity.site, institution.name);
  counts.set(identity.site,(counts.get(identity.site)||0)+1);
 }
 assert.deepEqual(Object.fromEntries(counts),{
  'Sede principal':56,'Subsede Centenario':1,'Anexo N.º 3031 – Villa Urbana – CTA':1,
  'Subsede Manos Solidarias':1,'Subsede Iparraguirre':1,'Anexo Antártida Argentina':1,
  'Subsede Dragado y Balizamiento':1,'Subsede Centro Cultural Roberto Arlt':1,
  'Subsede Homero':1,'Subsede ADIC':1,'Subsede Cáritas':1,'Subsede Estevez':1,
  'Subsede Libremente':1,'Subsede San José':1,'Anexo Mascagni':1,'E.E.S. Técnica N° 7':1
 });
});
test('unknown site is not silently classified as principal',()=>{
 assert.deepEqual(institutionIdentity({name:'Institución sin datos',url:'example'}),{name:'Institución sin datos',site:''});
});
