import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {createRoot} from "react-dom/client";
import {Action,Button,Icon} from "./components/UI";
import {Autocomplete} from "./components/Autocomplete";
import {allSearchEntries} from "./data/searchIndex";
import {Brand,MunicipalMarks,asset} from "./components/Brand";
import InstitutionMap from "./components/InstitutionMap";
import {CourseCard,AreaLink,InstitutionCard,CataloguePage,CoursePage,AreasPage,LocalitiesPage,InstitutionsPage,InstitutionPage,FAQPage,ResourcePage,NotFound} from "./components/Pages";
import {data,details} from "./data/content";
import type {Course} from "./data/types";
import {catalog} from "./routes";
import pkg from "../package.json";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/pages.css";
const areas=["Gastronomía","Informática","Textil e Indumentaria","Electrónica","Administración y Gestión","Mecánica, Metalmecánica y Metalurgia"];
const nav=[["Inicio","#/"],["Cursos","#/cursos"],["Instituciones","#/instituciones"],["Áreas temáticas","#/areas"],["Localidades","#/localidades"],["Preguntas frecuentes","#/preguntas"]];
const resources=[["Biblioteca","#/biblioteca","Documentación para tu formación"],["Tutoriales","#/tutoriales","Videos educativos y de formación"],["Universidad","#/universidad","Universidad Nacional de Lomas de Zamora"]];
function MobileMenu({route,onClose}:{route:string;onClose:()=>void}){
 const ref=useRef<HTMLDivElement>(null),close=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const previous=document.activeElement as HTMLElement,overflow=document.body.style.overflow;document.body.style.overflow="hidden";close.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){onClose();return}if(e.key==="Tab"){const items=Array.from(ref.current?.querySelectorAll<HTMLElement>("a,button")||[]);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener("keydown",key);const mq=matchMedia("(min-width:1021px)");const resize=()=>{if(mq.matches)onClose()};mq.addEventListener("change",resize);return()=>{document.body.style.overflow=overflow;document.removeEventListener("keydown",key);mq.removeEventListener("change",resize);previous?.focus({preventScroll:true})}},[]);
 return createPortal(<div id="mobile-navigation" className="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Menú principal" ref={ref}><div className="mobile-nav-top"><div onClick={onClose}><Brand/></div><button ref={close} className="mobile-nav-close" aria-label="Cerrar menú" onClick={onClose}><Icon name="close"/></button></div><nav aria-label="Navegación principal">{nav.map(([label,href])=><a key={href} href={href} onClick={onClose} aria-current={href==="#/"?route==="/"?"page":undefined:route.startsWith(href.slice(1))?"page":undefined}>{label}</a>)}</nav><span className="version-chip" aria-label={"Versión "+pkg.version}>{pkg.version}</span></div>,document.body)
}
function Header({route}:{route:string}){
 const [menu,setMenu]=useState(false);useEffect(()=>setMenu(false),[route]);
 return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}>Saltar al contenido</a><div className="municipal-bar"><div className="container bar-inner"><span>Municipio de Lomas de Zamora</span></div></div>
 <header className="header"><div className="container nav-inner"><Brand/><div className="mobile-nav-controls"><span className="version-chip mobile-version" aria-label={"Versión "+pkg.version}>{pkg.version}</span><Button variant="ghost" className="mobile-menu" aria-expanded={menu} aria-controls={menu?"mobile-navigation":undefined} aria-label="Abrir menú" onClick={()=>setMenu(true)}><Icon name="menu"/></Button></div>
 <nav className="navigation" aria-label="Navegación principal">{nav.map(([label,href])=><a key={href} href={href} aria-current={href==="#/"?route==="/"?"page":undefined:route.startsWith(href.slice(1))?"page":undefined}>{label}</a>)}<span className="version-chip desktop-version" aria-label={"Versión "+pkg.version}>{pkg.version}</span></nav></div></header>{menu&&<MobileMenu route={route} onClose={()=>setMenu(false)}/>}</>;
}
function Footer(){return <footer><div className="container"><MunicipalMarks/><div className="footer-grid"><div><h3>Explorá</h3>{nav.slice(1,5).map(([label,href])=><a key={href} href={href}>{label}</a>)}</div><div><h3>Información</h3><a href="#/preguntas">Preguntas frecuentes</a>{resources.map(([label,href])=><a key={href} href={href}>{label==="Universidad"?"Universidad Nacional de Lomas de Zamora":label}</a>)}</div></div></div></footer>}
function Home(){
 const [query,setQuery]=useState("");
 const featured=data.featured.map(url=>data.courses.find(c=>c.url===url)).filter((x):x is Course=>!!x).slice(0,6);
 return <><section className="hero"><picture className="hero-art"><source media="(max-width:720px)" srcSet={asset("e3ddb71dc7778519.svg")}/><img src={asset("bd50a2b04b758b63.svg")} alt=""/></picture><div className="container hero-content"><p className="hero-kicker">Educación y formación profesional</p><h1>¿Qué querés<br/><span>aprender hoy?</span></h1><p className="hero-description">Descubrí oportunidades de formación y aprendé nuevas habilidades en Lomas de Zamora.</p>
 <Autocomplete hero value={query} onChange={setQuery} entries={allSearchEntries} label="Buscar un curso o una temática" placeholder="Buscá un curso o una temática" onSubmit={()=>{location.hash=catalog({q:query.trim()})}}/><div className="hero-links"><a href="#/localidades">Explorar por localidad <Icon name="arrow_forward"/></a><a href={catalog()}>Ver todos los cursos <Icon name="arrow_forward"/></a></div></div></section>
 <section className="stats" aria-label="Oferta educativa"><div className="container stat-grid">{[[data.courses.length,"Cursos en el catálogo","Explorá cursos",catalog()],[data.declared.institutions,"Instituciones formativas","Conocé las sedes","#/instituciones"],[data.categories.length,"Áreas temáticas","Elegí qué aprender","#/areas"]].map(([n,l,action,href])=><div className="stat" key={l}><strong>{n}</strong><div><span>{l}</span><a href={String(href)}>{action}</a></div></div>)}</div></section>
 <section className="container section"><div className="section-head"><h2>Encontrá lo que te gusta</h2><p>Explorá la oferta por área temática.</p></div><div className="area-grid">{areas.map(a=>data.categories.find(c=>c.name===a)).filter(c=>c!==undefined).map(c=><AreaLink key={c.name} category={c}/>)}</div><a className="section-link" href="#/areas">Ver todas las áreas</a></section>
 <section className="course-section"><div className="container section"><div className="section-head"><h2>Cursos destacados</h2><p>Conocé algunas de las propuestas de formación disponibles.</p></div><div className="course-grid two-columns">{featured.map(c=><CourseCard key={c.url} course={c}/>)}</div><a className="section-link" href={catalog()}>Ver todos los cursos</a></div></section>
 <section className="container section"><div className="section-head"><h2>Encontrá dónde estudiar</h2><p>Conocé los espacios de formación en Lomas de Zamora.</p></div><div className="institution-grid home-institutions">{data.institutions.slice(0,3).map(i=><InstitutionCard key={i.url} institution={i} compact/>)}</div><div className="map-panel"><h3>Ubicación de instituciones</h3><p>Mapa interactivo del sitio web</p><InstitutionMap locations={data.locations}/></div><Action href="#/instituciones" className="section-link">Ver instituciones</Action></section>
 <section className="employment"><div className="container section"><div className="section-head"><h2>Formación y trabajo</h2><p>Conocé las oportunidades de empleo y capacitación del Municipio.</p></div><Action href="https://empleo.lomasdezamora.gov.ar/">Conocer más</Action></div></section>
 <section className="container section"><div className="section-head"><h2>Seguí aprendiendo</h2><p>Recursos para tu formación.</p></div><div className="resource-grid">{resources.map(([label,href,description])=><article className="resource-link" key={href}><h3>{label}</h3><p>{description}</p><a href={href}>Ver más</a></article>)}</div></section>
 <section className="container section faq"><h2>Preguntas frecuentes</h2><div className="accordion">{details.faq.slice(0,3).map(f=><details key={f.question}><summary>{f.question}<Icon name="expand_more"/></summary><div className="accordion-body">{f.answer.map((a,i)=><p key={i}>{a}</p>)}</div></details>)}</div><a className="section-link" href="#/preguntas">Ver todas las preguntas</a></section></>;
}
function App(){
 const [hash,setHash]=useState(location.hash||"#/");
 useEffect(()=>{const onHash=()=>{setHash(location.hash||"#/");window.scrollTo({top:0,behavior:"instant"});};window.addEventListener("hashchange",onHash);return()=>window.removeEventListener("hashchange",onHash)},[]);
 const [path,search]=hash.slice(1).split("?");const route=path||"/";
 useEffect(()=>{document.title=(document.querySelector("main h1")?.textContent||"Aprender Lomas")+" | Aprender Lomas"},[hash]);
 const parts=route.split("/").filter(Boolean);let content;let id="";try{id=decodeURIComponent(parts[1]||"")}catch{}
 if(route==="/"||route==="inicio")content=<Home/>;
 else if(parts[0]==="cursos"&&parts.length===1)content=<CataloguePage key={hash} params={new URLSearchParams(search)}/>;
 else if(parts[0]==="cursos"&&parts.length===2)content=<CoursePage key={id} id={id}/>;
 else if(parts[0]==="instituciones"&&parts.length===1)content=<InstitutionsPage/>;
 else if(parts[0]==="instituciones"&&parts.length===2)content=<InstitutionPage key={id} id={id}/>;
 else if(route==="/areas")content=<AreasPage/>;
 else if(route==="/localidades")content=<LocalitiesPage/>;
 else if(route==="/preguntas")content=<FAQPage/>;
 else if(["/biblioteca","/tutoriales","/universidad"].includes(route))content=<ResourcePage slug={parts[0]}/>;
 else content=<NotFound/>;
 return <><Header route={route}/><main id="main" tabIndex={-1}>{content}</main><Footer/></>;
}
createRoot(document.getElementById("root")!).render(<App/>);
