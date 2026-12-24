import type {FAQEntry} from "./types.ts";
import {isSearchReady,searchScore} from "./search.ts";

export const faqGroups=[
 {id:"inscripcion",label:"Inscripción y requisitos",description:"Cómo empezar",icon:"fact_check",tone:"celeste"},
 {id:"cursada",label:"Modalidad y cursada",description:"Horarios, duración y costos",icon:"schedule",tone:"verde"},
 {id:"formacion",label:"Formación y certificados",description:"Tipos de formación",icon:"school",tone:"naranja"},
 {id:"plataforma",label:"Sobre Aprender Lomas",description:"Conocé la plataforma",icon:"info",tone:"violeta"}
] as const;
export type FAQGroup=typeof faqGroups[number]["id"];
export type HelpEntry={id:string;group:FAQGroup;question:string;answer:string[];aliases?:string[];link?:{label:string;href:string};sourceQuestion?:string};
const courses={label:"Explorá los cursos",href:"#/cursos"};
const institutions={label:"Ver instituciones",href:"#/instituciones"};
const added:HelpEntry[]=[
 {id:"inscribirme",group:"inscripcion",question:"¿Cómo me inscribo en un curso?",answer:["Ingresá a la ficha del curso y consultá el bloque de inscripción. Allí vas a encontrar los canales de contacto disponibles de la institución. La inscripción se realiza con la institución formadora."],aliases:["inscripción","anotarme","registrarme"],link:courses},
 {id:"requisitos",group:"inscripcion",question:"¿Qué documentación necesito presentar?",answer:["Los requisitos dependen de cada propuesta formativa. Podés consultarlos en la ficha de cada curso. Si no están informados, comunicate con la institución."],aliases:["requisitos","documentos"],link:courses},
 {id:"contacto",group:"inscripcion",question:"¿Cómo contacto a una institución?",answer:["En la ficha de cada institución vas a encontrar los datos de contacto y los canales publicados por la institución."],aliases:["teléfono","correo","whatsapp"],link:institutions},
 {id:"costo",group:"cursada",question:"¿Los cursos son gratuitos?",answer:["Algunas propuestas, como las del programa UniTE cuya descripción indica que no es arancelado, cuentan con información de costo. Si la ficha dice que el costo no está informado, comunicate con la institución."],aliases:["precio","arancel","gratis","pago"],link:courses},
 {id:"modalidad",group:"cursada",question:"¿Hay cursos virtuales y presenciales?",answer:["Podés explorar el catálogo y filtrar los cursos según la modalidad disponible."],aliases:["modalidad","online","a distancia"],link:courses},
 {id:"duracion",group:"cursada",question:"¿Dónde consulto la duración de un curso?",answer:["La carga horaria figura en los datos del curso cuando está informada. Consultá la ficha y los datos de inscripción para conocer horarios disponibles."],aliases:["horas","horarios","cuánto dura"],link:courses},
 {id:"cercania",group:"plataforma",question:"¿Cómo encuentro cursos cerca de mi casa?",answer:["Podés explorar la oferta por localidad o utilizar la vista de mapa para consultar las ubicaciones disponibles."],aliases:["ubicación","dirección","mapa"],link:{label:"Ver cursos en el mapa",href:"#/cursos?vista=mapa"}}
];
// Preserve published questions; adapt only the platform answer to features actually available here.
export function buildHelpEntries(source:FAQEntry[]):HelpEntry[]{
 const original=source.map((f,i):HelpEntry=>{
  const platform=/plataforma/i.test(f.group),group=platform?"plataforma":"formacion";
  const isPlatformOverview=platform&&/encontrar en Aprender Lomas/i.test(f.question);
  return {id:"origen-"+i,group,question:f.question,sourceQuestion:f.question,answer:isPlatformOverview?["Podés explorar la oferta formativa por área temática y localidad, consultar las fichas de los cursos, conocer las instituciones y sus canales de contacto."]:f.answer,link:isPlatformOverview?courses:undefined};
 });
 return faqGroups.flatMap(g=>[...added.filter(e=>e.group===g.id),...original.filter(e=>e.group===g.id)]);
}
export function searchHelp(entries:HelpEntry[],query:string,group:FAQGroup|"all"="all"):HelpEntry[]{
 const eligible=entries.filter(e=>group==="all"||e.group===group);
 if(!isSearchReady(query))return eligible;
 const ranked=eligible.map(e=>({entry:e,score:Math.min(searchScore(query,e.question),searchScore(query,e.answer.join(" "))+.75,...(e.aliases||[]).map(a=>searchScore(query,a)+.25))})).filter(r=>Number.isFinite(r.score)).sort((a,b)=>a.score-b.score);
 const hasDirect=ranked.some(r=>r.score<3);
 return (hasDirect?ranked.filter(r=>r.score<5):ranked).map(r=>r.entry);
}
