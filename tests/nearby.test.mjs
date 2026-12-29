import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {distanceKm,formatDistance,nearbyLocations,siteDistances,allSiteDistances,courseDistances,radiusOptions} from "../src/data/nearby.ts";
import {normalizeModality} from "../src/data/courseFacts.ts";
const root=new URL("../src/data/",import.meta.url);
const data=JSON.parse(readFileSync(new URL("catalog.json",root),"utf8"));
const details=Object.assign({},...readdirSync(new URL("details/",root)).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(new URL("details/"+p,root),"utf8")).courses||{}));
const point=data.locations[0];
test("Haversine uses kilometres, accepts valid coordinates only, excludes out-of-radius and unlinked sites",()=>{
 assert.equal(distanceKm({lat:0,lng:0},{lat:0,lng:0}),0);
 assert.ok(Math.abs(distanceKm({lat:0,lng:0},{lat:0,lng:1})-111.195)<0.01);
 const area={...point,radiusKm:5};
 const result=nearbyLocations([...data.locations,{...point,lat:Infinity},{...point,url:undefined}],area);
 assert.ok(result.length>0);
 assert.ok(result.every(l=>l.url&&distanceKm(l,area)<=5));
 assert.ok(result.every((l,i)=>i===0||distanceKm(result[i-1],area)<=distanceKm(l,area)));
});
test("nearby course sets grow with radius; only source-linked nonvirtual courses qualify",()=>{
 let previous=new Map();
 for(const radiusKm of radiusOptions){
  const sites=siteDistances(data.locations,{...point,radiusKm});
  const courses=courseDistances(data.courses,details,sites);
  for(const [url] of previous)assert.ok(courses.has(url));
  for(const [url,distance] of courses){assert.ok(distance<=radiusKm);assert.notEqual(normalizeModality(details[url].modality),"Virtual");assert.ok(sites.has(details[url].institutionUrl))}
  previous=courses;
 }
 assert.ok(previous.size>0&&previous.size<=432);
});

test("proximity distance uses metres below one kilometre and local decimal kilometres",()=>{
 assert.equal(formatDistance(0),"a 0 m");
 assert.equal(formatDistance(.004),"a menos de 10 m");
 assert.equal(formatDistance(.598),"a 600 m");
 assert.equal(formatDistance(.996),"a 1 km");
 assert.equal(formatDistance(1),"a 1 km");
 assert.equal(formatDistance(2.23),"a 2,2 km");
 assert.equal(formatDistance(5),"a 5 km");
});

test("institution proximity uses every valid site without a radius",()=>{
 const all=allSiteDistances(data.locations,point),within=siteDistances(data.locations,{...point,radiusKm:5});
 assert.ok(all.size>within.size);
 for(const [url,km] of within)assert.equal(all.get(url),km);
 assert.equal(allSiteDistances(data.locations,{lat:NaN,lng:0}).size,0);
 assert.equal(allSiteDistances([{...point,url:undefined}],point).size,0);
});
