import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {emptyFilters,filterCount,matchesFilters} from "../src/data/filters.ts";
import {parseRequirements} from "../src/data/requirements.ts";
const data=JSON.parse(readFileSync(new URL("../src/data/catalog.json",import.meta.url),"utf8"));
const localities=JSON.parse(readFileSync(new URL("../src/data/localities.json",import.meta.url),"utf8"));
test("filter union within multi-selection, intersection between groups",()=>{
 const f={...emptyFilters(),area:["Gastronomía","Informática"],locality:"Banfield"};
 const matches=data.courses.filter(c=>matchesFilters(c,f,localities));
 assert.ok(matches.length>0);assert.ok(matches.every(c=>f.area.includes(c.category)&&localities.Banfield.courses.includes(c.url)));
 assert.equal(filterCount(f),3);
 assert.equal(data.courses.filter(c=>matchesFilters(c,emptyFilters(),localities)).length,532);
});
test("source requirements split explicit markers and normalize known equivalent fields",()=>{
 const t='Para poder participar: * Celular con whatsapp * Acceso a internet * Instalación de plataforma de videoconferencia (zoom, google meet, jitsi meet) * Tener cuenta de correo electrónico "gmail"';
 const r=parseRequirements(t);
 assert.equal(r.intro,"Para poder participar:");
 assert.deepEqual(r.items.map(i=>i.icon),["smartphone","wifi","videocam","mail"]);
 assert.equal(parseRequirements("Primaria ó EGB Terminada.").items[0].text,"Primaria o EGB completa");
 assert.equal(parseRequirements("Mayores de 18 años con título secundario.").items.length,2);
});

import {requirementsCatalog} from "../src/data/requirementsCatalog.ts";
import {readdirSync} from "node:fs";
test("all retained courses audited and every published requirements field explicitly mapped",()=>{
 const courses=Object.assign({},...readdirSync(new URL("../src/data/details/",import.meta.url)).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(new URL("../src/data/details/"+p,import.meta.url),"utf8")).courses||{}));
 const bodies=Object.values(courses).flatMap(c=>c.sections.filter(s=>/requisitos/i.test(s.title)).map(s=>s.body));
 assert.equal(Object.keys(courses).length,532);assert.equal(bodies.length,494);assert.equal(new Set(bodies).size,77);
 for(const body of bodies){assert.ok(Object.hasOwn(requirementsCatalog,body),body);assert.ok(parseRequirements(body).items.length)}
 assert.equal(parseRequirements("SECUNDARIO COMPLETO O MAYOR 25 AÑOS").items.length,1);
});
