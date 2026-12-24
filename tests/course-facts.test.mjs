import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {courseFacts,normalizeModality} from "../src/data/courseFacts.ts";
test("normalize every course modality and duration without inventing hours",()=>{
 const courses=Object.assign({},...readdirSync(new URL("../src/data/details/",import.meta.url)).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(new URL("../src/data/details/"+p,import.meta.url),"utf8")).courses||{}));
 const facts=Object.values(courses).map(courseFacts);
 assert.equal(facts.filter(f=>f.costStatus==="No arancelado").length,48);assert.equal(facts.filter(f=>f.costStatus==="No informado").length,484);assert.ok(facts.filter(f=>f.costStatus==="No informado").every(f=>f.costSource===null));assert.equal(courseFacts({description:["Aprendé a calcular costos de producción."]}).costStatus,"No informado");
 assert.equal(facts.length,532);assert.equal(facts.filter(f=>f.modality==="Presencial").length,508);assert.equal(facts.filter(f=>f.modality==="Virtual").length,24);
 assert.equal(facts.filter(f=>f.hours!==null).length,399);assert.equal(facts.filter(f=>f.durationStatus==="En definición").length,125);assert.equal(facts.filter(f=>f.durationStatus==="No informada").length,8);
 assert.equal(normalizeModality(undefined),"No informada");
 assert.ok(facts.filter(f=>f.durationStatus!=="Informada").every(f=>f.hours===null));
});
