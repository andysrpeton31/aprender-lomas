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
  assert.ok(course.url.startsWith(catalogue.source));
 }
});
test("coordinates, institution entries and featured courses are real source records",()=>{
 assert.equal(catalogue.categories.length,26);
 assert.ok(catalogue.locations.length>0);
 for(const l of catalogue.locations) assert.ok(l.lat<-34&&l.lat>-35&&l.lng<-58&&l.lng>-59&&l.url.startsWith(catalogue.source));
 assert.ok(catalogue.featured.every(u=>catalogue.courses.some(c=>c.url===u)));
});
