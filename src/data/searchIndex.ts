import {data,details,localityCourses} from "./content";
import {catalog,courseRoute,institutionRoute} from "../routes";
import {isSearchReady,normalizeSearch,searchScore,suggest,type SearchEntry} from "./search";
import {displayCourseName} from "./courseEditions";
import {institutionIdentity} from "./institutionIdentity";
import type {Course} from "./types";

const categoryEntries:SearchEntry[]=data.categories.map(c=>({id:"category:"+c.name,kind:"category",title:c.name,href:catalog({area:c.name,anio:"todos"})}));
const localityEntries:SearchEntry[]=Object.keys(localityCourses).map(name=>({id:"locality:"+name,kind:"locality",title:name,href:catalog({localidad:name,anio:"todos"})}));
const institutionEntries:SearchEntry[]=data.institutions.map(i=>{
 const loc=data.locations.find(l=>l.url===i.url);
 const d=details.institutions[i.url];
 const identity=institutionIdentity(i,d,data.locations);
 return {id:"institution:"+i.url,kind:"institution",title:identity.name+(identity.site?" — "+identity.site.toLocaleUpperCase("es-AR"):""),subtitle:loc?.locality||d?.subtitle,href:institutionRoute(i),aliases:[i.name,d?.name||"",loc?.name||"",loc?.address||""]};
});
export const courseEntries:SearchEntry[]=data.courses.map(c=>({id:"course:"+c.id,kind:"course",title:displayCourseName(c.name),subtitle:c.institution,aliases:[c.name],href:courseRoute(c)}));
export const directoryEntries=[...localityEntries,...institutionEntries];
export const allSearchEntries=[...categoryEntries,...directoryEntries,...courseEntries];
const localitiesByCourse=new Map<string,string[]>();
for(const [name,entry] of Object.entries(localityCourses))for(const url of entry.courses){
 const localities=localitiesByCourse.get(url)||[];localities.push(name);localitiesByCourse.set(url,localities);
}
export function courseSearch(courses:Course[],query:string){
 if(!isSearchReady(query))return courses;
 const q=normalizeSearch(query);
 // Exact complete titles retain the existing precision of the catalogue.
 const exact=courses.filter(c=>normalizeSearch(c.name)===q);
 if(exact.length)return exact;
 return courses.flatMap(c=>{
  const name=searchScore(query,c.name);
  const fields=[c.category,c.institution,c.type,...(localitiesByCourse.get(c.url)||[])];
  const other=Math.min(...fields.map(x=>searchScore(query,x)+3),searchScore(query,[c.name,...fields].join(" "))+4);
  const description=normalizeSearch((details.courses[c.url]?.description||[]).join(" ")).includes(q)?12:Infinity;
  const score=Math.min(name,other,description);
  return Number.isFinite(score)?[{c,score}]:[];
 }).sort((a,b)=>a.score-b.score).map(({c})=>c);
}
export function directoryMatches(query:string){
 if(!isSearchReady(query))return new Set(data.institutions.map(i=>i.url));
 const localities=suggest(query,localityEntries,localityEntries.length).map(r=>r.title);
 const matches=suggest(query,institutionEntries,institutionEntries.length).map(r=>r.id.slice("institution:".length));
 for(const entry of institutionEntries)if(entry.subtitle&&localities.some(l=>normalizeSearch(entry.subtitle!).includes(normalizeSearch(l))))matches.push(entry.id.slice("institution:".length));
 return new Set(matches);
}

// Alternatives never replace the user's search or suppress active filters.
export function courseAlternatives(courses:Course[],query:string){
 const q=normalizeSearch(query);
 if(!isSearchReady(q))return {courses:[] as Course[],institutions:[] as SearchEntry[],terms:[] as string[]};
 const knownPlaces=[...Object.keys(localityCourses),...data.institutions.filter(i=>/santa marta/i.test(i.name)).map(()=>"Santa Marta")];
 const locality=knownPlaces.find(l=>q.endsWith(" "+normalizeSearch(l)));
 const base=locality?q.slice(0,-normalizeSearch(locality).length).trim():q;
 const terms=base.includes("crochet")?["tejido"]:base.includes("enfermeria")?["enfermería"]:locality?[base]:base.split(" ").filter(w=>w.length>=4&&w!==base);
 const related=[...new Map(terms.flatMap(t=>courseSearch(courses,t)).map(c=>[c.url,c])).values()].slice(0,12);
 const institutions=base.includes("enfermeria")?institutionEntries.filter(i=>normalizeSearch(i.title).includes("enfermeria")):[];
 return {courses:related,institutions,terms};
}
