import whatsappLogo from "../assets/social-whatsapp.svg";
import {phoneMethods} from "../data/contactMethods";
import {courseEdition,latestEdition,displayCourseName,courseGroupKey,groupCourseEditions} from "../data/courseEditions";
import {courseFacts} from "../data/courseFacts";
import {publishedResourceLinks,availableLearningResources} from "../data/resources";
import {enrollmentOptions} from "../data/enrollment";
import instagramLogo from "../assets/social-instagram.svg";
import facebookLogo from "../assets/social-facebook.svg";
import youtubeLogo from "../assets/social-youtube.svg";
import {useEffect,useLayoutEffect,useId,useMemo,useRef,useState,type ReactNode} from "react";
import {Action,Button,Icon} from "./UI";
import {institutionIdentity} from "../data/institutionIdentity";
import {formatDistance} from "../data/nearby";
import {NearControls,CourseNearFilter,useNear,useNearState} from "./Nearby";
import {useDropdownGeometry} from "./useDropdownGeometry";
import {Autocomplete} from "./Autocomplete";
import {courseEntries,directoryEntries,courseSearch,courseAlternatives,directoryMatches} from "../data/searchIndex";
import InstitutionMap from "./InstitutionMap";
import {groupCoursesByLocation} from "../data/courseMap";
import {data,details,localityCourses} from "../data/content";
import type {Course,Contact,Institution,Category,DetailSection} from "../data/types";
import {rememberResults,replaceCatalogue,readResults} from "../data/navigation";
import {catalog,courseRoute,institutionRoute,norm} from "../routes";
import {institutionIllustration} from "../data/institutionIllustrations";
import {areaIcon} from "./areaIcons";
import {AddressCard,InstitutionAddress,addressLocation} from "./AddressCard";
import {FilterDropdown,FilterSheet,FilterIcon,useCompactFilters} from "./FilterControls";
import {CourseDescription,RequirementList,CourseFacts} from "./CourseDetails";
import {emptyFilters,filterCount,matchesFilters,durationRanges,type CourseFilters} from "../data/filters";

