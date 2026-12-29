import {createContext,useContext,useId,useMemo,useRef,useState,type ReactNode,type CSSProperties} from "react";
import {data,details} from "../data/content";
import {nearbyLocations,siteDistances,allSiteDistances,courseDistances,radiusOptions,validPoint,type GeoPoint,type NearArea,type Radius} from "../data/nearby";
import type {SearchEntry} from "../data/search";
import {normalizeSearch} from "../data/search";
import {Icon} from "./UI";
export function useNearState(draft=false,scope:"courses"|"institutions"="courses"){
 const [position,setPosition]=useState<GeoPoint|null>(null),[radius,setRadius]=useState<Radius>(5),[pending,setPending]=useState(false),[error,setError]=useState("");
 const request=useRef(0);
 const disable=()=>{request.current++;setPosition(null);setRadius(5);setPending(false);setError("")};
 const forgetSavedMap=()=>{
  const state={...history.state};delete state.map;history.replaceState(state,"",location.href);
  try{const previous=JSON.parse(sessionStorage.getItem("aprender:results")||"null");if(previous?.map){delete previous.map;sessionStorage.setItem("aprender:results",JSON.stringify(previous))}}catch{}
 };
 const adopt=(area:GeoPoint|null,radius:Radius)=>{request.current++;setPending(false);setError("");setRadius(radius);setPosition(area?{lat:area.lat,lng:area.lng}:null);if(area&&!draft)forgetSavedMap()};
 const enable=()=>{
  const id=++request.current;setRadius(5);setError("");setPending(true);
  const fail=(message:string)=>{if(id!==request.current)return;setPending(false);setPosition(null);setError(message)};
  if(!navigator.geolocation){fail("Tu navegador no permite acceder a la ubicación. Podés seguir buscando sin este filtro.");return}
  try{navigator.geolocation.getCurrentPosition(result=>{
   if(id!==request.current)return;
   const point={lat:result.coords.latitude,lng:result.coords.longitude};if(!validPoint(point)){fail("No pudimos determinar tu ubicación. Probá nuevamente.");return}
   // Any previously saved map viewport must not accidentally record a private location.
   if(!draft)forgetSavedMap();
   setPosition(point);setPending(false);
  },err=>fail(err.code===1?"No tenemos permiso para acceder a tu ubicación. Habilitalo en el navegador si querés usar Cerca mío.":"No pudimos obtener tu ubicación. Podés reintentar o seguir buscando."),{enableHighAccuracy:false,timeout:12000,maximumAge:60000})}
  catch{fail("No pudimos acceder a tu ubicación. Podés seguir buscando sin este filtro.")}
 };
 const area=useMemo<NearArea|null>(()=>position&&scope==="courses"?{...position,radiusKm:radius}:null,[position,radius,scope]);
 const locations=useMemo(()=>area?nearbyLocations(data.locations,area):data.locations,[area]);
 const sites=useMemo(()=>area?siteDistances(locations,area):position&&scope==="institutions"?allSiteDistances(locations,position):new Map<string,number>(),[area,locations,position,scope]);
 const courses=useMemo(()=>courseDistances(data.courses,details.courses,sites),[sites]);
 const allowed=useMemo(()=>{
  const keys=new Set<string>();
  if(area){
   for(const c of data.courses)if(courses.has(c.url)){keys.add("course:"+c.id);keys.add("category:"+normalizeSearch(c.category))}
   for(const l of locations){keys.add("institution:"+l.url);if(l.locality)keys.add("locality:"+normalizeSearch(l.locality))}
  }
  return keys
 },[area,courses,locations]);
 const entries=(all:SearchEntry[])=>area?all.filter(e=>allowed.has(e.kind==="category"||e.kind==="locality"?e.kind+":"+normalizeSearch(e.title):e.id)):all;
 return {area,position,locations,siteDistances:sites,courseDistances:courses,pending,error,radius,setRadius,disable,enable,adopt,entries};
}
type NearState=ReturnType<typeof useNearState>;
const NearContext=createContext<{courses:NearState;institutions:NearState}|null>(null);
export function NearProvider({children}:{children:ReactNode}){
 const courses=useNearState(),institutions=useNearState(false,"institutions");
 return <NearContext.Provider value={{courses,institutions}}>{children}</NearContext.Provider>
}
export function useNear(scope:"courses"|"institutions"="courses"){const value=useContext(NearContext);if(!value)throw new Error("NearProvider requerido");return value[scope]}
export function NearControls(){
 const near=useNear("institutions"),checked=!!near.position||near.pending;
 return <div className="near-controls directory-near-control"><div className="near-control-row">
 <button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" aria-description="Ordenar instituciones por cercanía a tu ubicación" className="near-toggle" onClick={checked?near.disable:near.enable}><Icon name="location_on"/><span>Cerca mío</span><span className="near-switch-track" aria-hidden="true"><span/></span></button>
 </div>
 <span className="sr-only" role="status">{near.pending?"Buscando tu ubicación…":""}</span>
 {near.error&&<p className="near-status near-error" role="status">{near.error}</p>}
 </div>
}
/** Course proximity uses the same card in the sidebar and mobile draft sheet. */
export function CourseNearFilter({state,institutions=false}:{state:ReturnType<typeof useNearState>;inline?:boolean;institutions?:boolean}){
 const checked=!!(institutions?state.position:state.area)||state.pending,descriptionId=useId();
 return <section className="course-near-filter" aria-label="Filtrar por cercanía">
  <div className="course-near-card" data-active={checked}>
   <button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" aria-describedby={descriptionId} className="near-toggle near-toggle-card" onClick={checked?state.disable:state.enable}>
    <span className="near-toggle-card-row"><Icon name="location_on"/><span>Cerca mío</span><span className="near-switch-track" aria-hidden="true"><span/></span></span>
    <span id={descriptionId} className="near-toggle-description">{institutions?"Ordená las instituciones según la distancia a tu ubicación.":<>Encontrá cursos en un radio de <strong>{state.radius} km</strong> de tu ubicación.</>}</span>
   </button>
   {state.area&&<div className="near-radius-slider">
    <span aria-hidden="true">1 km</span>
    <input type="range" min={radiusOptions[0]} max={radiusOptions[radiusOptions.length-1]} step={1} value={state.radius}
     aria-label="Distancia" aria-valuetext={state.radius+" km"} onChange={e=>state.setRadius(Number(e.currentTarget.value) as Radius)}
     style={{"--range-progress":((state.radius-1)/9*100)+"%"} as CSSProperties}/>
    <span aria-hidden="true">10 km</span>
   </div>}
  </div>
  {state.pending&&<p className="near-status" role="status">Buscando tu ubicación…</p>}
  {state.error&&<p className="near-status near-error" role="status">{state.error}</p>}
 </section>
}
