import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {phoneMethods} from '../src/data/contactMethods.ts';
import {courseEdition,latestEdition} from '../src/data/courseEditions.ts';
test('contact numbers never combine, and chat is only offered when WhatsApp is published',()=>{
 const phones=phoneMethods({label:'Teléfono',value:'11 4472-5095 / 15 5963-6776'});
 assert.deepEqual(phones.map(p=>p.tel),['+541144725095','+5491159636776']);
 assert.equal(phones[0].mobile,false);assert.equal(phones[1].mobile,true);
 assert.ok(phones.every(p=>!p.whatsapp));
 assert.equal(phoneMethods({label:'WhatsApp',value:'11 5963-6776'})[0].whatsapp,'https://wa.me/5491159636776');
 assert.equal(phoneMethods({label:'Teléfono',value:'Sin datos'}).length,0);
});
test('edition banner is based only on explicit source years and advances when a new edition is present',()=>{
 const courses=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url),'utf8')).courses;
 assert.equal(latestEdition(courses),2026);assert.equal(courses.filter(c=>courseEdition(c)===2026).length,414);
 assert.equal(courseEdition({name:'Curso de Oficios'}),null);
 assert.equal(latestEdition([...courses,{name:'Curso de Oficios 2027'}]),2027);
});
