import {Icon} from "./UI";
type EntityPaper = "courses"|"institutions"|"localities"|"areas";
export function PageTitle({crumbs,title,description,eyebrow,site,entity,dark=false,breadcrumbLabel}:{crumbs?:{label:string;href:string}[];title:string;description?:string;eyebrow?:string;site?:string;entity?:EntityPaper;dark?:boolean;breadcrumbLabel?:string}){
 const label=breadcrumbLabel||title;
 return <section className={"page-intro"+(dark?" help-hero":"")} data-entity={entity}><div className="container"><nav className="breadcrumbs" aria-label="Ruta de navegación"><a href="#/">Inicio</a>{crumbs?.map(c=><span key={c.href}><Icon name="chevron_right"/><a href={c.href} title={c.label}>{c.label}</a></span>)}<span><Icon name="chevron_right"/><span aria-current="page" title={label}>{label}</span></span></nav><h1>{title}</h1>{site&&<p className="intro-description page-subtitle institution-site">{site.toLocaleUpperCase("es-AR")}</p>}{eyebrow&&<p className="category-label page-subtitle course-category-subtitle">{eyebrow}</p>}{description&&<p className="intro-description">{description}</p>}</div></section>;
}
