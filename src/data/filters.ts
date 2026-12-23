import type {Course} from "./types";
export interface CourseFilters{area:string[];institution:string[];type:string[];locality:string}
export const emptyFilters=():CourseFilters=>({area:[],institution:[],type:[],locality:""});
export const filterCount=(f:CourseFilters)=>f.area.length+f.institution.length+f.type.length+(f.locality?1:0);
export function matchesFilters(c:Course,f:CourseFilters,localities:Record<string,{courses:string[]}>){
 return (!f.area.length||f.area.includes(c.category))&&(!f.institution.length||f.institution.includes(c.institution))&&(!f.type.length||f.type.includes(c.type))&&(!f.locality||!!localities[f.locality]?.courses.includes(c.url));
}
