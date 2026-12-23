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
 assert.equal(data.courses.filter(c=>matchesFilters(c,emptyFilters(),localities)).length,526);
});
test("source requirements split explicit markers and retain original wording",()=>{
 const t='Para poder participar: * Celular con whatsapp * Acceso a internet * Instalación de plataforma de videoconferencia (zoom, google meet, jitsi meet) * Tener cuenta de correo electrónico "gmail"';
 const r=parseRequirements(t);
 assert.equal(r.intro,"Para poder participar:");
 assert.deepEqual(r.items.map(i=>i.icon),["smartphone","wifi","videocam","mail"]);
 assert.equal(parseRequirements("Primaria ó EGB Terminada.").items[0].text,"Primaria ó EGB Terminada.");
 assert.equal(parseRequirements("Mayor de 18 años, con título secundario.").items.length,1);
});
