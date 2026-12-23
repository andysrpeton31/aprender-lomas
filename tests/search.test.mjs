import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {suggest,searchScore,isSearchReady,normalizeSearch} from '../src/data/search.ts';
const data=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url),'utf8'));
const entries=[
 ...data.categories.map(c=>({id:c.url,kind:'category',title:c.name,href:c.url})),
 ...data.localities.map(c=>({id:c,kind:'locality',title:c,href:c})),
 ...data.institutions.map(c=>({id:c.url,kind:'institution',title:c.name,href:c.url})),
 ...data.courses.map(c=>({id:c.id,kind:'course',title:c.name,href:c.url}))
];
test('autocompletion starts after three meaningful characters',()=>{
 assert.equal(isSearchReady('h o'),false);
 assert.deepEqual(suggest('ho',entries),[]);
 assert.equal(isSearchReady('hon'),true);
 assert.match(suggest('hon',entries)[0].title,/Hongos/i);
});
test('category, locality and institution suggestions preserve the original entity type',()=>{
 assert.equal(suggest('gastrnomia',entries)[0].kind,'category');
 assert.equal(suggest('gastrnomia',entries)[0].title,'Gastronomía');
 assert.equal(suggest('banfiled',entries)[0].title,'Banfield');
 assert.equal(suggest('banfiled',entries)[0].kind,'locality');
 assert.equal(suggest('cfl 411',entries)[0].kind,'institution');
 assert.match(suggest('cfl 411',entries)[0].title,/411/);
});
test('course lookup admits transposition, deletion, accents and case',()=>{
 assert.ok(suggest('hognos',entries).some(r=>r.kind==='course'&&r.title.includes('Hongos')));
 assert.equal(suggest('ORQUIDEAS',entries)[0].kind,'course');
 assert.match(suggest('orquideas',entries)[0].title,/Orquídeas/);
 assert.equal(normalizeSearch('Informática'),'informatica');
 assert.equal(searchScore('Informática','INFORMATICA'),0);
 assert.ok(Number.isFinite(searchScore('cocna','Cocina Saludable')));
});
test('irrelevant text has no matches and suggestions are capped with distinct ids',()=>{
 assert.deepEqual(suggest('zzzz-no-course-12345',entries),[]);
 const results=suggest('coc',entries);
 assert.ok(results.length>0&&results.length<=8);
 assert.equal(new Set(results.map(r=>r.id)).size,results.length);
});
