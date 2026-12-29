import whatsappLogo from "../assets/social-whatsapp.svg";
import {phoneMethods} from "../data/contactMethods";
import {courseEdition,latestEdition,displayCourseName,courseGroupKey} from "../data/courseEditions";
import {courseFacts} from "../data/courseFacts";
import {publishedResourceLinks,availableLearningResources} from "../data/resources";
import {enrollmentOptions} from "../data/enrollment";
import instagramLogo from "../assets/social-instagram.svg";
import facebookLogo from "../assets/social-facebook.svg";
import youtubeLogo from "../assets/social-youtube.svg";
import {useEffect,useLayoutEffect,useId,useMemo,useRef,useState,type ReactNode} from "react";
import {Action,Button,Icon} from "./UI";
import {PageTitle} from "./PageTitle";
import {CourseCard,FeaturedRibbon,AreaLink,LocalityLink,InstitutionCard,InstitutionPhoto,addressWithLocality,courseCount,editionGroups} from "./Cards";
import {institutionIdentity} from "../data/institutionIdentity";
import {CourseNearFilter,useNear,useNearState} from "./Nearby";
import {useDropdownGeometry} from "./useDropdownGeometry";
import {Autocomplete} from "./Autocomplete";
import {courseEntries,directoryEntries,courseSearch,courseAlternatives,directoryMatches} from "../data/searchIndex";
import InstitutionMap from "./InstitutionMap";
import {groupCoursesByLocation} from "../data/courseMap";
import {data,details,localityCourses} from "../data/content";
import type {Course,Contact,Institution,DetailSection} from "../data/types";
import {rememberResults,replaceCatalogue,readResults} from "../data/navigation";
import {catalog,institutionRoute,norm} from "../routes";
import {AddressCard,InstitutionAddress,addressLocation} from "./AddressCard";
import {FilterDropdown,FilterSheet,FilterIcon,AdvancedFilterPopover,useCompactFilters} from "./FilterControls";
import {CourseDescription,RequirementList,CourseFacts} from "./CourseDetails";
import {normalizeSearch} from "../data/search";
import {emptyFilters,filterCount,matchesFilters,durationRanges,type CourseFilters} from "../data/filters";

