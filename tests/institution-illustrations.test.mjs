import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
const catalogue=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url)));
const map=JSON.parse(readFileSync(new URL('../src/data/institutionIllustrations.json',import.meta.url)));
test('each catalogue institution has a stable and valid WebP illustration',()=>{
 assert.deepEqual(Object.keys(map).sort(),catalogue.institutions.map(i=>i.url.split('/').at(-1)).sort());
 for(const name of new Set(Object.values(map))){
  assert.match(name,/^sede-\d+-\d+\.webp$/);
  const path=new URL('../public/instituciones/'+name,import.meta.url),buffer=readFileSync(path);
  assert.equal(buffer.toString('ascii',0,4),'RIFF');
  assert.equal(buffer.toString('ascii',8,12),'WEBP');
  assert.ok(statSync(path).size<150000,name);
 }
});
test('known shared addresses use the same illustration',()=>{
 for(const [a,b] of [[9,41],[26,42],[48,51]])assert.equal(map[catalogue.institutions[a].url.split('/').at(-1)],map[catalogue.institutions[b].url.split('/').at(-1)]);
});

test('all course details resolve to their institution illustration',()=>{
 const directory=new URL('../src/data/details/',import.meta.url);
 const details=Object.assign({},...readdirSync(directory).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(new URL(f,directory))).courses||{}));
 for(const course of catalogue.courses){
  const institution=details[course.url]?.institutionUrl;
  assert.ok(institution&&map[institution.split('/').at(-1)],course.url);
 }
});
