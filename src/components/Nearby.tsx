import {createContext,useContext,useId,useMemo,useRef,useState,type ReactNode} from "react";
import {data,details} from "../data/content";
import {nearbyLocations,siteDistances,courseDistances,radiusOptions,validPoint,type GeoPoint,type NearArea,type Radius} from "../data/nearby";
import type {SearchEntry} from "../data/search";
import {normalizeSearch} from "../data/search";
import {FilterDropdown,FilterIcon} from "./FilterControls";
import {Icon} from "./UI";
export function useNearState(draft=false){
 const [position,setPosition]=useState<GeoPoint|null>(null),[radius,setRadius]=useState<Radius>(5),[pending,setPending]=useState(false),[error,setError]=useState("");
 const request=useRef(0);
 const disable=()=>{request.current++;setPosition(null);setPending(false);setError("")};
 const forgetSavedMap=()=>{
  const state={...history.state};delete state.map;history.replaceState(state,"",location.href);
  try{const previous=JSON.parse(sessionStorage.getItem("aprender:results")||"null");if(previous?.map){delete previous.map;sessionStorage.setItem("aprender:results",JSON.stringify(previous))}}catch{}
 };
 const adopt=(area:NearArea|null,radius:Radius)=>{request.current++;setPending(false);setError("");setRadius(radius);setPosition(area?{lat:area.lat,lng:area.lng}:null);if(area&&!draft)forgetSavedMap()};
 const enable=()=>{
  const id=++request.current;setError("");setPending(true);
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
 const area=useMemo<NearArea|null>(()=>position?{...position,radiusKm:radius}:null,[position,radius]);
 const locations=useMemo(()=>area?nearbyLocations(data.locations,area):data.locations,[area]);
 const sites=useMemo(()=>area?siteDistances(locations,area):new Map<string,number>(),[area,locations]);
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
 return {area,locations,siteDistances:sites,courseDistances:courses,pending,error,radius,setRadius,disable,enable,adopt,entries};
}
type NearState=ReturnType<typeof useNearState>;
const NearContext=createContext<{courses:NearState;institutions:NearState}|null>(null);
export function NearProvider({children}:{children:ReactNode}){
 const courses=useNearState(),institutions=useNearState();
 return <NearContext.Provider value={{courses,institutions}}>{children}</NearContext.Provider>
}
export function useNear(scope:"courses"|"institutions"="courses"){const value=useContext(NearContext);if(!value)throw new Error("NearProvider requerido");return value[scope]}
export function NearControls(){
 const near=useNear("institutions"),checked=!!near.area||near.pending;
 return <div className="near-controls directory-near-control"><div className="near-control-row">
 <button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" className="near-toggle" onClick={checked?near.disable:near.enable}><Icon name="location_on"/><span>Cerca mío</span><span className="near-switch-track" aria-hidden="true"><span/></span></button>
 </div>
 {near.pending&&<p className="near-status" role="status">Buscando tu ubicación…</p>}
 {near.error&&<p className="near-status near-error" role="status">{near.error}</p>}
 {near.area&&<button className="active-filter-chip near-chip" aria-label="Quitar filtro Cerca mío" type="button" onClick={near.disable}><span>Cerca mío · 5 km</span><FilterIcon name="close"/></button>}
 </div>
}
/** Course proximity is a filter group; mobile uses the existing sheet's draft. */
export function CourseNearFilter({state,inline=false}:{state:ReturnType<typeof useNearState>;inline?:boolean}){
 const checked=!!state.area||state.pending,descriptionId=useId();
 const switchContents=<><Icon name="location_on"/><span>Cerca mío</span><span className="near-switch-track" aria-hidden="true"><span/></span></>;
 const description=<>Encontrá cursos en un radio de {state.radius} km de tu ubicación.</>;
 return <section className="course-near-filter" aria-label="Filtrar por cercanía">
  {inline?<><button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" aria-describedby={descriptionId} className="near-toggle" onClick={checked?state.disable:state.enable}>{switchContents}</button><p id={descriptionId}>{description}</p></>:
  <button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" aria-describedby={descriptionId} className="near-toggle near-toggle-card" onClick={checked?state.disable:state.enable}><span className="near-toggle-card-row">{switchContents}</span><span id={descriptionId} className="near-toggle-description">{description}</span></button>}
  {state.area&&(inline?<fieldset className="near-radius-options"><legend>Distancia</legend><div>{radiusOptions.map(r=><label key={r}><input type="radio" name="course-near-radius" checked={state.radius===r} onChange={()=>state.setRadius(r)}/><span>{r} km</span></label>)}</div></fieldset>:<FilterDropdown label="Distancia" values={[state.radius+" km"]} options={radiusOptions.map(r=>r+" km")} placeholder="5 km" allowEmpty={false} onChange={v=>state.setRadius(radiusOptions.find(r=>r===Number.parseInt(v[0]||"5"))??5)}/>)}
  {state.pending&&<p className="near-status" role="status">Buscando tu ubicación…</p>}
  {state.error&&<p className="near-status near-error" role="status">{state.error}</p>}
 </section>
}
