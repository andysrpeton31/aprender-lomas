import {requirementsCatalog} from "./requirementsCatalog.ts";
export type RequirementIcon="wifi"|"smartphone"|"videocam"|"mail"|"school"|"badge"|"person"|"medical_services"|"computer"|"fact_check"|"description"|"photo_camera"|"vaccines";
export function classifyRequirement(text:string):RequirementIcon{
 const t=text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(/internet|conexion/.test(t))return "wifi";
 if(/celular|whatsapp|telefono/.test(t))return "smartphone";
 if(/videoconferencia|zoom|jitsi|meet/.test(t))return "videocam";
 if(/correo|gmail|e-mail|email/.test(t))return "mail";
 if(/documentacion|\bdni\b|fotocopia/.test(t))return "badge";
 if(/medic[oa]|vacun|aptitud/.test(t))return "medical_services";
 if(/primari|secundari|\begb\b|titulo|certificaci|ciclo basico|educacion/.test(t))return "school";
 if(/\bmayor|\bmenor|\bedad|\banos\b/.test(t))return "person";
 if(/informatica|computadora|operador pc|herramientas informaticas/.test(t))return "computer";
 return "fact_check";
}
export function parseRequirements(body:string):{intro?:string;items:{text:string;icon:RequirementIcon;detail?:string}[]}{
 const mapped=(requirementsCatalog as Record<string,{intro?:string;items:readonly {text:string;icon:RequirementIcon;detail?:string}[]}>)[body];
 if(mapped)return {intro:mapped.intro,items:[...mapped.items]};
 // Split only explicit source list markers or separators. Never infer a requirement.
 const parts=body.split(/\s*\*\s*|\s+[-•]\s+|\r?\n\s*[-•]?\s*/).map(x=>x.trim()).filter(Boolean);
 const intro=parts.length>1&&parts[0].endsWith(":")?parts.shift():undefined;
 return {intro,items:parts.map(text=>({text,icon:classifyRequirement(text)}))};
}
