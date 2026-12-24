import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {groupCoursesByLocation} from "../src/data/courseMap.ts";
test("map groups only real nonvirtual courses at their source-linked sites",()=>{
 const root=new URL("../src/data/",import.meta.url);
 const data=JSON.parse(readFileSync(new URL("catalog.json",root),"utf8"));
 const details=Object.assign({},...readdirSync(new URL("details/",root)).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(new URL("details/"+p,root),"utf8")).courses||{}));
 const result=groupCoursesByLocation(data.courses,details,data.locations);
 assert.equal(result.located,402);
 assert.equal(result.virtual,24);
 assert.equal(result.unlocated,100);
 assert.equal(result.locations.length,53);
 assert.equal(result.located+result.virtual+result.unlocated,data.courses.length);
 for(const [url,courses] of result.byLocation)for(const course of courses)assert.equal(details[course.url].institutionUrl,url);
 const subset=data.courses.filter(c=>c.name==="Crianza Artificial de Abejas Reinas");
 const filtered=groupCoursesByLocation(subset,details,data.locations);
 assert.equal(filtered.located,1);assert.equal(filtered.locations.length,1);
});
