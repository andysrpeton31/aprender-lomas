import type {CourseDetail} from "./types.ts";
export type Modality="Presencial"|"Virtual"|"Híbrida"|"No informada";
export function normalizeModality(raw?:string):Modality{
 const text=(raw||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/^modalidad\s+/, "");
 if(text==="presencial")return "Presencial";
 if(text==="virtual"||text==="a distancia")return "Virtual";
 if(/^(hibrida|mixta|semipresencial)$/.test(text))return "Híbrida";
 return "No informada";
}
export function courseFacts(detail?:CourseDetail){
 const modalityRaw=detail?.modality||"";
 const durationRaw=detail?.sections.find(s=>/duraci[oó]n/i.test(s.title))?.body||"";
 const amount=durationRaw.trim().match(/^(\d+(?:[.,]\d+)?)\s*horas?$/i);
 const hours=amount?Number(amount[1].replace(",",".")):null;
 const durationStatus=hours!==null?"Informada":/definiendo/i.test(durationRaw)?"En definición":durationRaw?"Por revisar":"No informada";
 return {modality:normalizeModality(modalityRaw),modalityRaw,hours,durationRaw,durationStatus};
}
