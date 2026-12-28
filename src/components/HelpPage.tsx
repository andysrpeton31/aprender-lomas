import {useMemo,useRef,useState} from "react";
import {buildHelpEntries,faqGroups,searchHelp,type FAQGroup,type HelpEntry} from "../data/faq";
import {details} from "../data/content";
import {isSearchReady} from "../data/search";
import {Action,Button,Icon} from "./UI";

export const helpEntries=buildHelpEntries(details.faq);
export function HelpQuestions({entries,initialOpen=false}:{entries:HelpEntry[];initialOpen?:boolean}){
 return <div className="accordion help-accordion">{entries.map((entry,i)=><details key={entry.id} open={initialOpen&&i===0?true:undefined}><summary>{entry.question}<Icon name="expand_more"/></summary><div className="accordion-body">{entry.answer.map((answer,n)=><p key={n}>{answer}</p>)}{entry.link&&<a className="help-answer-link" href={entry.link.href}>{entry.link.label}</a>}</div></details>)}</div>;
}
export function FAQPage(){
 const [query,setQuery]=useState(""),[group,setGroup]=useState<FAQGroup|"all">("all");
 const input=useRef<HTMLInputElement>(null);
 const searching=isSearchReady(query),visible=useMemo(()=>searchHelp(helpEntries,query,group),[query,group]);
 const selected=faqGroups.find(g=>g.id===group);
 const reset=()=>{setQuery("");setGroup("all")};
 return <>
  <section className="help-hero"><div className="container help-hero-inner">
   <nav className="breadcrumbs" aria-label="Ruta de navegación"><a href="#/">Inicio</a><span><Icon name="chevron_right"/><span aria-current="page">Preguntas frecuentes</span></span></nav>
   <h1>¿En qué podemos ayudarte?</h1><p className="intro-description">Encontrá respuestas para empezar a aprender, inscribirte y conocer las propuestas de formación.</p>
  </div></section>
  <div className="container section help-page">
   <div className="help-search" role="search" aria-label="Buscar preguntas frecuentes"><Icon name="search"/><input ref={input} type="search" aria-label="¿Qué necesitás saber?" placeholder="¿Qué necesitás saber?" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" className="help-clear" aria-label="Limpiar búsqueda" onClick={()=>{setQuery("");input.current?.focus()}}><Icon name="close"/></button>}</div>
   <div className="help-categories" role="group" aria-label="Temas de ayuda">{faqGroups.map(g=><button type="button" key={g.id} className="help-category" data-tone={g.tone} aria-pressed={group===g.id} onClick={()=>setGroup(group===g.id?"all":g.id)}><span className="help-category-icon"><Icon name={g.icon}/></span><strong>{g.label}</strong><span className="help-category-description">{g.description}</span></button>)}</div>
   <section className="help-results" aria-labelledby="help-results-heading">
    <div className="help-results-heading"><h2 id="help-results-heading">{selected?.label||"Preguntas frecuentes"}</h2>{group!=="all"&&<Button variant="tertiary" onClick={()=>setGroup("all")}>Ver todas</Button>}</div>
    <div className="help-count" role="status" aria-live="polite">{searching?visible.length+(visible.length===1?" resultado encontrado":" resultados encontrados"):query.trim()?"Escribí al menos 3 caracteres para buscar.":""}</div>
    {visible.length?<HelpQuestions key={group+"|"+(searching?query:"")} entries={visible} initialOpen={!searching&&group==="all"}/>:<div className="help-empty"><Icon name="search_off"/><h3>No encontramos coincidencias</h3><p>Probá con otras palabras o explorá todas las preguntas.</p><Button variant="tertiary" onClick={reset}>Ver todas las preguntas</Button></div>}
   </section>
   <aside className="help-contact"><span className="help-contact-icon"><Icon name="mail"/></span><div><h2>¿Todavía tenés dudas?</h2><p>Escribinos si necesitás más información sobre Aprender Lomas.</p></div><Action href="mailto:aprenderlomas@lomasdezamora.gov.ar"><Icon name="mail"/>Contactanos</Action></aside>
  </div>
 </>;
}