const editionGroups=groupCourseEditions(data.courses);
const courseCount=(n:number)=>n+" "+(n===1?"curso":"cursos");
function DistanceChip({distance,className=""}:{distance:number;className?:string}){
 return <span className={"distance-chip "+className} title="Distancia aproximada en línea recta desde tu ubicación" aria-label={formatDistance(distance)+" de tu ubicación, en línea recta"}>{formatDistance(distance)}</span>;
}
function CardAddress({address,className="",distance}:{address?:string;className?:string;distance?:number}){
 return <p className={"card-address "+className+(distance!==undefined?" has-distance":"")}>{address&&<span>{address}</span>}{distance!==undefined&&<>{address&&" "}<DistanceChip distance={distance} className="institution-distance"/></>}</p>;
}
function institutionCardInfo(i:Institution){
 const detail=details.institutions[i.url],locations=data.locations.filter(l=>l.url===i.url);
 const address=addressWithLocality(detail?.contacts.find(c=>/direcci[oó]n/i.test(c.label))?.value||(locations.length===1?locations[0].address:undefined),locations);
 const localities=[...new Set(locations.map(l=>l.locality).filter((l):l is string=>!!l))];
 const locality=localities.length===1?localities[0]:localities.length===0?data.localities.find(l=>norm(l)===norm(detail?.subtitle||"")):undefined;
 const courses=data.courses.filter(c=>detail?.courseUrls.includes(c.url)||details.courses[c.url]?.institutionUrl===i.url);
 const areas=new Set(courses.map(c=>c.category)).size;
 const chips=[locality&&(!address||!norm(address).includes(norm(locality)))?locality:null,courses.length?courseCount(courses.length):null,areas?areas+" "+(areas===1?"área temática":"áreas temáticas"):null].filter((v):v is string=>!!v);
 return {address,chips};
}
function InstitutionCardMeta({institution,title,distance,siteId}:{institution:Institution;title:ReactNode;distance?:number;siteId?:string}){
 const {address,chips}=institutionCardInfo(institution);
 const {site}=institutionIdentity(institution,details.institutions[institution.url],data.locations);
 return <><div className="card-title-meta">{title}{site&&<p id={siteId} className="institution-site">{site}</p>}{(address||distance!==undefined)&&<CardAddress address={address} className="institution-card-address" distance={distance}/>}</div>{chips.length>0&&<div className="institution-card-chips">{chips.map(chip=><span className="course-attribute-chip" key={chip}>{chip}</span>)}</div>}</>;
}
export function CourseCard({course,distance}:{course:Course;distance?:number}){
 const detail=details.courses[course.url],facts=courseFacts(detail);
 const site=detail?.institutionUrl?details.institutions[detail.institutionUrl]:undefined;
 const locations=detail?.institutionUrl?data.locations.filter(l=>l.url===detail.institutionUrl):[];
 const courseLocalities=Object.entries(localityCourses).filter(([,entry])=>entry.courses.includes(course.url)).map(([name])=>name);
 const mappedLocalities=[...new Set(locations.map(l=>l.locality?.replace(/^[\s·–—-]+/,"")).filter((l):l is string=>!!l))];
 const locality=site?.subtitle?.trim()|| (mappedLocalities.length===1?mappedLocalities[0]:undefined) || (courseLocalities.length===1?courseLocalities[0]:undefined);
 const duration=facts.hours!==null?facts.hours.toLocaleString("es-AR")+" horas":null;
 const featured=data.featured.includes(course.url);
 const titleId=useId();
 const edition=courseEdition(course);
 const editionCount=editionGroups.get(courseGroupKey(course))?.length||1;
 const modality=facts.modality!=="No informada"?facts.modality:null;
 return <article className="course-card"><a className="course-card-link card-surface" href={courseRoute(course)} onClick={()=>rememberResults()} aria-labelledby={titleId} aria-describedby={featured?titleId+"-featured":undefined}><div className="course-card-heading"><div className={"course-category-row"+(featured?" is-featured":"")}><span className="category-label"><Icon name={areaIcon(course.category)}/><span>{course.category}</span></span>{featured&&<span className="featured-ribbon" id={titleId+"-featured"}>Destacado</span>}</div><h3 id={titleId}>{displayCourseName(course.name)}</h3></div><div className="course-card-institution"><p className="institution">{course.institution}{locality&&<span className="course-card-locality"> — {locality}</span>}{distance!==undefined&&<>{" "}<DistanceChip distance={distance} className="course-distance"/></>}</p></div>{(course.type||modality||duration||edition||course.sourceStatus==="historical"||editionCount>1)&&<div className="course-attributes">{course.type&&<span className="course-attribute-chip formation-chip">{course.type}</span>}{modality&&<span className="course-attribute-chip modality-chip">{modality}</span>}{duration&&<span className="course-attribute-chip duration-chip">{duration}</span>}{edition&&<span className="course-attribute-chip edition-chip">{edition}</span>}{course.sourceStatus==="historical"&&<span className="course-attribute-chip">Publicación anterior</span>}{editionCount>1&&<span className="course-attribute-chip">{editionCount} ediciones/sedes</span>}</div>}<span className="course-link">Ver curso</span></a></article>;
}
export function AreaLink({category:c}:{category:Category}){
 const id=useId();return <article className="area-card"><a className="card-surface area-card-link" href={catalog({area:c.name,anio:"todos"})} aria-labelledby={id}><div className="card-title-group"><span className="area-card-icon"><Icon name={areaIcon(c.name)}/></span><div className="card-title-meta"><h3 id={id}>{c.name}</h3><p>{courseCount(data.courses.filter(x=>x.category===c.name).length)}</p></div></div><span className="text-link">Explorar área</span></a></article>;
}
function InstitutionPhoto({institutionUrl}:{institutionUrl?:string}){
 const filename=institutionIllustration(institutionUrl);
 return <figure className="institution-photo"><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"instituciones/"+filename} alt=""/><figcaption title="Imagen generada con inteligencia artificial; no representa necesariamente el edificio real.">Imagen ilustrativa (IA)</figcaption></figure>;
}
export function InstitutionCard({institution:i,compact=false}:{institution:Institution;compact?:boolean}){
 const id=useId(),identity=institutionIdentity(i,details.institutions[i.url],data.locations);return <article className={"institution-card"+(compact?" compact":"")}><a className="card-surface institution-card-link" href={institutionRoute(i)} aria-labelledby={identity.site?id+" "+id+"-site":id}><InstitutionPhoto institutionUrl={i.url}/><div className="institution-card-content"><InstitutionCardMeta institution={i} siteId={id+"-site"} title={<h3 id={id}>{identity.name}</h3>}/><span className="text-link">Ver institución</span></div></a></article>;
}
export function SectionHeading({title,description,href,action}:{title:string;description?:string;href:string;action:string}){
 return <div className="section-head section-head-with-action"><div className="section-heading-row"><h2>{title}</h2><a className="section-link" href={href}>{action}</a></div>{description&&<p>{description}</p>}</div>;
}
function DirectoryInstitutionCard({institution:i,selected,onMap,distance}:{institution:Institution;selected:boolean;onMap?:()=>void;distance?:number}){
 const {name,site}=institutionIdentity(i,details.institutions[i.url],data.locations);
 return <div className="directory-entry-surface"><InstitutionPhoto institutionUrl={i.url}/><div className="directory-card-copy"><InstitutionCardMeta institution={i} title={<h3>{name}</h3>} distance={distance}/><div className="directory-card-actions"><a className="institution-card-link text-link" href={institutionRoute(i)} aria-label={"Ver institución: "+name+(site?" — "+site:"")}>Ver institución</a>{onMap&&<button type="button" className="directory-map-button" aria-pressed={selected} onClick={onMap}>Ver en el mapa</button>}</div></div></div>;
}
type EntityPaper = "courses"|"institutions"|"localities"|"areas";
export function PageTitle({crumbs,title,description,eyebrow,site,entity}:{crumbs?:{label:string;href:string}[];title:string;description?:string;eyebrow?:string;site?:string;entity?:EntityPaper}){
 return <section className="page-intro" data-entity={entity}><div className="container"><nav className="breadcrumbs" aria-label="Ruta de navegación"><a href="#/">Inicio</a>{crumbs?.map(c=><span key={c.href}><Icon name="chevron_right"/><a href={c.href} title={c.label}>{c.label}</a></span>)}<span><Icon name="chevron_right"/><span aria-current="page" title={title}>{title}</span></span></nav><h1>{title}</h1>{site&&<p className="intro-description institution-site">{site}</p>}{eyebrow&&<p className="category-label">{eyebrow}</p>}{description&&<p className="intro-description">{description}</p>}</div></section>;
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
function CourseFilterControls({filters,onChange,inline=false,additional=false,all=false,edition,onEdition}:{filters:CourseFilters;onChange:(v:CourseFilters)=>void;inline?:boolean;additional?:boolean;all?:boolean;edition:number|null;onEdition:(v:number|null)=>void}){
 const main=!additional||all,extra=additional||all;
 return <div className="course-filter-controls">
 {main&&<><FilterDropdown label="Área temática" values={filters.area} onChange={area=>onChange({...filters,area})} options={areas} placeholder="Todas las áreas" multi inline={inline}/>
 <FilterDropdown label="Localidad" values={filters.locality?[filters.locality]:[]} onChange={v=>onChange({...filters,locality:v[0]||""})} options={localitiesList} placeholder="Todas las localidades" inline={inline}/>
 <FilterDropdown label="Modalidad" values={filters.modality} onChange={modality=>onChange({...filters,modality})} options={modalities} placeholder="Todas las modalidades" multi inline={inline}/></>}
 {extra&&<><FilterDropdown label="Institución" values={filters.institution} onChange={institution=>onChange({...filters,institution})} options={names} placeholder="Todas las instituciones" multi inline={inline}/>
 <FilterDropdown label="Tipo de formación" values={filters.type} onChange={type=>onChange({...filters,type})} options={types} placeholder="Todos los tipos" multi inline={inline}/>
 <FilterDropdown label="Año" values={edition?[String(edition)]:[]} onChange={v=>onEdition(v.length?Number(v[0]):null)} options={years} placeholder="Todos los años" inline={inline}/>
 <FilterDropdown label="Carga horaria" values={filters.duration} onChange={duration=>onChange({...filters,duration})} options={durationRanges.map(r=>r.label)} placeholder="Todas las duraciones" multi inline={inline}/></>}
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
  {(mapped.virtual>0||mapped.unlocated>0)&&<div className="course-map-note"><Icon name="info"/><div><p>{[mapped.virtual?mapped.virtual+" "+(mapped.virtual===1?"curso virtual":"cursos virtuales"):null,mapped.unlocated?mapped.unlocated+" "+(mapped.unlocated===1?"curso sin ubicación":"cursos sin ubicación"):null].filter(Boolean).join(" y ")} disponibles en la lista.</p><button type="button" className="filter-reset-link" onClick={onList}>Ver resultados en lista</button></div></div>}
 </section>;
}
export function CataloguePage({params}:{params:URLSearchParams}){
 const [query,setQuery]=useState(params.get("q")||""),[filters,setFilters]=useState<CourseFilters>(()=>({area:params.getAll("area").filter(v=>areas.includes(v)),institution:params.getAll("institucion").filter(v=>names.includes(v)),type:params.getAll("tipo").filter(v=>types.includes(v)),locality:params.get("localidad")||"",modality:params.getAll("modalidad").filter(v=>modalities.includes(v)),duration:params.getAll("horas").filter(v=>durationRanges.some(r=>r.label===v))})),[page,setPage]=useState(()=>Math.max(1,Number(params.get("pagina"))||1));
 const [view,setView]=useState<"list"|"map">(params.get("vista")==="mapa"?"map":"list");
 const [draft,setDraft]=useState<CourseFilters|null>(null),[edition,setEdition]=useState(()=>params.get("anio")==="todos"?null:/^20\d{2}$/.test(params.get("anio")||"")?Number(params.get("anio")):latestEdition(data.courses)),[draftEdition,setDraftEdition]=useState<number|null>(null),[more,setMore]=useState(false);const compact=useCompactFilters(),moreId=useId();
 const near=useNear(),draftNear=useNearState(true);const previousNear=useRef(near.area);
 useEffect(()=>{if(!compact){setDraft(null);draftNear.disable()}},[compact]);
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
 const search=<div className="catalogue-search-row"><div className="field catalogue-search"><span>Buscar curso</span><Autocomplete hideEmpty value={query} onChange={v=>{setQuery(v);setPage(1)}} entries={near.entries(courseEntries)} label="Buscar por curso o tema" placeholder="Nombre del curso" onSubmit={()=>setPage(1)}/></div></div>;
 const heading=filters.area.length===1?filters.area[0]:edition&&params.get("anio")&&params.get("anio")!=="todos"?"Cursos "+edition:"Cursos";
 const chooseEdition=(v:number|null)=>{setEdition(v);setPage(1)};
 const mobileFilterCount=filterCount(filters)+Number(!!near.area);
 return <div className="catalogue-page"><PageTitle entity={filters.area.length===1?"areas":filters.locality?"localities":"courses"} title={heading} crumbs={heading!=="Cursos"?[{label:"Cursos",href:catalog()}]:undefined} description="Encontrá cursos y propuestas de formación en Lomas de Zamora."/>
 <section className="container section catalogue-shell">
  <div className="catalogue-search-head">
   {search}
   {compact&&<div className="mobile-filter-toolbar"><div className="mobile-filter-row"><FilterDropdown label="Localidad" values={filters.locality?[filters.locality]:[]} onChange={v=>changeFilters({...filters,locality:v[0]||""})} options={localitiesList} placeholder="Todas las localidades" compact/><Button type="button" variant="tertiary" className={"mobile-more-filters"+(mobileFilterCount?" filter-mobile-active":"")} aria-haspopup="dialog" aria-expanded={!!draft} onClick={()=>{draftNear.adopt(near.area,near.radius);setDraft(filters);setDraftEdition(edition)}}><span>Más filtros{mobileFilterCount>0?" ("+mobileFilterCount+")":""}</span><FilterIcon name="tune"/></Button></div></div>}
   <ActiveFilters filters={filters} onChange={changeFilters} query={query} onClearQuery={()=>{setQuery("");setPage(1)}} edition={edition} onClearEdition={clearEdition} onClearAll={clear}/>
  </div>
  <div className="catalogue-layout">
   {!compact&&<aside className="filter-sidebar" aria-label="Filtrar cursos">
    <h2>Filtrar cursos</h2>
    <CourseNearFilter state={near}/>
    <CourseFilterControls filters={filters} onChange={changeFilters} edition={edition} onEdition={chooseEdition}/>
    <div className="more-filters" data-expanded={more}>
     <button type="button" className="more-filters-trigger" aria-expanded={more} aria-controls={moreId} onClick={()=>setMore(v=>!v)}><span>Más filtros</span><Icon name="expand_more" className="more-filters-chevron"/></button>
     <div id={moreId} className="more-filters-content" hidden={!more}>{more&&<CourseFilterControls filters={filters} onChange={changeFilters} additional edition={edition} onEdition={chooseEdition}/>}</div>
    </div>
   </aside>}
   <div className="results" id="resultados">
   
 <div className="results-heading"><p aria-live="polite">{filtered.length} {filtered.length===1?"curso encontrado":"cursos encontrados"}</p><div className="result-view-switch" role="group" aria-label="Vista de resultados"><button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}>Lista</button><button type="button" aria-pressed={view==="map"} onClick={()=>setView("map")}>Mapa</button></div></div>{view==="map"&&(filtered.length>0||near.area)&&<CourseMapView courses={filtered} onList={()=>setView("list")}/>}
 {filtered.length?(view==="map"?null:<div className="course-grid listing-grid">{filtered.slice((page-1)*12,page*12).map(c=><CourseCard key={c.url} course={c} distance={near.area?near.courseDistances.get(c.url):undefined}/>)}</div>):<><Empty title="No encontramos cursos" description="No encontramos coincidencias con los criterios seleccionados."><Button onClick={clear}>Limpiar filtros</Button>{edition&&<Button variant="tertiary" onClick={()=>chooseEdition(null)}>Buscar en todos los años</Button>}</Empty>{alternatives&&(alternatives.courses.length>0||alternatives.institutions.length>0||alternatives.terms.length>0)&&<section className="related-search"><h2>Alternativas relacionadas</h2><p>No son coincidencias exactas de tu búsqueda.</p>{alternatives.terms.map(t=><Button key={t} variant="tertiary" onClick={()=>{setQuery(t);setPage(1)}}>Buscar {t}</Button>)}{alternatives.institutions.map(i=><a key={i.id} href={i.href}>{i.title}</a>)}{view==="list"&&<div className="course-grid listing-grid">{alternatives.courses.map(c=><CourseCard key={c.url} course={c} distance={near.area?near.courseDistances.get(c.url):undefined}/>)}</div>}</section>}</>}
 {view==="list"&&pages>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>go(page-1)}><Icon name="chevron_left"/> Anterior</Button>{[...new Set([1,Math.max(1,page-1),page,Math.min(pages,page+1),Math.min(pages,page+2),pages])].sort((a,b)=>a-b).map((p,i,a)=><span className="page-index" key={p}>{i>0&&p-a[i-1]>1&&<span aria-hidden="true">… </span>}<Button variant="tertiary" aria-current={p===page?"page":undefined} onClick={()=>go(p)}>{p}</Button></span>)}<Button variant="tertiary" disabled={page===pages} onClick={()=>go(page+1)}>Siguiente <Icon name="chevron_right"/></Button></div>}</div></div></section>
 {compact&&draft&&<FilterSheet onClose={()=>{draftNear.disable();setDraft(null)}} onClear={()=>{draftNear.disable();setDraft(emptyFilters());setDraftEdition(null)}} onApply={()=>{near.adopt(draftNear.area,draftNear.radius);draftNear.disable();changeFilters(draft);setEdition(draftEdition);setDraft(null)}} applyDisabled={draftNear.pending} count={draftCount}><CourseNearFilter state={draftNear} inline/><CourseFilterControls filters={draft} onChange={setDraft} edition={draftEdition} onEdition={setDraftEdition} inline all/></FilterSheet>}</div>;
}
function addressWithLocality(address:string|undefined,locations:{locality?:string;address?:string}[]){
 if(!address)return undefined;
 const locality=locations.find(l=>l.address===address)?.locality||(locations.length===1?locations[0].locality:undefined);
 return locality&&!norm(address).includes(norm(locality))?address+" · "+locality:address;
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
 const geometry=useDropdownGeometry(trigger,open&&!compact,6,340);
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
 <section className="enrollment-card" aria-label="Inscripción"><h2>Inscripción</h2><p>{enrollment.historical?"Este curso corresponde a una publicación anterior. Su disponibilidad actual no está confirmada.":d?.enrollment||"Consultá con la institución para conocer las condiciones de inscripción."}</p>
 <div className="enrollment-actions">{enrollment.direct.map(l=><Action key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">Ir a la inscripción</Action>)}<ContactSelector contacts={contacts} secondary={enrollment.direct.length>0}/>{enrollment.information.map(l=><Action key={l.url} href={l.url} variant="tertiary" target="_blank" rel="noopener noreferrer">Información de inscripción</Action>)}</div>
 <dl className="enrollment-facts"><div><Icon name="payments"/><div><dt>Costo</dt><dd className={facts.costSource?"":"cost-not-published"} title={facts.costSource||undefined}>{facts.costSource?"No arancelado (programa UniTE)":"No informado. Consultá con la institución."}</dd></div></div><div><Icon name="schedule"/><div><dt>Fecha y horario</dt><dd>Consultá con la institución</dd></div></div><div className="enrollment-location"><Icon name="location_on"/><div><dt>Ubicación</dt><dd>{facts.modality==="Virtual"?"Virtual":address||"Consultá con la institución"}</dd></div></div></dl></section>
 {!!d?.notices?.length&&<div className="notice"><Icon name="info"/><div>{d.notices.map((notice,i)=><p key={i}>{notice}</p>)}</div></div>}
 {d?.description.length>0&&<CourseDescription paragraphs={d.description}/>}
 <CourseFacts detail={d} formation={c.type} year={year}/>
 {d?.sections?.filter(s=>!norm(s.title).includes("duracion")).map((s,i)=><section key={s.title+i} className="detail-section"><h2>{s.title}</h2>{norm(s.title).includes("requisitos")?<RequirementList body={s.body}/>:<p>{s.body}</p>}</section>)}
 {!d?.description.length&&<div className="notice"><Icon name="info"/><p>La ficha completa no está disponible en nuestro catálogo. Podés consultar la fuente oficial para ampliar la información.</p></div>}
 </div><aside className="side-card"><p className="category-label">Institución</p><InstitutionPhoto institutionUrl={inst}/><div className="card-title-meta"><h3>{identity.name}</h3>{identity.site&&<p className="institution-site">{identity.site}</p>}</div>{address&&<AddressCard address={address} locations={locations}/>}
 {contacts.length>0&&<ContactList contacts={contacts} compact/>}
 {inst&&<Action href={institutionRoute(inst)}>Ver institución</Action>}
 </aside></section>
 {editions.length>0&&<section className="container section"><SectionHeading title="Otras ediciones y sedes" description="Cada ficha conserva sus propios requisitos, institución y datos de inscripción." href={catalog({q:displayCourseName(c.name),anio:"todos"})} action="Ver todas las ediciones"/><div className="course-grid">{editions.map(o=><CourseCard key={o.url} course={o}/>)}</div></section>}
 {related.length>0&&<section className="course-section" data-entity="courses"><div className="container section"><SectionHeading title="Cursos relacionados" href={catalog({area:c.category,anio:"todos"})} action="Ver todos los cursos del área"/><div className="course-grid">{related.map(o=><CourseCard key={o.url} course={o}/>)}</div></div></section>}</>;
}
export function LocalitiesPage(){return <><PageTitle entity="localities" title="Localidades" description="Encontrá propuestas de formación cerca tuyo."/><section className="container section"><div className="resource-grid">{Object.entries(localityCourses).map(([name,entry])=><article className="resource-link" key={name}><a className="card-surface resource-card-link" href={catalog({localidad:name,anio:"todos"})} aria-label={name}><h3>{name}</h3><p className="course-type">{courseCount(entry.courses.filter(u=>data.courses.some(c=>c.url===u)).length)}</p><span className="text-link">Explorar cursos</span></a></article>)}</div></section></>;}
export function AreasPage(){return <><PageTitle entity="areas" title="Áreas temáticas" description="Elegí un área y conocé todos sus cursos."/><section className="container section"><div className="area-grid">{data.categories.map(c=><AreaLink key={c.name} category={c}/>)}</div></section></>;}
const localityOf=(i:Institution)=>details.institutions[i.url]?.subtitle||data.locations.find(l=>l.url===i.url)?.locality||"";
export function InstitutionsPage({mapFirst=false}:{mapFirst?:boolean}){
 useEffect(()=>{if(mapFirst)requestAnimationFrame(()=>document.getElementById("directory-map")?.scrollIntoView({block:"center"}))},[mapFirst]);
 const [query,setQuery]=useState(""),[locality,setLocality]=useState(""),[page,setPage]=useState(1),[selected,setSelected]=useState<string>(""),[selectionVersion,setSelectionVersion]=useState(0);
 const compact=useCompactFilters(),list=useRef<HTMLDivElement>(null);
 const near=useNear("institutions");
 const matched=useMemo(()=>directoryMatches(query),[query]);
 const filtered=useMemo(()=>{const found=data.institutions.filter(i=>matched.has(i.url)&&(!locality||norm(localityOf(i)).includes(norm(locality))||near.locations.some(l=>l.url===i.url&&norm(l.locality||"")===norm(locality))));return near.position?found.sort((a,b)=>(near.siteDistances.get(a.url)??Infinity)-(near.siteDistances.get(b.url)??Infinity)):found},[matched,locality,near.position,near.siteDistances,near.locations]);
 const locations=useMemo(()=>near.locations.filter(l=>filtered.some(i=>i.url===l.url)),[filtered,near.locations]);
 const total=Math.max(1,Math.ceil(filtered.length/12));
 const shown=compact?filtered.slice((page-1)*12,page*12):filtered;
 const resetSelection=()=>{setSelected("");setPage(1);if(list.current)list.current.scrollTop=0};
 useEffect(()=>{resetSelection()},[near.position]);
 const selectLocation=(url:string)=>{setSelected(url);setSelectionVersion(v=>v+1);if(compact){const index=filtered.findIndex(i=>i.url===url);if(index>=0)setPage(Math.floor(index/12)+1)}};
 useEffect(()=>{if(!selected||compact||!list.current)return;const row=Array.from(list.current.querySelectorAll<HTMLElement>("[data-institution]")).find(el=>el.dataset.institution===selected);if(row){const container=list.current;const offset=row.getBoundingClientRect().top-container.getBoundingClientRect().top+container.scrollTop;if(offset<container.scrollTop||offset+row.offsetHeight>container.scrollTop+container.clientHeight)container.scrollTo({top:Math.max(0,offset-12),behavior:"instant"})}},[selected,compact]);
 return <><PageTitle entity="institutions" title="Instituciones" description="Conocé las instituciones educativas y sus sedes."/>
 <section className="container section"><div className="directory-heading section-head" id="instituciones-resultados"><h2>Instituciones y sedes</h2></div><div className="directory-filters"><div className="field"><span>Buscar institución</span><Autocomplete value={query} onChange={v=>{setQuery(v);resetSelection()}} entries={near.entries(directoryEntries)} label="Buscar institución" placeholder="Nombre de la institución" onSelect={item=>{if(item.kind==="locality"){setQuery("");setLocality(item.title);resetSelection()}else location.hash=item.href}}/></div><Select label="Localidad" value={locality} change={v=>{setLocality(v);resetSelection()}} options={data.localities} placeholder={compact?"Todas":"Todas las localidades"}/><NearControls/></div>
 <p className="directory-count" aria-live="polite">{filtered.length} {filtered.length===1?"registro encontrado":"registros encontrados"}</p>
 <div className="directory-split">
 <div className="directory-results" ref={list} aria-label="Listado de instituciones" tabIndex={0}>
 {shown.map(i=><div key={i.url} data-institution={i.url} className={"directory-entry"+(selected===i.url?" is-selected":"")}><DirectoryInstitutionCard institution={i} distance={near.position?near.siteDistances.get(i.url):undefined} selected={selected===i.url} onMap={locations.some(l=>l.url===i.url)?()=>{selectLocation(i.url);if(compact)document.getElementById("directory-map")?.scrollIntoView({block:"center"})}:undefined}/></div>)}
 {!filtered.length&&<Empty title="No encontramos instituciones" description="Probá otro nombre o localidad."/>}
 </div>
 <div className="directory-map" id="directory-map"><InstitutionMap locations={locations} selectedUrl={selected} selectionVersion={selectionVersion} onSelect={selectLocation} nearPoint={near.position}/></div>
 </div>
 {compact&&total>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>{setPage(page-1);document.getElementById("instituciones-resultados")?.scrollIntoView()}}>Anterior</Button><span>Página {page} de {total}</span><Button variant="tertiary" disabled={page===total} onClick={()=>{setPage(page+1);document.getElementById("instituciones-resultados")?.scrollIntoView()}}>Siguiente</Button></div>}</section></>;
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
 <section className="course-section" data-entity="institutions"><div className="container section"><div className="section-head"><div><h2>Cursos de esta institución</h2><p>{courseCount(courses.length)} en el catálogo</p></div><FilterDropdown label="Área temática" values={area} onChange={setArea} options={categories} placeholder="Todas las áreas" multi/></div><div className="course-grid two-columns">{courses.filter(c=>!area.length||area.includes(c.category)).map(c=><CourseCard key={c.url} course={c}/>)}</div>{!courses.length&&<Empty title="No hay cursos publicados" description="Consultá a la institución para conocer su oferta actual."/>}</div></section></>;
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
