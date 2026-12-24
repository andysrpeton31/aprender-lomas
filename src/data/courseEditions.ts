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
