import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildHelpEntries,searchHelp,faqGroups} from '../src/data/faq.ts';
const source=JSON.parse(readFileSync(new URL('../src/data/details/meta.json',import.meta.url),'utf8')).faq;
const entries=buildHelpEntries(source);
test('help topics retain every published question and add seven practical entries',()=>{
 assert.equal(entries.length,source.length+7);
 assert.equal(faqGroups.length,4);
 assert.ok(source.every(f=>entries.some(e=>e.sourceQuestion===f.question)));
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 assert.ok(entries.every(e=>e.answer.length&&faqGroups.some(g=>g.id===e.group)));
 assert.ok(entries.filter(e=>e.link).every(e=>e.link.href.startsWith('#/')));
});
test('help searches tolerate typos and support category and clear states',()=>{
 assert.equal(searchHelp(entries,'in').length,entries.length);
 assert.ok(searchHelp(entries,'inscrpcion').some(e=>e.id==='inscribirme'));
 assert.ok(searchHelp(entries,'HORAS').some(e=>e.id==='duracion'));
 assert.equal(searchHelp(entries,'','cursada').length,3);
 assert.equal(searchHelp(entries,'zzzz12345').length,0);
});
