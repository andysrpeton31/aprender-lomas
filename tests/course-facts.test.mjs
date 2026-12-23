import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {courseFacts,normalizeModality} from "../src/data/courseFacts.ts";
test("normalize every course modality and duration without inventing hours",()=>{
 const courses=Object.assign({},...readdirSync(new URL("../src/data/details/",import.meta.url)).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(new URL("../src/data/details/"+p,import.meta.url),"utf8")).courses||{}));
 const facts=Object.values(courses).map(courseFacts);
 assert.equal(facts.length,526);assert.equal(facts.filter(f=>f.modality==="Presencial").length,502);assert.equal(facts.filter(f=>f.modality==="Virtual").length,24);
 assert.equal(facts.filter(f=>f.hours!==null).length,393);assert.equal(facts.filter(f=>f.durationStatus==="En definición").length,125);assert.equal(facts.filter(f=>f.durationStatus==="No informada").length,8);
 assert.equal(normalizeModality(undefined),"No informada");
 assert.ok(facts.filter(f=>f.durationStatus!=="Informada").every(f=>f.hours===null));
});
