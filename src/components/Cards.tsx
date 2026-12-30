import {googleMapsHref} from "../data/mapLinks";
import {useId,type ReactNode} from "react";
import {Icon} from "./UI";
import {type MaterialIconName} from "./materialIcons";
import {institutionIdentity} from "../data/institutionIdentity";
import {formatDistance} from "../data/nearby";
import {institutionIllustration} from "../data/institutionIllustrations";
import {areaIcon} from "./areaIcons";
import {data,details,localityCourses} from "../data/content";
import type {Course,Institution,Category} from "../data/types";
import {courseEdition,displayCourseName,courseGroupKey,groupCourseEditions,otherCourseSites} from "../data/courseEditions";
import {courseClassification} from "../data/courseClassification";
import {courseFacts} from "../data/courseFacts";
import {rememberResults} from "../data/navigation";
import {catalog,courseRoute,institutionRoute,norm} from "../routes";
const editionGroups=groupCourseEditions(data.courses);
export function additionalCourseSites(course:Course){return otherCourseSites(course,editionGroups.get(courseGroupKey(course))||[],c=>details.courses[c.url]?.institutionUrl)}
export const courseCount=(n:number)=>n+" "+(n===1?"curso":"cursos");
export function addressWithLocality(address:string|undefined,locations:{locality?:string;address?:string}[]){
 if(!address)return undefined;
 const locality=locations.find(l=>l.address===address)?.locality||(locations.length===1?locations[0].locality:undefined);
 return locality&&!norm(address).includes(norm(locality))?address+" · "+locality:address;
}
function DistanceChip({distance,className=""}:{distance:number;className?:string}){
 return <span className={"distance-chip "+className} title="Distancia aproximada en línea recta desde tu ubicación" aria-label={formatDistance(distance)+" de tu ubicación, en línea recta"}>{formatDistance(distance)}</span>;
}
function CardAddress({address,className=""}:{address:string;className?:string}){
 return <p className={"card-address "+className}><span>{address}</span></p>;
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
function InstitutionCardMeta({institution,title,distance}:{institution:Institution;title:ReactNode;distance?:number}){
 const {address,chips}=institutionCardInfo(institution);
 return <><div className="card-title-meta">{title}{address&&<CardAddress address={address} className="institution-card-address"/>}</div>{(chips.length>0||distance!==undefined)&&<div className="institution-card-chips">{chips.map(chip=><span className="course-attribute-chip" key={chip}>{chip}</span>)}{distance!==undefined&&<DistanceChip distance={distance} className="institution-distance"/>}</div>}</>;
}
export function FeaturedRibbon({id}:{id?:string}){
 return <span className="featured-ribbon" id={id}>Destacado</span>;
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
 const otherSiteCount=additionalCourseSites(course).count;
 const {formation}=courseClassification(course);
 const modality=facts.modality!=="No informada"?facts.modality:null;
 return <article className="course-card"><a className="course-card-link card-surface editorial-surface" href={courseRoute(course)} onClick={()=>rememberResults()} aria-labelledby={titleId} aria-describedby={featured?titleId+"-featured":undefined}><div className="course-card-heading"><div className={"course-category-row"+(featured?" is-featured":"")}><span className="category-label"><Icon name={areaIcon(course.category)}/><span>{course.category}</span></span>{featured&&<FeaturedRibbon id={titleId+"-featured"}/>}</div><h3 id={titleId}>{displayCourseName(course.name)}</h3></div><div className="course-card-institution"><p className="institution">{course.institution}{locality&&<span className="course-card-locality"> — {locality}</span>}</p></div>{(formation||modality||duration||edition||course.sourceStatus==="historical"||otherSiteCount>0||distance!==undefined)&&<div className="course-attributes">{formation&&<span className="course-attribute-chip formation-chip">{formation}</span>}{modality&&<span className="course-attribute-chip modality-chip">{modality}</span>}{duration&&<span className="course-attribute-chip duration-chip">{duration}</span>}{edition&&<span className="course-attribute-chip edition-chip">{edition}</span>}{course.sourceStatus==="historical"&&<span className="course-attribute-chip">Publicación anterior</span>}{otherSiteCount>0&&<span className="course-attribute-chip">En {otherSiteCount} {otherSiteCount===1?"sede":"sedes"} más</span>}{distance!==undefined&&<DistanceChip distance={distance} className="course-distance"/>}</div>}<span className="course-link card-action">Ver curso</span></a></article>;
}
// A short collection card uses the same title, count, icon and action anatomy.
function CollectionCard({kind,title,count,href,icon,action}:{kind:"area"|"locality";title:string;count:number;href:string;icon:MaterialIconName;action:string}){
 const id=useId();
 return <article className={kind==="area"?"area-card collection-card":"resource-link collection-card locality-card"}><a className={"card-surface editorial-surface "+(kind==="area"?"area-card-link":"resource-card-link")} href={href} aria-labelledby={id}><div className="card-title-group"><span className="area-card-icon"><Icon name={icon}/></span><div className="card-title-meta"><h3 id={id}>{title}</h3><p>{courseCount(count)}</p></div></div><span className="text-link card-action">{action}</span></a></article>;
}
export function AreaLink({category:c}:{category:Category}){
 return <CollectionCard kind="area" title={c.name} count={data.courses.filter(x=>x.category===c.name).length} href={catalog({area:c.name,anio:"todos"})} icon={areaIcon(c.name)} action="Explorar área"/>;
}
export function LocalityLink({name,count}:{name:string;count:number}){
 return <CollectionCard kind="locality" title={name} count={count} href={catalog({localidad:name,anio:"todos"})} icon="location_on" action="Explorar cursos"/>;
}
export function InstitutionPhoto({institutionUrl}:{institutionUrl?:string}){
 const filename=institutionIllustration(institutionUrl);
 return <figure className="institution-photo"><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"instituciones/"+filename} alt=""/><figcaption title="Imagen generada con inteligencia artificial; no representa necesariamente el edificio real.">Imagen ilustrativa (IA)</figcaption></figure>;
}
// Same institution preview; only layout and hit targets depend on the context.
type InstitutionCardProps={institution:Institution;distance?:number;variant?:"carousel"|"directory"};
export function InstitutionCard({institution:i,variant="carousel",distance}:InstitutionCardProps){
 const id=useId(),{name,site}=institutionIdentity(i,details.institutions[i.url],data.locations);
 const detailLabel="Ver institución: "+name+(site?" — "+site.toLocaleUpperCase("es-AR"):"");
 const directory=variant==="directory";
 const {address}=institutionCardInfo(i);
 const contents=<><InstitutionPhoto institutionUrl={i.url}/><div className={"institution-preview-copy "+(directory?"directory-card-copy":"institution-card-content")}><InstitutionCardMeta institution={i} title={<h3 id={id}>{name}</h3>} distance={distance}/><div className={"institution-preview-actions"+(directory?" directory-card-actions":"")}>{directory?<><a className="institution-card-link text-link card-action" href={institutionRoute(i)} aria-label={detailLabel}>Ver institución</a>{address&&<a className="directory-map-button card-action" href={googleMapsHref(address)} target="_blank" rel="noopener noreferrer">Ver en el mapa</a>}</>:<span className="text-link card-action">Ver institución</span>}</div></div></>;
 if(directory)return <div className="directory-entry-surface institution-preview editorial-surface" data-card-variant="directory">{contents}</div>;
 return <article className="institution-card compact"><a className="card-surface institution-card-link institution-preview editorial-surface" data-card-variant="carousel" href={institutionRoute(i)} aria-label={name+(site?" — "+site.toLocaleUpperCase("es-AR"):"")}>{contents}</a></article>;
}
