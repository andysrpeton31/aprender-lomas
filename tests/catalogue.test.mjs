import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
const catalogue=JSON.parse(readFileSync(new URL("../src/data/catalog.json",import.meta.url),"utf8"));
test("catalogue matches published course count and contains no duplicate URLs",()=>{
 assert.equal(catalogue.courses.length,catalogue.declared.courses);
 assert.equal(new Set(catalogue.courses.map(c=>c.url)).size,catalogue.courses.length);
});
test("each course references an existing category and source URL",()=>{
 const names=new Set(catalogue.categories.map(c=>c.name));
 for(const course of catalogue.courses) {
  assert.ok(names.has(course.category)); assert.ok(course.name&&course.institution);
  assert.ok(course.url.startsWith(catalogue.source)||(course.curation&&course.url==="#/cursos/"+course.curation.slug));
 }
});
test("coordinates, institution entries and featured courses are real source records",()=>{
 assert.equal(catalogue.categories.length,26);
 assert.ok(catalogue.locations.length>0);
 for(const l of catalogue.locations) assert.ok(l.lat<-34&&l.lat>-35&&l.lng<-58&&l.lng>-59&&catalogue.institutions.some(i=>i.url===l.url&&(i.url.startsWith(catalogue.source)||(i.curation&&i.url==="#/instituciones/"+i.curation.slug))));
 assert.ok(catalogue.featured.every(u=>catalogue.courses.some(c=>c.url===u)));
});
const { readdirSync }=await import("node:fs");
const detailDir=new URL("../src/data/details/",import.meta.url);
const details={courses:{},institutions:{},faq:[],errors:[]};
for(const file of readdirSync(detailDir).filter(f=>f.endsWith(".json"))){
 const chunk=JSON.parse(readFileSync(new URL(file,detailDir),"utf8"));
 Object.assign(details.courses,chunk.courses);Object.assign(details.institutions,chunk.institutions);
 if(chunk.faq)details.faq=chunk.faq;if(chunk.errors)details.errors=chunk.errors;
}
test("all public detail pages are represented and link to known institutions",()=>{
 assert.equal(Object.keys(details.courses).length,catalogue.courses.length);
 assert.equal(Object.keys(details.institutions).length,catalogue.institutions.length);
 assert.equal(details.errors.length,0);
 for(const c of catalogue.courses){
   const d=details.courses[c.url];assert.ok(d?.name);
   assert.ok(!d.institutionUrl||details.institutions[d.institutionUrl],c.url);
   assert.ok(d.sections.every(s=>s.title&&s.body&&!/^[-–—] horas$/.test(s.body)));
 }
});
test("all locality records reference real catalogue courses",()=>{
 const localities=JSON.parse(readFileSync(new URL("../src/data/localities.json",import.meta.url),"utf8"));
 const urls=new Set(catalogue.courses.map(c=>c.url));
 assert.equal(Object.keys(localities).length,catalogue.localities.length);
 for(const l of Object.values(localities))for(const url of l.courses)assert.ok(urls.has(url),url);
 assert.deepEqual(new Set(Object.values(localities).flatMap(l=>l.courses)),urls);
});
test("FAQ contains source answers and missing data stays conditional",()=>{
 assert.ok(details.faq.length>=8);assert.ok(details.faq.every(f=>f.question&&f.answer.length));
 assert.ok(Object.values(details.courses).some(c=>c.sections.some(s=>s.title.includes("Duración")&&/\d/.test(s.body))));
 assert.ok(Object.values(details.courses).some(c=>!c.sections.some(s=>s.title.includes("Duración")&&/\d/.test(s.body))));
});
test("all retained course descriptions are present and source links are valid",()=>{
 for(const c of catalogue.courses){
  const d=details.courses[c.url];
  assert.ok(d.description.length&&d.description.every(p=>typeof p==="string"&&p.trim().length>0),c.url);
  assert.ok(d.institutionUrl&&details.institutions[d.institutionUrl],c.url);
  for(const link of d.enrollmentLinks||[])assert.ok(/^https?:\/\//.test(link.url)&&!link.url.endsWith("/-"),c.url);
  for(const contact of d.contacts)if(contact.url)assert.ok(/^https?:\/\//.test(contact.url),c.url);
 }
 const mushroom=catalogue.courses.find(c=>c.id==="cultivo-de-hongos-comestibles-actividades-agropecu");
 assert.match(details.courses[mushroom.url].description.join(" "),/manejo de sustratos/);
 assert.match(details.courses[mushroom.url].description.join(" "),/alto valor nutricional/);
 assert.equal(Object.values(details.courses).filter(d=>d.sections.some(s=>s.title==="Duración del estudio"&&/^\d+(?:[.,]\d+)? horas?$/.test(s.body))).length,424);
 assert.equal(Object.values(details.courses).filter(d=>d.sections.some(s=>s.title==="Requisitos mínimos de acceso")).length,511);
});
