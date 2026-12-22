import {useMemo,useState,type ReactNode} from "react";
import {Action,Button,Field,Icon,SearchField} from "./UI";
import InstitutionMap from "./InstitutionMap";
import {data,details,localityCourses} from "../data/content";
import type {Course,Contact,Institution,DetailSection} from "../data/types";
import {catalog,courseRoute,institutionRoute,norm} from "../routes";

export function CourseCard({course}:{course:Course}){
 const duration=details.courses[course.url]?.sections?.find(s=>norm(s.title).includes("duracion") && /\d/.test(s.body))?.body;
 return <article className="course-card"><span className="category-label">{course.category}</span><h3><a className="card-heading" href={courseRoute(course)}>{course.name}</a></h3><p className="institution"><Icon name="school"/>{course.institution}</p>{course.type&&<p className="course-type">{course.type}</p>}{duration&&<p className="course-meta"><Icon name="schedule"/>{duration}</p>}<a className="course-link" href={courseRoute(course)}>Ver curso <Icon name="arrow_forward"/></a></article>;
}
export function PageTitle({crumbs,title,description,eyebrow}:{crumbs?:{label:string;href:string}[];title:string;description?:string;eyebrow?:string}){
 return <section className="page-intro"><div className="container"><nav className="breadcrumbs" aria-label="Ruta de navegación"><a href="#/">Inicio</a>{crumbs?.map(c=><span key={c.href}><Icon name="chevron_right"/><a href={c.href}>{c.label}</a></span>)}<span><Icon name="chevron_right"/><span aria-current="page">{title}</span></span></nav>{eyebrow&&<p className="category-label">{eyebrow}</p>}<h1>{title}</h1>{description&&<p className="intro-description">{description}</p>}</div></section>;
}
export function Accordion({items}:{items:DetailSection[]}){
 return <div className="accordion">{items.map((s,i)=><details key={s.title+i}><summary>{s.title}<Icon name="expand_more"/></summary><div className="accordion-body">{s.body}</div></details>)}</div>;
}
function Empty({title,description,children}:{title:string;description:string;children?:ReactNode}){
 return <div className="empty"><Icon name="search_off"/><h2>{title}</h2><p>{description}</p>{children}</div>;
}
function Select({label,value,change,options,placeholder}:{label:string;value:string;change:(x:string)=>void;options:string[];placeholder:string}){
 return <Field label={label}><select value={value} onChange={e=>change(e.target.value)}><option value="">{placeholder}</option>{options.map(o=><option key={o}>{o}</option>)}</select></Field>;
}
const names=[...new Set(data.courses.map(c=>c.institution))].sort((a,b)=>a.localeCompare(b,"es"));
const types=[...new Set(data.courses.map(c=>c.type).filter(Boolean))].sort();
export function CataloguePage({params}:{params:URLSearchParams}){
 const [query,setQuery]=useState(params.get("q")||""),[area,setArea]=useState(params.get("area")||""),[institution,setInstitution]=useState(params.get("institucion")||""),[type,setType]=useState(params.get("tipo")||""),[locality,setLocality]=useState(params.get("localidad")||""),[page,setPage]=useState(1);
 const filtered=useMemo(()=>data.courses.filter(c=>(!area||c.category===area)&&(!institution||c.institution===institution)&&(!type||c.type===type)&&(!locality||localityCourses[locality]?.courses.includes(c.url))&&(!query||norm([c.name,c.category,c.institution,c.type,...(details.courses[c.url]?.description||[])].join(" ")).includes(norm(query.trim())))),[query,area,institution,type,locality]);
 const pages=Math.max(1,Math.ceil(filtered.length/12));
 const change=(setter:(s:string)=>void)=>(value:string)=>{setter(value);setPage(1)};
 const clear=()=>{setQuery("");setArea("");setInstitution("");setType("");setLocality("");setPage(1)};
 const go=(p:number)=>{setPage(p);document.getElementById("resultados")?.scrollIntoView()};
 return <><PageTitle title={area||"Cursos"} crumbs={area?[{label:"Cursos",href:catalog()}]:undefined} description="Encontrá oportunidades de formación y capacitación en Lomas de Zamora."/>
 <section className="container section catalogue-layout"><aside className="filter-sidebar"><h2>Filtrar cursos</h2><Field label="Buscar curso"><SearchField value={query} onChange={change(setQuery)}/></Field><Select label="Área temática" value={area} change={change(setArea)} options={data.categories.map(c=>c.name)} placeholder="Todas las áreas"/><Select label="Institución" value={institution} change={change(setInstitution)} options={names} placeholder="Todas las instituciones"/><Select label="Tipo de formación" value={type} change={change(setType)} options={types} placeholder="Todos los tipos"/><Select label="Localidad" value={locality} change={change(setLocality)} options={Object.keys(localityCourses)} placeholder="Todas las localidades"/><Button variant="tertiary" onClick={clear}>Limpiar filtros</Button><a href={catalog({q:query,area,institucion:institution,tipo:type,localidad:locality})} className="text-link">Enlace a esta búsqueda <Icon name="link"/></a></aside>
 <div className="results" id="resultados"><div className="results-heading"><h2>Oferta educativa</h2><p aria-live="polite">{filtered.length} {filtered.length===1?"curso encontrado":"cursos encontrados"}</p></div>{filtered.length?<div className="course-grid listing-grid">{filtered.slice((page-1)*12,page*12).map(c=><CourseCard key={c.url} course={c}/>)}</div>:<Empty title="No encontramos cursos" description="Probá con otro término o modificá los filtros."><Button variant="tertiary" onClick={clear}>Limpiar filtros</Button></Empty>}
 {pages>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>go(page-1)}><Icon name="chevron_left"/> Anterior</Button><span>Página {page} de {pages}</span><Button variant="tertiary" disabled={page===pages} onClick={()=>go(page+1)}>Siguiente <Icon name="chevron_right"/></Button></div>}</div></section></>;
}
function contactUrl(c:Contact){
 if(c.url&&/^https?:\/\//i.test(c.url))return c.url;
 if(/^https?:\/\//i.test(c.value)&&!/\s/.test(c.value))return c.value;
 return "";
}
function ContactList({contacts}:{contacts:Contact[]}){
 return <dl className="contact-list">{contacts.map((c,i)=><div key={c.label+i}><dt>{c.label}</dt><dd>{/e-?mail|correo/i.test(c.label)?<a href={"mailto:"+c.value}>{c.value}</a>:/tel[eé]fono/i.test(c.label)?<a href={"tel:"+c.value.replace(/[^+0-9]/g,"")}>{c.value}</a>:contactUrl(c)?<a href={contactUrl(c)}>{c.value} <Icon name="open_in_new"/></a>:c.value}</dd></div>)}</dl>;
}
export function CoursePage({id}:{id:string}){
 const c=data.courses.find(c=>c.id===id);if(!c)return <NotFound/>;
 const d=details.courses[c.url], inst=d?.institutionUrl;
 const institution=inst?data.institutions.find(i=>i.url===inst):undefined;
 const localities=Object.entries(localityCourses).filter(([,l])=>l.courses.includes(c.url)).map(([name])=>name);
 const related=data.courses.filter(o=>o.id!==c.id&&o.category===c.category).slice(0,3);
 const duration=d?.sections.find(s=>norm(s.title).includes("duracion") && /\d/.test(s.body));
 return <><PageTitle title={c.name} eyebrow={c.type} crumbs={[{label:"Cursos",href:catalog()},{label:c.category,href:catalog({area:c.category})}]}/>
 <section className="container section detail-layout"><div className="detail-main">
 {!!d?.notices?.length&&<div className="notice"><Icon name="info"/><div>{d.notices.map((notice,i)=><p key={i}>{notice}</p>)}</div></div>}
 {d?.description.length>0&&<section className="detail-section"><h2>Acerca del curso</h2>{d.description.map((p,i)=><p key={i}>{p}</p>)}</section>}
 {(d?.modality||duration)&&<div className="facts">{d?.modality&&<div><Icon name="school"/><span>Modalidad<strong>{d.modality.replace(/^modalidad\s*:?\s*/i,"")}</strong></span></div>}{duration&&<div><Icon name="schedule"/><span>Duración<strong>{duration.body}</strong></span></div>}</div>}
 {!!d?.sections?.length&&<section className="detail-section"><h2>Información del curso</h2><Accordion items={d.sections}/></section>}
 {!d?.description.length&&<div className="notice"><Icon name="info"/><p>La ficha completa no está disponible en nuestro catálogo. Podés consultar la fuente oficial para ampliar la información.</p></div>}
 <section className="detail-section"><h2>Inscripción</h2><p>{d?.enrollment||"Consultá con la institución para conocer las condiciones de inscripción."}</p>{!!d?.enrollmentLinks?.length&&<div className="enrollment-links">{d.enrollmentLinks.map(l=><Action key={l.url} href={l.url} variant="tertiary">Consultar enlace de inscripción <Icon name="open_in_new"/></Action>)}</div>}<a className="text-link" href={c.url}>Consultar ficha oficial <Icon name="open_in_new"/></a></section>
 </div><aside className="side-card"><h2>Institución</h2><h3>{institution?.name||c.institution}</h3>{localities.length>0&&<div><span className="category-label">Localidad{localities.length>1?"es":""}</span><p>{localities.map((name,i)=><span key={name}>{i>0?", ":""}<a href={catalog({localidad:name})}>{name}</a></span>)}</p></div>}{d?.contacts?.length>0&&<ContactList contacts={d.contacts}/>}
 {inst&&<Action variant="tertiary" href={institutionRoute(inst)}>Ver institución <Icon name="arrow_forward"/></Action>}
 <a href={catalog({institucion:c.institution})} className="text-link">Ver otros cursos de esta institución</a></aside></section>
 {related.length>0&&<section className="course-section"><div className="container section"><div className="section-head"><h2>Más cursos de esta área</h2></div><div className="course-grid">{related.map(o=><CourseCard key={o.url} course={o}/>)}</div><div className="center"><Action variant="tertiary" href={catalog({area:c.category})}>Ver todos los cursos del área <Icon name="arrow_forward"/></Action></div></div></section>}</>;
}
export function LocalitiesPage(){return <><PageTitle title="Localidades" description="Explorá los cursos según su ubicación."/><section className="container section"><div className="resource-grid">{Object.entries(localityCourses).map(([name,entry])=><a className="resource-link" href={catalog({localidad:name})} key={name}><Icon name="location_on"/><div><h3>{name}</h3><p className="course-type">{entry.courses.filter(u=>data.courses.some(c=>c.url===u)).length} cursos</p></div><Icon name="arrow_forward"/></a>)}</div></section></>;}
export function AreasPage(){
 return <><PageTitle title="Áreas temáticas" description="Explorá las distintas áreas de formación."/><section className="container section"><div className="area-grid">{data.categories.map(c=><a className="area-card" href={catalog({area:c.name})} key={c.name}><div className="area-art"><img className="area-illustration" src={c.image} alt="" loading="lazy"/></div><div className="area-text"><div><h3>{c.name}</h3><p>{data.courses.filter(x=>x.category===c.name).length} cursos</p></div><Icon name="arrow_forward"/></div></a>)}</div></section></>;
}
const localityOf=(i:Institution)=>details.institutions[i.url]?.subtitle||data.locations.find(l=>l.url===i.url)?.locality||"";
export function InstitutionsPage(){
 const [query,setQuery]=useState(""),[locality,setLocality]=useState(""),[page,setPage]=useState(1);
 const filtered=data.institutions.filter(i=>(!query||norm(i.name+" "+localityOf(i)).includes(norm(query)))&&(!locality||norm(localityOf(i)).includes(norm(locality))));
 const locations=data.locations.filter(l=>filtered.some(i=>i.url===l.url));
 const total=Math.max(1,Math.ceil(filtered.length/12));
 return <><PageTitle title="Instituciones" description="Encontrá centros de formación y sedes en Lomas de Zamora."/>
 <section className="container section"><div className="directory-map"><div className="filter-sidebar"><h2>Buscar instituciones</h2><Field label="Nombre de la institución"><SearchField value={query} onChange={v=>{setQuery(v);setPage(1)}}/></Field><Select label="Localidad" value={locality} change={v=>{setLocality(v);setPage(1)}} options={data.localities} placeholder="Todas las localidades"/><Button variant="tertiary" onClick={()=>{setQuery("");setLocality("");setPage(1)}}>Limpiar filtros</Button><p className="map-count">{locations.length} sedes en el mapa</p></div><InstitutionMap locations={locations}/></div>
 <div className="results-heading" id="instituciones-resultados"><h2>Directorio de instituciones</h2><p aria-live="polite">{filtered.length} registros encontrados</p></div><div className="course-grid">{filtered.slice((page-1)*12,page*12).map(i=><article className="course-card" key={i.url}><span className="category-label">{localityOf(i)}</span><h3><a className="card-heading" href={institutionRoute(i)}>{details.institutions[i.url]?.name||i.name}</a></h3>{i.name!==details.institutions[i.url]?.name&&<p className="course-type">{i.name}</p>}<a className="course-link" href={institutionRoute(i)}>Ver institución <Icon name="arrow_forward"/></a></article>)}</div>
 {!filtered.length&&<Empty title="No encontramos instituciones" description="Probá otro nombre o localidad."/>}{total>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>{setPage(page-1);document.getElementById("instituciones-resultados")?.scrollIntoView()}}>Anterior</Button><span>Página {page} de {total}</span><Button variant="tertiary" disabled={page===total} onClick={()=>{setPage(page+1);document.getElementById("instituciones-resultados")?.scrollIntoView()}}>Siguiente</Button></div>}</section></>;
}
export function InstitutionPage({id}:{id:string}){
 const i=data.institutions.find(x=>x.url.split("/").at(-1)===id);if(!i)return <NotFound/>;
 const d=details.institutions[i.url], loc=data.locations.filter(l=>l.url===i.url), courses=data.courses.filter(c=>d?.courseUrls.includes(c.url)||details.courses[c.url]?.institutionUrl===i.url);
 const [area,setArea]=useState("");
 const categories=[...new Set(courses.map(c=>c.category))];
 return <><PageTitle title={i.name} eyebrow={d?.subtitle||loc[0]?.locality} crumbs={[{label:"Instituciones",href:"#/instituciones"}]}/>
 <section className="container section directory-map"><div className="detail-main"><h2>Datos de contacto</h2>{d?.contacts.length?<ContactList contacts={d.contacts}/>:loc.length?<p>{loc[0].address}</p>:<p>Información de contacto no disponible.</p>}<a className="text-link" href={i.url}>Consultar ficha oficial <Icon name="open_in_new"/></a></div>{loc.length>0&&<InstitutionMap locations={loc}/>}</section>
 <section className="course-section"><div className="container section"><div className="section-head"><div><h2>Oferta educativa</h2><p>{courses.length} cursos en el catálogo</p></div><Select label="Área temática" value={area} change={setArea} options={categories} placeholder="Todas las áreas"/></div><div className="course-grid">{courses.filter(c=>!area||c.category===area).map(c=><CourseCard key={c.url} course={c}/>)}</div>{!courses.length&&<Empty title="No hay cursos publicados" description="Consultá a la institución para conocer su oferta actual."/>}</div></section></>;
}
export function FAQPage(){
 const groups=[...new Set(details.faq.map(f=>f.group))];
 return <><PageTitle title="Preguntas frecuentes" description="Información para conocer la oferta educativa y los tipos de formación."/><section className="container section faq-page">{groups.map(g=><section key={g}><h2>{g.charAt(0)+g.slice(1).toLowerCase()}</h2><div className="accordion">{details.faq.filter(f=>f.group===g).map(f=><details key={f.question}><summary>{f.question}<Icon name="expand_more"/></summary><div className="accordion-body">{f.answer.map((s,i)=><p key={i}>{s}</p>)}</div></details>)}</div></section>)}<Action variant="tertiary" href="mailto:aprenderlomas@lomasdezamora.gov.ar">Contactanos <Icon name="mail"/></Action></section></>;
}
export function ResourcePage({slug}:{slug:string}){
 const titles:Record<string,string>={biblioteca:"Biblioteca virtual",tutoriales:"Tutoriales y webinars",universidad:"Universidad Nacional de Lomas de Zamora"};
 const r=details.resources[slug];if(!titles[slug])return <NotFound/>;
 return <><PageTitle title={titles[slug]}/><section className="container section detail-main resource-page">{r?.headings.slice(1,2).map(s=><h2 key={s}>{s}</h2>)}{r?.paragraphs?.map((s,i)=><p key={i}>{s}</p>)}{r?.links.filter(l=>!l.url.includes("htmlcodex")&&!l.url.includes("themewagon")).map(l=><Action variant="tertiary" key={l.url} href={l.url}>{l.name} <Icon name="open_in_new"/></Action>)}{slug!=="universidad"&&!r?.links.filter(l=>!l.url.includes("htmlcodex")&&!l.url.includes("themewagon")).length&&<Empty title={slug==="biblioteca"?"No hay documentos disponibles":"No hay videos publicados"} description="Volvé a consultar esta sección más adelante."/>}</section></>;
}
export function NotFound(){return <><PageTitle title="Página no encontrada"/><section className="container section"><Empty title="No encontramos esta página" description="Podés volver al inicio o explorar los cursos."><Action href="#/">Volver al inicio</Action><Action variant="tertiary" href={catalog()}>Explorar cursos</Action></Empty></section></>}
