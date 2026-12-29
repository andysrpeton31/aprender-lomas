import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {courseFacts} from "../src/data/courseFacts.ts";
import {courseEdition} from "../src/data/courseEditions.ts";
const root=new URL("../src/data/",import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),"utf8"));
const data=read("catalog.json"), audit=read("curation-2027.json"), localities=read("localities.json");
const chunks=readdirSync(new URL("details/",root)).filter(f=>f.endsWith(".json")).sort().map(f=>read("details/"+f));
const courses=Object.assign({},...chunks.map(c=>c.courses||{})), institutions=Object.assign({},...chunks.map(c=>c.institutions||{}));
test("2027 curated rows are complete and traceable; prior years and public source URLs are retained",()=>{
 assert.equal(audit.courses.length,95);assert.equal(audit.institutions.length,28);
 assert.equal(data.courses.filter(c=>courseEdition(c)===2027).length,95);
 assert.equal(data.courses.filter(c=>courseEdition(c)===2026).length,414);
 assert.equal(new Set(audit.courses.map(r=>r.row)).size,95);
 for(const row of audit.courses){
  const c=data.courses.find(c=>c.url===row.url),d=courses[row.url],site=institutions[row.institutionUrl];
  assert.equal(c.curation.slug,row.slug);assert.equal(c.curation.row,row.row);
  assert.equal(courseEdition(c),2027);assert.equal(d.institutionUrl,row.institutionUrl);
  assert.ok(d.description.join("").trim());assert.ok(d.sections.some(s=>/requisitos/i.test(s.title)&&s.body));
  assert.equal(courseFacts(d).modality,"Presencial");assert.ok(localities[site.subtitle].courses.includes(c.url));
  assert.ok(site.courseUrls.includes(c.url));
  if(row.action==="nueva")assert.equal(c.url,"#/cursos/"+row.slug);
  else assert.ok(c.url.startsWith(data.source));
  if(row.previousEdition)assert.ok(data.courses.some(c=>c.url===row.previousEdition&&courseEdition(c)===2026));
 }
 for(const row of audit.institutions){
  const i=data.institutions.find(i=>i.url===row.url),d=institutions[row.url],locations=data.locations.filter(l=>l.url===row.url);
  assert.equal(i.curation.slug,row.slug);assert.equal(locations.length,1);
  assert.equal(locations[0].locality,d.subtitle);
  assert.equal(locations[0].address,d.contacts.find(c=>c.label==="Dirección").value);
  assert.ok(Number.isFinite(locations[0].lat)&&Number.isFinite(locations[0].lng));
 }
 const theater=audit.courses.find(r=>r.slug==="teatro-2027");
 assert.equal(courseFacts(courses[theater.url]).hours,3072);
 const annex=audit.institutions.find(r=>r.slug==="escuela-de-arte-dramatico-del-municipio-anexo");
 assert.equal(instutionsCount(annex.url),7);
 assert.equal(data.locations.find(l=>l.url===annex.url).address,"Acevedo Nº1864 - Banfield");
 assert.ok(localities["Parque Barón"].courses.length>0);
});
function instutionsCount(url){return audit.courses.filter(c=>c.institutionUrl===url).length}
