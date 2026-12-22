import {useEffect,useMemo,useState} from "react";
import {createRoot} from "react-dom/client";
import {Action,Button,Field,Icon,SearchField} from "./components/UI";
import InstitutionMap from "./components/InstitutionMap";
import {CourseCard,CataloguePage,CoursePage,AreasPage,LocalitiesPage,InstitutionsPage,InstitutionPage,FAQPage,ResourcePage,NotFound} from "./components/Pages";
import {data,details} from "./data/content";
import type {Course} from "./data/types";
import {catalog,norm} from "./routes";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/pages.css";
const base=data.source;
const areas=["Gastronomía","Informática","Textil e Indumentaria","Electrónica","Administración y Gestión","Mecánica, Metalmecánica y Metalurgia"];
const photo="https://media.launion.com.ar/p/fe520820862a21dbe9b73e92649b1001/adjuntos/379/imagenes/100/131/0100131633/790x0/smart/cursos-oficios-mujeres.jpg";
const photoSource="https://launion.com.ar/lomas-zamora/mas-oportunidades-lomas-zamora-dieron-cursos-oficios-650-mujeres-n5439137";
const tilePhotos:Record<string,string>={"Gastronomía":photo,"Textil e Indumentaria":"https://media.launion.com.ar/p/78b0c6e0a60ad76b59afcaebeb22b3a3/adjuntos/379/imagenes/100/114/0100114649/1200x675/smart/aprenderan-manejar-maquinas-industriales-como-recta-overlock-y-collareta.jpg","Electrónica":"https://media.launion.com.ar/p/e30236dc4c5472198697ef428e0955e7/adjuntos/379/imagenes/100/131/0100131632/1200x675/smart/cursos-oficios-mujeres2.jpg"};
const nav=[["Inicio","#/"],["Cursos","#/cursos"],["Instituciones","#/instituciones"],["Áreas temáticas","#/areas"],["Preguntas frecuentes","#/preguntas"]];
const resources=[["Localidades","#/localidades"],["Biblioteca virtual","#/biblioteca"],["Tutoriales y webinars","#/tutoriales"],["Universidad","#/universidad"]];
function Header({route}:{route:string}){
 const [menu,setMenu]=useState(false);
 useEffect(()=>setMenu(false),[route]);
 return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}>Saltar al contenido</a><div className="municipal-bar"><div className="container bar-inner"><span>Municipio de Lomas de Zamora</span><a href="https://lomasdezamora.gov.ar/">Sitio oficial <Icon name="open_in_new"/></a></div></div>
 <header className="header"><div className="container nav-inner"><a className="brand" href="#/"><img src={import.meta.env.BASE_URL+"aprender-lomas.webp"} alt="Aprender Lomas"/><span className="brand-divider"/><img className="municipal-logo" src={import.meta.env.BASE_URL+"municipio.webp"} alt="Municipio de Lomas de Zamora"/></a>
 <Button variant="ghost" className="mobile-menu" aria-expanded={menu} aria-label={menu?"Cerrar menú":"Abrir menú"} onClick={()=>setMenu(!menu)}><Icon name={menu?"close":"menu"}/></Button>
 <nav className={menu?"navigation open":"navigation"} aria-label="Navegación principal">{nav.map(([label,href])=><a key={href} href={href} aria-current={href==="#/"?route==="/"? "page":undefined:route.startsWith(href.slice(1))?"page":undefined}>{label}</a>)}</nav></div></header></>;
}
function Footer(){return <footer><div className="container footer-grid"><div><h2>Aprender Lomas</h2><p>Municipio de Lomas de Zamora</p><a className="footer-mail" href="mailto:aprenderlomas@lomasdezamora.gov.ar">aprenderlomas@lomasdezamora.gov.ar</a></div><div><h3>Explorá</h3>{nav.slice(1).map(([label,href])=><a key={href} href={href}>{label}</a>)}</div><div><h3>Recursos educativos</h3>{resources.map(([label,href])=><a key={href} href={href}>{label}</a>)}<a href="https://empleo.lomasdezamora.gov.ar/">Empleo Lomas</a><a href={base}>Plataforma original</a></div><div className="footer-bottom">© Aprender Lomas · Municipio de Lomas de Zamora <span>Prototipo de rediseño · v0.2.1</span></div></div></footer>}
function Home(){
 const [query,setQuery]=useState(""),[area,setArea]=useState(""),[locality,setLocality]=useState("");
 const featured=data.featured.map(url=>data.courses.find(c=>c.url===url)).filter((x):x is Course=>!!x).slice(0,6);
 const mapLocations=useMemo(()=>data.locations.filter(l=>!locality||norm(l.locality||l.info).includes(norm(locality))),[locality]);
 return <><section className="hero"><div className="container hero-grid"><div className="hero-copy"><h1>Tu futuro empieza con algo nuevo.</h1><p>Descubrí oportunidades de formación, aprendé nuevas habilidades y encontrá tu próximo desafío en Lomas de Zamora.</p><Action href={catalog()}>Explorar cursos <Icon name="arrow_forward"/></Action></div>
 <figure className="hero-figure"><img className="hero-image" src={photo} alt="Vecinas de Lomas participando de una capacitación de oficios"/><figcaption><a href={photoSource}>Formación en la comunidad · Foto de referencia: La Unión</a></figcaption></figure>
 <form className="search-panel" onSubmit={e=>{e.preventDefault();location.hash=catalog({q:query,area})}}><Field label="¿Qué te gustaría aprender?"><SearchField value={query} onChange={setQuery}/></Field><Field label="Área temática"><select value={area} onChange={e=>setArea(e.target.value)}><option value="">Todas las áreas</option>{data.categories.map(c=><option key={c.name}>{c.name}</option>)}</select></Field><Button type="submit"><Icon name="search"/> Buscar cursos</Button></form></div></section>
 <section className="stats" aria-label="Oferta educativa"><div className="container stat-grid">{[[data.courses.length,"Cursos en el catálogo"],[data.declared.institutions,"Instituciones formativas"],[data.categories.length,"Áreas temáticas"]].map(([n,l])=><div className="stat" key={l}><strong>{n}</strong><span>{l}</span></div>)}</div></section>
 <section className="container section"><div className="section-head"><div><h2>Elegí lo que querés aprender</h2><p>Explorá las distintas áreas de formación.</p></div></div><div className="area-grid">{areas.map(a=>data.categories.find(c=>c.name===a)).filter(c=>c!==undefined).map(c=><a className="area-card" key={c.name} href={catalog({area:c.name})}><div className="area-art">{tilePhotos[c.name]?<img src={tilePhotos[c.name]} alt="" loading="lazy"/>:<img className="area-illustration" src={c.image} alt="" loading="lazy"/>}</div><div className="area-text"><div><h3>{c.name}</h3><p>{data.courses.filter(x=>x.category===c.name).length} cursos</p></div><Icon name="arrow_forward"/></div></a>)}</div><div className="center"><Action variant="tertiary" href="#/areas">Ver todas las áreas temáticas <Icon name="arrow_forward"/></Action></div></section>
 <section className="course-section"><div className="container section"><div className="section-head"><div><h2>Tu próximo curso está en Lomas</h2><p>Conocé algunas de las propuestas de formación.</p></div></div><div className="course-grid">{featured.map(c=><CourseCard key={c.url} course={c}/>)}</div><div className="center"><Action href={catalog()}>Explorar todos los cursos <Icon name="arrow_forward"/></Action></div></div></section>
 <section className="container section institutions-section"><div className="institution-copy"><h2>Aprendé en tu comunidad.</h2><p>Encontrá instituciones y centros de formación cerca de tu casa.</p><Field label="Localidad"><select value={locality} onChange={e=>setLocality(e.target.value)}><option value="">Todas las localidades</option>{data.localities.map(l=><option key={l}>{l}</option>)}</select></Field><Action href="#/instituciones" variant="tertiary">Explorar instituciones <Icon name="arrow_forward"/></Action><p className="map-count">{mapLocations.length} sedes con ubicación en el mapa.</p></div><InstitutionMap locations={mapLocations}/></section>
 <section className="employment"><div className="container employment-inner"><div className="employment-icon"><Icon name="work"/></div><div><h2>El próximo paso de tu formación.</h2><p>Conectate con empresas y encontrá nuevas oportunidades laborales en Empleo Lomas.</p></div><Action href="https://empleo.lomasdezamora.gov.ar/" variant="tertiary">Conocé Empleo Lomas <Icon name="open_in_new"/></Action></div></section>
 <section className="container section"><div className="section-head"><h2>Recursos para tu formación</h2></div><div className="resource-grid">{resources.map(([label,href],i)=><a href={href} className="resource-link" key={href}><Icon name={["location_on","menu_book","play_circle","school"][i]}/><h3>{label}</h3><Icon name="arrow_forward"/></a>)}</div></section>
 <section className="container section faq"><h2>¿Tenés alguna duda?</h2><div>{details.faq.slice(0,3).map(f=><details key={f.question}><summary>{f.question}<Icon name="expand_more"/></summary>{f.answer.map((a,i)=><p key={i}>{a}</p>)}</details>)}</div><a className="text-link" href="#/preguntas">Ver todas las preguntas frecuentes <Icon name="arrow_forward"/></a></section></>;
}
function App(){
 const [hash,setHash]=useState(location.hash||"#/");
 useEffect(()=>{const onHash=()=>{setHash(location.hash||"#/");window.scrollTo({top:0,behavior:"instant"});};window.addEventListener("hashchange",onHash);return()=>window.removeEventListener("hashchange",onHash)},[]);
 const [path,search]=hash.slice(1).split("?");const route=path||"/";
 useEffect(()=>{document.title=(document.querySelector("main h1")?.textContent||"Aprender Lomas")+" | Aprender Lomas"},[hash]);
 const parts=route.split("/").filter(Boolean);let content;
 let id="";try{id=decodeURIComponent(parts[1]||"")}catch{}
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
