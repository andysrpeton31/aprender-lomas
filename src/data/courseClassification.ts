import type {Course} from "./types.ts";

export type EducationType="Formal"|"No formal";

// Preserve Course.type exactly as received. The published FAQ places Educación
// Técnico Profesional (including Formación Profesional) within formal education;
// municipal courses and workshops belong to the non-formal offer.
// A missing source classification is not evidence of either type.
const educationByFormation:Readonly<Record<string,EducationType>>={
 "Formación Profesional":"Formal",
 "Secundaria Técnica":"Formal",
 "Tecnicatura Superior":"Formal",
 "Tecnicatura":"Formal",
 "Profesorado":"Formal",
 "Profesorado Técnico":"Formal",
 "Curso de formación municipal":"No formal",
 "Taller de Formación Municipal":"No formal",
 "Educación No Formal":"No formal",
};
export function courseClassification(course:Partial<Pick<Course,"type">>){
 const original=(course.type||"").trim();
 const education=Object.hasOwn(educationByFormation,original)?educationByFormation[original]:null;
 return {education,formation:original&&original!=="Educación No Formal"&&education?original:null};
}