export function SectionHeading({title,description,href,action}:{title:string;description?:string;href:string;action:string}){
 return <div className="section-head section-head-with-action"><div className="section-heading-row"><h2>{title}</h2><a className="section-link" href={href}>{action}</a></div>{description&&<p>{description}</p>}</div>;
}
export function Accordion({items}:{items:DetailSection[]}){
 return <div className="accordion">{items.map((s,i)=><details key={s.title+i}><summary>{s.title}<Icon name="expand_more"/></summary><div className="accordion-body">{s.body}</div></details>)}</div>;
}
function Empty({title,description,children}:{title:string;description:string;children?:ReactNode}){
 return <div className="empty"><Icon name="search_off"/><h2>{title}</h2><p>{description}</p>{children}</div>;
}
function Select({label,value,change,options,placeholder}:{label:string;value:string;change:(x:string)=>void;options:string[];placeholder:string}){
 return <FilterDropdown label={label} values={value?[value]:[]} onChange={v=>change(v[0]||"")} options={options} placeholder={placeholder}/>;
}
const names=[...new Set(data.courses.map(c=>c.institution))].sort((a,b)=>a.localeCompare(b,"es"));
const types=[...new Set(data.courses.map(c=>c.type).filter(Boolean))].sort();
const areas=data.categories.map(c=>c.name);
const localitiesList=Object.keys(localityCourses);
const modalities=["Presencial","Virtual","Híbrida"].filter(m=>data.courses.some(c=>courseFacts(details.courses[c.url]).modality===m));
const years=[...new Set(data.courses.map(courseEdition).filter((y):y is number=>y!==null))].sort((a,b)=>b-a).map(String);
function AdvancedCourseFilters({filters,onChange,edition,onEdition,near,desktop}:{filters:CourseFilters;onChange:(v:CourseFilters)=>void;edition:number|null;onEdition:(v:number|null)=>void;near:ReturnType<typeof useNearState>;desktop:boolean}){
 const [query,setQuery]=useState("");
 const q=normalizeSearch(query.trim());
 const groups=[
  {label:"Área temática",values:filters.area,options:areas,placeholder:"Todas las áreas",multi:true,onChange:(area:string[])=>onChange({...filters,area})},
  {label:"Localidad",values:filters.locality?[filters.locality]:[],options:localitiesList,placeholder:"Todas las localidades",onChange:(v:string[])=>onChange({...filters,locality:v[0]||""})},
  {label:"Modalidad",values:filters.modality,options:modalities,placeholder:"Todas las modalidades",multi:true,onChange:(modality:string[])=>onChange({...filters,modality})},
  {label:"Institución",values:filters.institution,options:names,placeholder:"Todas las instituciones",multi:true,onChange:(institution:string[])=>onChange({...filters,institution})},
  {label:"Tipo de formación",values:filters.type,options:types,placeholder:"Todos los tipos",multi:true,onChange:(type:string[])=>onChange({...filters,type})},
  {label:"Año",values:edition?[String(edition)]:[],options:years,placeholder:"Todos los años",onChange:(v:string[])=>onEdition(v.length?Number(v[0]):null)},
  {label:"Carga horaria",values:filters.duration,options:durationRanges.map(r=>r.label),placeholder:"Todas las duraciones",multi:true,onChange:(duration:string[])=>onChange({...filters,duration})}
 ];
 const shown=groups.filter(g=>!q||normalizeSearch(g.label).includes(q)||g.options.some(o=>normalizeSearch(o).includes(q)));
 const showNear=!q||normalizeSearch("Cerca mío ubicación distancia radio km").includes(q);
 return <div className="catalogue-advanced">
  <div className="filter-option-search-wrap catalogue-advanced-search"><input type="search" className="filter-option-search" aria-label="Buscar filtros" placeholder="Buscar filtro u opción" value={query} onChange={e=>setQuery(e.target.value)}/><Icon name="search" className="filter-symbol"/></div>
  <div className="catalogue-advanced-groups">
   {showNear&&<CourseNearFilter state={near} inline/>}
   {shown.map(g=><FilterDropdown key={g.label} {...g} inline initialOpen={desktop&&g.label==="Área temática"} forceOpen={!!q} externalQuery={q&&!normalizeSearch(g.label).includes(q)?query.trim():""}/>)}
   {!showNear&&!shown.length&&<p className="choice-empty" role="status">No encontramos filtros.</p>}
  </div>
 </div>
}
function ActiveFilters({filters,onChange,query,onClearQuery,edition,onClearEdition,onClearAll}:{filters:CourseFilters;onChange:(v:CourseFilters)=>void;query:string;onClearQuery:()=>void;edition:number|null;onClearEdition:()=>void;onClearAll?:()=>void}){
 const near=useNear();
 const selections=(["area","institution","type","modality","duration"] as const).flatMap(key=>filters[key].map(value=>({key,value})));
 if(!query.trim()&&!edition&&!selections.length&&!filters.locality&&!near.area)return null;
 const chip=(key:string,text:string,label:string,remove:()=>void)=><button type="button" className="active-filter-chip" key={key} aria-label={label} onClick={remove}><span>{text}</span><FilterIcon name="close"/></button>;
 const chips=<div className="active-filters" aria-label="Filtros activos">
  {near.area&&chip("near","Cerca mío · "+near.radius+" km","Quitar filtro Cerca mío",near.disable)}
  {query.trim()&&chip("query",'"'+query+'"',"Quitar búsqueda "+query,onClearQuery)}
  {edition&&chip("edition","Edición "+edition,"Quitar filtro de edición "+edition,onClearEdition)}
  {selections.map(({key,value})=>chip(key+value,value,"Quitar filtro "+value,()=>onChange({...filters,[key]:filters[key].filter(x=>x!==value)})))}
  {filters.locality&&chip("locality",filters.locality,"Quitar filtro "+filters.locality,()=>onChange({...filters,locality:""}))}
 </div>;
 return onClearAll?<div className="active-filters-row">{chips}<button type="button" className="filter-reset-link" onClick={onClearAll}>Limpiar filtros</button></div>:chips;
}
function CourseMapView({courses,onList}:{courses:Course[];onList:()=>void}){
 const near=useNear();
 const mapped=useMemo(()=>groupCoursesByLocation(courses,details.courses,near.locations),[courses,near.locations]);
 return <section className="course-map-view" aria-label="Resultados en el mapa">
  <p className="course-map-count" aria-live="polite">{mapped.located} {mapped.located===1?"curso ubicado":"cursos ubicados"} · {mapped.locations.length} {mapped.locations.length===1?"sede":"sedes"}</p>
  {(mapped.locations.length>0||near.area)?<div className="course-results-map"><InstitutionMap locations={mapped.locations} coursesByLocation={mapped.byLocation} nearArea={near.area}/></div>:<Empty title="No hay sedes para mostrar" description="Los resultados actuales no tienen una ubicación presencial publicada."><Button variant="tertiary" onClick={onList}>Ver en lista</Button></Empty>}
  {!courses.length&&near.area?<div className="course-map-note"><Icon name="info"/><div><p>No encontramos cursos con los filtros seleccionados.</p><button type="button" className="filter-reset-link" onClick={onList}>Ver resultados en lista</button></div></div>:(mapped.virtual>0||mapped.unlocated>0)&&<div className="course-map-note"><Icon name="info"/><div><p>{[mapped.virtual?mapped.virtual+" "+(mapped.virtual===1?"curso virtual":"cursos virtuales"):null,mapped.unlocated?mapped.unlocated+" "+(mapped.unlocated===1?"curso sin ubicación":"cursos sin ubicación"):null].filter(Boolean).join(" y ")} disponibles en la lista.</p><button type="button" className="filter-reset-link" onClick={onList}>Ver resultados en lista</button></div></div>}
 </section>;
}
export function CataloguePage({params}:{params:URLSearchParams}){
 const [query,setQuery]=useState(params.get("q")||""),[filters,setFilters]=useState<CourseFilters>(()=>({area:params.getAll("area").filter(v=>areas.includes(v)),institution:params.getAll("institucion").filter(v=>names.includes(v)),type:params.getAll("tipo").filter(v=>types.includes(v)),locality:params.get("localidad")||"",modality:params.getAll("modalidad").filter(v=>modalities.includes(v)),duration:params.getAll("horas").filter(v=>durationRanges.some(r=>r.label===v))})),[page,setPage]=useState(()=>Math.max(1,Number(params.get("pagina"))||1));
 const [view,setView]=useState<"list"|"map">(params.get("vista")==="mapa"?"map":"list");
 const [draft,setDraft]=useState<CourseFilters|null>(null),[edition,setEdition]=useState(()=>params.get("anio")==="todos"?null:/^20\d{2}$/.test(params.get("anio")||"")?Number(params.get("anio")):latestEdition(data.courses)),[draftEdition,setDraftEdition]=useState<number|null>(null);const compact=useCompactFilters();
 const near=useNear(),draftNear=useNearState(true);const previousNear=useRef(near.area);
 const catalogueShell=useRef<HTMLElement>(null),catalogueSearch=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const shell=catalogueShell.current,head=catalogueSearch.current;if(!shell||!head)return;
  const measure=()=>shell.style.setProperty("--catalogue-search-height",head.getBoundingClientRect().height+"px");
  measure();const observer=new ResizeObserver(measure);observer.observe(head);
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{setDraft(null);draftNear.disable()},[compact]);
 useEffect(()=>{if(previousNear.current!==near.area){setPage(1);previousNear.current=near.area}},[near.area]);
 const candidates=useMemo(()=>data.courses.filter(c=>(!near.area||near.courseDistances.has(c.url))&&(edition===null||courseEdition(c)===edition)&&matchesFilters(c,filters,localityCourses,details.courses[c.url])),[near.area,near.courseDistances,edition,filters]);
 const filtered=useMemo(()=>{const found=courseSearch(candidates,query);return near.area?[...found].sort((a,b)=>near.courseDistances.get(a.url)!-near.courseDistances.get(b.url)!):found},[candidates,query,near.area,near.courseDistances]);
 const draftCount=useMemo(()=>draft?courseSearch(data.courses.filter(c=>(!draftNear.area||draftNear.courseDistances.has(c.url))&&(draftEdition===null||courseEdition(c)===draftEdition)&&matchesFilters(c,draft,localityCourses,details.courses[c.url])),query).length:0,[draft,query,draftEdition,draftNear.area,draftNear.courseDistances]);
 const alternatives=useMemo(()=>{if(filtered.length)return null;const related=courseAlternatives(candidates,query);return {...related,institutions:near.entries(related.institutions)}},[filtered,candidates,query,near.area,near.siteDistances]);
 const pages=Math.max(1,Math.ceil(filtered.length/12));
 useLayoutEffect(()=>{const previous=history.state?.scrollY??(readResults()?.hash===location.hash?readResults()?.scrollY:0);if(previous)requestAnimationFrame(()=>window.scrollTo({top:previous,behavior:"instant"}));const capture=()=>rememberResults();window.addEventListener("scroll",capture,{passive:true});return()=>window.removeEventListener("scroll",capture)},[]);
 useLayoutEffect(()=>{const next=new URLSearchParams();if(query)next.set("q",query);for(const a of filters.area)next.append("area",a);for(const i of filters.institution)next.append("institucion",i);for(const t of filters.type)next.append("tipo",t);if(filters.locality)next.set("localidad",filters.locality);next.set("anio",edition?String(edition):"todos");for(const v of filters.modality)next.append("modalidad",v);for(const v of filters.duration)next.append("horas",v);if(page>1)next.set("pagina",String(page));if(view==="map")next.set("vista","mapa");replaceCatalogue(next);rememberResults()},[query,filters,edition,page,view]);
 const changeFilters=(next:CourseFilters)=>{setFilters(next);setPage(1)};
 const clear=()=>{setQuery("");setEdition(null);changeFilters(emptyFilters());near.disable();};
 const clearEdition=()=>{setEdition(null);setPage(1)};
 const go=(p:number)=>{setPage(p);document.getElementById("resultados")?.scrollIntoView()};
 const search=<div className="catalogue-search"><Autocomplete hideEmpty value={query} onChange={v=>{setQuery(v);setPage(1)}} entries={near.entries(courseEntries)} label="Buscar por curso o tema" placeholder="Nombre del curso" onSubmit={()=>setPage(1)}/></div>;
 const heading=filters.area.length===1?filters.area[0]:edition&&params.get("anio")&&params.get("anio")!=="todos"?"Cursos "+edition:"Cursos";
 const chooseEdition=(v:number|null)=>{setEdition(v);setPage(1)};
 const activeCount=filterCount(filters)+Number(!!near.area);
 const openMore=()=>{draftNear.adopt(near.area,near.radius);setDraft(filters);setDraftEdition(edition)};
 const closeMore=()=>{draftNear.disable();setDraft(null)};
 const clearMore=()=>{draftNear.disable();setDraft(emptyFilters());setDraftEdition(null)};
 const applyMore=()=>{if(!draft)return;near.adopt(draftNear.area,draftNear.radius);draftNear.disable();changeFilters(draft);setEdition(draftEdition);setDraft(null)};
 const advanced=draft?<AdvancedCourseFilters filters={draft} onChange={setDraft} edition={draftEdition} onEdition={setDraftEdition} near={draftNear} desktop={!compact}/>:null;
 return <><PageTitle entity={filters.area.length===1?"areas":filters.locality?"localities":"courses"} title={heading} crumbs={heading!=="Cursos"?[{label:"Cursos",href:catalog()}]:undefined} description="Encontrá cursos y propuestas de formación en Lomas de Zamora."/>
 <section ref={catalogueShell} className="container section catalogue-shell catalogue-horizontal" data-view={view}>
  <div ref={catalogueSearch} className="catalogue-search-head">
   <div className="catalogue-search-row">
    {search}
    <div className={"catalogue-toolbar-filters"+(compact?" mobile-filter-toolbar":"")}>
     <div className={"catalogue-toolbar-controls"+(compact?" mobile-filter-row":"")}>
      <FilterDropdown catalogue hideLabel label="Área temática" values={filters.area} onChange={area=>changeFilters({...filters,area})} options={areas} placeholder="Área temática" multi/>
      <FilterDropdown catalogue hideLabel label="Localidad" values={filters.locality?[filters.locality]:[]} onChange={v=>changeFilters({...filters,locality:v[0]||""})} options={localitiesList} placeholder="Localidad"/>
      <AdvancedFilterPopover open={!!draft} onOpen={openMore} onClose={closeMore} onApply={applyMore} onClear={clearMore} count={draftCount} activeCount={activeCount} applyDisabled={draftNear.pending} mobile={compact}>{!compact&&advanced}</AdvancedFilterPopover>
     </div>
    </div>
   </div>
   <ActiveFilters filters={filters} onChange={changeFilters} query={query} onClearQuery={()=>{setQuery("");setPage(1)}} edition={edition} onClearEdition={clearEdition} onClearAll={clear}/>
  </div>
  <div className="catalogue-layout">
   <div className="results" id="resultados">
   
 <div className="results-heading"><p aria-live="polite">{filtered.length} {filtered.length===1?"curso encontrado":"cursos encontrados"}</p><div className="result-view-switch" role="group" aria-label="Vista de resultados"><button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}>Lista</button><button type="button" aria-pressed={view==="map"} onClick={()=>setView("map")}>Mapa</button></div></div>{view==="map"&&(filtered.length>0||near.area)&&<CourseMapView courses={filtered} onList={()=>setView("list")}/>}
 {filtered.length?(view==="map"?null:<div className="course-grid listing-grid">{filtered.slice((page-1)*12,page*12).map(c=><CourseCard key={c.url} course={c} distance={near.area?near.courseDistances.get(c.url):undefined}/>)}</div>):view==="map"&&near.area?null:<><Empty title="No encontramos cursos" description="No encontramos coincidencias con los criterios seleccionados."><Button onClick={clear}>Limpiar filtros</Button>{edition&&<Button variant="tertiary" onClick={()=>chooseEdition(null)}>Buscar en todos los años</Button>}</Empty>{alternatives&&(alternatives.courses.length>0||alternatives.institutions.length>0||alternatives.terms.length>0)&&<section className="related-search"><h2>Alternativas relacionadas</h2><p>No son coincidencias exactas de tu búsqueda.</p>{alternatives.terms.map(t=><Button key={t} variant="tertiary" onClick={()=>{setQuery(t);setPage(1)}}>Buscar {t}</Button>)}{alternatives.institutions.map(i=><a key={i.id} href={i.href}>{i.title}</a>)}{view==="list"&&<div className="course-grid listing-grid">{alternatives.courses.map(c=><CourseCard key={c.url} course={c} distance={near.area?near.courseDistances.get(c.url):undefined}/>)}</div>}</section>}</>}
 {view==="list"&&pages>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>go(page-1)}><Icon name="chevron_left"/> Anterior</Button>{[...new Set([1,Math.max(1,page-1),page,Math.min(pages,page+1),Math.min(pages,page+2),pages])].sort((a,b)=>a-b).map((p,i,a)=><span className="page-index" key={p}>{i>0&&p-a[i-1]>1&&<span aria-hidden="true">… </span>}<Button variant="tertiary" aria-current={p===page?"page":undefined} onClick={()=>go(p)}>{p}</Button></span>)}<Button variant="tertiary" disabled={page===pages} onClick={()=>go(page+1)}>Siguiente <Icon name="chevron_right"/></Button></div>}</div></div></section>
 {compact&&draft&&<FilterSheet onClose={closeMore} onClear={clearMore} onApply={applyMore} applyDisabled={draftNear.pending} count={draftCount}>{advanced}</FilterSheet>}</>;
}
function contactUrl(c:Contact){
 if(c.url&&/^https?:\/\//i.test(c.url))return c.url;
 if(/^https?:\/\//i.test(c.value)&&!/\s/.test(c.value))return c.value;
 return "";
}
function ContactList({contacts,compact=false}:{contacts:Contact[];compact?:boolean}){
 let emailIndex=0;
 return <dl className={"contact-list "+(compact?"contact-shortcuts":"contact-actions")} aria-label={compact?"Canales de contacto de la institución":undefined}>{contacts.map((c,i)=>{
 const isMail=/e-?mail|correo/i.test(c.label),isPhone=/tel[eé]fono|celular|whatsapp/i.test(c.label),isInstagram=/instagram/i.test(c.label),isFacebook=/facebook/i.test(c.label),isYouTube=/youtube|youtu\.be/i.test(c.label+" "+c.value+" "+(c.url||"")),isWeb=/p[aá]gina web|sitio web/i.test(c.label);
 if(isMail){
 const emails=c.value.match(/[^\s/;,@]+@[^\s/;,@]+\.[^\s/;,@]+/g)||[];
 return emails.length?<div key={c.label+i} className="contact-row"><dt className="sr-only">{c.label}</dt><dd>{emails.map(email=><a key={email} className="contact-action" href={"mailto:"+email}><Icon name="mail"/><span>{emailIndex++===0?(compact?"Enviar e-mail":"Escribinos un correo electrónico"):(compact?"E-mail alternativo":"Escribinos a un correo alternativo")}</span></a>)}</dd></div>:null;
 }
 if(isPhone){
 const numbers=phoneMethods(c);
 return numbers.length?<div key={c.label+i} className="contact-row"><dt className="sr-only">{c.label}</dt><dd>{numbers.map(n=><div key={n.tel} className="contact-phone"><a href={"tel:"+n.tel} className="contact-action"><Icon name={n.mobile?"smartphone":"call"}/><span>{compact?"Llamar ("+n.display+")":n.display}{!compact&&n.mobile&&<small>Celular</small>}</span></a>{n.whatsapp&&<a href={n.whatsapp} target="_blank" rel="noopener noreferrer" className="contact-action"><img className="contact-brand-neutral" src={whatsappLogo} alt=""/><span>{compact?"WhatsApp":"Enviar WhatsApp"}</span></a>}</div>)}</dd></div>:null;
 }
 const handle=c.value.replace(/^@/,"").replace(/^https?:\/\/(?:www\.)?instagram\.com\//i,"").replace(/\/$/,"");
 const url=isInstagram?contactUrl(c)||(/^[a-z0-9._]+$/i.test(handle)?"https://www.instagram.com/"+handle:""):isFacebook?contactUrl(c)||(/^[a-z0-9.]+$/i.test(c.value)?"https://www.facebook.com/"+c.value:""):contactUrl(c);
 const text=isInstagram?"Instagram":isFacebook?"Facebook":isYouTube?"YouTube":isWeb?(compact?"Sitio web":"Visitá nuestro sitio web"):c.label;
 return url?<div key={c.label+i} className="contact-row"><dt className="sr-only">{c.label}</dt><dd><a href={url} className="contact-action" target="_blank" rel="noopener noreferrer">{isInstagram?<img src={instagramLogo} alt=""/>:isFacebook?<img src={facebookLogo} alt=""/>:isYouTube?<img className="contact-brand-neutral" src={youtubeLogo} alt=""/>:<Icon name="language"/>}<span>{text}</span></a></dd></div>:null;
 })}</dl>;
}
function ContactSelector({contacts,secondary=false}:{contacts:Contact[];secondary?:boolean}){
 const compact=useCompactFilters(),[open,setOpen]=useState(false),id=useId();
 const anchor=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null);
 const geometry=useDropdownGeometry(trigger,menu,".contact-action",open&&!compact,6,340);
 const close=(restore=false)=>{setOpen(false);if(restore)trigger.current?.focus({preventScroll:true})};
 useEffect(()=>{
  if(!open||compact)return;
  const outside=(event:PointerEvent)=>{if(!anchor.current?.contains(event.target as Node))setOpen(false)};
  const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();setOpen(false);trigger.current?.focus({preventScroll:true})}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
 },[open,compact]);
 const content=contacts.length?<ContactList contacts={contacts}/>:<p className="contact-empty">No hay canales de contacto publicados para esta institución.</p>;
 return <div ref={anchor} className="enrollment-contact-anchor" onBlur={e=>{if(!compact&&open&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}}>
  <button ref={trigger} className={"button enrollment-contact-button "+(secondary?"tertiary":"primary")+(open?" is-open":"")} type="button" aria-expanded={open} aria-controls={open&&!compact?id:undefined} aria-haspopup={compact?"dialog":undefined} onClick={()=>setOpen(v=>!v)} onKeyDown={e=>{if(!compact&&e.key==="ArrowDown"){e.preventDefault();if(!open)setOpen(true);requestAnimationFrame(()=>menu.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus())}}}><span>Contactar a la institución</span></button>
  {open&&(compact?<FilterSheet title="Contactar a la institución" onClose={()=>close()} onApply={()=>close()} onClear={()=>{}} hideFooter><div className="enrollment-drawer-options">{content}</div></FilterSheet>:<div ref={menu} id={id} className={"filter-menu contact-popover viewport-dropdown"+(geometry.above?" opens-up":"")} style={{maxHeight:geometry.height}} role="region" aria-label="Contactar a la institución">{content}</div>)}
 </div>;
}
export function CoursePage({id}:{id:string}){
 const c=data.courses.find(c=>c.id===id);if(!c)return <NotFound/>;
 const d=details.courses[c.url], inst=d?.institutionUrl;
 const locations=data.locations.filter(l=>l.url===inst);
 const address=addressWithLocality(d?.contacts.find(c=>/direcci[oó]n/i.test(c.label))?.value||(locations.length===1?locations[0].address:undefined),locations);
 const institution=inst?data.institutions.find(i=>i.url===inst):undefined;
 const identity=institution?institutionIdentity(institution,inst?details.institutions[inst]:undefined,locations):{name:c.institution,site:""};
 const contacts=[...new Map([...(d?.contacts||[]),...(inst?details.institutions[inst]?.contacts||[]:[])].filter(x=>!/direcci[oó]n/i.test(x.label)).map(x=>[norm(x.label)+norm(x.value),x])).values()];
 const enrollment=enrollmentOptions(d,c.sourceStatus==="historical"),facts=courseFacts(d),year=courseEdition(c);
 const editions=(editionGroups.get(courseGroupKey(c))||[]).filter(o=>o.id!==c.id);
 const related=data.courses.filter(o=>o.id!==c.id&&o.category===c.category&&courseGroupKey(o)!==courseGroupKey(c)).slice(0,3);
 return <><PageTitle entity="courses" title={displayCourseName(c.name)} eyebrow={c.category} crumbs={[{label:"Cursos",href:catalog()},{label:c.category,href:catalog({area:c.category,anio:"todos"})}]}/>
 <section className="container section detail-layout"><div className="detail-main">
 <section className="enrollment-card" aria-label="Inscripción"><div className="enrollment-heading"><h2>Inscripción</h2>{data.featured.includes(c.url)&&<FeaturedRibbon/>}</div><p>{enrollment.historical?"Este curso corresponde a una publicación anterior. Su disponibilidad actual no está confirmada.":d?.enrollment||"Consultá con la institución para conocer las condiciones de inscripción."}</p>
 <div className="enrollment-actions">{enrollment.direct.map(l=><Action key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">Ir a la inscripción</Action>)}<ContactSelector contacts={contacts} secondary={enrollment.direct.length>0}/>{enrollment.information.map(l=><Action key={l.url} href={l.url} variant="tertiary" target="_blank" rel="noopener noreferrer">Información de inscripción</Action>)}</div>
 <dl className="enrollment-facts"><div><Icon name="payments"/><div><dt>Costo</dt><dd className={facts.costSource?"":"cost-not-published"} title={facts.costSource||undefined}>{facts.costSource?"No arancelado (programa UniTE)":"No informado. Consultá con la institución."}</dd></div></div><div><Icon name="schedule"/><div><dt>Fecha y horario</dt><dd>Consultá con la institución</dd></div></div><div className="enrollment-location"><Icon name="location_on"/><div><dt>Ubicación</dt><dd>{facts.modality==="Virtual"?"Virtual":address||"Consultá con la institución"}</dd></div></div></dl></section>
 {!!d?.notices?.length&&<div className="notice"><Icon name="info"/><div>{d.notices.map((notice,i)=><p key={i}>{notice}</p>)}</div></div>}
 {d?.description.length>0&&<CourseDescription paragraphs={d.description}/>}
 <CourseFacts detail={d} formation={c.type} year={year}/>
 {d?.sections?.filter(s=>!norm(s.title).includes("duracion")).map((s,i)=><section key={s.title+i} className="detail-section"><h2>{s.title}</h2>{norm(s.title).includes("requisitos")?<RequirementList body={s.body}/>:<p>{s.body}</p>}</section>)}
 {!d?.description.length&&<div className="notice"><Icon name="info"/><p>La ficha completa no está disponible en nuestro catálogo. Podés consultar la fuente oficial para ampliar la información.</p></div>}
 </div><aside className="side-card institution-context editorial-surface"><p className="category-label">Institución</p><InstitutionPhoto institutionUrl={inst}/><div className="card-title-meta"><h3>{identity.name}</h3>{identity.site&&<p className="institution-site">{identity.site.toLocaleUpperCase("es-AR")}</p>}</div>{address&&<AddressCard address={address} locations={locations}/>}
 {contacts.length>0&&<ContactList contacts={contacts} compact/>}
 {inst&&<a className="card-action text-link institution-context-link" href={institutionRoute(inst)}>Ver institución</a>}
 </aside></section>
 {editions.length>0&&<section className="container section"><SectionHeading title="Otras ediciones y sedes" description="Cada ficha conserva sus propios requisitos, institución y datos de inscripción." href={catalog({q:displayCourseName(c.name),anio:"todos"})} action="Ver todas las ediciones"/><div className="course-grid">{editions.map(o=><CourseCard key={o.url} course={o}/>)}</div></section>}
 {related.length>0&&<section className="course-section" data-entity="courses"><div className="container section"><SectionHeading title="Cursos relacionados" href={catalog({area:c.category,anio:"todos"})} action="Ver todos los cursos del área"/><div className="course-grid">{related.map(o=><CourseCard key={o.url} course={o}/>)}</div></div></section>}</>;
}
export function LocalitiesPage(){return <><PageTitle entity="localities" title="Localidades" description="Encontrá propuestas de formación cerca tuyo."/><section className="container section"><div className="resource-grid">{Object.entries(localityCourses).map(([name,entry])=><LocalityLink key={name} name={name} count={entry.courses.filter(u=>data.courses.some(c=>c.url===u)).length}/>)}</div></section></>;}
export function AreasPage(){return <><PageTitle entity="areas" title="Áreas temáticas" description="Elegí un área y conocé todos sus cursos."/><section className="container section"><div className="area-grid">{data.categories.map(c=><AreaLink key={c.name} category={c}/>)}</div></section></>;}
const localityOf=(i:Institution)=>details.institutions[i.url]?.subtitle||data.locations.find(l=>l.url===i.url)?.locality||"";
function InstitutionAdvancedFilters({locality,onChange,near}:{locality:string;onChange:(v:string)=>void;near:ReturnType<typeof useNearState>}){
 const [query,setQuery]=useState("");const q=normalizeSearch(query.trim());
 const showNear=!q||normalizeSearch("Cerca mío ubicación distancia").includes(q);
 const showLocality=!q||normalizeSearch("Localidad").includes(q)||localitiesList.some(l=>normalizeSearch(l).includes(q));
 return <div className="catalogue-advanced"><div className="filter-option-search-wrap catalogue-advanced-search"><input type="search" className="filter-option-search" aria-label="Buscar filtros" placeholder="Buscar filtro u opción" value={query} onChange={e=>setQuery(e.target.value)}/><Icon name="search" className="filter-symbol"/></div><div className="catalogue-advanced-groups">
 {showNear&&<CourseNearFilter state={near} institutions/>}
 {showLocality&&<FilterDropdown inline label="Localidad" values={locality?[locality]:[]} onChange={v=>onChange(v[0]||"")} options={localitiesList} placeholder="Todas las localidades" forceOpen={!!q} externalQuery={q&&!normalizeSearch("Localidad").includes(q)?query.trim():""}/>}
 {!showNear&&!showLocality&&<p className="choice-empty" role="status">No encontramos filtros.</p>}</div></div>;
}
export function InstitutionsPage({mapFirst=false}:{mapFirst?:boolean}){
 const [query,setQuery]=useState(""),[locality,setLocality]=useState(""),[page,setPage]=useState(1);
 const [view,setView]=useState<"list"|"map">(mapFirst?"map":"list"),[draft,setDraft]=useState<string|null>(null);
 const compact=useCompactFilters(),near=useNear("institutions"),draftNear=useNearState(true,"institutions");
 const shell=useRef<HTMLElement>(null),head=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{const s=shell.current,h=head.current;if(!s||!h)return;const measure=()=>s.style.setProperty("--catalogue-search-height",h.getBoundingClientRect().height+"px");measure();const observer=new ResizeObserver(measure);observer.observe(h);return()=>observer.disconnect()},[]);
 useEffect(()=>{setDraft(null);draftNear.disable()},[compact]);
 useEffect(()=>{setPage(1)},[near.position]);
 useEffect(()=>{if(mapFirst)setView("map")},[mapFirst]);
 const matched=useMemo(()=>directoryMatches(query),[query]);
 const matches=(i:Institution,l:string)=>matched.has(i.url)&&(!l||norm(localityOf(i)).includes(norm(l))||near.locations.some(x=>x.url===i.url&&norm(x.locality||"")===norm(l)));
 const filtered=data.institutions.filter(i=>matches(i,locality));if(near.position)filtered.sort((a,b)=>(near.siteDistances.get(a.url)??Infinity)-(near.siteDistances.get(b.url)??Infinity));
 const locations=useMemo(()=>near.locations.filter(l=>filtered.some(i=>i.url===l.url)),[near.locations,filtered.map(i=>i.url).join("|")]);
 const unlocated=filtered.filter(i=>!locations.some(l=>l.url===i.url)).length;
 const pages=Math.max(1,Math.ceil(filtered.length/12)),go=(p:number)=>{setPage(p);document.getElementById("instituciones-resultados")?.scrollIntoView()};
 const changeLocality=(v:string)=>{setLocality(v);setPage(1)},changeQuery=(v:string)=>{setQuery(v);setPage(1)};
 const clear=()=>{changeQuery("");changeLocality("");near.disable()};
 const openMore=()=>{draftNear.adopt(near.position,near.radius);setDraft(locality)};
 const closeMore=()=>{draftNear.disable();setDraft(null)};
 const clearMore=()=>{draftNear.disable();setDraft("")};
 const applyMore=()=>{if(draft===null)return;changeLocality(draft);near.adopt(draftNear.position,draftNear.radius);closeMore()};
 const draftCount=draft===null?0:data.institutions.filter(i=>matches(i,draft)).length;
 const advanced=draft!==null?<InstitutionAdvancedFilters locality={draft} onChange={setDraft} near={draftNear}/>:null;
 const chip=(text:string,label:string,remove:()=>void)=><button className="active-filter-chip" type="button" aria-label={label} onClick={remove}><span>{text}</span><FilterIcon name="close"/></button>;
 return <><PageTitle entity="institutions" title="Instituciones" description="Conocé las instituciones educativas y sus sedes."/>
 <section ref={shell} className="container section catalogue-shell catalogue-horizontal institution-catalogue" data-view={view}>
 <div ref={head} className="catalogue-search-head"><div className="catalogue-search-row">
 <div className="catalogue-search"><Autocomplete hideEmpty value={query} onChange={changeQuery} entries={near.entries(directoryEntries)} label="Buscar institución" placeholder="Nombre de la institución" onSubmit={()=>setPage(1)} onSelect={item=>{if(item.kind==="locality"){changeQuery("");changeLocality(item.title)}else location.hash=item.href}}/></div>
 <div className={"catalogue-toolbar-filters"+(compact?" mobile-filter-toolbar":"")}><div className={"catalogue-toolbar-controls"+(compact?" mobile-filter-row":"")}>
 <FilterDropdown catalogue hideLabel label="Localidad" values={locality?[locality]:[]} onChange={v=>changeLocality(v[0]||"")} options={localitiesList} placeholder="Localidad"/>
 <AdvancedFilterPopover title="Filtrar instituciones" open={draft!==null} onOpen={openMore} onClose={closeMore} onApply={applyMore} onClear={clearMore} count={draftCount} activeCount={Number(!!locality)+Number(!!near.position)} applyDisabled={draftNear.pending} mobile={compact}>{!compact&&advanced}</AdvancedFilterPopover>
 </div></div></div>
 {(query.trim()||locality||near.position)&&<div className="active-filters-row"><div className="active-filters" aria-label="Filtros activos">{near.position&&chip("Cerca mío","Quitar filtro Cerca mío",near.disable)}{query.trim()&&chip('"'+query+'"',"Quitar búsqueda "+query,()=>changeQuery(""))}{locality&&chip(locality,"Quitar filtro "+locality,()=>changeLocality(""))}</div><button type="button" className="filter-reset-link" onClick={clear}>Limpiar filtros</button></div>}
 </div><div className="catalogue-layout"><div className="results" id="instituciones-resultados">
 <div className="results-heading"><p className="directory-count" aria-live="polite">{filtered.length} {filtered.length===1?"institución encontrada":"instituciones encontradas"}</p><div className="result-view-switch" role="group" aria-label="Vista de resultados"><button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}>Lista</button><button type="button" aria-pressed={view==="map"} onClick={()=>setView("map")}>Mapa</button></div></div>
 {view==="map"&&(locations.length>0||near.position)?<section className="course-map-view" aria-label="Resultados en el mapa"><div className="course-results-map institution-results-map" id="directory-map"><InstitutionMap locations={locations} nearPoint={near.position}/></div>{unlocated>0&&<div className="course-map-note"><Icon name="info"/><div><p>{unlocated} {unlocated===1?"institución sin ubicación disponible":"instituciones sin ubicación disponibles"} en la lista.</p><button type="button" className="filter-reset-link" onClick={()=>setView("list")}>Ver resultados en lista</button></div></div>}</section>:view==="map"&&filtered.length?<Empty title="No hay sedes para mostrar" description="Los resultados actuales no tienen una ubicación publicada."><Button variant="tertiary" onClick={()=>setView("list")}>Ver en lista</Button></Empty>:filtered.length?<div className="directory-results listing-grid" aria-label="Listado de instituciones">{filtered.slice((page-1)*12,page*12).map(i=><div className="directory-entry" key={i.url} data-institution={i.url}><InstitutionCard variant="directory" institution={i} distance={near.position?near.siteDistances.get(i.url):undefined}/></div>)}</div>:<Empty title="No encontramos instituciones" description="Probá otro nombre o localidad."><Button onClick={clear}>Limpiar filtros</Button></Empty>}
 {view==="list"&&pages>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>go(page-1)}><Icon name="chevron_left"/> Anterior</Button>{[...new Set([1,Math.max(1,page-1),page,Math.min(pages,page+1),Math.min(pages,page+2),pages])].sort((a,b)=>a-b).map((p,i,a)=><span className="page-index" key={p}>{i>0&&p-a[i-1]>1&&<span aria-hidden="true">… </span>}<Button variant="tertiary" aria-current={p===page?"page":undefined} onClick={()=>go(p)}>{p}</Button></span>)}<Button variant="tertiary" disabled={page===pages} onClick={()=>go(page+1)}>Siguiente <Icon name="chevron_right"/></Button></div>}
 </div></div></section>
 {compact&&draft!==null&&<FilterSheet title="Filtrar instituciones" onClose={closeMore} onClear={clearMore} onApply={applyMore} applyDisabled={draftNear.pending} count={draftCount}>{advanced}</FilterSheet>}</>;
}
export function InstitutionPage({id}:{id:string}){
 const i=data.institutions.find(x=>x.url.split("/").at(-1)===id);if(!i)return <NotFound/>;
 const d=details.institutions[i.url], loc=data.locations.filter(l=>l.url===i.url), courses=data.courses.filter(c=>d?.courseUrls.includes(c.url)||details.courses[c.url]?.institutionUrl===i.url);
 const [area,setArea]=useState<string[]>([]);const compact=useCompactFilters();
 const address=addressWithLocality(d?.contacts.find(c=>/direcci[oó]n/i.test(c.label))?.value||loc[0]?.address,loc);
 const contactList=d?.contacts.filter(c=>!/direcci[oó]n/i.test(c.label))||[];
 const categories=[...new Set(courses.map(c=>c.category))];
 const match=addressLocation(address,loc);
 const mapLocations=useMemo(()=>match?[match]:[],[match]);
 const identity=institutionIdentity(i,d,loc);
 return <><PageTitle entity="institutions" title={identity.name} site={identity.site} crumbs={[{label:"Instituciones",href:"#/instituciones"}]}/>
 <section className={"container section institution-detail"+(match&&!compact?" has-location":"")}><div className="detail-main"><InstitutionPhoto institutionUrl={i.url}/><h2>Datos de contacto</h2>{contactList.length?<ContactList contacts={contactList} compact/>:!address?<p>Información de contacto no disponible.</p>:null}{address&&(compact?<AddressCard address={address} locations={loc}/>:<InstitutionAddress address={address} location={match}/>)}</div>{match&&!compact&&<div className="institution-detail-map"><InstitutionMap locations={mapLocations}/></div>}</section>
 <section className="course-section" data-entity="institutions"><div className="container section"><div className="section-head"><div><h2>Cursos de esta institución</h2><p>{courseCount(courses.length)} en el catálogo</p></div><FilterDropdown label="Área temática" values={area} onChange={setArea} options={categories} placeholder="Todas las áreas" multi/></div><div className="course-grid">{courses.filter(c=>!area.length||area.includes(c.category)).map(c=><CourseCard key={c.url} course={c}/>)}</div>{!courses.length&&<Empty title="No hay cursos publicados" description="Consultá a la institución para conocer su oferta actual."/>}</div></section></>;
}
export {FAQPage} from "./HelpPage";
export function ResourcePage({slug}:{slug:string}){
 const titles:Record<string,string>={biblioteca:"Biblioteca",tutoriales:"Tutoriales",universidad:"Universidad Nacional de Lomas de Zamora"};
 const available=availableLearningResources(details.resources),[selected,setSelected]=useState(available.includes(slug as "biblioteca"|"tutoriales")?slug:available[0]||"");
 if(slug==="universidad"){const r=details.resources[slug];return <><PageTitle title={titles[slug]}/><section className="container section detail-main resource-page">{r?.paragraphs?.map((s,i)=><p key={i}>{s}</p>)}{publishedResourceLinks(r).map(l=><Action key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</Action>)}</section></>}
 if(!["recursos","biblioteca","tutoriales"].includes(slug))return <NotFound/>;
 return <><PageTitle title="Recursos para aprender"/><section className="container section detail-main resource-page">{available.length>0?<><div className="result-view-switch" role="group" aria-label="Tipo de recurso">{available.map(key=><button key={key} type="button" aria-pressed={selected===key} onClick={()=>setSelected(key)}>{titles[key]}</button>)}</div><div className="resource-grid">{publishedResourceLinks(details.resources[selected]).map(l=><article key={l.url} className="resource-link"><a href={l.url} className="card-surface resource-card-link" target="_blank" rel="noopener noreferrer"><h3>{l.name}</h3><span className="text-link">Ver recurso</span></a></article>)}</div></>:<Empty title="No hay recursos publicados" description="Por el momento no hay documentos ni tutoriales disponibles."><Action href="#/">Volver al inicio</Action></Empty>}</section></>;
}
export function NotFound(){return <section className="error-page"><div className="container section"><p className="error-code">404</p><h1 aria-label="Página no encontrada">No encontramos esta página</h1><p>Revisá la dirección o explorá las propuestas de Aprender Lomas.</p><Action href="#/">Volver al inicio</Action></div></section>}
