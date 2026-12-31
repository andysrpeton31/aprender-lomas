import {useEffect,useLayoutEffect,useRef,useState,type RefObject} from "react";
import {createPortal} from "react-dom";
import {createRoot} from "react-dom/client";
import {Action,Button,Icon} from "./components/UI";
import {BackToTop} from "./components/BackToTop";
import {NearProvider} from "./components/Nearby";
import {Autocomplete} from "./components/Autocomplete";
import {HelpQuestions,helpEntries} from "./components/HelpPage";
import {allSearchEntries} from "./data/searchIndex";
import {Brand,MunicipalMark,asset} from "./components/Brand";
import {CourseCard,AreaLink,InstitutionCard} from "./components/Cards";
import {SectionHeading,CataloguePage,CoursePage,AreasPage,LocalitiesPage,InstitutionsPage,InstitutionPage,FAQPage,ResourcePage,NotFound} from "./components/Pages";
import {data,details} from "./data/content";
import type {Course} from "./data/types";
import {catalog} from "./routes";
import {availableLearningResources} from "./data/resources";
import {latestEdition} from "./data/courseEditions";
import pkg from "../package.json";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/pages.css";
import "./styles/controls.css";
import "./styles/design-2.css";
const areas=["Gastronomía","Informática","Textil e Indumentaria","Electrónica","Administración y Gestión","Mecánica, Metalmecánica y Metalurgia"];
const nav=[["Inicio","#/"],["Cursos","#/cursos"],["Instituciones","#/instituciones"],["Áreas temáticas","#/areas"],["Localidades","#/localidades"],["Preguntas frecuentes","#/preguntas"]];
const learningResources=availableLearningResources(details.resources).map(key=>key==="biblioteca"?["Biblioteca","#/biblioteca","Material de consulta para tu formación"]:["Tutoriales","#/tutoriales","Guías para seguir aprendiendo"]);
const resources=[...learningResources,["Universidad","#/universidad","Universidad Nacional de Lomas de Zamora"]];
const edition=latestEdition(data.courses);
const showVersion=import.meta.env.VITE_SHOW_VERSION!=="false";
function MobileMenu({route,open,onClose,header,trigger}:{route:string;open:boolean;onClose:()=>void;header:RefObject<HTMLDivElement|null>;trigger:RefObject<HTMLButtonElement|null>}){
 const ref=useRef<HTMLDivElement>(null),[top,setTop]=useState(0),[held,setHeld]=useState(false);
 useLayoutEffect(()=>{const measure=()=>setTop(Math.max(0,header.current?.getBoundingClientRect().bottom||0));measure();const observer=new ResizeObserver(measure);if(header.current)observer.observe(header.current);window.addEventListener("resize",measure);window.addEventListener("scroll",measure,{passive:true});return()=>{observer.disconnect();window.removeEventListener("resize",measure);window.removeEventListener("scroll",measure)}},[header]);
 // Keep scrolling and the underlying content locked until the exit motion finishes.
 useLayoutEffect(()=>{if(open){setHeld(true);return}if(!held)return;if(matchMedia("(prefers-reduced-motion: reduce), (min-width:1021px)").matches){setHeld(false);return}const timer=window.setTimeout(()=>setHeld(false),240);return()=>clearTimeout(timer)},[open,held]);
 const locked=open||held;
 useLayoutEffect(()=>{if(!locked)return;const overflow=document.body.style.overflow,background=document.querySelector<HTMLElement>(".page-content");document.body.style.overflow="hidden";if(background)background.inert=true;return()=>{document.body.style.overflow=overflow;if(background)background.inert=false}},[locked]);
 useEffect(()=>{if(!open)return;
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();onClose();trigger.current?.focus({preventScroll:true});return}if(e.key==="Tab"){const nodes=[...Array.from(header.current?.querySelectorAll<HTMLElement>(".course-announcement a,.brand,.mobile-menu")||[]),...Array.from(ref.current?.querySelectorAll<HTMLElement>("a")||[])];const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener("keydown",key);const mq=matchMedia("(min-width:1021px)");const resize=()=>{if(mq.matches)onClose()};mq.addEventListener("change",resize);resize();return()=>{document.removeEventListener("keydown",key);mq.removeEventListener("change",resize)}
 },[open,onClose,header,trigger]);
 return createPortal(<div id="mobile-navigation" className="mobile-nav-layer" data-open={open} style={{top}} ref={ref} inert={!open} aria-hidden={!open}><div className="mobile-nav-panel"><nav aria-label="Navegación principal">{nav.map(([label,href])=><a key={href} href={href} onClick={()=>{onClose();trigger.current?.focus({preventScroll:true})}} aria-current={href==="#/"?route==="/"? "page":undefined:route.startsWith(href.slice(1))?"page":undefined}>{label}</a>)}</nav></div></div>,document.body)
}
function Header({route,menu,setMenu}:{route:string;menu:boolean;setMenu:(value:boolean|((current:boolean)=>boolean))=>void}){
 const header=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);useEffect(()=>setMenu(false),[route]);
 const close=()=>setMenu(false);
 return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}>Saltar al contenido</a><div ref={header} className="header-shell">
 <div className="course-announcement"><a className="container announcement-inner" href={catalog(edition?{anio:String(edition)}:{})} onClick={close}><span className="announcement-copy"><Icon name="school"/><strong>{edition&&edition>=2027?"Nuevos cursos "+edition:edition?"Oferta formativa "+edition:"Encontrá tu próximo curso"}</strong><span className="announcement-detail">Encontrá nuevas oportunidades de formación en Lomas.</span></span><span className="announcement-action">Ver cursos<Icon name="chevron_right"/></span></a></div>
 <header className="header"><div className="container nav-inner"><div onClick={close}><Brand/></div><div className="mobile-nav-controls">{showVersion&&<span className="version-chip mobile-version" aria-label={"Versión "+pkg.version}>{pkg.version}</span>}<button ref={trigger} type="button" className="button ghost mobile-menu" aria-expanded={menu} aria-controls="mobile-navigation" aria-label={menu?"Cerrar menú":"Abrir menú"} onClick={()=>setMenu(v=>!v)}><Icon name={menu?"close":"menu"}/></button></div>
 <nav className="navigation" aria-label="Navegación principal">{nav.map(([label,href])=><a key={href} href={href} aria-current={href==="#/"?route==="/"?"page":undefined:route.startsWith(href.slice(1))?"page":undefined}>{label}</a>)}{showVersion&&<span className="version-chip desktop-version" aria-label={"Versión "+pkg.version}>{pkg.version}</span>}</nav></div></header></div><MobileMenu route={route} open={menu} onClose={close} header={header} trigger={trigger}/></>;
}
function Footer(){return <footer className="site-footer">
 <div className="container footer-grid">
  <div className="footer-identity"><Brand footer/><p>Encontrá oportunidades para aprender y desarrollar nuevas habilidades.</p></div>
  <nav className="footer-links" aria-label="Explorá"><h3>Explorá</h3>{nav.slice(1,5).map(([label,href])=><a key={href} href={href}>{label}</a>)}</nav>
  <nav className="footer-links" aria-label="Información"><h3>Información</h3><a href="#/preguntas">Preguntas frecuentes</a>{resources.map(([label,href])=><a key={href} href={href}>{label==="Universidad"?"Universidad Nacional de Lomas de Zamora":label}</a>)}</nav>
 </div>
 <div className="footer-municipal"><div className="container footer-municipal-inner"><p>Municipalidad de Lomas de Zamora</p><MunicipalMark/></div></div>
 </footer>}
