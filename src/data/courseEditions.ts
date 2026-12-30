// Only titles explicitly marked with an edition year are included. Untagged
// courses remain in the general catalogue; never label them as new.
export function courseEdition(course:{name:string}):number|null{
 const years=course.name.match(/\b20\d{2}\b/g);
 return years?.length?Number(years.at(-1)):null;
}
export function latestEdition(courses:readonly {name:string}[]):number|null{
 const years=courses.map(courseEdition).filter((year):year is number=>year!==null);
 return years.length?Math.max(...years):null;
}
export function displayCourseName(name:string){
 return name.replace(/\s*(?:[-–—]\s*)?\b20\d{2}\s*$/,"").trim().replace(/\bArbitros\b/gi,"Árbitros").replace(/\bQuirurgica\b/gi,"Quirúrgica");
}
export function editorialName(name:string){return name.replace(/\bAntartida\b/gi,"Antártida").replace(/\bQuirurgica\b/gi,"Quirúrgica").replace(/\bArbitros\b/gi,"Árbitros")}

// Group only exact normalized titles in the same area and training type.
// Individual source URLs remain unique; no merging of descriptions or requirements.
export function courseGroupKey(course:{name:string;category:string;type:string}){
 return [displayCourseName(course.name),course.category,course.type].map(value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()).join("|");
}
export function groupCourseEditions<T extends {name:string;category:string;type:string}>(courses:readonly T[]){
 const groups=new Map<string,T[]>();
 for(const c of courses){const key=courseGroupKey(c),group=groups.get(key)||[];group.push(c);groups.set(key,group)}
 return groups;
}

// A different confirmed institution/sede URL, not merely a different year or record.
export function otherCourseSites<T extends {url:string}>(course:T,group:readonly T[],siteOf:(course:T)=>string|undefined){
 const current=siteOf(course);
 if(!current)return {courses:[] as T[],count:0};
 const sites=new Set<string>(),courses:T[]=[];
 for(const candidate of group){const site=siteOf(candidate);if(candidate.url!==course.url&&site&&site!==current){sites.add(site);courses.push(candidate)}}
 return {courses,count:sites.size};
}
