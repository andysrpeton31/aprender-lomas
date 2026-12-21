import raw from "./catalog.json";
import type {Catalogue,Details,CourseDetail,InstitutionDetail,FAQEntry,Resource} from "./types";
export const data=raw as Catalogue;
const chunks=import.meta.glob("./details/*.json",{eager:true,import:"default"}) as Record<string,Partial<Details>>;
export const details={courses:{},institutions:{},faq:[],resources:{},errors:[]} as Details;
for(const chunk of Object.values(chunks)){
 Object.assign(details.courses,chunk.courses);
 Object.assign(details.institutions,chunk.institutions);
 Object.assign(details.resources,chunk.resources);
 if(chunk.faq)details.faq=chunk.faq;
 if(chunk.errors)details.errors=chunk.errors;
}

import localities from "./localities.json";
export const localityCourses=localities as Record<string,{url:string;courses:string[]}>;
