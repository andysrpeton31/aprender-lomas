import React,{useEffect,useMemo,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {Action,Button,Field,Icon,SearchField} from "./components/UI";
import InstitutionMap from "./components/InstitutionMap";
import raw from "./data/catalog.json";
import type {Catalogue,Course} from "./data/types";
import "./styles/tokens.css";
import "./styles/app.css";

const data=raw as Catalogue, base=data.source;
const norm=(s:string)=>s.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const areas=["Gastronomía","Informática","Textil e Indumentaria","Electrónica","Administración y Gestión","Mecánica, Metalmecánica y Metalurgia"];
const iconByArea:Record<string,string>={"Gastronomía":"restaurant","Informática":"computer","Textil e Indumentaria":"checkroom","Electrónica":"memory","Administración y Gestión":"business_center","Mecánica, Metalmecánica y Metalurgia":"construction"};
const photo="https://media.launion.com.ar/p/fe520820862a21dbe9b73e92649b1001/adjuntos/379/imagenes/100/131/0100131633/790x0/smart/cursos-oficios-mujeres.jpg";
const photoSource="https://launion.com.ar/lomas-zamora/mas-oportunidades-lomas-zamora-dieron-cursos-oficios-650-mujeres-n5439137";
const tilePhotos:Record<string,string>={"Gastronomía":photo,"Textil e Indumentaria":"https://media.launion.com.ar/p/78b0c6e0a60ad76b59afcaebeb22b3a3/adjuntos/379/imagenes/100/114/0100114649/1200x675/smart/aprenderan-manejar-maquinas-industriales-como-recta-overlock-y-collareta.jpg","Electrónica":"https://media.launion.com.ar/p/e30236dc4c5472198697ef428e0955e7/adjuntos/379/imagenes/100/131/0100131632/1200x675/smart/cursos-oficios-mujeres2.jpg"};
const faq=[["¿Qué puedo encontrar en Aprender Lomas?","La plataforma reúne oportunidades de formación técnica, cursos de oficios y programas educativos de distintas instituciones de Lomas de Zamora."],["¿Cómo me inscribo a un curso?","Consultá la ficha del curso y comunicate con la institución a cargo para conocer los requisitos, los cupos y las fechas de inscripción."],["¿Qué tipos de formación hay?","Encontrarás capacitaciones laborales, cursos de formación profesional, trayectos formativos y propuestas de educación técnica."]];
function CourseCard({course}:{course:Course}){
 return <article className="course-card"><span className="category-label">{course.category}</span><h3>{course.name}</h3><p className="institution"><Icon name="school"/>{course.institution}</p>{course.type&&<p className="course-type">{course.type}</p>}<a className="course-link" href={course.url}>Ver curso <Icon name="arrow_forward"/></a></article>;
}
function App(){
 const [query,setQuery]=useState("");const [area,setArea]=useState("");const [institution,setInstitution]=useState("");const [locality,setLocality]=useState(""); const [catalogue,setCatalogue]=useState(false);const [showAllAreas,setShowAllAreas]=useState(false);const [page,setPage]=useState(1);const [mobileNav,setMobileNav]=useState(false);
 const resultsRef=useRef<HTMLElement>(null);
 const filtered=useMemo(()=>data.courses.filter(c=>(!area||c.category===area)&&(!institution||c.institution===institution)&&(!query||norm(c.name+" "+c.category+" "+c.institution+" "+c.type).includes(norm(query.trim())))),[query,area,institution]);
 const featured=useMemo(()=>data.featured.map(url=>data.courses.find(c=>c.url===url)).filter((x):x is Course=>!!x).slice(0,6),[]);
 const institutionNames=[...new Set(data.courses.map(c=>c.institution))].sort((a,b)=>a.localeCompare(b,"es"));
 const mapLocations=useMemo(()=>data.locations.filter(l=>!locality||norm(l.locality||l.info).includes(norm(locality))),[locality]);
 const displayedAreas=showAllAreas?data.categories:areas.map(a=>data.categories.find(c=>c.name===a)).filter(c=>c!==undefined);
 const openCatalog=(a?:string)=>{
   if(a!==undefined)setArea(a);setCatalogue(true);setPage(1);
   window.setTimeout(()=>resultsRef.current?.scrollIntoView({block:"start"}),0);
 };
 useEffect(()=>{setPage(1)},[query,area,institution]);
 const totalPages=Math.max(1,Math.ceil(filtered.length/12));
 const currentCourses=catalogue?filtered.slice((page-1)*12,page*12):featured;
 const jump=(id:string)=>{setMobileNav(false);document.getElementById(id)?.scrollIntoView({block:"start"});};
 return <>
 <a className="skip" href="#main">Saltar al contenido</a>
 <div className="municipal-bar"><div className="container bar-inner"><span>Municipio de Lomas de Zamora</span><a href="https://lomasdezamora.gov.ar/">Sitio oficial <Icon name="open_in_new"/></a></div></div>
 <header className="header"><div className="container nav-inner">
 <a className="brand" href="#inicio" onClick={()=>{setMobileNav(false);setCatalogue(false)}}><img src={base+"static/img/logo_aprender.png"} alt="Aprender Lomas en Comunidad"/><span className="brand-divider"/><img className="municipal-logo" src={base+"static/img/logo_municipio_azul.png"} alt="Municipio de Lomas de Zamora"/></a>
 <Button variant="ghost" className="mobile-menu" aria-expanded={mobileNav} aria-label={mobileNav?"Cerrar menú":"Abrir menú"} onClick={()=>setMobileNav(!mobileNav)}><Icon name={mobileNav?"close":"menu"}/></Button>
 <nav className={mobileNav?"navigation open":"navigation"} aria-label="Navegación principal">
 <a href="#inicio" onClick={()=>setMobileNav(false)}>Inicio</a><a href="#cursos" onClick={e=>{e.preventDefault();setMobileNav(false);openCatalog()}}>Cursos</a><a href="#instituciones" onClick={()=>jump("instituciones")}>Instituciones</a><a href="#preguntas" onClick={()=>jump("preguntas")}>Preguntas frecuentes</a>
 </nav></div></header>
 <main id="main">
 <section className="hero" id="inicio"><div className="container hero-grid">
 <div className="hero-copy"><h1>Tu futuro empieza con algo nuevo.</h1><p>Descubrí oportunidades de formación, aprendé nuevas habilidades y encontrá tu próximo desafío en Lomas de Zamora.</p>
 <Action href="#cursos" onClick={e=>{e.preventDefault();openCatalog()}}>Explorar cursos <Icon name="arrow_forward"/></Action></div>
 <figure className="hero-figure"><img className="hero-image" src={photo} alt="Vecinas de Lomas participando de una capacitación de oficios"/><figcaption><a href={photoSource}>Formación en la comunidad · Foto de referencia: La Unión</a></figcaption></figure>
 <form className="search-panel" onSubmit={e=>{e.preventDefault();openCatalog()}}>
 <Field label="¿Qué te gustaría aprender?"><SearchField value={query} onChange={setQuery}/></Field>
 <Field label="Área temática"><select value={area} onChange={e=>setArea(e.target.value)}><option value="">Todas las áreas</option>{data.categories.map(c=><option key={c.name}>{c.name}</option>)}</select></Field>
 <Button type="submit"><Icon name="search"/> Buscar cursos</Button></form>
 </div></section>
 <section className="stats" aria-label="Oferta educativa"><div className="container stat-grid">{[[data.courses.length,"Cursos en el catálogo"],[data.declared.institutions,"Instituciones formativas"],[data.categories.length,"Áreas temáticas"]].map(([n,l])=><div className="stat" key={l}><strong>{n}</strong><span>{l}</span></div>)}</div></section>
 <section className="container section" id="areas"><div className="section-head"><div><h2>Elegí lo que querés aprender</h2><p>Explorá las distintas áreas de formación.</p></div></div>
 <div className="area-grid">{displayedAreas.map(c=><button className="area-card" key={c.name} onClick={()=>{setQuery("");setInstitution("");openCatalog(c.name)}}><div className="area-art">{tilePhotos[c.name]?<img src={tilePhotos[c.name]} alt="" loading="lazy"/>:<img className="area-illustration" src={c.image} alt="" loading="lazy"/>}</div><div className="area-text"><div><h3>{c.name}</h3><p>{data.courses.filter(x=>x.category===c.name).length} cursos</p></div><Icon name="arrow_forward"/></div></button>)}</div>
 <div className="center"><Button variant="tertiary" onClick={()=>setShowAllAreas(!showAllAreas)}>{showAllAreas?"Ver menos áreas":"Ver todas las áreas temáticas"} <Icon name={showAllAreas?"expand_less":"expand_more"}/></Button></div></section>
 <section className="course-section" id="cursos" ref={resultsRef}><div className="container section"><div className="section-head"><div><h2>{catalogue?"Oferta educativa":"Tu próximo curso está en Lomas"}</h2><p>{catalogue?filtered.length+" cursos encontrados":"Conocé algunas de las propuestas de formación."}</p></div>{catalogue&&<Button variant="ghost" onClick={()=>{setQuery("");setArea("");setInstitution("");setCatalogue(false)}}>Volver a destacados</Button>}</div>
 {catalogue&&<form className="filters" onSubmit={e=>{e.preventDefault();setPage(1)}}><Field label="Buscar"><SearchField value={query} onChange={setQuery}/></Field><Field label="Área temática"><select value={area} onChange={e=>setArea(e.target.value)}><option value="">Todas las áreas</option>{data.categories.map(c=><option key={c.name}>{c.name}</option>)}</select></Field><Field label="Institución"><select value={institution} onChange={e=>setInstitution(e.target.value)}><option value="">Todas las instituciones</option>{institutionNames.map(i=><option key={i}>{i}</option>)}</select></Field><Button variant="tertiary" type="button" onClick={()=>{setQuery("");setArea("");setInstitution("")}}>Limpiar filtros</Button></form>}
 <div className="course-grid">{currentCourses.map(c=><CourseCard key={c.url} course={c}/>)}</div>
 {catalogue&&!filtered.length&&<div className="empty"><Icon name="search_off"/><h3>No encontramos cursos</h3><p>Probá con otro término o limpiá los filtros.</p><Button variant="tertiary" onClick={()=>{setQuery("");setArea("");setInstitution("")}}>Limpiar filtros</Button></div>}
 {catalogue&&totalPages>1&&<div className="pagination"><Button variant="tertiary" disabled={page===1} onClick={()=>{setPage(page-1);resultsRef.current?.scrollIntoView()}}><Icon name="chevron_left"/> Anterior</Button><span>Página {page} de {totalPages}</span><Button variant="tertiary" disabled={page===totalPages} onClick={()=>{setPage(page+1);resultsRef.current?.scrollIntoView()}}>Siguiente <Icon name="chevron_right"/></Button></div>}
 {!catalogue&&<div className="center"><Button onClick={()=>openCatalog("")}>Explorar todos los cursos <Icon name="arrow_forward"/></Button></div>}</div></section>
 <section className="container section institutions-section" id="instituciones"><div className="institution-copy"><h2>Aprendé en tu comunidad.</h2><p>Encontrá instituciones y centros de formación cerca de tu casa.</p><Field label="Localidad"><select value={locality} onChange={e=>setLocality(e.target.value)}><option value="">Todas las localidades</option>{data.localities.map(l=><option key={l}>{l}</option>)}</select></Field><Action href={base+"courses/academies"} variant="tertiary">Explorar instituciones <Icon name="arrow_forward"/></Action><p className="map-count">{mapLocations.length} sedes con ubicación en el mapa.</p></div><InstitutionMap locations={mapLocations}/></section>
 <section className="employment"><div className="container employment-inner"><div className="employment-icon"><Icon name="work"/></div><div><h2>El próximo paso de tu formación.</h2><p>Conectate con empresas y encontrá nuevas oportunidades laborales en Empleo Lomas.</p></div><Action href="https://empleo.lomasdezamora.gov.ar/" variant="tertiary">Conocé Empleo Lomas <Icon name="open_in_new"/></Action></div></section>
 <section className="container section faq" id="preguntas"><h2>¿Tenés alguna duda?</h2><div>{faq.map(([q,a])=><details key={q}><summary>{q}<Icon name="expand_more"/></summary><p>{a}</p></details>)}</div><a className="text-link" href={base+"faq"}>Ver todas las preguntas frecuentes <Icon name="arrow_forward"/></a></section>
 </main><footer><div className="container footer-grid"><div><h2>Aprender Lomas</h2><p>Municipio de Lomas de Zamora</p><a className="footer-mail" href="mailto:aprenderlomas@lomasdezamora.gov.ar">aprenderlomas@lomasdezamora.gov.ar</a></div><div><h3>Explorá</h3><a href="#areas">Áreas temáticas</a><a href="#cursos" onClick={e=>{e.preventDefault();openCatalog()}}>Cursos</a><a href="#instituciones">Instituciones</a><a href="#preguntas">Preguntas frecuentes</a></div><div><h3>Sitios relacionados</h3><a href="https://lomasdezamora.gov.ar/">Municipio de Lomas de Zamora</a><a href="https://empleo.lomasdezamora.gov.ar/">Empleo Lomas</a><a href={base}>Plataforma original</a></div><div className="footer-bottom">© Aprender Lomas · Municipio de Lomas de Zamora <span>Prototipo de rediseño · v0.1.0</span></div></div></footer>
 </>;
}
createRoot(document.getElementById("root")!).render(<App/>);
