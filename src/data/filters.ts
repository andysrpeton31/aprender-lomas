import type {Course,CourseDetail} from "./types.ts";
import {courseClassification} from "./courseClassification.ts";
import {courseFacts} from "./courseFacts.ts";
export interface CourseFilters{area:string[];institution:string[];type:string[];education:string[];locality:string;modality:string[];duration:string[]}
export const durationRanges=[{label:"Hasta 20 horas",min:0,max:20},{label:"Más de 20 a 60 horas",min:20,max:60},{label:"Más de 60 a 120 horas",min:60,max:120},{label:"Más de 120 a 300 horas",min:120,max:300},{label:"Más de 300 horas",min:300,max:Infinity}];
export const emptyFilters=():CourseFilters=>({area:[],institution:[],type:[],education:[],locality:"",modality:[],duration:[]});
export const filterCount=(f:CourseFilters)=>f.area.length+f.institution.length+f.type.length+f.education.length+f.modality.length+f.duration.length+(f.locality?1:0);
export function matchesFilters(c:Course,f:CourseFilters,localities:Record<string,{courses:string[]}>,detail?:CourseDetail){
 const facts=courseFacts(detail),classification=courseClassification(c);
 return (!f.area.length||f.area.includes(c.category))&&(!f.institution.length||f.institution.includes(c.institution))&&(!f.type.length||classification.formation!==null&&f.type.includes(classification.formation))&&(!f.education.length||classification.education!==null&&f.education.includes(classification.education))&&(!f.locality||!!localities[f.locality]?.courses.includes(c.url))&&(!f.modality.length||f.modality.includes(facts.modality))&&(!f.duration.length||facts.hours!==null&&durationRanges.some(r=>f.duration.includes(r.label)&&facts.hours!>r.min&&facts.hours!<=r.max));
}