function InstitutionCarousel(){
 const track=useRef<HTMLDivElement>(null),[edges,setEdges]=useState({start:true,end:false});
 const update=()=>{const el=track.current;if(el)setEdges({start:el.scrollLeft<2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2})};
 useEffect(()=>{if(!track.current)return;const observer=new ResizeObserver(update);observer.observe(track.current);update();return()=>observer.disconnect()},[]);
 const advance=(direction:number)=>{const el=track.current;if(!el)return;const first=el.children[0],second=el.children[1];const step=first&&second?second.getBoundingClientRect().left-first.getBoundingClientRect().left:el.clientWidth;el.scrollBy({left:direction*step,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})};
 return <div className="institution-carousel"><div className="section-head institution-carousel-heading"><div className="institution-carousel-copy"><h2>Encontrá dónde estudiar</h2><p>Conocé los espacios de formación en Lomas de Zamora.</p></div><div className="institution-carousel-actions"><Action variant="tertiary" className="carousel-action" href="#/instituciones"><Icon name="account_balance"/>Ver instituciones</Action><Action variant="tertiary" className="carousel-action" href="#/instituciones?vista=mapa"><Icon name="map"/>Mapa de instituciones</Action><div className="institution-carousel-controls"><Button variant="tertiary" aria-label="Instituciones anteriores" disabled={edges.start} onClick={()=>advance(-1)}><Icon name="chevron_left"/></Button><Button variant="tertiary" aria-label="Instituciones siguientes" disabled={edges.end} onClick={()=>advance(1)}><Icon name="chevron_right"/></Button></div></div></div><div ref={track} onScroll={update} className="institution-grid home-institutions" role="region" aria-label="Carrusel de instituciones" tabIndex={0}>{data.institutions.map(i=><InstitutionCard key={i.url} institution={i} variant="carousel"/>)}</div></div>;
}
function Home(){
 const [query,setQuery]=useState("");
 const featured=data.featured.map(url=>data.courses.find(c=>c.url===url)).filter((x):x is Course=>!!x).slice(0,6);
 return <><section className="hero"><div className="container hero-content"><p className="hero-kicker">Educación y formación profesional</p><h1>¿Qué querés<br/><span>aprender hoy?</span></h1><p className="hero-description">Descubrí oportunidades de formación y aprendé nuevas habilidades en Lomas de Zamora.</p>
 <div className="hero-tools"><div className="home-search-row"><Autocomplete hero value={query} onChange={setQuery} entries={allSearchEntries} label="Buscar un curso o una temática" placeholder="Buscá un curso o una temática" onSubmit={()=>{location.hash=catalog({q:query.trim(),anio:"todos"})}}/></div><div className="hero-links"><a href="#/localidades" aria-label="Explorar por localidad"><span className="hero-link-desktop">Explorar por localidad</span><span className="hero-link-mobile">Localidades</span><Icon name="location_on"/></a><a href={catalog()} aria-label="Ver todos los cursos"><span className="hero-link-desktop">Ver todos los cursos</span><span className="hero-link-mobile">Cursos</span><Icon name="school"/></a><a href={catalog({vista:"mapa"})} aria-label="Mapa de cursos"><span className="hero-link-desktop">Mapa de cursos</span><span className="hero-link-mobile">Mapa</span><Icon name="map"/></a></div></div></div></section>
 <section className="stats" aria-label="Oferta educativa"><div className="container stat-grid">{[[data.courses.length,"Cursos en el catálogo","Explorá cursos",catalog(),"courses"],[data.declared.institutions,"Instituciones formativas","Conocé las sedes","#/instituciones","institutions"],[data.categories.length,"Áreas temáticas","Elegí qué aprender","#/areas","areas"]].map(([n,l,action,href,kind])=><div className={"stat stat--"+kind} key={l}><strong>{n}</strong><div><span>{l}</span><a href={String(href)}>{action}</a></div></div>)}</div></section>
 <section className="container section"><SectionHeading title="Encontrá lo que te gusta" description="Explorá la oferta por área temática." href="#/areas" action="Ver todas las áreas"/><div className="area-grid">{areas.map(a=>data.categories.find(c=>c.name===a)).filter(c=>c!==undefined).map(c=><AreaLink key={c.name} category={c}/>)}</div></section>
 <section className="course-section" data-entity="courses"><div className="container section"><SectionHeading title="Cursos destacados" description="Conocé algunas de las propuestas de formación disponibles." href={catalog()} action="Ver todos los cursos"/><div className="course-grid">{featured.map(c=><CourseCard key={c.url} course={c}/>)}</div></div></section>
 <section className="container section"><InstitutionCarousel/></section>
 <section className="container employment"><div className="employment-banner"><img className="employment-photo" src={asset("774b3505d10576ac.jpg")} alt="" loading="lazy"/><div className="employment-copy"><h2>Formación y trabajo</h2><p>Conocé las oportunidades de empleo y capacitación del Municipio.</p></div><Action className="employment-action" href="https://empleo.lomasdezamora.gov.ar/">Conocé más</Action></div></section>
 {learningResources.length>0&&<section className="container section"><div className="section-head"><h2>Seguí aprendiendo</h2><p>Recursos para tu formación.</p></div><div className="resource-grid">{learningResources.map(([label,href,description])=><article className="resource-link" key={href}><a className="card-surface resource-card-link" href={href} aria-label={label}><h3>{label}</h3><p>{description}</p><span className="text-link">Ver más</span></a></article>)}</div></section>}
 <section className="container section faq"><SectionHeading title="Preguntas frecuentes" href="#/preguntas" action="Ver todas las preguntas"/><HelpQuestions entries={helpEntries.slice(0,3)}/></section></>;
}
function App(){
 const [menu,setMenu]=useState(false);
 const [navigation,setNavigation]=useState({hash:location.hash||"#/",serial:0});const {hash,serial}=navigation;
 useEffect(()=>{const onHash=()=>{setNavigation(n=>({hash:location.hash||"#/",serial:n.serial+1}));window.scrollTo({top:0,behavior:"instant"});};window.addEventListener("hashchange",onHash);return()=>window.removeEventListener("hashchange",onHash)},[]);
 const [path,search]=hash.slice(1).split("?");const route=path||"/";
 useEffect(()=>{document.title=((route==="/"?"¿Qué querés aprender hoy?":document.querySelector("main h1")?.textContent)||"Aprender Lomas")+" | Aprender Lomas"},[hash]);
 const parts=route.split("/").filter(Boolean);let content;let id="";try{id=decodeURIComponent(parts[1]||"")}catch{}
 if(route==="/"||route==="inicio")content=<Home/>;
 else if(parts[0]==="cursos"&&parts.length===1)content=<CataloguePage key={serial} params={new URLSearchParams(search)}/>;
 else if(parts[0]==="cursos"&&parts.length===2)content=<CoursePage key={id} id={id}/>;
 else if(parts[0]==="instituciones"&&parts.length===1)content=<InstitutionsPage mapFirst={new URLSearchParams(search).get("vista")==="mapa"}/>;
 else if(parts[0]==="instituciones"&&parts.length===2)content=<InstitutionPage key={id} id={id}/>;
 else if(route==="/areas")content=<AreasPage/>;
 else if(route==="/localidades")content=<LocalitiesPage/>;
 else if(route==="/preguntas")content=<FAQPage/>;
 else if(["/recursos","/biblioteca","/tutoriales","/universidad"].includes(route))content=<ResourcePage slug={parts[0]}/>;
 else content=<NotFound/>;
 return <><Header route={route} menu={menu} setMenu={setMenu}/><div className="page-content" data-menu-open={menu}><main id="main" tabIndex={-1}>{content}</main><Footer/><BackToTop routeKey={serial}/></div></>;
}
createRoot(document.getElementById("root")!).render(<NearProvider><App/></NearProvider>);
